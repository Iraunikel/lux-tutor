import {useEffect,useRef,useState} from 'react';
import {Pause,Play} from 'lucide-react';
import {t as tr} from './i18n';
import {Next} from './Next';
import {book,track,type Exercise} from './Textbook';
import type {Lesson} from './types';
import type {useSpeech} from './useSpeech';

type Clip={start:number;end:number;question:string;options:string[];passage:string;why:string};
// Boundaries are in the silences between conversations in INLL A1 recording 04.
// Each written alternative is a short teaching example, not a full transcript.
function conversations(s:Lesson['study']):Clip[]{
 return [
  {start:9,end:18.5,question:s.translation,options:s.options,passage:s.passage,why:s.explanation},
  {start:20.8,end:26,question:tr('Как Клод спрашивает в ответ?'),options:['An dir?','An Iech?'],passage:'Wéi geet et? — Gutt. An dir?',why:tr('Клод говорит An dir? — «А у тебя?». Это разговор на «ты».')},
  {start:28,end:37,question:tr('Как мужчина обращается к собеседнице в ответном вопросе?'),options:['An Iech?','An dir?'],passage:'Wéi geet et Iech? — Ganz gutt. An Iech?',why:tr('Он говорит An Iech? — «А у Вас?». Оба собеседника обращаются друг к другу на «Вы».')},
  {start:39,end:50.2,question:tr('Что говорит мужчина о себе в самом конце?'),options:['Mir geet et gutt.','Mir geet et net gutt.','Et geet.'],passage:'A wéi geet et dir? — Mir geet et gutt.',why:tr('В последней реплике нет отрицания net. У него всё хорошо.')}
 ];
}

export function ExtraPractice({lesson}:{lesson:Lesson}){
 const links=lesson.sources.filter(x=>x.title.startsWith('LLO'));
 if(!links.length)return null;
 return <details className="more-practice"><summary>{tr('Ещё практика по теме на LLO')}</summary>
  <p>{lesson.id==='feeling'?tr('Ещё два упражнения на «ты» и «Вы». На сайте LLO можно послушать новый диалог или потренироваться выбирать местоимения.'):lesson.study.extension}</p>
  {links.map((x,i)=><a key={x.url} href={x.url} target="_blank" rel="noreferrer">{lesson.id==='feeling'?(i===0?tr('Диалог о самочувствии'):tr('Грамматика · mir, dir и Iech')):x.title} ↗</a>)}
  <small>{tr('Откроется сайт LLO. Чтобы закончить урок здесь, переходить туда не нужно.')}</small>
 </details>
}

