import {t as tr,language as lang} from './i18n';
import {Fragment,useEffect,useRef,useState} from 'react';
import {Pause,Play,RotateCcw,SkipForward,SkipBack} from 'lucide-react';
import type {Lesson} from './types';
import type {useSpeech} from './useSpeech';

const clock=(s:number)=>Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0');
export function Introduction({lesson,speech}:{lesson:Lesson;speech:ReturnType<typeof useSpeech>}){
 return <TeacherPlayer speech={speech} src={'./lectures/'+lesson.id+'.mp3'} cues={lesson.introduction} timings={lesson.timeline} duration={120}/>;
}
type PlayerProps={
 speech:ReturnType<typeof useSpeech>;src:string;closing?:boolean;welcome?:boolean;duration:number;
 cues:Lesson['introduction'];timings:Lesson['timeline'];
};
export function TeacherPlayer({speech,src,cues,timings,closing=false,welcome=false,duration}:PlayerProps){
 const title=welcome?tr('Приветствие преподавателя'):closing?tr('Итоги с преподавателем'):tr('Вступление преподавателя');
 const ref=useRef<HTMLAudioElement>(null);
 const [now,tick]=useState(0),[playing,setPlaying]=useState(false),[ended,finish]=useState(false),[error,warn]=useState(false);
 const index=Math.max(0,timings.filter(t=>t.start<=now).length-1),active=timings[index];
 const current=active.words.filter(t=>t<=now).length-1;
 const word=!ended&&current>=0&&now<active.stops[current]?current:-1;
 const yourTurn=active.prompt&&now>=active.end&&index<cues.length-1;
 const [lb,ru,en]=cues[index];
 const role=(i:number)=>closing&&i>0&&timings[i-1].respond?tr('Пример вашего ответа'):'';
 useEffect(()=>{
  const a=ref.current!;
  const pauseOther=(e:Event)=>{if(e.target!==a&&!a.paused)a.pause()};
  document.addEventListener('play',pauseOther,true);
  return()=>{document.removeEventListener('play',pauseOther,true);a.pause()};
 },[]);
 useEffect(()=>{if(speech.busy||speech.playing)ref.current?.pause()},[speech.busy,speech.playing]);
 useEffect(()=>{if(ref.current)ref.current.playbackRate=speech.speed},[speech.speed]);
 useEffect(()=>{
  if(!playing)return;
  let id=0;
  const sync=()=>{const a=ref.current;if(a&&!a.paused){tick(a.currentTime);id=requestAnimationFrame(sync)}};
  id=requestAnimationFrame(sync);return()=>cancelAnimationFrame(id);
 },[playing]);
 const seek=(t:number)=>{const a=ref.current!;a.currentTime=t;tick(t);finish(t>=duration)};
 const start=async(i?:number)=>{
  const a=ref.current!;speech.stop();warn(false);
  if(a.error)a.load();
  if(i!==undefined)seek(timings[i].start);else if(ended)seek(0);
  a.playbackRate=speech.speed;
  try{await a.play()}catch(e){if((e as Error).name!=='AbortError'&&ref.current===a)warn(true)}
 };
 return <section className={closing?'lecture closing':'lecture'} aria-label={title}>
 <audio ref={ref} src={src} preload="metadata" aria-label={welcome?tr('Слушать приветствие'):closing?tr('Слушать итоги урока'):tr('Слушать вступление')}
  onPlaying={()=>{setPlaying(true);finish(false)}} onPause={e=>{tick(e.currentTarget.currentTime);setPlaying(false)}}
  onSeeked={e=>{tick(e.currentTarget.currentTime);finish(e.currentTarget.ended)}}
  onTimeUpdate={e=>tick(e.currentTarget.currentTime)} onEnded={()=>{tick(duration);finish(true);setPlaying(false)}}
  onError={()=>{warn(true);setPlaying(false)}}/>
 <div className="lecture-head"><strong>{title}<small>{tr("Maxine · синтез речи")}</small></strong>
 </div>
 {!closing&&!welcome&&<small>{tr("Слушайте и следите за переводом. В паузах можно повторять за преподавателем.")}</small>}
 <div className="caption">{role(index)&&<small className="model-label">{role(index)}</small>}<div lang="lb">{lb.split(/\s+/).map((w,i)=><Fragment key={i}>{i>0&&' '}<span className={i===word?'spoken':''}>{w}</span></Fragment>)}</div>
 <div lang={lang}>{lang==='en'?en:ru}</div></div>
 {!welcome&&<div className="response-space">{yourTurn&&<span>{active.prompt}</span>}</div>}
 <div className="scrub"><span>{clock(ended?duration:Math.min(duration,now))}</span><input aria-label={tr("Позиция в записи")} type="range" min={0} step={0.01} max={duration} value={Math.min(duration,now)} onChange={e=>seek(+e.target.value)}/><span>{clock(duration)}</span></div>
 <div className="lecture-tools">
 <button className="button primary" onClick={()=>playing?ref.current?.pause():void start()}>{playing?<Pause size={18}/>:<Play size={18}/>}{playing?tr('Пауза'):ended?tr('Слушать заново'):now>0?tr('Продолжить запись'):closing?tr('Слушать итоги'):welcome?tr('Слушать приветствие'):tr('Слушать вступление')}</button>
 <div className="transport"><button aria-label={tr("Предыдущая фраза")} title={tr("Предыдущая фраза")} disabled={!index} onClick={()=>void start(index-1)}><SkipBack/></button>
 <button aria-label={tr("Повторить фразу")} title={tr("Повторить фразу")} onClick={()=>void start(index)}><RotateCcw/></button>
 <span>{index+1} / {cues.length}</span><button aria-label={tr("Следующая фраза")} title={tr("Следующая фраза")} disabled={index===cues.length-1} onClick={()=>void start(index+1)}><SkipForward/></button></div>
 </div>
 {error&&<p role="alert">{tr("Запись не открылась. Повторите попытку или прочитайте текст ниже.")}</p>}
 <details><summary>{closing?tr('Текст итогов'):welcome?tr('Текст приветствия'):tr('Весь текст по фразам')}</summary>
 <small>{tr("Нажмите на фразу, чтобы слушать с неё. Голос Maxine · Sproochmaschinn.")}</small>
 {cues.map(([text,r,e],i)=><button key={i} className="cue" aria-current={index===i?'step':undefined} onClick={()=>void start(i)}><span className="cue-index">{clock(timings[i].start)}</span><span>{role(i)&&<small className="model-label">{role(i)}</small>}<span lang="lb">{text}</span><small lang={lang}>{lang==='en'?e:r}</small></span></button>)}</details>
 </section>
}
