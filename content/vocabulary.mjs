import {blockCards,memory} from './training.mjs';

export const searchKey=text=>text.normalize('NFD').toLowerCase().replace(/\p{M}/gu,'').replace(/[^\p{L}\p{N}]+/gu,' ').trim();

// A phrase can be reused in another lesson. Group it under the lesson the
// learner saw, while retaining each studied occurrence for the lesson filter.
export function vocabulary(course,state){
 const cards=new Map(course.cards.filter(c=>c.kind==='phrase').map(c=>[c.id,c]));
 const entries=new Map();
 const seen=new Set(state.introduced);
 const rank=new Map((state.introduced||[]).map((id,i)=>[id,i]));
 const latest=new Map();
 for(const lesson of course.lessons){
  const done=new Set(state.completed?.[lesson.id]);
  lesson.blocks.forEach((block,step)=>{
   if(!block.items&&block.kind!=='story')return;
   for(const id of blockCards(course,lesson,block)){
    const card=cards.get(id);
    if(!card)continue;
    if(!entries.has(id))entries.set(id,{card,lesson,step,places:[]});
    const entry=entries.get(id);
    if(done.has(step)){
     if(!entry.places.some(p=>p.lesson.id===lesson.id))entry.places.push({lesson,step});
     latest.set(lesson.id,Math.max(latest.get(lesson.id)??-1,rank.get(id)??-1));
    }
   }
  });
 }
 const all=[...entries.values()];
 const mine=all.filter(({card:{id},places})=>places.length||seen.has(id)||state.recognized?.[id]||state.reviews?.[id])
  .map(entry=>{
   const places=entry.places.length?entry.places:[{lesson:entry.lesson,step:entry.step}];
   const place=places.find(p=>p.lesson.id===state.lessonId)??places[0];
   return {...entry,...place,places};
  });
 const order=e=>e.lesson.id===state.lessonId?Infinity:latest.get(e.lesson.id)??-1;
 mine.sort((a,b)=>a.lesson===b.lesson?a.step-b.step:order(b)-order(a)||course.lessons.indexOf(a.lesson)-course.lessons.indexOf(b.lesson));
 return {all,mine};
}

export function needsReview(review,now=Date.now()){
 return !!review&&(review.lastRecall===false||memory(review).level==='weak'||Date.parse(review.due)<=now);
}

// Keep the deck stable after the first answer. Saving a review moves its due
// time and must not remove the next card from a running session.
export function dailyCards(cards,reviews,now=Date.now()){
 const due=cards.filter(c=>Date.parse(reviews[c.id]?.due)<=now)
  .sort((a,b)=>Date.parse(reviews[a.id].due)-Date.parse(reviews[b.id].due));
 const fresh=cards.filter(c=>!reviews[c.id]);
 return [...due,...fresh.filter(c=>c.kind==='grammar').slice(0,4),...fresh.filter(c=>c.kind==='phrase').slice(0,6)].slice(0,10);
}
