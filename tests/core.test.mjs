import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {normalize,compareTranscript,nextReview} from '../server/language.mjs';
import {createStore} from '../server/store.mjs';
import {Sproochmaschinn} from '../server/speech.mjs';
import {course} from '../content/course.mjs';

test('Transcript comparison preserves Luxembourgish diacritics and never claims phonetic assessment',()=>{
 assert.equal(normalize('  Äddi! '),'äddi');
 assert.equal(compareTranscript('Äddi!','Äddi.').exact,true);
 const result=compareTranscript('Wéi geet et Iech?','Wéi gitt Der Iech?');
 assert.equal(result.exact,false);assert.equal(result.phoneticAssessment,null);
 assert.equal(Object.keys(result).some(k=>/score|confidence/i.test(k)),false);
 assert.equal(result.changes.some(c=>c.type==='changed'),true);
 assert.equal(compareTranscript('wéi','wei').exact,false);
});

test('Leitner advances only when due; immediate repetition does not inflate learning',()=>{
 const start=Date.UTC(2026,11,17,12);
 const first=nextReview(null,true,start);assert.equal(first.box,1);assert.equal(Date.parse(first.due),start+86400000);
 const early=nextReview(first,true,start+60000);assert.equal(early.box,1);assert.equal(early.due,first.due);
 const due=nextReview(early,true,start+86400001);assert.equal(due.box,2);
 const forgot=nextReview(due,false,start+86400002);assert.equal(forgot.box,1);assert.equal(forgot.lapses,1);
});

test('Progress and review survive restart; clearing also removes the lesson audio cache',()=>{
 const dir=mkdtempSync(join(tmpdir(),'lux-store-'));let store;
 try{
  store=createStore(dir);const state=store.get();state.lessonId='alphabet';state.step=7;store.save(state);store.review('alphabet:0',false);store.cache('lesson-audio',Buffer.from('RIFFtest'));store.close();
  store=createStore(dir);assert.equal(store.get().lessonId,'alphabet');assert.equal(store.get().reviews['alphabet:0'].lapses,1);assert.equal(store.audio('lesson-audio').toString(),'RIFFtest');
  store.clear();assert.deepEqual(store.get().reviews,{});assert.equal(store.audio('lesson-audio'),null);store.close();
 }finally{rmSync(dir,{recursive:true,force:true});}
});

test('All twenty chapters’ topics have exercises, an oral task, source metadata, and grammar transfer checks',()=>{
 const ids=new Set(course.lessons.map(l=>l.id));assert.equal(ids.size,129);
 for(const ch of course.roadmap)for(const [id]of ch.topics)assert.ok(ids.has(id),id);
 for(const l of course.lessons){
  assert.ok(l.speaking.expected&&l.transfer.instruction&&l.sources.length,l.id);
  assert.ok(course.grammar.some(g=>g.lessonIds.includes(l.id)),`${l.id} missing grammar`);
  assert.equal(l.guided.tokens.slice().sort().join('|'),l.guided.answer.split(' ').sort().join('|'),l.id);
  for(const p of l.phrases)assert.ok(course.cards.some(c=>c.lb.toLocaleLowerCase('lb')===p.lb.toLocaleLowerCase('lb')),p.lb);
 }
 assert.equal(course.microtexts.length,131);assert.equal(course.cards.filter(c=>course.lessons.slice(0,22).some(l=>l.id===c.lessonId)).length,372);
 assert.equal(new Set(course.cards.map(c=>c.id)).size,course.cards.length);
 for(const t of course.microtexts){assert.ok(ids.has(t.lessonId));assert.ok(t.lines.length>=3&&t.options[t.answer]);}
});

test('Real provider protocol handles a queued job and emits audio bytes, not invented speech',async()=>{
 const paths=[];
 const fakeFetch=async(url,options)=>{
  paths.push(new URL(url).pathname);
  const path=new URL(url).pathname;
  if(path==='/api/session')return Response.json({session_id:'test-session'});
  if(path==='/api/tts/test-session'){
   assert.equal(JSON.parse(options.body).model,'maxine');return Response.json({request_id:'test-job'});
  }
  return Response.json({status:'completed',result:{type:'audio_file',data:Buffer.from('RIFFtest').toString('base64'),duration:1}});
 };
 const provider=new Sproochmaschinn({fetcher:fakeFetch,pollInterval:1});
 const out=await provider.synthesize('Moien!','maxine');
 assert.equal(out.bytes.toString(),'RIFFtest');assert.deepEqual(paths,['/api/session','/api/tts/test-session','/api/result/test-job']);
});

test('Upstream failure stays a failure, never an apparent successful integration',async()=>{
 const provider=new Sproochmaschinn({fetcher:async()=>new Response('',{status:429})});
 await assert.rejects(()=>provider.synthesize('Moien!','maxine'),e=>e.status===429);
 const broken=new Sproochmaschinn({fetcher:async url=>url.endsWith('session')?Response.json({session_id:'test'}):url.includes('/tts/')?Response.json({request_id:'job'}):Response.json({status:'completed',result:{type:'audio_file',data:'this is not audio'}})});
 await assert.rejects(()=>broken.synthesize('Moien!','maxine'),/формат/);
});

