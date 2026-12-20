import {useEffect,useRef,useState} from 'react';
import type {Lesson} from './types';
import type {useSpeech} from './useSpeech';
const number=(n:number)=>String(n).padStart(2,'0');
export const track=(n:number)=>'https://sdl.inll.lu/wp-content/uploads/2023/03/Audio-'+number(n)+'.mp3';
const book='https://sdl.inll.lu/wp-content/uploads/2026/12/SDL-A1-2026-%C2%A9-INLL-All-Rechter-virbehalen.pdf#page=';
export function Textbook({l,speech,expanded=false}:{l:Lesson;speech:ReturnType<typeof useSpeech>;expanded?:boolean}){
 const rows=l.textbook,first=rows[0],last=rows.at(-1);
 const [n,set]=useState(first?.first),[failed,fail]=useState(false);
 const player=useRef<HTMLAudioElement>(null);
 useEffect(()=>{
  const pause=(event:Event)=>{if(event.target!==player.current)player.current?.pause()};
  document.addEventListener('play',pause,true);
  return ()=>document.removeEventListener('play',pause,true);
 },[]);
 useEffect(()=>{if(speech.busy||speech.playing)player.current?.pause()},[speech.busy,speech.playing]);
 if(!first||!last)return null;
 const row=rows.find(x=>n>=x.first&&n<=x.last)!;
 const range=number(first.first)+(first.first!==last.last?'–'+number(last.last):'');
 return <details className="textbook" open={expanded} onToggle={e=>{if(!e.currentTarget.open)player.current?.pause()}}>
 <summary>Аудио из учебника INLL · {range}</summary>
 <div className="inll-body">
 {first.related&&<p>На этих страницах нет отдельной записи. Для практики по теме возьмём упражнение со страницы {row.page}.</p>}
 {first.first!==last.last&&<div className="inll-tracks" aria-label="Записи урока">{Array.from({length:last.last-first.first+1},(_,i)=>i+first.first).map(k=>
 <button key={k} type="button" aria-pressed={k===n} aria-label={'Запись INLL '+k} onClick={()=>{if(n!==k){player.current?.pause();set(k);fail(false)}}}>{number(k)}</button>)}</div>}
 <div className="meta">Запись {number(n)} · с. {row.page} · упр. {row.exercise}
 {row.last>row.first?' · часть '+(n-row.first+1)+' из '+(row.last-row.first+1):''}</div>
 <p>{row.instruction}</p>
 <audio ref={player} key={n} aria-label={'Оригинал INLL '+n} controls preload="none" src={track(n)} onPlay={()=>{
  speech.stop();document.querySelectorAll('audio').forEach(el=>{if(el!==player.current)el.pause()});
 }} onError={()=>fail(true)}/>
 {failed&&<p role="status">Запись не загрузилась. Откройте её на странице INLL под номером {number(n)}.</p>}
 <div className="inll-links">
 <a href={book+(row.page+1)} target="_blank" rel="noreferrer">Страница {row.page} ↗</a>
 <a href={row.source} target="_blank" rel="noreferrer">Аудио на INLL ↗</a>
 <a href={row.answers} target="_blank" rel="noreferrer">Ответы к разделу ↗</a>
 </div>
 {expanded&&<small>{l.study.clip?'Дальше будет отдельный мини-тест по диалогу курса.':'В мини-тесте слушайте запись '+number(l.study.track)+' и ответьте на вопрос урока.'}</small>}
 </div></details>
}
