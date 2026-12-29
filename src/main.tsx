import {t as tr,translated} from './i18n';
import {LanguagePicker} from './LanguagePicker';
import {Access,SaveCode,SignOut,type Mode} from './Access';
import {LockKeyhole} from 'lucide-react';
import React,{useEffect,useState} from 'react';
import {createRoot} from 'react-dom/client';
import {createPortal} from 'react-dom';
import {Mic,Volume2,RotateCcw,ChartNoAxesColumn,Check,Headphones,MessageCircle,Settings2,ExternalLink,Bookmark,Play,Square,Menu,X,LoaderCircle,ChevronLeft,ChevronRight,Download,ShieldCheck,FlaskConical,Info} from 'lucide-react';
import {api,send,bindSession} from './api';
import {useSpeech} from './useSpeech';
import {Recorder} from './Recorder';
import type {Course,Lesson,State,Comparison,Microtext,Grammar} from './types';
import './styles.css';
import './practice.css';

import {Archive,Book,Library} from './Book';
import './archive.css';
import {AudioSource} from './AudioSource';
import {recording} from './pronunciation';
import {Trainer} from './Trainer';
import {Account} from './Account';
import './learning.css';
import './mobile.css';
import './trainer.css';
import {Dictionary} from './Dictionary';
import {SoundIndex} from './SoundIndex';
import {Feedback,FeedbackLog} from './Feedback';
type View=Mode|'feedback'|'trainer'|'lectures'|'lesson'|'curriculum'|'texts'|'speaking'|'dictionary'|'progress'|'sources';
type Speech=ReturnType<typeof useSpeech>;
const nav:[View,string][]=[['curriculum',tr('Уроки')],['trainer',tr('Тренажёр')],['dictionary',tr('Словарь')],['progress',tr('Личный кабинет')]];
const benefits={
 trainer:tr('чаще тренировать то, что пока трудно вспомнить'),
 progress:tr('сохранять прогресс и продолжать уроки на любом устройстве')
};
type LockedPage=keyof typeof benefits;
const locked=(key:View):key is LockedPage=>Object.hasOwn(benefits,key);
function LockedLink({page,label,active,show}:{page:LockedPage;label:string;active:boolean;show:(page:LockedPage|null)=>void}){
 const ref=React.useRef<HTMLSpanElement>(null);
 const id='access-'+page;
 useEffect(()=>{
  if(!active)return;
  const outside=(e:PointerEvent)=>{if(!ref.current?.contains(e.target as Node))show(null)};
  const escape=(e:KeyboardEvent)=>{
   if(e.key!=='Escape')return;
   if(ref.current?.contains(document.activeElement))ref.current.querySelector('button')?.focus();
   show(null);
  };
  document.addEventListener('pointerdown',outside);
  document.addEventListener('keydown',escape);
  return ()=>{document.removeEventListener('pointerdown',outside);document.removeEventListener('keydown',escape)};
 },[active,show]);
 return <span className="locked-link" ref={ref}
  onPointerEnter={e=>{if(e.pointerType==='mouse')show(page)}}
  onPointerLeave={e=>{if(e.pointerType==='mouse'&&active&&!e.currentTarget.querySelector('a:focus'))show(null)}}
  onBlur={e=>{if(active&&!e.currentTarget.contains(e.relatedTarget))show(null)}}>
  <button type="button" aria-expanded={active} aria-controls={id} aria-describedby={active?id:undefined}
   onFocus={e=>{if(e.currentTarget.matches(':focus-visible'))show(page)}}
   onClick={e=>show(active&&(e.nativeEvent as PointerEvent).pointerType==='touch'?null:page)}>
   <LockKeyhole size={12} aria-label={tr("После входа")}/> {label}
  </button>
  <span id={id} className="access-hint" hidden={!active}>
   <span><a href="#register" onClick={()=>show(null)}>{tr("Создайте личный кабинет")}</a>{tr(", чтобы")} {benefits[page]}{tr(". Это бесплатно.")}</span>
  </span>
 </span>
}

const getPrefs=()=>{try{return JSON.parse(localStorage.getItem('lux-prefs')||'{}');}catch{return {};}};

