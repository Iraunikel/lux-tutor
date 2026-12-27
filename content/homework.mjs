// Each exercise reuses an existing lesson card, including its review history.
// The cue is a situation or translation, never a choice between visible answers.
const openings={
 numbers:'Запишите ноль словом.',
 seasons:'Весна. Напишите вместе с артиклем.',
 cours:'На доске незнакомое слово. Спросите, что оно означает.',
 moien:'Вы встретили соседку в лифте. Поздоровайтесь одним словом, без указания времени суток.',
 feeling:'Спросите у преподавателя, как у него дела. Обратитесь на «Вы».',
 name:'Спросите нового знакомого, как его зовут. Обратитесь на «Вы» с глаголом «зваться».',
 alphabet:'Напишите, как по-люксембургски называется буква B.',
 who:'Вам показывают человека на фотографии. Спросите, кто это.',
 origin:'На первой встрече спросите собеседника на «Вы», откуда он родом.',
 languages:'Уточните у нового коллеги на «Вы», на каких языках он говорит.',
 school:'Предложите новому знакомому перейти на «ты». Начните с «Давай».',
 phone:'Заполняете анкету вместе с клиентом. Спросите на «Вы» его номер телефона.',
 birthday:'Спросите собеседника на «Вы», когда у него день рождения.',
 address:'Узнайте, где живёт собеседник. Обратитесь на «Вы».',
 email:'Вы записываете контакты клиента. Спросите на «Вы» адрес электронной почты.',
 family:'Уточните семейное положение. Спросите на «Вы», состоит ли человек в браке.',
 citizen:'Представьте, что вы за стойкой приёма. Спросите посетителя, как можете ему помочь.',
 work:'Вы знакомитесь на курсах. Спросите собеседника на «Вы», кем он работает.',
 clock:'Ваш телефон разрядился. Спросите, который час.',
 vacancy:'Вы звоните по объявлению. Спросите, свободна ли ещё вакансия.',
 market:'В магазине вы ищете молоко. Спросите, где оно.',
 fruit:'Вы продаёте фрукты. Вежливо спросите покупателя, чего бы он хотел.',
 restaurant:'Вы встречаете гостей ресторана. Спросите, бронировали ли они столик.',
 doctor:'Вы в регистратуре. Спросите посетителя, что вы можете для него сделать.'
};
export function writingTasks(course,l){
 const cards=l.cardIds.map(id=>course.cards.find(c=>c.id===id));
 const words=cards.filter(c=>c.kind!=='grammar');
 const grammar=course.grammar.find(g=>g.lessonIds.includes(l.id));
 const story=course.microtexts.find(t=>t.lessonId===l.id);
 const cues={
  moien:'Попрощайтесь одним словом из урока, которое начинается с Ä.',
  name:'Имя, в отличие от фамилии. Напишите вместе с артиклем.',
  alphabet:'Напишите название буквы C.',
  phone:'Номер мобильного телефона. Напишите вместе с артиклем.',
  seasons:'Осень. Напишите вместе с артиклем.',
  numbers:'Запишите число 7 словом.',
  birthday:'Мне тридцать лет. Используйте глагол «иметь».'
 };
 const write=(c,cue)=>({id:c.id,kind:'write',cue:cue||c.ru,note:cue?undefined:c.task});
 const gap=i=>{
  const q=grammar.checks[i];
  return {id:'grammar:'+grammar.id+':'+i,kind:'gap',cue:q.task,line:q.prompt,explanation:q.explanation};
 };
 const lead=words[l.id==='alphabet'?1:0];
 const other=words[l.id==='moien'?5:l.id==='numbers'?7:2];
 const tasks=[write(lead,openings[l.id]),gap(0),write(other,cues[l.id]),gap(1)];
 const turn=story.lines.findIndex((line,i)=>i>0&&(!story.dialogue||story.lines[i-1].role!==line.role)
  &&!tasks.some(t=>cards.find(c=>c.id===t.id).lb===line.lb)&&line.lb!=='T, O, M.');
 if(turn<1)throw Error('Missing written exchange in '+l.id);
 const line=story.lines[turn];
 const c=cards.find(c=>c.lb.toLowerCase()===line.lb.toLowerCase());
 tasks.push({id:c.id,kind:story.dialogue?'reply':'story',line:story.lines[turn-1].lb,lineRu:story.lines[turn-1].ru,cue:line.ru,note:c.task});
 if(new Set(tasks.map(t=>t.id)).size!==5||tasks.some(t=>!l.cardIds.includes(t.id)))throw Error('Invalid homework in '+l.id);
 return tasks;
}

// No fuzzy matching: a different ending, word order or diacritic matters.
const clean=s=>s.normalize('NFC').replace(/[’‘ʼ]/g,"'").replace(/[‑‐]/g,'-')
 .replace(/[.,!?;:…«»"“”„]/g,' ').replace(/\s+/gu,' ').trim();
const fold=s=>clean(s).toLocaleLowerCase('lb');
const unaccent=s=>s.normalize('NFD').replace(/\p{M}/gu,'');
export function checkWriting(expected,actual){
 const key=fold(expected),given=fold(actual);
 if(key===given)return {ok:true,hint:clean(expected)===clean(actual)?'Верно.':'Верно. Обратите внимание на заглавные буквы в образце.'};
 if(!given)return {ok:false,hint:'Вспомните ответ и запишите его целиком.'};
 if(['gudde','gudden','de','den','mäi','mäin','kee','keen'].includes(key)&&(key===given+'n'||given===key+'n'))return {ok:false,hint:'Проверьте конечную n. Посмотрите, с какого звука начинается следующее слово.'};
 if(unaccent(key)===unaccent(given))return {ok:false,hint:'Сверьте знаки над гласными. Они важны для написания.'};
 // The capital I in Iech can look identical to a lowercase L in a sans-serif font.
 if(/\blech\b/u.test(given)&&given.replace(/\blech\b/gu,'iech')===key)
  return {ok:false,retry:true,hint:'В начале слова Iech нужна буква i. Сейчас там буква L. Исправьте её и проверьте ещё раз. Попытка не засчитана.'};
 const a=key.split(' '),b=given.split(' ');
 if(a.slice().sort().join(' ')===b.slice().sort().join(' '))return {ok:false,hint:'Все слова на месте. Проверьте их порядок.'};
 const i=a.findIndex((x,n)=>x!==b[n]);
 if(i<0||b.length>a.length)return {ok:false,hint:'В образце меньше слов. Проверьте, где заканчивается ответ.'};
 if(!b[i]||b[i]===a[i+1]&&a.length>b.length)return {ok:false,hint:'Похоже, пропущено слово на месте № '+(i+1)+'.'};
 const word=a.length===1?'слова':'слова № '+(i+1);
 return {ok:false,hint:'Проверьте написание или форму '+word+'.'};
}