type Props={lesson:Lesson;row:Exercise;speech:ReturnType<typeof useSpeech>;next:()=>void;record:(skill:string,result:string,item?:string)=>void};
export function Listening({lesson,row,speech,record,next}:Props){
 const s=lesson.study;
 const clips=lesson.id==='feeling'?conversations(s):[];
 const [index,select]=useState(0),[missed,miss]=useState(false),[usedText,read]=useState(false);
 const clip=clips[index],last=index+1>=clips.length;
 const audio=useRef<HTMLAudioElement>(null);
 const [playing,play]=useState(false),[heard,listen]=useState(false),[failed,fail]=useState(false);
 const [text,show]=useState(false),[picked,choose]=useState('');
 const [orders]=useState(()=> (clips.length?clips:[s]).map(({options})=>{
  const values=options.slice();
  for(let i=values.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[values[i],values[j]]=[values[j],values[i]]}
  return values;
 }));
 const correct=(clip||s).options[0],solved=picked===correct;
 const stop=()=>audio.current?.pause();
 useEffect(()=>{const a=audio.current;return ()=>a?.pause()},[]);
 const start=async()=>{
  const a=audio.current!;
  if(!a.paused){stop();return}
  speech.stop();fail(false);
  try{a.currentTime=clip.start;await a.play()}catch(e){if((e as Error).name!=='AbortError')fail(true)}
 };
 const check=(v:string)=>{
  if(v===correct)stop();
  choose(v);
  if(v!==correct)miss(true);
  if(solved||v!==correct||!last)return;
  const skill=usedText?'reading':'listening';
  record(skill,missed||usedText?'attempted':'correct',skill);
 };
 const advance=()=>{
  stop();
  if(last){next();return}
  choose('');listen(false);show(false);select(index+1);
 };
 return <section className="inll-body focused-audio">
  <small>{clip&&<>{tr('Диалог')} {index+1}/{clips.length} · </>}{tr('INLL · запись')} {String(s.track).padStart(2,'0')} {tr('· упр.')} {row.exercise}</small>
  <h2>{clip?clip.question:s.translation}</h2>
  {!clip&&<p>{s.focus}</p>}
  {clip&&index===0&&<p>{tr('Послушайте первый разговор и выберите ответ госпожи Шильц.')}</p>}
  {clip&&index>0&&<p>{tr('Послушайте разговор и выберите услышанную фразу.')}</p>}
  <audio ref={audio} src={track(s.track)} controls={!clip} hidden={!!clip} preload="metadata"
   onPlay={speech.stop} onPlaying={()=>{play(true);listen(true)}} onPause={()=>play(false)}
   onTimeUpdate={e=>{if(clip&&e.currentTarget.currentTime>=clip.end)e.currentTarget.pause()}}
   onError={()=>fail(true)} aria-label={tr('Оригинал INLL ')+s.track}/>
  {clip&&<button className="button primary play-part" onClick={start}>
   {playing?<Pause size={18}/>:<Play size={18}/>}{playing?tr('Остановить'):heard?tr('Послушать ещё раз'):tr('Послушать диалог')}</button>}
  {failed&&<p role="status">{tr('Запись недоступна. Можно выполнить задание по тексту.')}</p>}
  {!solved&&<button className="link read-instead" aria-expanded={text} onClick={()=>{stop();show(!text);read(true)}}>
   {text?tr('Скрыть текст'):tr('Прочитать пример вместо аудио')}</button>}
  {text&&<p className="example" lang="lb">{clip?.passage||s.passage}</p>}
  {(heard||text||picked)&&<>
   <div className="answers">{orders[index].map((v,i)=><button key={v} lang="lb" disabled={solved} onClick={()=>check(v)}
    className={picked===v?solved?'right':'wrong':''}><span>0{i+1}</span>{v}</button>)}</div>
   {picked&&<p role="status" className="reply">{solved?<><b>{tr('Верно!')}</b> {clip?.why||s.explanation}</>:tr('Попробуйте ещё раз. Можно снова послушать диалог или открыть текст.')}</p>}
   {solved&&<Next label={last?tr('Дальше · карточка'):tr('Дальше · диалог ')+(index+2)} next={advance}/>}
  </>}
  {!solved&&<details key={index} className="listening-help" onToggle={e=>{if(e.currentTarget.open&&!solved)miss(true)}}><summary>{clip?tr('Подсказка к диалогу'):tr('Разобрать вопрос')}</summary>
   {clip?<p>{index===0?tr('Gutt — «хорошо», ganz gutt — «очень хорошо», net gutt — «нехорошо».'):index===3?tr('Прислушайтесь, есть ли перед gutt отрицание net.'):tr('dir в ответе другу означает «тебе», Iech в вежливом ответе — «Вам».')}</p>:<><b lang="lb">{s.question}</b><p>{s.note}</p></>}
  </details>}
  {solved&&last&&<ExtraPractice lesson={lesson}/>}
  <details key={s.track+":"+index} className="inll-print" onToggle={e=>{if(e.currentTarget.open&&!solved)miss(true)}}><summary>{tr('Полная запись и задание из учебника')}</summary>
   <p>{row.instruction}</p>
   <div className="inll-links"><a href={book+(row.page+1)} target="_blank" rel="noreferrer">{tr("Страница")} {row.page} ↗</a><a href={row.source} target="_blank" rel="noreferrer">{tr('Аудио на INLL ↗')}</a>
   <a href={row.answers} target="_blank" rel="noreferrer">{tr('Ответы к разделу ↗')}</a></div>
  </details>
 </section>
}
