// The same progress rule drives lesson reviews, free practice and the trainer.
export function memory(r){
 if(!r)return {streak:0,misses:0,level:'new'};
 // Earlier clients counted immediate repeats. Only the Leitner box advanced
 // on schedule. A lapse itself puts the card in box 1 without a success.
 const correct=r.lastRecall!==false&&(r.streak??r.reviews)>0;
 const bound=r.scheduled?3:Number.isInteger(r.box)?Math.max(0,r.box-(r.lapses?1:0)):1;
 const streak=correct?Math.min(3,r.streak??r.reviews,bound):0;
 const misses=r.misses??(r.lapses||0);
 return {streak,misses,level:streak>=3?'learned':misses>=3?'weak':'learning'};
}

// Keep spacing for comprehension questions, but never report a choice as unaided recall.
export function practiceStage(item,review){
 const {level}=memory(review);
 return item.passage&&level==='learned'?'understood':level;
}

export function exercises(course){
 const rows=[];
 for(const l of course.lessons)l.blocks.forEach((b,step)=>{
  const add=(type,ru,lb,task,source={})=>rows.push({id:'train:'+l.id+':'+b.kind+':'+(b.textId||type),lessonId:l.id,step,kind:type,ru,lb,task,topic:b.title,...source});
  if(b.kind==='spell')add('letters','Продиктуйте имя Tom по буквам.','Tee, o, emm.');
  if(b.kind==='grammar')add('rule',l.structure.translation,l.structure.example,'Вспомните пример из урока. '+l.structure.title);
  if(b.kind==='story'){
   const t=course.microtexts.find(x=>x.id===b.textId);
   add('story',t.question,t.options[t.answer],t.gloss,{passage:t.lines.map(x=>x.lb).join(' ')});
  }
  if(b.kind==='lab')add(l.study.track||l.study.clip?'listening':'dialogue',l.study.question,l.study.options[0],l.study.translation,{track:l.study.track,clip:l.study.clip,passage:l.study.passage});
  if(b.kind==='talk')add('talk',l.study.task,l.plan.response,l.study.scene);
 });
 return rows;
}

export function available(course,s){
 const seen=new Set(s.introduced||[]);
 return [...course.cards.filter(c=>seen.has(c.id)||s.reviews[c.id]),...exercises(course).filter(c=>s.completed?.[c.lessonId]?.includes(c.step))];
}

// Give maintenance a slot in mixed sessions. Rotate within each pool using due dates
// and age, so fresh material and forgotten items cannot monopolise the whole queue.
export function chooseSession(items,reviews,random=Math.random,now=Date.now()){
 const ordered=[],seen=new Set();
 const pick=c=>{if(c&&!seen.has(c.id)){ordered.push(c.id);seen.add(c.id)}};
 const ranked=items.map(c=>{
  const r=reviews[c.id],level=memory(r).level;
  const weight=({weak:9,learning:r?.lastRecall===false?5:2,new:3,learned:0.6})[level];
  const due=r&&Date.parse(r.due)<=now;
  const age=r?Math.max(0,now-Date.parse(r.lastReviewed)):Infinity;
  return {c,level,priority:-Math.log(Math.max(.000001,random()))/(weight*(due?3:1)*(age<30000?.28:1))};
 }).sort((a,b)=>a.priority-b.priority);
 const pool=ranked.filter(x=>x.level!=='learned');
 const weak=pool.filter(x=>x.level==='weak');
 const learned=ranked.filter(x=>x.level==='learned');
 pick(weak[0]?.c);
 const limit=Math.min(10,items.length);
 const keep=learned.length?Math.max(1,limit-pool.length):0;
 for(const x of pool)if(ordered.length<limit-keep)pick(x.c);
 for(const x of learned)if(ordered.length<limit)pick(x.c);
 return ordered;
}

