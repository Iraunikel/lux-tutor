import test from 'node:test';
import assert from 'node:assert/strict';
import {course} from '../content/course.mjs';
import {markBlock,requiredSteps,makeDeck} from '../server/sequence.mjs';
import closing from '../src/closing-a1.json' with {type:'json'};

const units=course.lessons.filter(l=>!l.level&&l.chapter>=3);
test('The A1 continuation covers each page in order and preserves pre-existing review keys',()=>{
 const pages=units.flatMap(l=>{
  const [a,b=a]=l.pages.split('–').map(Number);
  return Array.from({length:b-a+1},(_,i)=>a+i);
 });
 assert.deepEqual(pages,Array.from({length:64},(_,i)=>36+i));
 for(const [id,lb] of [['name:extra:3:0','Ech heeschen Anna.'],['address:extra:3:0','Ech wunnen zu Esch.']]){
  assert.equal(course.cards.find(c=>c.id===id)?.lb,lb);
  assert.equal(course.cards.filter(c=>c.lb===lb).length,1);
 }
});
test('Every new dialogue, speaking task, grammar gap and listening answer builds on complete examples',()=>{
 for(const l of units){
  const taught=l.blocks.filter(b=>b.items).flatMap(b=>b.items.map(x=>x.lb));
  const text=course.microtexts.find(t=>t.lessonId===l.id);
  const dialogue=text.lines.map(x=>x.lb);
  assert.deepEqual(dialogue,closing[l.id].slice(1,5).map(x=>x[1]),l.id);
  assert.equal(l.study.passage,dialogue.slice(2).join(' '));
  assert.equal(l.study.options[0],dialogue[3]);
  assert.equal(l.study.clip,l.id+'-listen');
  for(const sentence of [...dialogue,...l.study.options,...l.plan.response.split(/(?<=[.!?])\s+/)]){
   assert.ok(taught.includes(sentence),l.id+' / '+sentence);
  }
  for(const q of course.grammar.find(g=>g.lessonIds.includes(l.id)).checks){
   assert.ok(taught.includes(q.prompt.replace('___',q.answer)),q.prompt);
   assert.equal(new Set(q.options).size,q.options.length);
  }
  assert.ok(l.study.inllTrack&&l.study.listenFor&&l.sources.some(s=>s.title.startsWith('LLO')));
 }
});
test('Chapter and cumulative reviews cover studied chapters, including both grammar and phrases',()=>{
 for(const l of units.filter(x=>x.reviewChapters)){
  const s={reviews:{},completed:{},introduced:[]};
  for(const t of course.lessons)for(const step of requiredSteps(t))markBlock(course,s,t,step);
  const deck=makeDeck(course,s,l,'mix').map(id=>course.cards.find(c=>c.id===id));
  assert.equal(deck.length,12);
  for(const ch of l.reviewChapters){
   const cards=deck.filter(c=>course.lessons.find(t=>t.id===c.lessonId).chapter===ch);
   assert.ok(cards.some(c=>c.kind==='grammar')&&cards.some(c=>c.kind==='phrase'),l.id+' / '+ch);
  }
  assert.ok(deck.every(c=>s.introduced.includes(c.id)));
 }
});
