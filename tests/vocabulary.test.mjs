import test from 'node:test';
import assert from 'node:assert/strict';
import {course} from '../content/course.mjs';
import {markBlock} from '../server/sequence.mjs';
import {vocabulary,searchKey,needsReview,dailyCards} from '../content/vocabulary.mjs';

const lesson=id=>course.lessons.find(l=>l.id===id);
test('The personal dictionary never falls back to unseen course cards',()=>{
 const state={reviews:{},lessonId:'moien',bookmarks:{moien:1}};
 const fresh=vocabulary(course,state);
 assert.equal(fresh.mine.length,0);
 assert.equal(fresh.all.length,course.cards.filter(c=>c.kind==='phrase').length);
 assert.ok(fresh.all.some(e=>e.lesson.level==='B1'));
 markBlock(course,state,lesson('moien'),1);
 const first=vocabulary(course,state).mine;
 assert.deepEqual(first.map(e=>e.card.lb),['Moien!','Gudde Moien!','Gudde Mëtteg!']);
 state.reviews['moien:3']={lastRecall:false};
 state.recognized={'moien:4':true};
 assert.equal(vocabulary(course,state).mine.length,5);
 assert.equal(vocabulary(course,{reviews:{}}).mine.length,0);
});
test('Repeated phrases point back to the studied lesson and occur once',()=>{
 const state={lessonId:'moien',reviews:{}};
 markBlock(course,state,lesson('moien'),4);
 const tom=vocabulary(course,state).mine.find(e=>e.card.id==='feeling:1');
 assert.equal(tom.lesson.id,'moien');
 assert.equal(tom.step,4);
 const second=lesson('feeling');
 const step=second.blocks.findIndex(b=>b.items?.some(i=>i.cardId==='feeling:1'));
 assert.ok(step>0);
 markBlock(course,state,second,step);
 const occurrences=vocabulary(course,state).mine.filter(e=>e.card.id==='feeling:1');
 assert.equal(occurrences.length,1);
 assert.deepEqual(occurrences[0].places.map(x=>x.lesson.id),['moien','feeling']);
});
test('Dictionary search accepts omitted accents but preserves the displayed text',()=>{
 for(const [a,b] of [['Bäckerei','backerei'],['Wéi geet et?','wei geet et'],['d’Schoul',"D'Schoul"],['Моё','мое']])assert.equal(searchKey(a),searchKey(b));
});
test('Daily review keeps overdue cards ahead of new items without early repeats',()=>{
 const cards=course.cards.slice(0,20);
 const reviews={[cards[1].id]:{due:'2026-02-02'},[cards[4].id]:{due:'2026-02-01'},[cards[0].id]:{due:'2026-02-06'}};
 const now=Date.parse('2026-02-03');
 const ids=dailyCards(cards,reviews,now).map(c=>c.id);
 assert.deepEqual(ids.slice(0,2),[cards[4].id,cards[1].id]);
 assert.ok(ids.length<=10&&!ids.includes(cards[0].id));
 assert.equal(needsReview(reviews[cards[0].id],now),false);
 assert.equal(needsReview(reviews[cards[4].id],now),true);
 assert.equal(needsReview({lastRecall:false},now),true);
 assert.equal(needsReview(undefined,now),false);
});
