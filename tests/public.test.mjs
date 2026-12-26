import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {hash} from 'bcryptjs';
import {createStore} from '../server/store.mjs';
import {course} from '../content/course.mjs';

test('Legacy progress is available only to its owner, and cannot be claimed by registration',async()=>{
 const dir=mkdtempSync(join(tmpdir(),'lux-migration-'));
 const store=createStore(dir);
 try{
  store.review('moien:0',true);
  const password='sample migration password';
  const encoded=await hash(password,4);
  store.accounts.migrateOwner(encoded);
  assert.throws(()=>store.accounts.migrateOwner(encoded));
  const req={headers:{},socket:{remoteAddress:'127.0.0.1'}};
  const res={setHeader:(k,v)=>{req.headers.cookie=v.split(';')[0]}};
  const session=store.accounts.identify(req,res,true);
  assert.deepEqual(session.scoped.get().reviews,{});
  await session.auth('login',{login:'ira',password});
  assert.throws(()=>session.scoped.get());
  const owner=store.accounts.identify(req,res,true);
  assert.equal(owner.scoped.get().reviews['moien:0'].streak,1);
  assert.equal(owner.viewer.login,'ira');
 } finally{store.close();rmSync(dir,{recursive:true,force:true})}
});
test('Every original INLL recording is placed once at its printed page, with optional cross-references',()=>{
 const all=[];
 for(const l of course.lessons){
  const [a,b=a]=l.pages.split('–').map(Number);
  for(const t of l.textbook){
   assert.ok(t.instruction.length>20&&t.exercise>=1);
   assert.match(t.source,/^https:\/\/sdl\.inll\.lu\//);
   assert.match(t.answers,/\.pdf$/);
   if(t.related)continue;
   assert.ok(t.page>=a&&t.page<=b,l.id);
   for(let i=t.first;i<=t.last;i++)all.push(i);
  }
  if(l.level&&l.reviewChapters&&!l.study.inllTrack){
   assert.deepEqual(l.textbook,[],l.id);
  }else if(l.id!=='cours'){
   assert.ok(l.textbook.length,l.id);
   const main=l.study.track||l.study.inllTrack;
   assert.ok(l.textbook.some(t=>t.first<=main&&main<=t.last),l.id);
  }
 }
 assert.deepEqual(all,Array.from({length:156},(_,i)=>i+1));
});

test('INLL tasks follow taught material and reuse each matching quiz exactly once',()=>{
 for(const lesson of course.lessons){
  const lab=lesson.blocks.findIndex(b=>b.kind==='lab');
  const main=lesson.study.track;
  const rows=lesson.textbook;
  assert.equal(rows.filter(t=>t.integrated).length,main?1:0,lesson.id);
  for(const t of rows){
   assert.ok(Number.isInteger(t.after)&&t.after>0&&(t.after<=lab||lesson.level==='B1'&&lesson.blocks[t.after]?.kind==='talk'&&!!lesson.reviewChapters),lesson.id);
   assert.ok(t.title&&t.prompt.length>20,lesson.id);
   assert.equal(t.integrated,!!main&&main>=t.first&&main<=t.last,lesson.id);
   if(t.integrated)assert.equal(t.after,lab);
   if(t.audioUrl)assert.match(t.audioUrl,/^(?:https:\/\/sdl\.inll\.lu\/wp-content\/uploads\/[^ ]+\/)(?:B1_AUDIO_|Audio)\d+\.mp3$/);
   else if(t.related)assert.notEqual(t.prompt,t.instruction);
  }
 }
 const alphabet=course.lessons.find(l=>l.id==='alphabet');
 const z=alphabet.blocks.findIndex(b=>b.title==='V – Z');
 assert.deepEqual(alphabet.textbook.filter(t=>t.after===z).map(t=>t.first),[10,11]);
 const names=alphabet.textbook.find(t=>t.first===12);
 assert.ok(names.integrated&&names.last===15&&names.after>alphabet.blocks.findIndex(b=>b.kind==='spell'));
});
