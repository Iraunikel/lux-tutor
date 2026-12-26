import units from './units/lessons.json' with {type:'json'};
import audio from './units/audio.json' with {type:'json'};
import {addParadigms} from './paradigms.mjs';

// Each unit starts with a two-turn exchange and four related variations.
// Keep the original dialogue intact for shadowing, listening and recall.
export function extendCourse({lessons,roadmap,grammar,microtexts,inll,batch=units,timings=audio,level='A1'}){
 for(const u of batch){
  const {id,title,subtitle,chapter,pages,topic,task,rule,scene,items,question,gloss,options,evidence}=u;
  const url=u.textbook?.[0]?.source||inll+'/kapitel-'+chapter+'/';
  const provenance={source:'Schwätzt Dir Lëtzebuergesch? '+level+' · '+pages,url,license:'Original teaching material, linked reference',verification:'Адаптация по темам INLL'};
  const phrases=items.map(({lb,ru,note})=>({lb,ru,note,term:lb,provenance}));
  const [a,b,c,d,e,f,g,h]=phrases;
  const parts=u.reply.map(i=>phrases[i]);
  const response=parts.map(x=>x.lb).join(' '),translation=parts.map(x=>x.ru).join(' ');
  const model=items.filter(x=>x.gap);
  const checks=model.map(x=>({task:x.ru,prompt:x.prompt,answer:x.gap,options:model.map(y=>y.gap),hint:rule,explanation:x.lb+' — '+x.note}));
  const examples=[...new Set([...model,items[0],items[1],items[2],items[3]])];
  if(u.grammarRef)grammar.find(g=>g.lessonIds.includes(u.grammarRef)).lessonIds.push(id);
  else grammar.push({id:level.toLowerCase()+'-'+id,lessonIds:[id],title:topic,source:provenance.source,rule,detail:rule,checks,
    examples:examples.map(x=>x.lb),translations:examples.map(x=>x.ru)});
  const lines=phrases.slice(0,4).map(({lb,ru},i)=>({lb,ru,role:u.roles?.[i]??(i%2?'Б':'А')}));
  const textId='dialogue-'+id;
  microtexts.push({id:textId,lessonId:id,level,title:scene,lines,question,gloss,options,answer:0,evidence,
    note:u.prep||'Прочитайте обе роли. Обратите внимание, на какой из двух вопросов отвечает каждая реплика.',source:{...provenance,status:'Авторский диалог'}});
  const study={inllTrack:u.inllTrack,listenFor:u.listenFor,scene:subtitle,model:response,meaning:translation,task,track:0,clip:id+'-listen',focus:'Послушайте второй обмен репликами. Затем восстановите ответ целиком.',
    extension:!u.llo?'':'В дополнительном уроке LLO найдите одну знакомую конструкцию по теме «'+topic+'». Произнесите с ней свою фразу и вернитесь к диалогу.',
    question:'Wat ass d’Äntwert?',translation:'Какой ответ прозвучал в записи?',note:'Äntwert — «ответ». Выберите именно услышанную фразу, даже если на вопрос можно ответить по-разному.',
    passage:c.lb+' '+d.lb,sample:d.lb,options:[d.lb,b.lb,f.lb],explanation:d.lb+' — '+d.ru+' '+d.note};
  const blocks=[{kind:'start',title:'Вступление и план'},
   {kind:'words',title:u.first,items:[a,b],note:u.grammarRef?'Вспомните первую ситуацию. Задайте вопрос и ответьте за собеседника.':'Сначала задайте вопрос, потом ответьте за собеседника. '+u.rule.split('. ')[0].replace(/[.]$/,'')+'.'},
   {kind:'words',title:u.second,items:[c,d],note:u.grammarRef?'Теперь другая ситуация. Прослушайте вопрос и ответьте по памяти.':'Продолжите разговор «'+scene+'». Сначала прослушайте обе реплики, затем произнесите ответ по памяти.'},
   {kind:'words',title:u.more,items:[e,f,g,h],note:u.grammarRef?'Вспомните правило и проверьте, как оно работает в каждой фразе.':'В этих примерах меняются детали ситуации. Сравните их с первыми четырьмя репликами.'},
   {kind:'grammar',title:'Грамматика'},{kind:'story',title:scene,textId},{kind:'lab',title:'Практика на слух'},
   {kind:'talk',title:'Ваш разговор'},{kind:'recap',title:'Повторение урока'},{kind:'mix',title:u.reviewPages?'Widderhuelung · '+u.reviewPages:'Общее повторение'},{kind:'end',title:'Итоги и следующий урок'}];
  const lesson={reviewPages:u.reviewPages,reviewChapters:u.reviewChapters,id,title,subtitle,chapter,pages,goal:task,minutes:level==='B1'?25:18,tag:topic,intro:scene,...timings[id],...(level!=='A1'?{level,textbook:u.textbook}:{}),phrases,blocks,study,
    sources:[{title:'INLL · '+(u.reviewPages?u.title:'Kapitel '+chapter)+', стр. '+pages,url},...u.llo?[{title:'LLO · '+u.llo[1],url:'https://llo.lu/en/learn/lessons/'+u.llo[0]}]:[]],
    plan:{title:topic,vocabulary:[u.first,u.second,u.more].join(' · '),grammar:rule,response,translation},
    structure:{title:topic,meaning:rule,example:model[0].lb,translation:model[0].ru,method:model[1].note,
      forms:examples.map(x=>[x.gap||'Контекст',x.lb,x.ru])},
    listen:{text:study.passage},guided:{tokens:response.split(' ').reverse(),answer:response},
    speaking:{expected:response,instruction:task},transfer:{instruction:task,model:response},takeaway:rule};
  addParadigms(lesson,u.focus.split(',').map(p=>{const [verb,active]=p.split(':');return [verb,active,'Сравните выделенные формы с примерами выше. В таблице приведена полная форма глагола.']}));
  lessons.push(lesson);
  roadmap.find(ch=>ch.chapter===chapter).topics.push([id,title,pages]);
 }
}
