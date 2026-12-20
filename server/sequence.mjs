import {nextReview} from './language.mjs';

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
export function markBlock(course,s,l,step,skipped=false){
 const b=l.blocks[step];
 if(!b||!Number.isInteger(step)||['start','recap','mix','end'].includes(b.kind))return false;
 if(skipped&&b.kind!=='talk')return false;
 s.completed??={};s.completed[l.id]??=[];
 if(!s.completed[l.id].includes(step))s.completed[l.id].push(step);
 s.introduced=[...new Set([...(s.introduced||[]),...blockCards(course,l,b)])];
 if(b.kind==='talk'){s.orals??={};if(!s.orals[l.id]||!skipped)s.orals[l.id]=skipped?'skipped':'said';}
 return true;
}
export function requiredSteps(l){
 return l.blocks.map((b,i)=>i).filter(i=>i>0&&i<l.blocks.findIndex(b=>b.kind==='recap'));
}
const eligible=(course,s,l)=>(s.completed?.[l.id]||[]).flatMap(i=>blockCards(course,l,l.blocks[i]));
export function makeDeck(course,s,l,kind){
 const byId=new Map(course.cards.map(c=>[c.id,c]));
 const done=s.completed?.[l.id]||[];
 const recent=s.rounds?.[l.id]?.recap?.ids||[];
 const score=id=>{
   const r=s.reviews[id];
   return (r?.lastRecall===false?100:0)+(r&&Date.parse(r.due)<=Date.now()?30:0)+(r?0:10)-(r?.box||0);
 };
 const rank=arr=>[...new Set(arr)].filter(x=>byId.has(x)).sort((a,b)=>score(b)-score(a));
 const own=eligible(course,s,l);
 if(kind==='recap'){
  // One prompt for each taught group, including the rule and each story.
  const deck=[];
  for(const i of requiredSteps(l)){
   if(!done.includes(i))continue;
   const ids=rank(blockCards(course,l,l.blocks[i])).filter(x=>!deck.includes(x));
   if(ids.length)deck.push(ids[0]);
  }
  return deck;
 }
 if(kind!=='mix')return [];
 // Include other lessons only when their material has actually been studied.
 if(l.reviewChapters){
  // Balance cumulative reviews across chapters the learner actually visited.
  const pools=l.reviewChapters.map(ch=>rank(course.lessons.filter(t=>t.chapter===ch).flatMap(t=>eligible(course,s,t))));
  const deck=new Set();
  for(const kind of ['grammar','phrase'])for(const pool of pools){
   const id=pool.find(id=>byId.get(id).kind===kind&&!deck.has(id));
   if(id)deck.add(id);
  }
  for(let i=0;deck.size<12&&pools.some(pool=>pool.length>i);i++){
   for(const pool of pools)if(pool[i]&&deck.size<12)deck.add(pool[i]);
  }
  return [...deck];
 }
 const others=course.lessons.filter(t=>t.id!==l.id).map(t=>rank(eligible(course,s,t))).filter(a=>a.length);
 const fresh=rank(own.filter(id=>!recent.includes(id)));
 const used=new Set();
 const pick=id=>{if(id&&used.size<6)used.add(id)};
 const outside=rank(others.flat().filter(id=>!own.includes(id)));
 if(outside.length)pick(outside[0]);
 pick(fresh.find(id=>byId.get(id).kind==='grammar')||outside.find(id=>byId.get(id).kind==='grammar'));
 pick(fresh.find(id=>byId.get(id).kind==='phrase'));
 for(const group of others.sort((a,b)=>score(b[0])-score(a[0])))pick(group.find(x=>!used.has(x)&&!own.includes(x)));
 for(const id of rank([...outside,...fresh]))pick(id);
 return [...used];
}
export function roundAction(course,s,l,input){
 const {kind,action,id,remembered}=input;
 if(!['recap','mix'].includes(kind))return false;
 if(!requiredSteps(l).every(i=>s.completed?.[l.id]?.includes(i)))return false;
 s.rounds??={};const stages=s.rounds[l.id]??={};
 if(kind==='mix'&&!stages.recap?.finished)return false;
 const r=stages[kind];
 if(action==='start'){
  if(r)return true;
  const ids=makeDeck(course,s,l,kind);
  if(!ids.length)return false;
  stages[kind]={ids,answers:[],finished:false};
  return true;
 }
 if(action!=='answer'||!r||r.finished||typeof remembered!=='boolean'||typeof id!=='string'||id!==r.ids[r.answers.length])return false;
 s.reviews[id]={...nextReview(s.reviews[id],remembered),lastRecall:remembered};
 r.answers.push(remembered);
 r.finished=r.answers.length===r.ids.length;
 if(r.finished){
  r.at=new Date().toISOString();
  if(kind==='mix'){s.finished??={};s.finished[l.id]=r.at;}
 }
 return true;
}
