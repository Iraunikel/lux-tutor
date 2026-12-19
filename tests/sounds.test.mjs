import test from 'node:test';
import assert from 'node:assert/strict';
import {course} from '../content/course.mjs';
import {soundRows} from '../content/sound-index.mjs';
import {normalize,recording,parts,sourceName,spelling} from '../src/pronunciation.ts';
import data from '../src/pronunciation.json' with {type:'json'};

test('Only matching LOD recordings are labelled as full matches',()=>{
 for(const [key,r] of Object.entries(data)){
  assert.match(r.url,/^https:\/\/lod\.lu\/uploads\/(examples\/)?AAC\//);
  if(r.ogg)assert.equal(r.ogg,r.url.replace('/AAC/','/OGG/').replace('.m4a','.ogg'));
  const spoken=normalize(r.spoken).replace(/\b6\b/g,'sechsten');
  if(r.context||r.variant)assert.ok(spoken.includes(key),key);
  else assert.equal(normalize(r.spoken.split(', ')[0]),key==='merci gläichfalls'?'merci':key);
  if(sourceName(key)==='Запись LOD')assert.equal(normalize(r.spoken),key);
 }
 assert.equal(recording('Ech komme vu Lëtzebuerg.').id,'LETZEBUERG1');
 assert.equal(recording('Wéi?').id,'WEI3');
 assert.equal(recording('null').id,'NULL2');
 assert.equal(recording('Mee').id,'MEE1');
 assert.equal(recording('ass').context,true);
 assert.match(sourceName('Schreift!'),/^Пример LOD/);
 assert.equal(recording('Kräizt un!'),undefined);
 assert.equal(recording('ledig'),undefined);
 assert.equal(recording('constructor'),undefined);
 assert.equal(spelling('T – O – M'),'TOM');
 assert.equal(spelling('Tom'),'');
 assert.ok(parts('Kënnt Dir mir hëllefen?').some(x=>x.e.id==='HELLEFEN1'));
});

test('Audio index includes each chapter, every flashcard, dialogue and lecture',()=>{
 const rows=soundRows(course);
 for(const l of course.lessons){
  const block=rows.filter(x=>x.lesson===l.id),has=text=>block.some(x=>x.text===text);
  for(const x of course.cards.filter(c=>c.lessonId===l.id))assert.ok(has(x.lb),x.lb);
  for(const t of course.microtexts.filter(t=>t.lessonId===l.id))for(const x of t.lines)assert.ok(has(x.lb),x.lb);
  for(const [x] of l.introduction)assert.ok(has(x),x);
 }
 assert.equal(rows.filter(x=>x.letter).length,26);
});
