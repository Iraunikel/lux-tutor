import {useEffect,useRef,useState} from 'react';
import {ArrowRight,Volume2} from 'lucide-react';
import type {PracticeItem} from '../content/training.mjs';
import type {Lesson,Microtext} from './types';
import type {useSpeech} from './useSpeech';
import {t as tr} from './i18n';

type Props={
 item:PracticeItem;lesson:Lesson;text?:Microtext;speech:ReturnType<typeof useSpeech>;
 last:boolean;commit:(ok:boolean)=>Promise<void>;next:(ok:boolean)=>void
};

function shuffle(values:string[]){
 const copy=[...values];
 for(let i=copy.length-1;i>0;i--){
  const j=Math.floor(Math.random()*(i+1));
  [copy[i],copy[j]]=[copy[j],copy[i]];
 }
 return copy;
}

// A comprehension question is about this recording or passage. Reading it
// counts as using the source, not revealing the answer to a recall card.
export function ComprehensionCard({item,lesson,text,speech,last,commit,next}:Props){
 const [options]=useState(()=>shuffle(text?.options??lesson.study.options));
 const [heard,listen]=useState(false),[read,show]=useState(false);
 const [failed,fail]=useState(false),[pending,wait]=useState(false),[error,warn]=useState(false);
 const [answer,setAnswer]=useState<string|null>(null);
 const audio=useRef<HTMLAudioElement>(null),lock=useRef(false);
 const clip=text?.dialogue?text.dialogue+'-dialogue':item.clip;
 const track=item.track;
 const src=track?'https://sdl.inll.lu/wp-content/uploads/2023/03/Audio-'+String(track).padStart(2,'0')+'.mp3':
  clip&&!speech.originals?'./lectures/'+clip+'.mp3':null;
 const passage=item.passage||'';
 const synth=text&&!clip&&!speech.originals;
 const reading=failed||(!src&&!synth);
 const proof=text?.lines[text.evidence];
 const checked=answer!==null,ok=answer===item.lb;
 const feedback=useRef<HTMLDivElement>(null);
 useEffect(()=>{
  const player=audio.current;
  return ()=>player?.pause();
 },[]);
 useEffect(()=>{
  if(checked)feedback.current?.scrollIntoView({block:'nearest'});
 },[checked]);
 const choose=async(value:string)=>{
  if(lock.current||checked)return;
  lock.current=true;wait(true);warn(false);
  audio.current?.pause();speech.stop();
  try{await commit(value===item.lb);setAnswer(value)}
  catch{warn(true);lock.current=false}finally{wait(false)}
 };
 const play=async()=>{
  if(speech.playing){speech.stop();return}
  if(await speech.speak(passage,false,text?.lines[0].voice))listen(true);
  else fail(true);
 };
 return <div className="practice-classic comprehension">
  <div className="practice-caption">{reading?tr('Прочитайте текст и выберите ответ.'):tr('Послушайте запись или прочитайте текст. Затем выберите ответ.')}</div>
  <h2 lang="lb">{item.ru}</h2>
  <p>{item.task}</p>
  {src&&!failed&&<>
   <audio ref={audio} controls preload="metadata" src={src} onPlaying={()=>listen(true)} onError={()=>fail(true)}/>
   <small>{track?tr('Запись INLL №')+' '+track:tr('Диалог · Max и Maxine · синтез речи')}</small>
  </>}
  {synth&&!failed&&<button className="button primary" onClick={play} disabled={speech.busy}>
   <Volume2 size={18}/>{speech.playing?tr('Остановить'):speech.busy?tr('Готовим запись…'):tr('Послушать целиком · синтез')}
  </button>}
  {failed&&<p role="status">{tr('Запись недоступна. Можно ответить по тексту.')}</p>}
  <details open={reading||undefined} onToggle={e=>{if(e.currentTarget.open)show(true)}}>
   <summary>{track?tr('Учебный пример к записи'):tr('Прочитать текст')}</summary>
   <div className="practice-script">{text?text.lines.map((line,i)=>
    <p key={i}>{line.role&&<b>{line.role} </b>}<span lang="lb">{line.lb}</span></p>
   ):<p lang="lb">{passage}</p>}</div>
  </details>
  {(heard||read||reading)&&<>
   <div className="answers" lang="lb">{options.map((v,i)=>
    <button key={v} disabled={pending||checked} className={checked?(v===item.lb?'right':v===answer?'wrong':''):''} onClick={()=>choose(v)}>
     <span>{String(i+1).padStart(2,'0')}</span>{v}
    </button>)}</div>
   {error&&<p role="alert">{tr('Не удалось сохранить ответ. Попробуйте ещё раз.')}</p>}
   {checked&&<div ref={feedback} className="practice-result" role="status">
    <div className={'practice-caption '+(ok?'right':'miss')}>{ok?tr('Верно!'):tr('Правильный ответ')} {!ok&&<b lang="lb">{item.lb}</b>}</div>
    {proof?<div className="practice-proof"><p>{proof.role&&<b>{proof.role} </b>}<span lang="lb">{proof.lb}</span></p><p>{proof.ru}{text?.id==='monday'?tr(' После вторника идёт среда.') : ''}</p></div>:<p>{lesson.study.explanation}</p>}
    <div className="practice-actions"><button className="button primary" onClick={()=>{audio.current?.pause();next(ok)}}>{last?tr('Итоги серии'):tr('Дальше')} <ArrowRight size={19}/></button></div>
   </div>}
  </>}
 </div>
}
