import test from 'node:test';
import assert from 'node:assert/strict';
import {course} from '../content/course.mjs';
import {markBlock,requiredSteps} from '../server/sequence.mjs';
import {memory,chooseSession,available,exercises} from '../content/training.mjs';
import {nextReview} from '../server/language.mjs';
const answers=(...a)=>a.reduce((r,ok)=>nextReview(r,!!ok),null);
test('Mastery requires three independent recalls. A miss breaks the streak and three misses since mastery mark a weak item',()=>{
 assert.equal(memory(answers(1,1,0,1,1)).level,'learning');
 assert.equal(memory(answers(0,1,0,1,0)).level,'weak');
 assert.equal(memory(answers(0,0,0,1,1)).level,'weak');
 assert.equal(memory(answers(0,0,0,1,1,1)).level,'learned');
 assert.equal(memory(answers(0,0,0,1,1,1,0)).level,'learning');
 assert.equal(answers(0,0,0,1,1,1,0).lapses,4);
 assert.equal(memory({reviews:6,lapses:1,lastRecall:true}).streak,1);
 assert.equal(memory({reviews:3,lapses:0,lastRecall:true}).level,'learned');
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
test('Weak and maintenance slots coexist. Small sets do not repeat adjacent prompts',()=>{
 const items=course.cards.slice(0,50);const [weak,learned]=items.map(x=>x.id);
 const reviews={[weak]:answers(0,0,0),[learned]:answers(1,1,1)};
 const chosen=chooseSession(items,reviews,()=>.5);
 assert.equal(chosen.length,10);assert.ok(chosen.includes(weak)&&chosen.includes(learned));
 assert.deepEqual(chooseSession([],reviews),[]);
 const small=chooseSession(items.slice(0,3),reviews);assert.equal(small[3],weak);assert.ok(small.every((x,i)=>x!==small[i+1]));
});
