import test from 'node:test';
import assert from 'node:assert/strict';
import {statSync} from 'node:fs';
import {course} from '../content/course.mjs';
import {makeDeck,markBlock,requiredSteps} from '../server/sequence.mjs';
import reviews from '../src/closing-reviews.json' with {type:'json'};
import b1Closing from '../src/closing-b1.json' with {type:'json'};
import closing from '../src/closing-a2.json' with {type:'json'};

for(const level of ['A2','B1']){
const units=course.lessons.filter(l=>l.level===level);
const b1=level==='B1';
const count=b1?27:24;
const chapters=b1?4:3;
const path=b1?'book-b1-2020-2021':'book-a2-2017';
test(level+' keeps separate chapter and audio references',()=>{
 assert.equal(course.lessons.filter(l=>l.chapter&&!l.level).length,61);
 assert.equal(units.length,b1?33:34);
 assert.deepEqual(course.lessons.slice(course.lessons.indexOf(units[0]),course.lessons.indexOf(units.at(-1))+1),units);
 assert.deepEqual(units.filter(l=>!l.reviewChapters).map(l=>l.chapter),Array.from({length:24},(_,i)=>1+Math.floor(i/chapters)));
 assert.equal(new Set(units.flatMap(l=>l.textbook.map(r=>r.first))).size,count);
 for(const l of units){
  assert.equal(l.cardIds.length,11,l.id);
  const t=course.microtexts.find(x=>x.lessonId===l.id);
  assert.deepEqual(t.lines.map(x=>x.lb),(l.reviewChapters?reviews:b1?b1Closing:closing)[l.id].slice(1,5).map(x=>x[1]));
  assert.equal(t.lines[t.evidence].lb,t.options[t.answer]);
  assert.equal(l.study.passage,t.lines.slice(2).map(x=>x.lb).join(' '));
  for(const name of [l.id,l.id+'-recap',l.study.clip,t.dialogue+'-dialogue']){
   assert.ok(statSync(new URL('../content/lectures/'+name+'.mp3',import.meta.url)).size>5000,name);
  }
  for(const row of l.textbook){
   const review=!!l.reviewPages;
   const section=review?'widderhuelung-'+(l.chapter-1)+'-'+l.chapter:'kapitel-'+l.chapter;
   assert.equal(row.source,'https://sdl.inll.lu/'+path+'/'+section+'/');
   assert.ok(row.audioUrl.endsWith((b1?'/B1_AUDIO_'+String(row.first).padStart(2,'0'):'/Audio'+row.first)+'.mp3'));
   assert.equal(l.blocks[row.after].kind,'story');
  }
  for(const q of course.grammar.find(g=>g.lessonIds.includes(l.id)).checks){
   assert.ok(l.phrases.some(p=>p.lb===q.prompt.replace('___',q.answer)));
   assert.equal(q.options.length,new Set(q.options).size);
  }
 }
});
test(level+' checkpoints select only introduced cards from the selected chapters',()=>{
 const s={reviews:{},completed:{},introduced:[]};
 for(const l of course.lessons)for(const step of requiredSteps(l))markBlock(course,s,l,step);
 const checkpoints=units.filter(l=>l.reviewChapters);
 assert.deepEqual(checkpoints.filter(l=>l.reviewPages).map(l=>l.reviewPages),b1?['38–47','80–91','122–131']:['72–73','126–127']);
 for(const lesson of checkpoints){
  const pool=units.filter(l=>lesson.reviewChapters.includes(l.chapter));
  const deck=makeDeck(course,s,lesson,'mix');
  assert.equal(deck.length,12);
  for(const id of deck)assert.ok(pool.some(l=>l.cardIds.includes(id)),id);
  for(const ch of lesson.reviewChapters)assert.ok(pool.some(l=>l.chapter===ch&&l.cardIds.some(id=>deck.includes(id))));
 }
});
}

test('Each chapter has a numbered review and each larger review follows it',()=>{
 for(const level of ['A1','A2','B1']){
  const lessons=course.lessons.filter(l=>(l.level??'A1')===level&&l.chapter);
  for(const chapter of new Set(lessons.map(l=>l.chapter))){
   const group=lessons.filter(l=>l.chapter===chapter);
   const summaries=group.filter(l=>l.reviewChapters?.length===1);
   assert.equal(summaries.length,1,level+' / '+chapter);
   assert.equal(summaries[0].title,'Op ee Bléck · Kapitel '+chapter);
   if(level!=='A1')assert.equal(group.at(-1).reviewChapters?.at(-1),chapter);
   for(const review of group.filter(l=>l.reviewChapters)){
    const index=lessons.indexOf(review);
    assert.ok(index>0);
    if(review.reviewChapters.length>1)assert.ok(index>lessons.indexOf(summaries[0]));
    if(level==='A1')continue;
    const source=lessons.slice(0,index).filter(l=>!l.reviewChapters&&review.reviewChapters.includes(l.chapter));
    const known=new Set(source.flatMap(l=>l.cardIds));
    assert.ok(review.cardIds.every(id=>known.has(id)),review.id);
    const s={reviews:{},completed:{},introduced:[]};
    markBlock(course,s,source[0],1);
    const deck=makeDeck(course,s,review,'mix');
    assert.ok(deck.length&&deck.every(id=>s.introduced.includes(id)));
   }
  }
 }
});