function App(){
 const [course,setCourse]=useState<Course|null>(null),[state,setState]=useState<State|null>(null),[view,setView]=useState<View>('curriculum'),[error,setError]=useState(''),[settings,setSettings]=useState(false),[voice,setVoice]=useState<string>(getPrefs().voice||'maxine'),[speed,setSpeed]=useState<number>(getPrefs().speed||1);
 const [hint,showHint]=useState<LockedPage|null>(null);
 const [menu,showMenu]=useState(false); const originals=false;
 const [code,setCode]=useState('');
 const [route,go]=useState(location.hash);
 const [resetting,resetBusy]=useState(false),[notice,announce]=useState('');
 const resetProgress=async()=>{
  if(resetting)return;
  resetBusy(true);setError('');
  try{
   speech.stop();
   const fresh=await api<State>('state',{method:'DELETE'});
   setState(fresh);setSettings(false);navigate('progress');
   announce(tr('Прогресс сброшен. Можно начать со вступления к первому уроку.'));
   try{localStorage.setItem('lux-reset',String(fresh.revision))}catch{}
  }catch{setError(tr('Сброс не подтверждён. Проверьте соединение и повторите попытку.'));setSettings(false)}
  finally{resetBusy(false)}
 };
 useEffect(()=>{
  const changed=(e:StorageEvent)=>{if(e.key==='lux-session'){location.reload();return}if(e.key==='lux-reset'){location.replace('#progress');location.reload()}};
  window.addEventListener('storage',changed);return()=>window.removeEventListener('storage',changed);
 },[]);
 useEffect(()=>{const changed=()=>{speech.stop();go(location.hash)};window.addEventListener('hashchange',changed);return()=>window.removeEventListener('hashchange',changed)},[]);
 useEffect(()=>{showMenu(false);showHint(null);if(/^#review(?:\/|$)/.test(route)){
  const next=route.replace('#review','#trainer/cards');
  history.replaceState(history.state,'',next);go(next);return;
 }
 const path=route.slice(1).split('/')[0] as View;setView(nav.some(([k])=>k===path)||['feedback','lesson','lectures','texts','speaking','sources','login','register','change','recover','backup'].includes(path)?path:'curriculum');window.scrollTo(0,0)},[route]);
 const speech=useSpeech(voice,speed);
 useEffect(()=>{Promise.all([api<Course>('course'),api<State>('state')]).then(([c,s])=>{bindSession(s.viewer.key);setCourse(translated(c));setState(s);}).catch(e=>setError(e.message));},[]);
 useEffect(()=>{
  if(code)return;
  let live=true;
  const refresh=()=>{void api<State>('state').then(fresh=>{if(live)bindSession(fresh.viewer.key);if(live)setState(old=>!old||(fresh.revision??0)>=(old.revision??0)?fresh:old)}).catch(()=>{})};
  window.addEventListener('focus',refresh);
  if(state&&(view==='progress'||view==='trainer'||view==='dictionary'))refresh();
  return ()=>{live=false;window.removeEventListener('focus',refresh)};
 },[view,code]);
 useEffect(()=>{localStorage.setItem('lux-prefs',JSON.stringify({voice,speed,originals}));},[voice,speed,originals]);
 const update=async(promise:Promise<State>)=>{try{const next=await promise;setState(previous=>!previous||(next.revision||0)>=(previous.revision||0)?next:previous);}catch(e){setError((e as Error).message);throw e;}};
 if(!course||!state)return error?createPortal(<>
  <div role="alert">{tr("Не удалось открыть курс. Проверьте соединение и попробуйте ещё раз.")}</div>
  <button onClick={()=>location.reload()}>{tr("Попробовать ещё раз")}</button>
 </>,document.getElementById('startup-error')!):null;

 if(code)return <SaveCode code={code}/>;
 const login=state.viewer.login;
 const protectedPage=!login&&locked(view);
 const [,lessonId,number,segment,trackId]=route.slice(1).split('/');
 const lesson=course.lessons.find(l=>l.id===lessonId)||course.lessons[0];
 const step=Number.isInteger(+number)&&lesson.blocks[+number]?+number:0;
 // Audio practice is nested under stable block numbers used by existing accounts.
 const stops=lesson.textbook.filter(t=>!t.integrated&&t.after===step);
 const audio=segment==='inll'?stops.find(t=>t.first===Number(trackId)):undefined;
 const upcoming=stops[audio?stops.indexOf(audio)+1:0];
 const navigate=(v:View|'trainer/cards'|'trainer/cards/hard'|'trainer/cards/all')=>{showMenu(false);speech.stop();location.hash=v;setView(v.split('/')[0] as View);window.scrollTo(0,0)};
 const openLesson=(id:string,n=0,writing=false,audio?:number)=>{announce('');speech.stop();location.hash='lesson/'+id+'/'+n+(writing?'/homework':audio?'/inll/'+audio:'');window.scrollTo(0,0);if(id==='cours'&&n===0)return;void update(send('state',{lessonId:id,step:n,audio},'PUT')).catch(()=>{});};
 const record=(key:string,result:string,item?:string,cardId?:string)=>{const [skill,topic]=key.split('@');void update(send('events',{lessonId:topic||lesson.id,step:topic?course.lessons.find(l=>l.id===topic)?.blocks.findIndex(b=>b.kind==='story'):step,skill,result,cardId,item:topic?undefined:item})).catch(()=>{})};
 const review=(id:string,remembered:boolean)=>update(send('review',{id,remembered}));
 
 const recap=lesson.blocks.findIndex(b=>b.kind==='recap');
 const nextIndex=step+1;
 const advance=async(skipped=false)=>{try{
  if(!audio&&step>0&&step<recap){await update(send('studied',{lessonId:lesson.id,step,skipped}));record('familiarity','viewed')}
  if(upcoming)openLesson(lesson.id,step,false,upcoming.first);else openLesson(lesson.id,nextIndex)
 }catch{}};
 const round=async(kind:string,action:string,id?:string,remembered?:boolean)=>{
  try{await update(send('round',{lessonId:lesson.id,kind,action,id,remembered}));}
  catch(e){
   const current=await api<State>('state');bindSession(current.viewer.key);
   setState(current);
   const saved=current.rounds?.[lesson.id]?.[kind as 'recap'|'mix'];
   if(saved&&(action==='start'||(id&&saved.ids.slice(0,saved.answers.length).includes(id)))){setError('');return}
   throw e;
  }
 };
 const practice={course,speech,record,review,
  write:(id:string,answer:string,reveal:boolean)=>update(send('homework',{lessonId:lesson.id,id,answer,reveal})),next:()=>advance(),skip:()=>advance(true),nextName:upcoming?'INLL · '+upcoming.title:lesson.blocks[nextIndex]?.title,round};
 return <div className="edition"><header className="mast"><button className="logotype" onClick={()=>navigate('curriculum')}>Schwätz mat mir</button><button className="mobile-toggle" aria-expanded={menu} aria-controls="course-nav" onClick={()=>{showHint(null);showMenu(!menu)}}>{menu?<X size={19}/>:<Menu size={19}/>}{tr("Меню")}</button><nav id="course-nav" className={menu?'open':''}>{nav.map(([key,label],i)=><React.Fragment key={key}>{i?<span className="nav-comma">, </span>:null}
 {!login&&locked(key)?<LockedLink page={key} label={label} active={hint===key} show={showHint}/>:
 <button aria-current={key===view||(key==='curriculum'&&view==='lesson')?'page':undefined} onClick={()=>navigate(key)}>{label}</button>}
 </React.Fragment>)}
 {!login&&<><span className="nav-comma">, </span><button className="access-nav" onClick={()=>navigate('login')}>{tr("Войти")}</button></>}</nav><div className="course-settings"><button className="preferences" onClick={()=>{showMenu(false);setSettings(true)}}><Volume2 aria-hidden="true" size={18}/>{originals?tr('Звук · LOD'):tr('Звук ↗')}</button><LanguagePicker/></div></header>
 {error&&<div role="alert" className="global-error">{error} <button className="link" onClick={()=>location.reload()}>{tr("Загрузить сохранённое место")}</button><button onClick={()=>setError('')} aria-label={tr("Закрыть ошибку")}><X size={16}/></button></div>}
 {notice&&<div className="notice" role="status">{notice}<button onClick={()=>announce('')} aria-label={tr("Закрыть сообщение")}>×</button></div>}
 <main>
 {view==='feedback'&&(state.viewer.canReview?<FeedbackLog/>:<a href="#progress">{tr('Личный кабинет →')}</a>)}
 {(protectedPage||view==='login'||view==='register'||view==='change'||view==='backup'||view==='recover')&&(login&&view!=='change'&&view!=='backup'?<div className="guest">{login}<a href="#progress">{tr("Личный кабинет →")}</a><SignOut/></div>:<Access key={view} login={login} onCode={setCode} mode={login?(view==='backup'?'backup':'change'):view==='register'||view==='recover'?view:'login'}/>)}
 {login&&view==='progress'&&<div className="session-actions"><strong>{login}</strong>{state.viewer.canReview&&<a href="#feedback">{tr("Журнал правок")}</a>}<a href="#backup">{tr("Код восстановления")}</a><a href="#change">{tr("Сменить пароль")}</a><SignOut/></div>}
 {view==='curriculum'&&<Archive course={course} state={state} open={openLesson}/>}
 {view==='lesson'&&<Book key={lesson.id+':'+step+':'+audio?.first} audio={audio} l={lesson} step={step} state={state} open={openLesson} home={()=>navigate('curriculum')} p={practice}/>}
 {view==='lectures'&&<div className="wide-page"><PageHeader eyebrow="Lëtzebuergesch · A1 · A2 · B1" title={tr("Вступления к урокам")} subtitle={tr("Голос Maxine · синтез речи. Сначала послушайте вступление. Следите за словами и ответьте вслух во время паузы. Перевод можно переключить или скрыть.")}/>
 <div className="recordings">{course.lessons.map((l,i)=><button key={l.id} onClick={()=>openLesson(l.id,0)}><span className="meta">{String(i+1).padStart(2,'0')}</span><b lang="lb">{l.title}</b><span>{l.subtitle}</span><span className="meta">2:00 ↗</span></button>)}</div></div>}
 {view==='texts'&&<Library course={course} p={practice} open={openLesson}/>}
   {view==='speaking'&&<div className="wide-page narrow"><PageHeader eyebrow="Sproochmaschinn" title={tr("Практика вслух")} subtitle={tr("Введите фразу, послушайте её и повторите вслух. Можно записать себя и сравнить с образцом.")}/><Playground speech={speech}/></div>}
   {view==='dictionary'&&route==='#dictionary/sounds'&&<SoundIndex course={course} speech={speech}/>}
   {view==='dictionary'&&route!=='#dictionary/sounds'&&<Dictionary course={course} state={state} speech={speech}/>}
   {login&&view==='trainer'&&<Trainer key={route} cardMode={route==='#trainer/cards/all'?'all':route==='#trainer/cards/hard'?'hard':route==='#trainer/cards'?'today':undefined} course={course} state={state} review={review} speech={speech} open={openLesson}/>}
   {login&&view==='progress'&&<Account course={course} state={state} open={openLesson} review={(difficult,today)=>navigate(today?'trainer/cards':difficult?'trainer/cards/hard':'trainer/cards/all')} settings={()=>setSettings(true)}/>}
   {view==='sources'&&<div className="wide-page"><PageHeader eyebrow={tr("Источники курса · A1 · A2 · B1")} title={tr("Откуда берётся каждый урок.")} subtitle={tr("Отдельно отмечаем проверенные подключения, ограничения и работу, которая ещё впереди.")}/><div className="source-banner"><ShieldCheck/><div><strong>{tr("Речь настоящая. Оценки произношения нет.")}</strong><p>{tr("TTS и ASR подключены к ZLS. Совпадение расшифровки с образцом не оценивает звуки, ударение или интонацию.")}</p></div></div><div className="source-grid">{course.sources.map(s=><article className="source-card" key={s.id}><span className="eyebrow">{s.state}</span><h2>{s.name}</h2><p>{s.scope}</p><small>{s.license}</small><a href={s.url} target="_blank" rel="noreferrer">{tr("Открыть источник")}<ExternalLink size={14}/></a></article>)}</div><div className="remaining"><h2>{tr("Как устроен курс")}</h2><p>{tr("Вводный урок знакомит с программой курса. Памятка с фразами со страницы 5 доступна во вводном уроке и в словаре. Основная программа начинается со страницы 8 и охватывает шесть глав A1. Задания для самостоятельной практики составлены по темам учебника.")}</p></div></div>}

 </main><footer className="colophon"><button onClick={()=>navigate('curriculum')}>Schwätz mat mir ↑</button><button onClick={()=>navigate('sources')}>{tr("Источники и доступ")}</button><button onClick={()=>setSettings(true)}>{tr("Настройки")}</button></footer>
  {!settings&&!protectedPage&&['curriculum','lesson','lectures','texts','speaking','trainer','dictionary','sources'].includes(view)&&
   <Feedback key={route} owner={!!state.viewer.canReview}
    page={view==='lesson'?'#lesson/'+lesson.id+'/'+step+(audio?'/inll/'+audio.first:segment==='homework'?'/homework':''):
     ['#dictionary/sounds','#trainer/cards','#trainer/cards/all','#trainer/cards/hard'].includes(route)?route:'#'+view}
    label={view==='lesson'?[lesson.level||'A1',lesson.title,step?tr('Шаг')+' '+step:tr('Вступление'),audio?.title].filter(Boolean).join(' · '):
     nav.find(([k])=>k===view)?.[1]||({lectures:tr('Вступления к урокам'),texts:tr('Микротексты'),speaking:tr('Практика вслух'),sources:tr('Источники и доступ')} as Record<string,string>)[view]}/>}
  {settings&&<div className="modal-backdrop" onClick={()=>setSettings(false)}><section className="settings-modal" role="dialog" aria-modal="true" aria-label={tr("Настройки")} onClick={e=>e.stopPropagation()}><button autoFocus className="modal-close icon-button" aria-label={tr("Закрыть настройки")} onClick={()=>setSettings(false)}><X/></button><h2>{tr("Звук и данные")}</h2><p className="microcopy">{tr("Фразы уроков озвучивает Sproochmaschinn. Ссылки LOD помогают сверить отдельные слова и формы.")}</p><label>{tr("Голос в упражнениях")}<select disabled={originals} value={voice} onChange={e=>{speech.stop();setVoice(e.target.value);}}><option value="maxine">{tr("Maxine · женский")}</option><option value="max">{tr("Max · мужской")}</option><option value="claude">{tr("Claude · мужской")}</option></select></label><label>{tr("Скорость воспроизведения")}<select value={speed} onChange={e=>{speech.stop();setSpeed(Number(e.target.value));}}><option value={1}>{tr("Обычная · 1×")}</option><option value={0.8}>{tr("Медленнее · 0,8×")}</option><option value={0.65}>{tr("Очень медленно · 0,65×")}</option></select></label><p className="microcopy">{tr("Голос можно выбрать для обычных упражнений. В диалогах каждый говорит своим голосом. Вступления и итоги читает Maxine.")}</p><hr/><h3>{tr("Ваши данные")}</h3><p>{login?tr('Прогресс сохраняется в вашем кабинете.'):tr('Гостевые занятия временные. Зарегистрируйтесь, чтобы сохранить их.')} {tr("Записи вашего голоса остаются в текущей вкладке до удаления или перехода к другому шагу.")}</p>{login?<div className="settings-actions"><a className="button outline" href="./api/export" download>{tr("Скачать прогресс")}</a><details className="delete-confirm"><summary>{tr("Удалить весь прогресс")}</summary><p>{tr("Удалятся результаты заданий, отметки карточек и сохранённое место во всех уроках. Записи вступлений и сам курс останутся. Действие нельзя отменить.")}</p><button className="button danger" disabled={resetting} onClick={resetProgress}>{resetting?tr('Сбрасываем…'):tr('Удалить мои данные')}</button></details><SignOut/></div>:<div className="action-row"><button className="link" onClick={()=>{setSettings(false);navigate('register')}}>{tr("Создать кабинет")}</button><button className="link" onClick={()=>{setSettings(false);navigate('login')}}>{tr("Войти")}</button></div>}</section></div>}
 </div>;
}

