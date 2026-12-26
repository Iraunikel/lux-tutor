import test from 'node:test';
import assert from 'node:assert/strict';
import {course} from '../content/course.mjs';
import welcome from '../src/guide-welcome.json' with {type:'json'};
import examples from '../src/recap-examples.json' with {type:'json'};
import notes from '../src/reading-notes.json' with {type:'json'};
import old from '../src/recaps.json' with {type:'json'};
import more from '../src/closing-a1.json' with {type:'json'};
import reviews from '../src/closing-reviews.json' with {type:'json'};
import b1 from '../src/closing-b1.json' with {type:'json'};
import a2 from '../src/closing-a2.json' with {type:'json'};
const cues={...old,...more,...a2,...b1,...reviews};

test('Every lesson ends with bilingual prompts and two model answers',()=>{
 for(const {id} of course.lessons){
  const rows=cues[id];
  assert.ok(rows?.length>=6,id);
  assert.equal(rows[0][0],0);
  for(const [i,[at,lb,ru,en]] of rows.entries()){
   assert.ok(i===0||at>rows[i-1][0],id);
   assert.match(ru,/\p{Script=Cyrillic}/u);
   assert.match(en,/[a-z]/i);
   assert.match(lb,/\p{L}/u);
   assert.doesNotMatch(lb+en,/\p{Script=Cyrillic}/u);
  }
  if(id!=='cours')for(const i of [1,3])assert.ok(rows[i+1][0]-rows[i][0]>5,id);
 }
});
test('Reading notes cover vocabulary and each letter group after the first lesson',()=>{
 for(const {id,blocks} of course.lessons.slice(1)){
  for(const {items} of blocks){
   if(!items?.length)continue;
   const keys=items[0].symbol?[items[0].symbol]:items.map(x=>x.lb);
   for(const k of keys)assert.ok((notes[id]?.[k]??items.find(x=>x.lb===k)?.note)?.length>20,id+' / '+k);
  }
 }
});

test('Each spoken recap response is modelled before the closing exercise',()=>{
 for(const lesson of course.lessons){
  const taught=new Set();
  const teach=text=>{
   taught.add(text.trim().toLowerCase());
   for(const sentence of text.split(/(?<=[.!?])\s+/))taught.add(sentence.trim().toLowerCase());
  };
  const extra=examples[lesson.id];
  let shown=0;
  for(const block of lesson.blocks){
   if(block.kind==='recap')break;
   if(block.items){
    for(const x of block.items)teach(x.lb);
    if(extra&&block.items.some(x=>x.lb===extra.anchor)){
     shown++;
     for(const [lb,ru] of extra.lines){
      assert.match(ru,/\p{Script=Cyrillic}/u);
      teach(lb);
     }
    }
   }
   if(block.kind==='story'){
    for(const x of course.microtexts.find(t=>t.id===block.textId).lines)teach(x.lb);
   }
   if(block.kind==='grammar')teach(lesson.structure.example);
   if(block.kind==='talk')teach(lesson.plan.response);
  }
  assert.equal(shown,extra?1:0,lesson.id);
  const rows=cues[lesson.id];
  // The first lesson follows the second answer with a teacher's comment.
  const answers=lesson.id==='cours'?[rows[3][1],rows[5][1].split('?')[0]+'?']:[rows[2][1],rows[4][1]];
  for(const answer of answers)assert.ok(taught.has(answer.toLowerCase()),lesson.id+' / '+answer);
 }
});

import reviewTimes from '../src/reviews-timings.json' with {type:'json'};
import b1Times from '../src/b1-timings.json' with {type:'json'};
import a2Times from '../src/a2-timings.json' with {type:'json'};
import a1Times from '../src/recap-timings.json' with {type:'json'};
const timings={...a1Times,...a2Times,...b1Times,...reviewTimes};
test('Karaoke follows every recap word and leaves both answer pauses silent',()=>{
 assert.deepEqual(Object.keys(timings).sort(),course.lessons.map(l=>l.id).sort());
 for(const {id} of course.lessons){
  const {duration,lines}=timings[id],pauses=[];
  assert.equal(lines.length,cues[id].length,id);
  for(const [i,{words,stops}] of lines.entries()){
   const [start,lb]=cues[id][i],end=cues[id][i+1]?.[0]??duration;
   assert.equal(words.length,lb.split(/\s+/).length,id);
   assert.equal(stops.length,words.length,id);
   for(const [j,t] of words.entries()){
    assert.ok(t>=(stops[j-1]??start)&&t<stops[j]&&stops[j]<=end,[id,i,j,t,stops[j],end].join(' '));
   }
   if(end-stops.at(-1)>3)pauses.push(i);
  }
  assert.deepEqual(pauses,id==='cours'?[2,4]:[1,3],id);
 }
 const {words,stops}=timings.cours.lines[1];
 assert.equal(cues.cours[1][1].split(' ')[words.findIndex((t,j)=>t<=8&&stops[j]>8)],'heescht');
});

test('The phrase guide introduces its first examples in order with timed bilingual captions',()=>{
 const first=course.lessons.find(l=>l.id==='cours').blocks.find(b=>b.items?.length).items;
 assert.deepEqual([first[0].lb,first[0].ru],['Wat heescht dat?','Что это означает?']);
 const start=welcome.cues.findIndex(c=>c[0]===first[0].lb);
 assert.ok(welcome.cues.slice(0,start).some(c=>c[0].includes('sechs Kapitelen')));
 assert.deepEqual(welcome.cues.slice(start,start+3).map(c=>c[0]),first.map(x=>x.lb));
 assert.equal(welcome.cues.length,welcome.timings.length);
 let last=0;
 for(const [i,[lb,ru,en]] of welcome.cues.entries()){
  const {start,end,words,stops}=welcome.timings[i];
  assert.ok(lb&&ru&&en);
  assert.ok(last<=start&&start<end&&end<=welcome.duration);
  assert.equal(words.length,lb.split(/\s+/).length);
  assert.equal(stops.length,words.length);
  words.forEach((t,j)=>assert.ok(t>=(stops[j-1]??start)&&t<stops[j]&&stops[j]<=end,lb));
  last=end;
 }
});