export function blockCards(course,l,b) {
 if(b.items)return b.items.map(i=>i.cardId);
 if(b.kind==='grammar'){
  const g=course.grammar.find(g=>g.lessonIds.includes(l.id));
  return g.checks.map((_,i)=>'grammar:'+g.id+':'+i);
 }
 if(b.kind==='story'){
  const t=course.microtexts.find(t=>t.id===b.textId);
  return t.lines.map(line=>course.cards.find(c=>c.lb.toLowerCase()===line.lb.toLowerCase()).id);
 }
 return [];
}

export function cardCounts(ids,reviews){
 const unique=new Set(ids);
 let learning=0,learned=0;
 for(const id of unique){
  const {streak,level}=memory(reviews[id]);
  if(level==='learned')learned++;
  else if(streak>0)learning++;
 }
 return {learning,learned,total:unique.size};
}

export function secured(ids,reviews){
 return cardCounts(ids,reviews).learned;
}

// Illustrated prompts reuse existing cards where the complete answer is known.
// A word extracted from a sentence is a separate task, never proof that the
// learner can produce the whole sentence.
const pictures=new Map([
 ['Moien!','hello'],['Gudde Moien!','sunrise'],['Gudde Mëtteg!','noon'],['Gudden Owend!','sunset'],
 ['Gutt Nuecht!','moon'],['Äddi!','bye'],['Awar!','bye'],['Bis muer!','tomorrow'],
 ['Ganz gutt.','happy'],['Et geet.','okay'],['Mir geet et net gutt.','sad'],['Et reent.','rain'],['D’Sonn schéngt.','noon'],
 ['Lauschtert!','sound'],['Schreift!','pencil'],['Liest!','book'],['Schwätzt!','talk'],
 ['d’Fréijoer','flower'],['de Summer','summer'],['den Hierscht','leaf'],['de Wanter','winter'],
 ['Chrëschtdag','tree'],['Nationalfeierdag','flag'],['d’Handysnummer','phone'],
 ...Object.entries({rout:'#fa3923',wäiss:'#fff',hellblo:'#95d4ff',giel:'#ffda13',gréng:'#007948',schwaarz:'#131313',brong:'#894a25',gro:'#999',mof:'#813ebb',orange:'#ff8500',rosa:'#ff93c4',donkelblo:'#0b206e',blo:'#193cdb'})
]);
const nouns=new Map([
 ['Blat',['paper','Лист бумаги']],['Kopie',['copy','Копия']],['Bicher',['books','Книги']],['Fändel',['flag','Флаг']],
 ['Bus',['bus','Автобус']],['Zuch',['train','Поезд']],['Auto',['car','Автомобиль']],['Vëlo',['bike','Велосипед']],
 ['Kaffi',['coffee','Кофе']],['Téi',['tea','Чай']],['Brout',['bread','Хлеб']],['Kéis',['cheese','Сыр']],
 ['Äppel',['apples','Яблоки']],['Mëllech',['milk','Молоко']],['Botter',['butter','Сливочное масло']],
 ['Ueleg',['oil','Масло для готовки']],['Waasser',['water','Вода']],['Fläsch',['bottle','Бутылка']],
 ['Dësch',['table','Стол']],['Haus',['house','Дом']],['Bësch',['forest','Лес']],['Gaart',['garden','Сад']],
 ['Jackett',['jacket','Куртка']],['Duerf',['village','Деревня']],['Fënsteren',['windows','Окна']],
 ['Bänken',['benches','Скамейки']],['Bänk',['bench','Скамейка']],['Spillplaz',['park','Детская площадка']],
 ['Kapp',['head','Голова']],['Hoer',['hair','Волосы']],['Auer',['clock','Часы']],['Schoul',['school','Школа']],
 ['Bäckerei',['bakery','Пекарня']],['Apdikt',['pharmacy','Аптека']],['Balkon',['balcony','Балкон']],
 ['Musek',['music','Музыка']],['Sonn',['noon','Солнце']]
]);
const wordsOf=text=>[...text.matchAll(/[\p{L}\p{M}]+(?:[-’'][\p{L}\p{M}]+)*/gu)];
export function canArrange(item){
 if(item.kind!=='phrase'||item.id.startsWith('letter:')||/[.…!?].+\p{L}/u.test(item.lb))return false;
 const tokens=item.lb.split(/\s+/);
 return tokens.length>=2&&tokens.length<=12&&tokens.every(x=>/\p{L}/u.test(x));
}
export function practicePool(course,state){
 const pool=available(course,state).filter(x=>x.lessonId!=='cours'||state.finished?.cours);
 const extra=[],found=new Set();
 const base=pool.map(c=>{
  if(c.kind==='grammar')return {...c,gap:c.ru,example:c.ru.replace('___',c.lb)};
  if(c.kind!=='phrase'||c.id.startsWith('letter:'))return c;
  const words=wordsOf(c.lb);
  const number=c.lessonId==='numbers'&&/^[\d ]+$/.test(c.ru);
  const art=number?'number':pictures.get(c.lb);
  for(const [token] of words){
   const noun=token.replace(/^[dD][’']/,'');
   const pair=nouns.get(noun);
   if(!pair||found.has(noun)||art)continue;
   found.add(noun);
   extra.push({id:'train:pic:'+noun,kind:'picture',lessonId:c.lessonId,topic:c.topic,lb:noun,ru:pair[1],art:pair[0],sourceId:c.id,example:c.lb,exampleTranslation:c.ru,voice:c.voice});
  }
  if((!art&&words.length>=3||['Gudde Moien!','Gudde Mëtteg!','Gudden Owend!','Gutt Nuecht!'].includes(c.lb))&&words.length<=20&&!c.lb.includes('…')){
   // Select a single whole token, skipping names and repeated occurrences.
   const candidates=words.filter(([w])=>w.length>=3&&!/^(?:[dD][’'])?(Anna|Tom|Weber|Pol|Max|Léa|Paul|Lisa|Madamm|Här|Kumar|Bausch|Andy|Dikrech|Emma|Nora|Martina|Sophie|Muller|Müller)$/i.test(w)&&words.filter(([v])=>v.toLowerCase()===w.toLowerCase()).length===1);
   const target=art?words[1]:candidates.sort((a,b)=>b[0].length-a[0].length)[0];
   if(target){
    const gap=c.lb.slice(0,target.index)+'___'+c.lb.slice(target.index+target[0].length);
    extra.push({id:'train:gap:'+c.id,kind:'gap',lessonId:c.lessonId,topic:c.topic,ru:c.ru,lb:target[0],gap,example:c.lb,sourceId:c.id,voice:c.voice});
   }
  }
  return art?{...c,art}:c;
 });
 return [...base,...extra];
}

// Keep a mix of formats without showing a word and its source back-to-back.
export function practiceSession(items,reviews,random=Math.random,now=Date.now()){
 const candidates=new Map(items.map(c=>[c.id,c]));
 const first=chooseSession(items,reviews,random,now);
 const result=[],seen=new Set();
 function take(id){
  const c=candidates.get(id);
  if(!c||seen.has(c.sourceId||id)||result.length>=10)return;
  result.push(id);seen.add(c.sourceId||id);
 }
 for(const id of first)if(memory(reviews[id]).level==='weak'){take(id);break}
 for(const id of first)if(memory(reviews[id]).level==='learned'){take(id);break}
 for(const filter of [c=>c.art,c=>c.gap,c=>c.kind==='listening',c=>!c.art&&!c.gap&&c.kind==='phrase']){
  const group=items.filter(c=>filter(c)&&!seen.has(c.sourceId||c.id));
  take(chooseSession(group,reviews,random,now)[0]);
 }
 first.forEach(take);
 if(result.length<10)chooseSession(items.filter(c=>!seen.has(c.sourceId||c.id)),reviews,random,now).forEach(take);
 return result;
}
