import {memory} from '../content/training.mjs';
export const normalize = value => String(value).normalize('NFC').toLocaleLowerCase('lb').replace(/[’‘ʼ]/g,"'").replace(/[^\p{L}\p{N}\s']/gu,' ').replace(/\s+/g,' ').trim();

// Text alignment only. Deliberately never emits a phonetic score or ASR confidence as a learner score.
export function compareTranscript(expected, actual) {
  const left=normalize(expected).split(' ').filter(Boolean), right=normalize(actual).split(' ').filter(Boolean);
  const table=Array.from({length:left.length+1},()=>Array(right.length+1).fill(0));
  for(let i=0;i<=left.length;i++) table[i][0]=i;
  for(let j=0;j<=right.length;j++) table[0][j]=j;
  for(let i=1;i<=left.length;i++)for(let j=1;j<=right.length;j++)table[i][j]=Math.min(table[i-1][j]+1,table[i][j-1]+1,table[i-1][j-1]+(left[i-1]===right[j-1]?0:1));
  const changes=[]; let i=left.length,j=right.length;
  while(i||j){
    if(i&&j&&table[i][j]===table[i-1][j-1]+(left[i-1]===right[j-1]?0:1)){changes.unshift({expected:left[i-1],heard:right[j-1],type:left[i-1]===right[j-1]?'same':'changed'});i--;j--;}
    else if(i&&table[i][j]===table[i-1][j]+1){changes.unshift({expected:left[i-1],heard:'',type:'missing'});i--;}
    else{changes.unshift({expected:'',heard:right[j-1],type:'added'});j--;}
  }
  return {exact:normalize(expected)===normalize(actual),changes,kind:'transcript-comparison',phoneticAssessment:null,notice:'Сравниваем только текст. Расхождение может быть ошибкой распознавания. Качество звуков и интонации здесь не оценивается.'};
}

const days=[1,3,7,14,30];
export function nextReview(previous, remembered, now=Date.now()) {
  const early=previous&&Date.parse(previous.due)>now;
  const old=memory(previous);
  // An early success is practice. A miss always breaks the run.
  const streak=remembered?Math.min(3,old.streak+(early?0:1)):0;
  // Restart the spacing ladder after a miss, including the first day.
  const box=!remembered?1:early?previous.box||1:old.streak<3?streak:Math.min(5,previous.box+1);
  const misses=streak>=3?0:old.misses+(remembered?0:1);
  return {scheduled:true,streak,misses,lastRecall:remembered,box,due:remembered&&early?previous.due:new Date(now+days[box-1]*86400000).toISOString(),reviews:(previous?.reviews||0)+1,lapses:(previous?.lapses||0)+(remembered?0:1),lastReviewed:new Date(now).toISOString()};
}
