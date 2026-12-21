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