function PageHeader({eyebrow,title,subtitle}:{eyebrow:string;title:string;subtitle:string}){return <div className="page-header"><div className="eyebrow">{eyebrow}</div><h1>{title}</h1><p className="page-subtitle">{subtitle}</p></div>;}
function SoundButton({text,speech,label=tr('Послушать')}:{text:string;speech:Speech;label?:string}){return <button className="button outline sound-button" onClick={()=>speech.playing?speech.stop():speech.speak(text)} disabled={speech.busy}>{speech.busy?<LoaderCircle className="spin" size={18}/>:speech.playing?<Square size={18}/>:<Volume2 size={18}/>} {speech.busy?tr('Готовим аудио…'):speech.playing?tr('Остановить'):label}</button>;}
function SpeechError({speech}:{speech:Speech}){return speech.error?<p role="alert" className="error">{speech.error}</p>:null;}
function Playground({speech}:{speech:Speech}){const [text,setText]=useState('Moien! Ech léiere Lëtzebuergesch.');return <><section className="panel"><div className="card-kicker">{tr("Liesmaschinn · текст в речь")}<Volume2 size={18}/></div><h2>{tr("Послушать фразу")}</h2><label className="field-label" htmlFor="speech-text">{tr("Текст на люксембургском")}</label><textarea id="speech-text" value={text} maxLength={1000} rows={3} onChange={e=>setText(e.target.value)}/>{(!speech.originals||recording(text))&&<SoundButton text={text} speech={speech} label={tr("Слушать")}/>}<AudioSource text={text} onSpeak={speech.speak} originals={speech.originals}/><SpeechError speech={speech}/><p className="microcopy">{tr("Произвольный текст не сохраняется в кеше. Текст озвучивает Sproochmaschinn. В словаре доступны справочные записи LOD.")}</p></section><section className="panel"><div className="card-kicker">{tr("Schreifmaschinn · речь в текст")}<Mic size={18}/></div><h2>{tr("Теперь ваша очередь.")}</h2><Recorder onSound={speech.stop} onAttempt={()=>{}}/></section></>;}

createRoot(document.getElementById('root')!).render(<App/>);
