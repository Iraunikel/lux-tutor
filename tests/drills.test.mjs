import test from 'node:test';
import assert from 'node:assert/strict';
import {course} from '../content/course.mjs';
import {practicePool,practiceSession,canArrange} from '../content/training.mjs';
import {markBlock,requiredSteps} from '../server/sequence.mjs';
import {nextReview} from '../server/language.mjs';
import {checkWriting} from '../content/homework.mjs';
import en from '../src/english.json' with {type:'json'};

const ready={reviews:{},finished:{cours:true}};
for(const lesson of course.lessons)for(const step of requiredSteps(lesson))markBlock(course,ready,lesson,step);
const all=practicePool(course,ready);
test('Illustrations and gaps appear only after studying the source, with their own review history',()=>{
 const s={reviews:{}};
 const lesson=course.lessons.find(l=>l.id==='commute');
 assert.deepEqual(practicePool(course,s),[]);
 markBlock(course,s,lesson,1);
 assert.ok(practicePool(course,s).some(c=>c.art==='bus'));
 assert.ok(!practicePool(course,s).some(c=>c.art==='bike'));
 markBlock(course,s,lesson,3);
 const pool=practicePool(course,s),bike=pool.find(c=>c.art==='bike');
 assert.equal(bike.lb,'Vëlo');
 assert.equal(checkWriting(bike.lb,'velo').ok,false);
 assert.equal(checkWriting(bike.lb,'VËLO').ok,true);
 const gap=pool.find(c=>c.gap&&c.sourceId===bike.sourceId);
 assert.ok(gap&&gap.id!==bike.id);
 s.reviews[gap.id]=nextReview(null,true);
 assert.equal(s.reviews[bike.sourceId],undefined);
 assert.equal(s.reviews[bike.id],undefined);
});
test('Every exercise reconstructs a studied example and each picture has a bilingual cue',()=>{
 const byId=new Map(all.map(c=>[c.id,c]));
 assert.equal(byId.size,all.length);
 assert.ok(all.filter(c=>c.art).length>=100);
 for(const c of all){
  if(c.art&&/[а-яё]/i.test(c.ru))assert.ok(en[c.ru],c.ru);
  if(c.gap){
   assert.equal(c.gap.split('___').length,2,c.id);
   assert.equal(c.gap.replace('___',c.lb),c.example);
  }
  if(c.sourceId){
   const source=byId.get(c.sourceId);
   assert.equal(source.lb,c.example);
   assert.equal(source.lessonId,c.lessonId);
   assert.ok(source.lb.includes(c.lb),c.id);
   assert.ok(!canArrange(c));
  }
 }
 for(const level of ['A1','A2','B1']){
  const lessons=course.lessons.filter(l=>(l.level||'A1')===level);
  const items=all.filter(c=>lessons.some(l=>l.id===c.lessonId));
  assert.ok(items.some(c=>c.gap)&&items.some(canArrange)&&items.some(c=>c.art));
 }
});
test('Mixed sessions retain difficult and maintenance prompts without giving away another solution',()=>{
 const items=all.filter(c=>c.lessonId==='moien');
 const weak=items.find(c=>c.art==='hello'),known=items.find(c=>c.art==='bye');
 const reviews={[weak.id]:{reviews:3,lapses:3,lastRecall:false},[known.id]:{reviews:3,scheduled:true,streak:3,lastRecall:true}};
 const ids=practiceSession(items,reviews,()=>.5);
 assert.equal(ids.length,10);
 assert.ok(ids.includes(weak.id)&&ids.includes(known.id));
 const chosen=ids.map(id=>items.find(c=>c.id===id));
 assert.equal(new Set(chosen.map(c=>c.sourceId||c.id)).size,ids.length);
 assert.ok(chosen.some(x=>x.gap));
 assert.deepEqual(practiceSession([],{}),[]);
});

test('Trainer comprehension uses the lesson source, question, answer and evidence together',()=>{
 const questions=all.filter(c=>['story','listening','dialogue'].includes(c.kind));
 assert.ok(questions.length>250);
 for(const item of questions){
  const lesson=course.lessons.find(l=>l.id===item.lessonId);
  const textId=lesson.blocks[item.step].textId;
  const text=course.microtexts.find(t=>t.id===textId);
  const source=text??lesson.study;
  assert.equal(!!text,item.kind==='story',item.id);
  assert.ok(item.passage?.trim(),item.id);
  assert.equal(item.ru,source.question);
  assert.ok(source.options.length>=2);
  assert.equal(new Set(source.options).size,source.options.length);
  assert.equal(item.lb,source.options[text?text.answer:0]);
  if(text){
   assert.equal(item.passage,text.lines.map(l=>l.lb).join(' '));
   assert.ok(text.lines[text.evidence]?.lb&&text.lines[text.evidence].ru,item.id);
   if(text.id==='morning'){
    assert.equal(text.dialogue,'morning');
    assert.equal(item.lb,'Gutt.');
    assert.equal(text.lines[text.evidence].role,'Том');
   }
  }else assert.ok(source.explanation,item.id);
 }
});
