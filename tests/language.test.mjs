import test from 'node:test';
import assert from 'node:assert/strict';
import {course} from '../content/course.mjs';
import en from '../src/english.json' with {type:'json'};
import notes from '../src/reading-notes.json' with {type:'json'};
import examples from '../src/recap-examples.json' with {type:'json'};
import welcome from '../src/guide-welcome.json' with {type:'json'};
import endings from '../src/recaps.json' with {type:'json'};
import reviews from '../src/closing-reviews.json' with {type:'json'};
import b1 from '../src/closing-b1.json' with {type:'json'};
import a2 from '../src/closing-a2.json' with {type:'json'};
import more from '../src/closing-a1.json' with {type:'json'};

test('English covers course instructions, notes and translations without rewriting Luxembourgish text',()=>{
 const check=x=>{
  if(x&&typeof x==='object'){
   for(const [key,value] of Object.entries(x))if(key!=='introduction')check(value);
  }else if(typeof x==='string'&&/[а-яё]/i.test(x)){
   const result=en[x.trim()];
   assert.ok(result?.trim(),x);
   assert.doesNotMatch(result,/[а-яё]|QZX|⁇/i);
  }
 };
 check([course,notes,examples]);
 for(const key of Object.keys(en))assert.match(key,/[а-яё]/i);
});
test('Different prompts in one exercise stay distinct in English',()=>{
 for(const lesson of course.lessons)for(const {items} of lesson.blocks){
  if(!items)continue;
  const ru=items.map(x=>x.ru);
  assert.equal(new Set(ru.map(x=>en[x]??x)).size,new Set(ru).size,lesson.id);
 }
});
test('Welcome, introductions and closing recordings all have English and Russian captions',()=>{
 const captions=[...welcome.cues,...course.lessons.flatMap(l=>l.introduction),
 ...Object.values({...endings,...more,...a2,...b1,...reviews}).flatMap(rows=>rows.map(row=>row.slice(1)))];
 for(const [lb,ru,english] of captions)assert.ok(lb&&ru?.trim()&&english?.trim(),lb);
});

test('All literal interface translations have an English entry', async()=>{
 const {readdirSync,readFileSync}=await import('node:fs');
 const {default:ts}=await import('typescript');
 const dir=new URL('../src/',import.meta.url);
 for(const name of readdirSync(dir).filter(x=>/\.tsx?$/.test(x))){
  const tree=ts.createSourceFile(name,readFileSync(new URL(name,dir),'utf8'),ts.ScriptTarget.Latest,true);
  function visit(n){
   if(ts.isCallExpression(n)&&n.expression.getText(tree)==='tr'&&ts.isStringLiteral(n.arguments[0])){
    const key=n.arguments[0].text.trim();
    assert.ok(en[key]?.trim(),name+' · '+key);
   }
   ts.forEachChild(n,visit);
  }
  visit(tree);
 }
});
