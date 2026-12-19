import {exercises} from './training.mjs';
export function soundRows(c){
const result=[];
const cards=[...c.cards,...exercises(c)];
for(const l of c.lessons){
 const add=(category,...texts)=>{for(const t of texts)if(t?.trim()&&!/[а-яё]/i.test(t))result.push({lesson:l.id,category,text:t.trim()})};
 for(const item of cards.filter(x=>x.lessonId===l.id)){if(/^letter:[A-Z]$/.test(item.id))result.push({lesson:l.id,category:'INLL',text:item.lb,letter:item.id.slice(-1)});else add(item.kind==='grammar'?'форма':'карточка',item.lb)}
 add('лексика',...l.phrases.map(x=>x.lb),...l.blocks.flatMap(b=>b.kind==='letters'?[]:b.items?.map(i=>i.lb)||[]));
 add('пример',l.structure.example,l.plan.response,...c.grammar.filter(g=>g.lessonIds.includes(l.id)).flatMap(g=>g.examples));
 for(const t of c.microtexts.filter(t=>t.lessonId===l.id)){
 add('диалог',...t.lines.map(x=>x.lb));add('текст целиком',t.lines.map(x=>x.lb).join(' '));add('вопрос',t.question,...t.options)}
 add('аудирование',l.study.question,l.study.passage,l.study.sample,...l.study.options);
 for(const p of l.paradigms) add('таблица',p.verb,...p.rows.flatMap(x=>[x.present,x.past]));
 for(const row of l.structure.forms)for(const part of row[1].split(/ ?(?:→|\/) ?/))add('таблица',part);
 for(const g of c.grammar.filter(g=>g.lessonIds.includes(l.id)))add('упражнение',...g.checks.map(x=>x.prompt.replace(/_+/,x.answer)));
 add('вступление',...l.introduction.map(i=>i[0]));
}
return result;
}
