import {createStore} from '../server/store.mjs';
import {hashSync} from 'bcryptjs';
import {execFileSync} from 'node:child_process';
import test from 'node:test';
import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {once} from 'node:events';

test('Feedback permissions, owner queue, privacy, moderation, persistence and rate limits',async()=>{
 const dir=mkdtempSync(join(tmpdir(),'lux-http-'));
 const db=createStore(dir);
 db.save(db.get());db.accounts.migrateOwner(hashSync('test account only',5));db.close();
 const cli=(...args)=>execFileSync(process.execPath,['server/corrections.mjs',...args],{cwd:new URL('..',import.meta.url),env:{...process.env,DATA_DIR:dir},stdio:'pipe'}).toString();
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
 const patch=value=>fetch(base+'/api/feedback',{method:'PATCH',body:JSON.stringify(value)});
 const list=async(status='pending')=>(await fetch(base+'/api/feedback?status='+status)).json();
 const sample={page:'#lesson/moien/1',lang:'en',context:'A1 · Moien an Äddi',quote:'Moien!',note:'<b>test</b>',author:'owner',login:'ira',status:'approved'};
 try{
  assert.equal((await who()).viewer.canReview,false);
  assert.equal((await fetch(base+'/api/feedback')).status,403);
  assert.equal((await post('feedback',sample,{'X-Course-Session':'stale'})).status,403);
  assert.equal((await post('feedback',sample,{Origin:'https://example.org'})).status,403);
  for(const extra of [{page:'javascript:alert(1)'},{page:'#login'},{page:'#lesson/moien/919'},{page:'#lesson/moien/1?token=123'},{note:' '},{note:'X'.repeat(1501)}])
   assert.equal((await post('feedback',{...sample,...extra})).status,400);
  assert.equal((await (await post('feedback',sample)).json()).status,'pending');
  assert.equal((await patch({id:1,from:'pending',status:'approved'})).status,403);
  await post('auth/register',{login:'reader',password:'only a local test fixture'});
  assert.equal((await who()).viewer.canReview,false);
  assert.equal((await post('feedback',{...sample,page:'#trainer/cards'})).status,200);
  assert.equal((await fetch(base+'/api/feedback')).status,403);
  assert.equal((await patch({id:1,from:'pending',status:'approved'})).status,403);
  assert.equal((await (await fetch(base+'/api/export')).text()).includes(sample.note),false);
  for(let i=0;i<11;i++)assert.equal((await post('feedback',sample)).status,200);
  assert.equal((await post('feedback',sample)).status,429);
  await post('auth/logout',{});await who();
  await post('auth/login',{login:'ira',password:'test account only'});
  assert.ok((await who()).viewer.canReview);
  assert.equal((await (await post('feedback',{...sample,author:'guest'})).json()).status,'approved');
  await fetch(base+'/api/state',{method:'DELETE'});
  const {items,counts}=await list();
  assert.equal(counts.pending,13);assert.equal(counts.approved,1);
  assert.equal(items.at(-1).author,'guest');assert.equal(items[0].author,'member');
  assert.equal(items.at(-1).note,sample.note);
  assert.equal((await list('approved')).items[0].author,'owner');
  assert.equal((await patch({id:1,from:'pending',status:'approved'})).status,200);
  assert.equal((await patch({id:1,from:'pending',status:'declined'})).status,409);
  assert.equal((await patch({id:2,from:'pending',status:'declined'})).status,200);
  const approved=JSON.parse(cli('list'));
  assert.deepEqual(approved.map(x=>x.author),['owner','guest']);
  assert.throws(()=>cli('done','1','2'));
  assert.equal(JSON.parse(cli('list')).length,2);
  cli('done','1');
  assert.equal((await list('done')).items[0].id,1);
  await post('auth/logout',{});await who();
  assert.equal((await fetch(base+'/api/feedback')).status,403);
 }finally{child.kill('SIGTERM');await once(child,'exit');rmSync(dir,{recursive:true,force:true});}
});
