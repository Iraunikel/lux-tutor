import test from 'node:test';
import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {once} from 'node:events';

test('Local API validates writes, persists retrieval separately from grammar, and rejects cross-origin changes',async()=>{
 const dir=mkdtempSync(join(tmpdir(),'lux-http-'));
 const child=spawn(process.execPath,['server/index.mjs'],{cwd:new URL('..',import.meta.url),env:{...process.env,NODE_ENV:'production',PORT:'0',DATA_DIR:dir},stdio:['ignore','pipe','pipe']});
 let stderr='';child.stderr.on('data',d=>stderr+=d);
 const base=await new Promise((resolve,reject)=>{
  let buffer='';const timer=setTimeout(()=>reject(new Error('Server did not start: '+stderr)),10000);
  child.stdout.on('data',chunk=>{buffer+=chunk;const match=buffer.match(/Local: (http:\/\/[^\s]+)/);if(match){clearTimeout(timer);resolve(match[1]);}});
  child.once('error',reject);child.once('exit',code=>{if(code)reject(new Error('Server exited: '+stderr));});
 });
 let cookie='',key='';
 const fetch=async(url,options={})=>{
  const result=await globalThis.fetch(url,{...options,headers:{cookie,'X-Course-Session':key,...options.headers}});
  const set=result.headers.get('set-cookie');
  if(set)cookie=set.split(';')[0];
  return result;
 };
 const who=async()=>{const s=await(await fetch(base+'/api/state')).json();key=s.viewer.key;return s};
 const post=(path,value,extra={})=>fetch(base+'/api/'+path,{method:'POST',headers:{'Content-Type':'application/json',...extra},body:JSON.stringify(value)});
 try{
  assert.equal((await who()).viewer.login,null);
  assert.equal((await fetch(base+'/api/export')).status,401);
  assert.equal((await fetch(base+'/api/state',{method:'DELETE'})).status,401);
  assert.equal((await post('studied',{lessonId:'moien',step:1},{'X-Course-Session':'stale'})).status,403);
  const credentials={login:'Alice.1',password:'only a local test fixture'};
  assert.equal((await post('auth/register',{...credentials,login:'ira'})).status,409);
  const registered=await post('auth/register',credentials);
  assert.equal(registered.status,200);
  const originalCode=(await registered.json()).recoveryCode;
  assert.match(originalCode,/^[A-F0-9]{4}(-[A-F0-9]{4}){7}$/);
  assert.equal((await who()).viewer.login,'alice.1');
  const response=await fetch(base+'/api/course');assert.equal(response.status,200);const c=await response.json();assert.equal(c.cards.length,1295);
  for(const t of c.microtexts.filter(t=>t.dialogue)){
   const response=await fetch(base+'/lectures/'+t.dialogue+'-dialogue.mp3',{headers:{Range:'bytes=0-31'}});
   assert.equal(response.status,206,t.id);
   assert.equal(Buffer.from(await response.arrayBuffer()).subarray(0,3).toString(),'ID3');
  }
  const greeting=await fetch(base+'/lectures/cours-welcome.mp3',{headers:{Range:'bytes=0-31'}});
  assert.equal(greeting.status,206);
  assert.equal(greeting.headers.get('content-type'),'audio/mpeg');
  assert.equal((await greeting.arrayBuffer()).byteLength,32);
  assert.equal((await fetch(base+'/lectures/unknown-dialogue.mp3')).status,404);
  for(const l of c.lessons){
   const media=await fetch(base+'/lectures/'+l.id+'.mp3',{headers:{Range:'bytes=0-31'}});
   assert.equal(media.status,206);assert.equal(media.headers.get('content-type'),'audio/mpeg');
   assert.match(media.headers.get('content-range'),/^bytes 0-31\/9\d{5}$/);
   assert.equal(Buffer.from(await media.arrayBuffer()).subarray(0,3).toString(),'ID3');
  }
  for(const lesson of c.lessons){
  if(lesson.study.clip){
   const audio=await fetch(base+'/lectures/'+lesson.study.clip+'.mp3',{headers:{Range:'bytes=0-31'}});
   assert.equal(audio.status,206,lesson.id);
   assert.equal(Buffer.from(await audio.arrayBuffer()).subarray(0,3).toString(),'ID3');
  }
  const ending=await fetch(base+'/lectures/'+lesson.id+'-recap.mp3',{headers:{Range:'bytes=0-31'}});
  assert.equal(ending.status,206);
  assert.equal(ending.headers.get('content-type'),'audio/mpeg');
  }
  assert.equal((await fetch(base+'/lectures/cours.mp3',{headers:{Range:'bytes=2000000-'}})).status,416);
  assert.equal((await post('review',{id:'invented',remembered:true})).status,400);
  assert.equal((await post('review',{id:c.cards[0].id,remembered:true},{Origin:'https://other.invalid'})).status,403);
  assert.equal((await post('review',{id:c.cards[0].id,remembered:false})).status,200);
  const grammar=await post('events',{lessonId:'who',skill:'grammar',result:'correct',step:4});assert.equal(grammar.status,200);
  const state=await(await fetch(base+'/api/state')).json();assert.equal(state.skills['who:grammar'].correct,1);assert.equal(state.reviews[c.cards[0].id].box,1);
  assert.equal((await fetch(base+'/api/speech/asr',{method:'POST',headers:{'Content-Type':'text/plain'},body:'private audio must not become text'})).status,415);
  assert.equal((await post('speech/tts',{text:'Moien!',voice:'invented'})).status,400);
  assert.equal((await fetch(base+'/api/state',{method:'PUT',headers:{'Content-Type':'application/json'},body:JSON.stringify({lessonId:'who',step:999})})).status,400);
  const studied=await (await post('studied',{lessonId:'moien',step:1})).json();
  assert.deepEqual(studied.introduced,['moien:0','moien:1','moien:2']);
  const bookmark=await (await fetch(base+'/api/state',{method:'PUT',headers:{'Content-Type':'application/json'},body:JSON.stringify({lessonId:'alphabet',step:14})})).json();
  assert.equal(bookmark.bookmarks.alphabet,14);
  assert.deepEqual(bookmark.introduced,studied.introduced);
  assert.equal((await post('studied',{lessonId:'moien',step:99})).status,400);
  const place=(step,audio)=>fetch(base+'/api/state',{method:'PUT',headers:{'Content-Type':'application/json'},body:JSON.stringify({lessonId:'alphabet',step,audio})});
  assert.equal((await place(4,10)).status,400);
  assert.equal((await place(13,12)).status,400);
  const practice=await (await place(5,11)).json();
  assert.equal(practice.audioBookmarks.alphabet,11);
  assert.deepEqual(practice.completed,bookmark.completed);
  assert.deepEqual(practice.reviews,bookmark.reviews);
  assert.equal((await (await place(0)).json()).audioBookmarks.alphabet,11);
  assert.equal((await (await place(6)).json()).audioBookmarks.alphabet,undefined);
  const firstTry={lessonId:'feeling',step:4,item:'grammar0',skill:'grammar'};
  await post('events',{...firstTry,result:'attempted'});
  const correction=await (await post('events',{...firstTry,result:'correct'})).json();
  assert.equal(correction.checks.feeling['4.grammar0'],false);
  assert.equal((await post('round',{lessonId:'feeling',kind:'mix',action:'start'})).status,409);
  const unit=c.lessons.find(l=>l.id==='feeling');
  for(let i=1;i<unit.blocks.findIndex(b=>b.kind==='recap');i++)assert.equal((await post('studied',{lessonId:'feeling',step:i})).status,200);
  const intro=await(await post('round',{lessonId:'feeling',kind:'recap',action:'start'})).json();
  const id=intro.rounds.feeling.recap.ids[0];
  const answer={action:'answer',lessonId:'feeling',kind:'recap',id,remembered:false};
  assert.equal((await post('round',answer)).status,200);
  assert.equal((await post('round',answer)).status,409);
  const reloaded=await(await fetch(base+'/api/state')).json();
  assert.deepEqual(reloaded.rounds.feeling.recap.answers,[false]);
  assert.equal(reloaded.reviews[id].lastRecall,false);
  const exported=await(await fetch(base+'/api/export')).json();assert.equal(exported.reviews[c.cards[0].id].lapses,1);assert.equal(JSON.stringify(exported).includes('audio_data'),false);
  const bike='train:pic:Vëlo';
  assert.equal((await post('review',{id:bike,remembered:true})).status,400);
  const travel=c.lessons.find(l=>l.id==='commute');
  const source=travel.blocks[3].items.find(x=>x.lb.includes('Vëlo')).cardId;
  await post('studied',{lessonId:travel.id,step:3});
  const travelGap='train:gap:'+source;
  assert.equal((await post('review',{id:bike,remembered:true})).status,200);
  assert.equal((await post('review',{id:travelGap,remembered:false})).status,200);
  const drills=await who();
  assert.equal(drills.reviews[bike].streak,1);
  assert.equal(drills.reviews[travelGap].streak,0);
  assert.equal(drills.reviews[source],undefined);
  const trainingId='train:feeling:grammar:rule';
  assert.equal((await post('review',{id:'train:family:talk:talk',remembered:true})).status,400);
  for(const remembered of [false,false,false,true,true,true]){
   assert.equal((await post('review',{id:trainingId,remembered})).status,200);
  }
  assert.equal((await (await fetch(base+'/api/state')).json()).reviews[trainingId].streak,0);
  const lessonId='moien',moien=c.lessons.find(l=>l.id===lessonId);
  const hw={lessonId,id:'moien:0',answer:'moien'};
  const recognized=await(await post('events',{lessonId,step:1,skill:'reading',result:'correct',item:'reading',cardId:hw.id})).json();
  assert.equal(recognized.recognized[hw.id],true);
  assert.equal(recognized.reviews[hw.id],undefined);
  assert.equal((await post('homework',hw)).status,400);
  for(let i=1;i<moien.blocks.findIndex(b=>b.kind==='recap');i++)await post('studied',{lessonId,step:i});
  for(const kind of ['recap','mix']){
   const st=await(await post('round',{lessonId,kind,action:'start'})).json();
   for(const id of st.rounds.moien[kind].ids)await post('round',{lessonId,kind,action:'answer',id,remembered:true});
  }
  assert.equal((await post('homework',{...hw,id:'feeling:0'})).status,400);
  assert.equal((await post('homework',{...hw,answer:'   '})).status,400);
  assert.equal((await post('homework',{...hw,answer:'Добрый день!'})).status,400);
  assert.equal((await who()).writing?.moien?.[hw.id],undefined);
  const first=await(await post('homework',hw)).json();
  assert.equal(first.writing.moien[hw.id],true);
  assert.equal(first.reviews[hw.id].streak,1);
  const duplicate=await(await post('homework',{...hw,reveal:true})).json();
  assert.equal(duplicate.revision,first.revision);
  const gap=moien.homework[1].id;
  const miss=await(await post('homework',{lessonId,id:gap,answer:'privat-test-string'})).json();
  assert.equal(miss.writing.moien[gap],false);
  assert.equal(miss.reviews[gap].streak,0);
  assert.ok(!JSON.stringify(miss).includes('privat-test-string'));
  const retry=await(await post('homework',{lessonId,id:gap,answer:'Gudden'})).json();
  assert.deepEqual(retry.reviews[gap],miss.reviews[gap]);
  assert.equal(retry.writing.moien[gap],false);
  const show=await(await post('homework',{lessonId,id:moien.homework[2].id,reveal:true})).json();
  assert.equal(show.writing.moien[moien.homework[2].id],false);
  const before=await(await fetch(base+'/api/state')).json();
  const reset=await(await fetch(base+'/api/state',{method:'DELETE'})).json();
  assert.equal(reset.writing,undefined);assert.equal(reset.recognized,undefined);
  assert.ok(reset.revision>before.revision);
  assert.deepEqual(reset,await(await fetch(base+'/api/state')).json());
  assert.equal(reset.lessonId,'cours');assert.equal(reset.step,0);
  for(const key of ['reviews','skills','visited','checks','rounds','completed','finished','bookmarks','orals','introduced'])assert.equal(Object.keys(reset[key]||{}).length,0);
  const resumed=await(await post('studied',{lessonId:'moien',step:1})).json();
  assert.ok(resumed.revision>reset.revision);
  assert.deepEqual(resumed.completed,{moien:[1]});
  const expired=cookie;
  assert.equal((await post('auth/logout',{})).status,200);
  assert.equal((await globalThis.fetch(base+'/api/export',{headers:{cookie:expired}})).status,401);
  assert.deepEqual((await who()).reviews,{});
  assert.equal((await post('studied',{lessonId:'alphabet',step:1})).status,200);
  assert.deepEqual((await (await globalThis.fetch(base+'/api/state')).json()).completed,undefined);
  assert.equal((await post('auth/register',{...credentials,login:'alice.1'})).status,409);
  assert.equal((await post('auth/register',{...credentials,login:'bob'})).status,200);
  assert.deepEqual((await who()).completed,{alphabet:[1]});
  await post('auth/logout',{});await who();
  assert.equal((await post('auth/login',{...credentials,password:'wrong password'})).status,401);
  assert.equal((await post('auth/login',credentials)).status,200);
  assert.deepEqual((await who()).completed,{moien:[1]});
  assert.equal((await post('auth/change',{current:credentials.password,password:'a second test password'})).status,200);
  await who();await post('auth/logout',{});await who();
  assert.equal((await post('auth/login',credentials)).status,401);
  assert.equal((await post('auth/login',{...credentials,password:'a second test password'})).status,200);
  assert.deepEqual((await who()).completed,{moien:[1]});
  assert.equal((await post('auth/backup',{current:'wrong password'})).status,401);
  const code=(await(await post('auth/backup',{current:'a second test password'})).json()).recoveryCode;
  assert.ok(code&&code!==originalCode);
  assert.ok(!(await(await fetch(base+'/api/export')).text()).includes(code));
  const otherDevice=cookie;cookie='';await who();
  assert.equal((await post('auth/backup',{current:'a second test password'})).status,403);
  const resetInput={login:credentials.login,code,password:'recovered password'};
  for(const input of [{code:originalCode},{login:'bob'},{code:''}]){
   assert.equal((await post('auth/recover',{...resetInput,...input})).status,401);
  }
  const recovered=await post('auth/recover',{...resetInput,code:code.toLowerCase().replaceAll('-',' ')});
  assert.equal(recovered.status,200);
  assert.equal(recovered.headers.get('cache-control'),'no-store');
  const nextCode=(await recovered.json()).recoveryCode;
  assert.ok(nextCode&&nextCode!==code);
  assert.deepEqual((await who()).completed,{moien:[1]});
  assert.equal((await globalThis.fetch(base+'/api/export',{headers:{cookie:otherDevice}})).status,401);
  await post('auth/logout',{});await who();
  assert.equal((await post('auth/recover',resetInput)).status,401);
  assert.equal((await post('auth/login',{...credentials,password:'a second test password'})).status,401);
  assert.equal((await post('auth/login',resetInput)).status,200);
  assert.deepEqual((await who()).completed,{moien:[1]});
 }finally{child.kill('SIGTERM');await once(child,'exit');rmSync(dir,{recursive:true,force:true});}
});
