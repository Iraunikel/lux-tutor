import test from 'node:test';
import assert from 'node:assert/strict';
import {statSync} from 'node:fs';
import {course} from '../content/course.mjs';
import {makeDeck,markBlock,requiredSteps} from '../server/sequence.mjs';
import closing from '../src/closing-a2.json' with {type:'json'};

const units=course.lessons.filter(l=>l.level==='A2');
test('A2 follows the 61 A1 lessons, keeping separate chapter and audio references',()=>{
 assert.equal(course.lessons.filter(l=>l.chapter&&!l.level).length,61);
 assert.deepEqual(course.lessons.slice(62),units);
 assert.deepEqual(units.map(l=>l.chapter),Array.from({length:24},(_,i)=>1+Math.floor(i/3)));
 assert.equal(new Set(units.flatMap(l=>l.textbook.map(r=>r.first))).size,24);
 for(const l of units){
  assert.equal(l.cardIds.length,11,l.id);
  const t=course.microtexts.find(x=>x.lessonId===l.id);
  assert.deepEqual(t.lines.map(x=>x.lb),closing[l.id].slice(1,5).map(x=>x[1]));
  assert.equal(t.lines[t.evidence].lb,t.options[t.answer]);
  assert.equal(l.study.passage,t.lines.slice(2).map(x=>x.lb).join(' '));
  for(const name of [l.id,l.id+'-recap',l.study.clip,t.dialogue+'-dialogue']){
   assert.ok(statSync(new URL('../content/lectures/'+name+'.mp3',import.meta.url)).size>5000,name);
  }
  for(const row of l.textbook){
   assert.equal(row.source,'https://sdl.inll.lu/book-a2-2017/kapitel-'+l.chapter+'/');
   assert.ok(row.audioUrl.endsWith('/Audio'+row.first+'.mp3'));
   assert.equal(l.blocks[row.after].kind,'story');
  }
  for(const q of course.grammar.find(g=>g.lessonIds.includes(l.id)).checks){
   assert.ok(l.phrases.some(p=>p.lb===q.prompt.replace('___',q.answer)));
   assert.equal(q.options.length,new Set(q.options).size);
  }
 }
});
test('A2 checkpoints select only introduced cards from the requested A2 chapters',()=>{
 const s={reviews:{},completed:{},introduced:[]};
 for(const l of course.lessons)for(const step of requiredSteps(l))markBlock(course,s,l,step);
 const checkpoints=units.filter(l=>l.reviewChapters);
 assert.deepEqual(checkpoints.map(l=>l.reviewPages),['72–73','126–127']);
 for(const lesson of checkpoints){
  const pool=units.filter(l=>lesson.reviewChapters.includes(l.chapter));
  const deck=makeDeck(course,s,lesson,'mix');
  assert.equal(deck.length,12);
  for(const id of deck)assert.ok(pool.some(l=>l.cardIds.includes(id)),id);
  for(const ch of lesson.reviewChapters)assert.ok(pool.some(l=>l.chapter===ch&&l.cardIds.some(id=>deck.includes(id))));
 }
});