test('Study blocks are ordered, teach before checks, and use existing review cards',()=>{
 const ids=new Set(course.cards.map(c=>c.id));
 assert.deepEqual(course.lessons.map(l=>l.id),course.roadmap.flatMap(c=>c.topics.map(t=>t[0])));
 for(const l of course.lessons){
  const kinds=l.blocks.map(b=>b.kind);
  assert.equal(kinds[0],'start');assert.equal(kinds.at(-1),'end');
  assert.ok(kinds.indexOf('grammar')>kinds.lastIndexOf('words'));
  assert.ok(kinds.indexOf('story')>kinds.indexOf('grammar'));
  assert.ok(kinds.indexOf('lab')>kinds.lastIndexOf('story'));
  assert.ok(l.plan.title&&l.plan.grammar&&l.plan.vocabulary&&l.plan.response&&l.plan.translation);
  assert.doesNotMatch(l.plan.grammar,/Сравним две формы/);
  assert.ok(l.study.focus&&l.study.explanation&&l.study.question);
  assert.equal(l.study.options.length,3);assert.doesNotMatch(l.study.question+l.study.options.join(''),/[А-Яа-я]/);
  for(const b of l.blocks){
   assert.ok(b.title);
   if(b.items){assert.ok(b.items.length>=2);assert.equal(new Set(b.items.map(i=>i.lb)).size,b.items.length);for(const i of b.items)assert.ok(ids.has(i.cardId)&&i.ru&&i.lb);}
  }
 }
 for(const g of course.grammar){
  assert.equal(g.translations.length,g.examples.length);assert.ok(g.detail);
  for(const q of g.checks){assert.ok(q.options.includes(q.answer),q.prompt);assert.doesNotMatch(q.prompt,/[А-Яа-я]/);assert.ok(q.prompt.includes('___'));}
 }
 for(const t of course.microtexts){
  assert.ok(t.lines[t.evidence]&&t.gloss);assert.doesNotMatch(t.question+t.options.join(''),/[А-Яа-я]/);
  for(const x of t.lines)assert.ok(course.cards.some(c=>c.lb.toLowerCase()===x.lb.toLowerCase()));
 }
 const alphabet=course.lessons.find(l=>l.id==='alphabet').blocks;
 assert.equal(alphabet.filter(x=>x.kind==='letters').flatMap(x=>x.items.map(i=>i.symbol)).join(''),'ABCDEFGHIJKLMNOPQRSTUVWXYZ');
 assert.equal(alphabet.filter(x=>x.kind==='marks').flatMap(x=>x.items).length,6);
 assert.ok(alphabet.findIndex(x=>x.kind==='spell')>alphabet.findLastIndex(x=>x.kind==='letters'));
});

import {makeDeck,roundAction,requiredSteps,markBlock,blockCards} from '../server/sequence.mjs';
test('The two reviews only use studied prompts, persist each rating and lead into the next topic',()=>{
 const s={reviews:{}};
 for(const [index,l] of course.lessons.entries()){
  const begin=kind=>roundAction(course,s,l,{kind,action:'start'});
  assert.equal(begin('recap'),false);
  assert.equal(begin('mix'),false);
  for(const i of requiredSteps(l))assert.ok(markBlock(course,s,l,i));
  const own=l.blocks.flatMap(b=>blockCards(course,l,b));
  for(const kind of ['recap','mix']){
   assert.ok(begin(kind),l.id);
   const r=s.rounds[l.id][kind];
   assert.ok(r.ids.length>1&&new Set(r.ids).size===r.ids.length);
   assert.ok(r.ids.every(id=>s.introduced.includes(id)));
   if(kind==='recap')assert.ok(r.ids.every(id=>own.includes(id)));
   if(kind==='mix'&&index)assert.ok(r.ids.some(id=>!own.includes(id)),l.id);
   assert.ok(r.ids.some(id=>id.startsWith('grammar:')),l.id);
   assert.equal(roundAction(course,s,l,{kind,action:'answer',id:'unknown',remembered:true}),false);
   for(const [i,id] of r.ids.entries()){
    const attempt={kind,action:'answer',id,remembered:i!==0};
    assert.ok(roundAction(course,s,l,attempt));
    assert.equal(roundAction(course,s,l,attempt),false);
    assert.ok(begin(kind));assert.equal(r.answers.length,i+1);
   }
   assert.equal(r.finished,true);
  }
  assert.ok(s.finished[l.id]);
 }
});

test('The fifth Italy card can be deferred after a reload without claiming recall or blocking the next round',()=>{
 const l=course.lessons.find(l=>l.id==='overview1'),initial={reviews:{}};
 for(const i of requiredSteps(l))markBlock(course,initial,l,i);
 const ids=['overview1:0','overview1:5','overview1:7','grammar:sinn:0','text:two-countries:0'];
 initial.rounds={overview1:{recap:{ids,answers:[false,false,false,true],finished:false}}};
 const s=JSON.parse(JSON.stringify(initial));
 const id=ids.at(-1),q=course.cards.find(c=>c.id===id);
 assert.equal(q.ru,'Вы из Италии?');
 assert.equal(roundAction(course,s,l,{kind:'recap',action:'answer',id,remembered:false}),true);
 assert.equal(s.rounds.overview1.recap.finished,true);
 assert.deepEqual(s.rounds.overview1.recap.answers,[false,false,false,true,false]);
 assert.equal(s.reviews[id].lastRecall,false);
 assert.equal(roundAction(course,s,l,{kind:'mix',action:'start'}),true);
 assert.ok(s.rounds.overview1.mix.ids.length);
});
