import {useEffect,useRef,useState} from 'react';
import {Pause,Play,RotateCcw,SkipForward,SkipBack} from 'lucide-react';
import type {Lesson} from './types';
import type {useSpeech} from './useSpeech';

const clock=(s:number)=>Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0');
type Lang='en'|'ru'|'off';
function preference():Lang{
 try{const x=localStorage.getItem('lux-captions');if(x==='ru'||x==='off')return x}catch{}
 return 'en';
}
export function Introduction({lesson,speech}:{lesson:Lesson;speech:ReturnType<typeof useSpeech>}){
 const ref=useRef<HTMLAudioElement>(null);
 const [now,tick]=useState(0),[playing,setPlaying]=useState(false),[ended,finish]=useState(false),[error,warn]=useState(false);
 const [lang,change]=useState<Lang>(preference);
 const cues=lesson.introduction, timings=lesson.timeline;
 const index=Math.max(0,timings.filter(t=>t.start<=now).length-1),active=timings[index];
 const current=active.words.filter(t=>t<=now).length-1;
 const word=current>=0&&now<active.stops[current]?current:-1;
 const yourTurn=active.prompt&&now>=active.end&&index<cues.length-1;
 const [lb,ru,en]=cues[index];
 useEffect(()=>{const a=ref.current!;return()=>{if(!a.paused)a.pause()}},[]);
 useEffect(()=>{if(speech.busy||speech.playing)ref.current?.pause()},[speech.busy,speech.playing]);
 useEffect(()=>{if(ref.current)ref.current.playbackRate=speech.speed},[speech.speed]);
 useEffect(()=>{
  if(!playing)return;
  let id=0;
  const sync=()=>{const a=ref.current;if(a&&!a.paused){tick(a.currentTime);id=requestAnimationFrame(sync)}};
  id=requestAnimationFrame(sync);return()=>cancelAnimationFrame(id);
 },[playing]);
 const seek=(t:number)=>{const a=ref.current!;a.currentTime=t;tick(t);finish(t>=Math.min(120,a.duration))};
 const start=async(i?:number)=>{
  const a=ref.current!;speech.stop();warn(false);
  if(a.error)a.load();
  if(i!==undefined)seek(timings[i].start);else if(ended)seek(0);
  a.playbackRate=speech.speed;
  try{await a.play()}catch(e){if((e as Error).name!=='AbortError'&&ref.current===a)warn(true)}
 };
 const locale=(next:Lang)=>{change(next);try{localStorage.setItem('lux-captions',next)}catch{}};
 return <section className="lecture" aria-label="Вступление преподавателя">
 <audio ref={ref} src={'./lectures/'+lesson.id+'.mp3'} preload="metadata"
  onPlaying={()=>{setPlaying(true);finish(false)}} onPause={()=>setPlaying(false)}
  onTimeUpdate={e=>tick(e.currentTarget.currentTime)} onEnded={()=>{finish(true);setPlaying(false)}}
  onError={()=>{warn(true);setPlaying(false)}}/>
 <div className="lecture-head"><strong>Вступление преподавателя<small>Maxine · синтез речи</small></strong>
 <label>Перевод <select aria-label="Язык перевода" value={lang} onChange={e=>locale(e.target.value as Lang)}><option value="en">English</option><option value="ru">Русский</option><option value="off">Выкл.</option></select></label></div>
 <div className="caption"><div lang="lb">{lb.split(/\s+/).map((w,i)=><span key={i} className={i===word?'spoken':''}>{w}{' '}</span>)}</div>
 {lang!=='off'&&<div lang={lang}>{lang==='en'?en:ru}</div>}</div>
 <div className="response-space">{yourTurn&&<span>{active.prompt}</span>}</div>
 <div className="scrub"><span>{clock(ended?120:Math.min(120,now))}</span><input aria-label="Позиция в записи" type="range" min={0} step={0.01} max={120} value={Math.min(120,now)} onChange={e=>seek(+e.target.value)}/><span>2:00</span></div>
 <div className="lecture-tools">
 <button className="button primary" onClick={()=>playing?ref.current?.pause():void start()}>{playing?<Pause size={18}/>:<Play size={18}/>}{playing?'Пауза':ended?'Слушать заново':now>0?'Продолжить запись':'Слушать вступление'}</button>
 <div className="transport"><button aria-label="Предыдущая фраза" title="Предыдущая фраза" disabled={!index} onClick={()=>void start(index-1)}><SkipBack/></button>
 <button aria-label="Повторить фразу" title="Повторить фразу" onClick={()=>void start(index)}><RotateCcw/></button>
 <span>{index+1} / {cues.length}</span><button aria-label="Следующая фраза" title="Следующая фраза" disabled={index===cues.length-1} onClick={()=>void start(index+1)}><SkipForward/></button></div>
 </div>
 {error&&<p role="alert">Запись не открылась. Повторите попытку или прочитайте текст ниже.</p>}
 <details><summary>Весь текст по фразам</summary>
 <small>Нажмите на фразу, чтобы слушать с неё. Голос Maxine · Sproochmaschinn.</small>
 {cues.map(([text,r,e],i)=><button key={i} className="cue" aria-current={index===i?'step':undefined} onClick={()=>void start(i)}><span className="cue-index">{clock(timings[i].start)}</span><span><span lang="lb">{text}</span>{lang!=='off'&&<small lang={lang}>{lang==='en'?e:r}</small>}</span></button>)}</details>
 </section>
}
