import ipa from '../src/letter-ipa.json' with {type:'json'};
import test from 'node:test';
import assert from 'node:assert/strict';
import {course} from '../content/course.mjs';
import {blockCards} from '../server/sequence.mjs';

const words=s=>s.toLowerCase().match(/\p{L}+/gu)||[];
test('A beginner encounters the words needed for the assigned tasks before recall',()=>{
 const known=new Set(),teach=s=>words(s).forEach(w=>known.add(w));
 const check=(s,where)=>assert.deepEqual(words(s).filter(w=>!known.has(w)),[],where+' — '+s);
 let level;
 for(const l of course.lessons){
  // Each level has its own entry point. The page 5 practice is optional.
  if(l.level!==level||l.id==='moien')known.clear();
  level=l.level;
  const g=course.grammar.find(x=>x.lessonIds.includes(l.id));
  for(const b of l.blocks){
   if(b.items){
    if(b.kind==='words')assert.ok(b.note,l.id+' '+b.title);
    for(const i of b.items){
     teach(i.lb);
     const c=course.cards.find(x=>x.id===i.cardId);
     assert.equal(c.ru,i.ru);
     assert.equal(c.lb.toLowerCase(),i.lb.toLowerCase());
    }
   }
   if(b.kind==='spell')check('tee o emm i a ell jott',l.id);
   if(b.kind==='grammar'){
    const t=l.structure;
    if(!l.study.clip)teach([t.example,t.meaning,t.method].join(' '));
    else teach(g.rule);
    // The worked examples are in the main lesson, the reference tables are collapsed.
    for(const [index,q] of g.checks.entries()){
     assert.equal(q.prompt.split('___').length,2,l.id);
     assert.equal(q.options.filter(x=>x===q.answer).length,1,l.id);
     const example=q.prompt.replace('___',q.answer);
     if(l.study.clip)assert.ok(g.examples.includes(example),l.id);
     teach(example);teach(q.explanation);
     const card=course.cards.find(c=>c.id==='grammar:'+g.id+':'+index);
     assert.equal(card.lb,q.answer);assert.equal(card.ru,q.prompt);
    }
    for(const q of g.checks){
     assert.ok(q.task&&q.explanation,l.id);
     check(q.prompt,l.id);
     for(const option of q.options){
      check(option,l.id);
     }
    }
   }
   if(b.kind==='story'){
    const t=course.microtexts.find(x=>x.id===b.textId);
    assert.ok(t.note&&t.gloss&&t.lines[t.evidence]);
    if(t.lines.some(line=>line.role))assert.ok(t.lines.every(line=>line.role));
    teach(t.note);for(const line of t.lines){assert.ok(line.ru);teach(line.lb)}
    check(t.options.join(' '),t.id);
   }
   if(b.kind==='lab'){
    const s=l.study;
    assert.ok(s.note&&s.passage&&s.translation);
    assert.ok(l.blocks.some(x=>x.items?.some(i=>i.lb===s.sample)),l.id);
    teach(s.note);
    if(s.clip){
     const t=course.microtexts.find(x=>x.lessonId===l.id);
     assert.equal(t.lines.slice(2,4).map(x=>x.lb).join(' '),s.passage,l.id);
     assert.equal(t.lines[3].lb,s.options[0],l.id);
    }
    check(s.passage,l.id);check(s.options.join(' '),l.id);
   }
   if(b.kind==='talk')check(l.plan.response,l.id);
  }
  for(const task of l.homework){
   const answer=course.cards.find(c=>c.id===task.id).lb;
   check(answer,l.id+' homework');if(task.line)check(task.line,l.id+' context');
  }
 }
});
test('Every review prompt is reachable and synonymous phrases have a distinguishing cue',()=>{
 const taught=new Set(course.lessons.flatMap(l=>l.blocks.flatMap(b=>blockCards(course,l,b))));
 assert.deepEqual(taught,new Set(course.cards.map(c=>c.id)));
 for(const cards of Object.values(Object.groupBy(course.cards,c=>c.ru))){
  if(cards.length>1&&!cards.some(c=>c.lb==='Äddi!')){
   assert.ok(cards.every(x=>x.task));assert.equal(new Set(cards.map(x=>x.task)).size,cards.length);
  }
 }
 const bye=course.microtexts.find(x=>x.id==='goodbye');
 assert.equal(bye.lines[bye.evidence].role,'Анна');
 assert.match(bye.question,/Anna/);assert.ok(bye.lines[bye.evidence].lb.includes(bye.options[bye.answer]));
});

