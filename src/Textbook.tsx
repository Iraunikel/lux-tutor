import {t as tr} from './i18n';
import {Instruction} from './Instruction';
import {useEffect,useRef,useState} from 'react';
import {Next} from './Next';
import type {Lesson} from './types';
import type {useSpeech} from './useSpeech';

export type Exercise=Lesson['textbook'][number];
const number=(n:number)=>String(n).padStart(2,'0');
export const track=(n:number)=>'https://sdl.inll.lu/wp-content/uploads/2023/03/Audio-'+number(n)+'.mp3';
export const range=(row:Exercise)=>number(row.first)+(row.first===row.last?'':'–'+number(row.last));
export const book='https://sdl.inll.lu/wp-content/uploads/2026/12/SDL-A1-2026-%C2%A9-INLL-All-Rechter-virbehalen.pdf#page=';
// Names as dictated in the INLL transcripts, printed pages 127–128.
const names:Record<number,string[]>={12:['Niels','Hartjes'],13:['Stephanopoulos'],14:['Bruno','Bianchi'],15:['Sandrine','Zeimetz-Winandy']};
const normalize=(value:string)=>value.toLowerCase().replace(/[\s.‐‑–—-]/gu,'');
type Props={lesson?:Lesson;row:Exercise;speech:ReturnType<typeof useSpeech>;next:()=>void;label:string;
 quiz?:{track:number;question:string;heard:()=>void;help:()=>void;read:()=>void}};
export function Textbook({row,speech,next,label,quiz,lesson}:Props){
 const [n,set]=useState(row.first),[failed,fail]=useState(false);
 const [notes,write]=useState<Record<number,string>>({}),[checked,check]=useState<Record<number,boolean>>({});
 const player=useRef<HTMLAudioElement>(null);
 useEffect(()=>{
  const el=player.current;
  const pause=(event:Event)=>{if(event.target!==el)el?.pause()};
  document.addEventListener('play',pause,true);
  return ()=>{el?.pause();document.removeEventListener('play',pause,true)};
 },[n]);
 useEffect(()=>{if(speech.busy||speech.playing)player.current?.pause()},[speech.busy,speech.playing]);
 const select=(k:number)=>{player.current?.pause();set(k);fail(false);window.scrollTo(0,0)};
 const answer=row.audioUrl?undefined:names[n],letters=!row.audioUrl&&(n===10||n===11);
 const phone=!row.audioUrl&&row.first===38;
 const phrases=lesson?.blocks.slice(1,row.after+1).flatMap(b=>b.items??[]).filter(x=>!x.symbol)??[];
 const prompt=answer?(answer.length===1?tr('Фамилия'):n===14?tr('Имя и фамилия · сначала продиктуют фамилию'):tr('Имя и фамилия')):phone?tr('Номер телефона'):tr('Ваши заметки');
 const correct=answer&&normalize(notes[n]||'')===normalize(answer.join(' '));
 return <div className="inll-body">
 <h2>{row.title}</h2>
 <div className="meta">{tr("INLL · запись")} {number(n)} {tr("· с.")} {row.page} {tr("· упр.")} {row.exercise}
 {row.last>row.first?tr(' · часть ')+(n-row.first+1)+tr(' из ')+(row.last-row.first+1):''}</div>
 {!quiz&&<small>{tr('Дополнительное аудио INLL · для самостоятельной практики')}</small>}
 <p>{row.prompt}</p>
 {letters&&<div className="inll-alphabet" lang="lb">{['ABCDE','FGHIJ','KLMNOP','QRSTU','VWXYZ'].map(group=><span key={group}>{group.split('').join(' ')}</span>)}</div>}
 {row.first!==row.last&&<div className="inll-tracks" role="group" aria-label={tr("Части упражнения")}>{Array.from({length:row.last-row.first+1},(_,i)=>i+row.first).map(k=>
 <button key={k} type="button" aria-pressed={k===n} aria-label={tr('Запись INLL ')+k} onClick={()=>{if(n!==k)select(k)}}>{number(k)}</button>)}</div>}
 {quiz&&n===quiz.track&&<p><b>{tr("Для мини-теста")}</b> · {quiz.question}</p>}
 <audio ref={player} key={n} aria-label={tr('Оригинал INLL ')+n} controls preload="none" src={row.audioUrl||track(n)}
 onPlay={()=>speech.stop()} onPlaying={()=>{if(n===quiz?.track)quiz.heard()}} onError={()=>fail(true)}/>
 {failed&&<p role="status">{tr("Запись не загрузилась. Откройте её на странице INLL под номером")} {number(n)}.</p>}
 {!quiz&&phrases.length>0&&<details><summary>{tr('Вспомнить фразы урока')}</summary>
 {phrases.map((x,i)=><p key={i}><b lang="lb">{x.lb}</b> — {x.ru}</p>)}</details>}
 {!letters&&(!quiz||answer||phone)&&<details className="inll-writing" open={!!answer||phone}>
 <summary>{answer||phone?prompt:tr('Сделать пометку для себя')}</summary>
 <div>{answer||phone?<><Instruction action="note" speech={speech}/> {prompt.toLowerCase()}</>:prompt}
 <textarea aria-label={prompt} key={n} rows={answer?1:2} maxLength={800} autoComplete="off" autoCorrect="off" spellCheck={false} lang="lb"
 value={notes[n]||''} onChange={e=>{write({...notes,[n]:e.target.value});check({...checked,[n]:false})}}/></div>
 {answer&&<><button className="link" disabled={!notes[n]?.trim()} onClick={()=>{check({...checked,[n]:true});if(n===quiz?.track)quiz.help()}}>{tr("Проверить написание")}</button>
 <div role="status">{checked[n]&&(correct?tr('Верно!'):<>{tr("Сверьте с записью ·")} <b lang="lb">{answer.join(' ')}</b></>)}</div></>}
 <small>{tr("При выходе из упражнения поле очистится.")}</small></details>}
 <details className="inll-print"><summary>{tr('Упражнение и ответы на сайте INLL')}</summary>
 {row.prompt!==row.instruction&&<p>{row.instruction}</p>}
 <div className="inll-links">
 {!row.audioUrl&&<a href={book+(row.page+1)} target="_blank" rel="noreferrer">{tr("Страница")} {row.page} ↗</a>}
 <a href={row.source} target="_blank" rel="noreferrer">{tr("Аудио на INLL ↗")}</a>
 {!letters&&<a href={row.answers} onClick={quiz?.help} target="_blank" rel="noreferrer">{tr("Ответы к разделу ↗")}</a>}
 </div></details>
 {quiz&&<button className="link" onClick={quiz.read}>{tr("Прочитать пример вместо аудио")}</button>}
 <Next label={n<row.last?tr('Дальше · запись ')+number(n+1):label} next={()=>n<row.last?select(n+1):next()}/>
 </div>
}
