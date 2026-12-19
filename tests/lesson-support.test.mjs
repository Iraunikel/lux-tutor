import test from 'node:test';
import assert from 'node:assert/strict';
import {course} from '../content/course.mjs';
import notes from '../src/reading-notes.json' with {type:'json'};
import cues from '../src/recaps.json' with {type:'json'};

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
   for(const k of keys)assert.ok(notes[id]?.[k]?.length>20,id+' / '+k);
  }
 }
});
