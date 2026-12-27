import test from 'node:test';
import assert from 'node:assert/strict';
import {course} from '../content/course.mjs';
import {checkWriting} from '../content/homework.mjs';

test('All 645 prompts point to different taught cards within their lesson',()=>{
 const cards=new Map(course.cards.map(c=>[c.id,c]));
 assert.equal(course.lessons.length,129);
 for(const l of course.lessons){
  const tasks=l.homework;
  assert.equal(tasks.length,5,l.id);
  assert.equal(new Set(tasks.map(t=>t.id)).size,5,l.id);
  assert.deepEqual(tasks.slice(0,4).map(t=>t.kind),['write','gap','write','gap']);
  for(const t of tasks){
   const card=cards.get(t.id);
   assert.ok(t.cue&&card&&l.cardIds.includes(t.id),l.id);
   assert.ok(!card.lb.includes('…')&&checkWriting(card.lb,card.lb).ok,l.id);
   assert.ok(!checkWriting(card.lb,'').ok);
   if(t.kind==='gap')assert.ok(t.line.includes('___')&&t.explanation&&t.line===card.ru,l.id);
   if(['story','reply'].includes(t.kind))assert.ok(course.microtexts.some(m=>m.lessonId===l.id&&m.lines.some((x,i)=>m.lines[i-1]?.lb===t.line&&t.lineRu&&m.lines[i-1].ru===t.lineRu&&x.ru===t.cue&&x.lb.toLowerCase()===card.lb.toLowerCase())),l.id);
  }
 }
});
test('Written comparison is tolerant of typography but requires the right words, order and accents',()=>{
 for(const [key,answer] of [['Moien!','  moien '],['Ech sinn d’Anna.',"Ech  sinn d'Anna!"],['Äddi!','A\u0308ddi'],['Wéi geet et?','wéi geet et']])assert.ok(checkWriting(key,answer).ok);
 for(const [key,answer] of [['Moien!','Moie'],['Gudden','Gudde'],['Äddi!','Addi'],['Wéi geet et?','Wéi et geet?'],['Wéi geet et?','Wéi et?'],['Gudde Moien!','Gudde Moien an Äddi'],['E-Mail','E Mail']])assert.ok(!checkWriting(key,answer).ok);
 assert.match(checkWriting('Äddi!','Addi').hint,/гласными/);
 assert.match(checkWriting('Wéi geet et?','Wéi et geet?').hint,/порядок/);
});

test('Distinguish a lower-case L from a capital i in Iech before scoring an attempt',()=>{
 for(const expected of ['Iech','An Iech?','Wéi geet et Iech?']){
  for(const first of ['I','i'])assert.equal(checkWriting(expected,expected.replace('Iech',first+'ech')).ok,true);
  for(const first of ['l','L']){
   const result=checkWriting(expected,expected.replace('Iech',first+'ech'));
   assert.equal(result.ok,false);
   assert.equal(result.retry,true);
   assert.match(result.hint,/буква L/);
  }
 }
 assert.ok(!checkWriting('An Iech?','An ech?').retry);
 assert.ok(!checkWriting('Wéi geet et Iech?','Wéi geet lech?').retry);
});

test('Wéi geet et? introduces both forms of address and the meaning of ganz before listening',()=>{
 const lesson=course.lessons.find(l=>l.id==='feeling');
 const before=lesson.blocks.slice(0,lesson.blocks.findIndex(b=>b.kind==='story'));
 const forms=new Set(before.flatMap(b=>b.items?.map(i=>i.lb)??[]));
 const story=course.microtexts.find(t=>t.id==='how-are-you');
 assert.deepEqual(story.options,['Wéi geet et Iech?','Wéi geet et dir?']);
 assert.ok(story.options.every(q=>forms.has(q)));
 assert.doesNotMatch(story.note,/\bhim\b/);
 assert.ok(before.some(b=>b.note?.includes('ganz («очень»)')));
 assert.ok(forms.has('An Iech?')&&forms.has('An dir?'));
});

test('The exhibition conversation uses two voices and matches the review model',()=>{
 const {plan}=course.lessons.find(l=>l.id==='feeling');
 assert.deepEqual(plan.roles.map(x=>x.voice),['max','maxine']);
 assert.equal(plan.roles.map(x=>x.lb).join(' '),plan.response);
 assert.equal(plan.roles.map(x=>x.ru).join(' '),plan.translation);
});