test('All lesson introductions pair Luxembourgish speech with timed bilingual subtitles and a grammar explanation',()=>{
 const firstLines=new Set();
 for(const l of course.lessons){
  assert.ok(l.introduction.length>=12);
  assert.equal(l.timeline.length,l.introduction.length);
  assert.equal(l.timeline[0].start,0);
  assert.ok(l.timeline.at(-1).end>117&&l.timeline.at(-1).end<=121);
  for(const [i,t] of l.timeline.entries()){
   assert.equal(t.words.length,l.introduction[i][0].split(/\s+/).length);
   assert.ok(t.words[0]>=t.start&&t.words.at(-1)<=t.end&&t.end<=(l.timeline[i+1]?.start??121),l.id+' '+i);
   assert.deepEqual(t.words,t.words.toSorted((a,b)=>a-b));
   assert.equal(t.stops.length,t.words.length);
   for(const [j,end] of t.stops.entries()){
    assert.ok(end>=t.words[j]&&end<=(t.words[j+1]??t.end),l.id+' '+i+' '+j);
   }
   assert.equal(!!t.prompt,t.respond,l.id+' '+i);
   if(t.prompt)assert.ok(l.timeline[i+1].start-t.end>1.3,l.id+' '+i);
   assert.ok(t.words[0]-t.start<.35,l.id+' '+i);
  }
  for(const v of l.paradigms){assert.equal(v.rows.length,7);assert.ok(v.rows.some(r=>r.active)&&v.rows.some(r=>!r.active))}
  assert.ok(l.paradigms.length||l.structure.forms.some(row=>row[3]));
  firstLines.add(l.introduction[0][0]);
  for(const [lb,ru,en] of l.introduction){
   assert.match(en,/[a-zA-Z]/);assert.doesNotMatch(en,/\p{Script=Cyrillic}/u);
   assert.ok(lb.length>20&&lb.length<=1000);
   assert.doesNotMatch(lb,/\p{Script=Cyrillic}/u);
   assert.match(ru,/\p{Script=Cyrillic}/u);
  }
  const g=l.structure;
  assert.ok(g.title&&g.meaning&&g.example&&g.translation&&g.method,l.id);
  assert.ok(g.forms.filter(x=>!x[3]).length>=3,l.id);
  for(const row of g.forms)assert.ok(row[0]&&row[1]&&row[2]);
 }
 assert.equal(firstLines.size,course.lessons.length);
 const be=course.lessons.find(l=>l.id==='overview1').structure;
 assert.match(be.meaning,/to be/);
 for(const form of ['ech sinn','du bass','ass','Dir sidd'])assert.ok(be.forms.some(x=>x[1].includes(form)&&!x[3]));
});

test('IPA covers only A–Z and remains separate from the names used in dictation',()=>{
 assert.deepEqual(Object.keys(ipa),course.alphabet.map(([letter])=>letter));
 assert.deepEqual([ipa.A,ipa.B,ipa.C,ipa.D,ipa.H,ipa.Y],['aː','beː','tseː','deː','haː','igrek']);
 const items=course.lessons.find(l=>l.id==='alphabet').blocks.filter(b=>b.kind==='letters').flatMap(b=>b.items);
 for(const [letter,name] of course.alphabet){
  assert.ok(ipa[letter]);
  assert.equal(items.find(x=>x.symbol===letter).lb,name);
  assert.equal(course.cards.find(c=>c.id==='letter:'+letter).lb,name);
  assert.doesNotMatch(name,/[ːʰɛɔɑ\[\]]/u);
 }
});
