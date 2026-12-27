import test from 'node:test';
import assert from 'node:assert/strict';
import {course} from '../content/course.mjs';
import {markBlock,requiredSteps,roundAction} from '../server/sequence.mjs';
import {memory,practiceStage,cardCounts,secured,chooseSession,available,exercises} from '../content/training.mjs';
import {nextReview} from '../server/language.mjs';
const answers=(...a)=>a.reduce((r,ok)=>nextReview(r,!!ok,r?Date.parse(r.due):Date.UTC(2026,0,1)),null);
test('Repeated multiple choice successes stay separate from recall without changing the schedule',()=>{
 const questions=exercises(course).filter(item=>item.passage);
 assert.ok(questions.some(x=>x.kind==='story')&&questions.some(x=>x.kind==='listening'));
 const done=answers(1,1,1);
 for(const q of questions){
  assert.equal(practiceStage(q,done),'understood');
  assert.equal(practiceStage(q,nextReview(done,false,Date.parse(done.due))),'learning');
 }
 assert.equal(practiceStage(course.cards[0],done),'learned');
 assert.equal(memory(done).level,'learned');
});
test('Mastery requires three independent recalls. A miss breaks the streak and three misses since mastery mark a weak item',()=>{
 assert.equal(memory(answers(1,1,0,1,1)).level,'learning');
 assert.equal(memory(answers(0,1,0,1,0)).level,'weak');
 assert.equal(memory(answers(0,0,0,1,1)).level,'weak');
 assert.equal(memory(answers(0,0,0,1,1,1)).level,'learned');
 assert.equal(memory(answers(0,0,0,1,1,1,0)).level,'learning');
 assert.equal(answers(0,0,0,1,1,1,0).lapses,4);
 assert.equal(memory({reviews:6,lapses:1,lastRecall:true}).streak,1);
 assert.equal(memory({reviews:3,lapses:0,lastRecall:true}).level,'learning');
});
test('Trainer only adds finished material and covers every lesson, including listening, speaking and full text questions',()=>{
 const s={reviews:{}};assert.equal(available(course,s).length,0);
 markBlock(course,s,course.lessons[0],1);assert.equal(available(course,s).length,3);
 for(const l of course.lessons)for(const step of requiredSteps(l))markBlock(course,s,l,step);
 const all=available(course,s);assert.equal(all.length,course.cards.length+exercises(course).length);
 assert.equal(new Set(all.map(c=>c.id)).size,all.length);
 assert.ok(all.every(x=>x.lb&&x.ru));assert.equal(all.filter(c=>c.kind==='story').length,course.microtexts.length);
 for(const l of course.lessons)assert.ok(all.some(c=>c.kind==='talk'&&c.lessonId===l.id));
});
test('Weak and maintenance slots coexist. Small sets never repeat a prompt',()=>{
 const items=course.cards.slice(0,50);const [weak,learned]=items.map(x=>x.id);
 const reviews={[weak]:answers(0,0,0),[learned]:answers(1,1,1)};
 const chosen=chooseSession(items,reviews,()=>.5);
 assert.equal(chosen.length,10);assert.ok(chosen.includes(weak)&&chosen.includes(learned));
 assert.deepEqual(chooseSession([],reviews),[]);
 const small=chooseSession(items.slice(0,3),reviews);assert.equal(small.length,3);assert.equal(new Set(small).size,3);
});
test('Seconds do not count as days, including old streaks and early repeats after a miss',()=>{
 const t=Date.UTC(2026,0,1),d=86400000;
 const first=nextReview(null,true,t);
 const quick=nextReview(nextReview(first,true,t+1000),true,t+2000);
 assert.equal(quick.reviews,3);
 assert.equal(quick.streak,1);
 assert.equal(quick.due,first.due);
 const legacy={...quick,scheduled:undefined,streak:3};
 assert.equal(memory(legacy).streak,1);
 assert.equal(memory({...legacy,box:3}).level,'learned');
 const second=nextReview(legacy,true,t+d);
 assert.equal(second.streak,2);
 assert.equal(Date.parse(second.due),t+4*d);
 assert.equal(nextReview(second,true,t+4*d-1).streak,2);
 const third=nextReview(second,true,t+4*d);
 assert.equal(memory(third).level,'learned');
 const missed=nextReview(third,false,t+4*d+1);
 assert.equal(memory(nextReview(missed,true,t+4*d+2)).streak,0);
 const fresh=nextReview(missed,true,t+6*d);
 assert.equal(fresh.streak,1);
 assert.equal(Date.parse(fresh.due),t+7*d);
});
test('Finishing all steps with no recalls records completion and zero secured cards',()=>{
 const l=course.lessons[0],s={reviews:{}};
 for(const step of requiredSteps(l))markBlock(course,s,l,step);
 for(const kind of ['recap','mix']){
  assert.ok(roundAction(course,s,l,{kind,action:'start'}));
  for(const id of s.rounds[l.id][kind].ids)assert.ok(roundAction(course,s,l,{kind,action:'answer',id,remembered:false}));
 }
 assert.ok(s.finished[l.id]);
 assert.equal(secured(l.cardIds,s.reviews),0);
 const [id]=l.cardIds;
 s.reviews[id]=answers(1,1,1);
 assert.equal(secured([...l.cardIds,id],s.reviews),1);
 assert.deepEqual(new Set(course.lessons.flatMap(l=>l.cardIds)),new Set(course.cards.map(c=>c.id)));
});
test('Dialogue speakers keep their voice across consecutive turns and listening extracts',()=>{
 const scenes=course.microtexts.filter(t=>t.dialogue);
 assert.equal(scenes.length,120);
 for(const t of scenes){
  const roles=new Map();
  for(const x of t.lines){
   assert.ok(x.role&&['max','maxine'].includes(x.voice),t.id);
   if(roles.has(x.role))assert.equal(roles.get(x.role),x.voice,t.id);
   roles.set(x.role,x.voice);
   if(x.role==='Том')assert.equal(x.voice,'max');
   if(x.role==='Анна')assert.equal(x.voice,'maxine');
  }
  assert.equal(new Set(roles.values()).size,2,t.id);
  const l=course.lessons.find(l=>l.id===t.lessonId);
  if(l.study.clip)assert.equal(l.study.passage,t.lines.slice(2).map(x=>x.lb).join(' '),t.id);
 }
});

test('Lesson counts separate scheduled streaks from mastery without counting duplicates or early practice',()=>{
 const ids=['a','b','a','c','d','e'];
 const reviews={a:answers(1),b:answers(1,1),c:answers(0),d:answers(1,1,1)};
 assert.deepEqual(cardCounts(ids,reviews),{learning:2,learned:1,total:5});
 reviews.b=nextReview(reviews.b,true,Date.parse(reviews.b.due)-1000);
 assert.deepEqual(cardCounts(ids,reviews),{learning:2,learned:1,total:5});
 reviews.b=nextReview(reviews.b,true,Date.parse(reviews.b.due));
 assert.deepEqual(cardCounts(ids,reviews),{learning:1,learned:2,total:5});
 reviews.a=answers(1,0);
 assert.deepEqual(cardCounts(ids,reviews),{learning:0,learned:2,total:5});
});
