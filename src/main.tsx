import {t as tr,translated,dateLocale} from './i18n';
import {LanguagePicker} from './LanguagePicker';
import {Access,SaveCode,SignOut,type Mode} from './Access';
import {LockKeyhole} from 'lucide-react';
import {memory} from '../content/training.mjs';
import React,{useEffect,useState} from 'react';
import {createRoot} from 'react-dom/client';
import {createPortal} from 'react-dom';
import {Mic,Volume2,RotateCcw,ChartNoAxesColumn,Check,Headphones,MessageCircle,Settings2,ExternalLink,Bookmark,Play,Square,Menu,X,LoaderCircle,ChevronLeft,ChevronRight,Download,ShieldCheck,FlaskConical,Info} from 'lucide-react';
import {api,send,bindSession} from './api';
import {useSpeech} from './useSpeech';
import {Recorder} from './Recorder';
import {RetrievalCard} from './RetrievalCard';
import type {Course,Lesson,State,Comparison,Microtext,Grammar} from './types';
import './styles.css';
import './practice.css';

import {Archive,Book,Library,PhraseGuide,useLetters} from './Book';
import './archive.css';
import {AudioSource} from './AudioSource';
import {recording} from './pronunciation';
import {Trainer} from './Trainer';
import {Account} from './Account';
import './learning.css';
import './mobile.css';
import './trainer.css';
import {SoundIndex} from './SoundIndex';
type View=Mode|'trainer'|'lectures'|'lesson'|'curriculum'|'texts'|'speaking'|'dictionary'|'review'|'progress'|'sources';
type Speech=ReturnType<typeof useSpeech>;
const nav:[View,string][]=[['curriculum',tr('Уроки')],['review',tr('Карточки')],['trainer',tr('Тренажёр')],['dictionary',tr('Словарь')],['progress',tr('Личный кабинет')]];
const benefits={
 review:tr('повторять слова и фразы по карточкам'),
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
 useEffect(()=>{showMenu(false);showHint(null);const path=route.slice(1).split('/')[0] as View;setView(nav.some(([k])=>k===path)||['lesson','lectures','texts','speaking','sources','login','register','change','recover','backup'].includes(path)?path:'curriculum');window.scrollTo(0,0)},[route]);
 const speech=useSpeech(voice,speed);
 useEffect(()=>{Promise.all([api<Course>('course'),api<State>('state')]).then(([c,s])=>{bindSession(s.viewer.key);setCourse(translated(c));setState(s);}).catch(e=>setError(e.message));},[]);
 useEffect(()=>{
  if(code)return;
  let live=true;
  const refresh=()=>{void api<State>('state').then(fresh=>{if(live)bindSession(fresh.viewer.key);if(live)setState(old=>!old||(fresh.revision??0)>=(old.revision??0)?fresh:old)}).catch(()=>{})};
  window.addEventListener('focus',refresh);
  if(state&&(view==='progress'||view==='trainer'))refresh();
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
 const navigate=(v:View|'review/hard'|'review/all')=>{showMenu(false);speech.stop();location.hash=v;setView(v.split('/')[0] as View);window.scrollTo(0,0)};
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
  write:(id:string,answer:string,reveal:boolean)=>update(send('homework',{lessonId:lesson.id,id,answer,reveal})),next:()=>advance(),skip:()=>advance(true),nextName:upcoming?upcoming.title:lesson.blocks[nextIndex]?.title,round};
 return <div className="edition"><header className="mast"><button className="logotype" onClick={()=>navigate('curriculum')}>Schwätz mat mir</button><button className="mobile-toggle" aria-expanded={menu} aria-controls="course-nav" onClick={()=>{showHint(null);showMenu(!menu)}}>{menu?<X size={19}/>:<Menu size={19}/>}{tr("Меню")}</button><nav id="course-nav" className={menu?'open':''}>{nav.map(([key,label],i)=><React.Fragment key={key}>{i?<span className="nav-comma">, </span>:null}
 {!login&&locked(key)?<LockedLink page={key} label={label} active={hint===key} show={showHint}/>:
 <button aria-current={key===view||(key==='curriculum'&&view==='lesson')?'page':undefined} onClick={()=>navigate(key)}>{label}</button>}
 </React.Fragment>)}
 {!login&&<><span className="nav-comma">, </span><button className="access-nav" onClick={()=>navigate('login')}>{tr("Войти")}</button></>}</nav><div className="course-settings"><button className="preferences" onClick={()=>{showMenu(false);setSettings(true)}}><Volume2 aria-hidden="true" size={18}/>{originals?tr('Звук · LOD'):tr('Звук ↗')}</button><LanguagePicker/></div></header>
 {error&&<div role="alert" className="global-error">{error} <button className="link" onClick={()=>location.reload()}>{tr("Загрузить сохранённое место")}</button><button onClick={()=>setError('')} aria-label={tr("Закрыть ошибку")}><X size={16}/></button></div>}
 {notice&&<div className="notice" role="status">{notice}<button onClick={()=>announce('')} aria-label={tr("Закрыть сообщение")}>×</button></div>}
 <main>
 {(protectedPage||view==='login'||view==='register'||view==='change'||view==='backup'||view==='recover')&&(login&&view!=='change'&&view!=='backup'?<div className="guest">{login}<a href="#progress">{tr("Личный кабинет →")}</a><SignOut/></div>:<Access key={view} login={login} onCode={setCode} mode={login?(view==='backup'?'backup':'change'):view==='register'||view==='recover'?view:'login'}/>)}
 {login&&view==='progress'&&<div className="session-actions"><strong>{login}</strong><a href="#backup">{tr("Код восстановления")}</a><a href="#change">{tr("Сменить пароль")}</a><SignOut/></div>}
 {view==='curriculum'&&<Archive course={course} state={state} open={openLesson}/>}
 {view==='lesson'&&<Book key={lesson.id+':'+step+':'+audio?.first} audio={audio} l={lesson} step={step} state={state} open={openLesson} home={()=>navigate('curriculum')} p={practice}/>}
 {view==='lectures'&&<div className="wide-page"><PageHeader eyebrow="Lëtzebuergesch · A1 · A2 · B1" title={tr("Вступления к урокам")} subtitle={tr("Голос Maxine · синтез речи. Сначала послушайте вступление. Следите за словами и ответьте вслух во время паузы. Перевод можно переключить или скрыть.")}/>
 <div className="recordings">{course.lessons.map((l,i)=><button key={l.id} onClick={()=>openLesson(l.id,0)}><span className="meta">{String(i+1).padStart(2,'0')}</span><b lang="lb">{l.title}</b><span>{l.subtitle}</span><span className="meta">2:00 ↗</span></button>)}</div></div>}
 {view==='texts'&&<Library course={course} p={practice} open={openLesson}/>}
   {view==='speaking'&&<div className="wide-page narrow"><PageHeader eyebrow="Sproochmaschinn" title={tr("Практика вслух")} subtitle={tr("Введите фразу, послушайте её и повторите вслух. Можно записать себя и сравнить с образцом.")}/><Playground speech={speech}/></div>}
   {view==='dictionary'&&route==='#dictionary/sounds'&&<SoundIndex course={course} speech={speech}/>}
   {view==='dictionary'&&route!=='#dictionary/sounds'&&<div className="wide-page"><PageHeader eyebrow={tr("Личный словарь · LOD")} title={tr("Словарь LOD")} subtitle={tr("Проверьте написание, перевод и произношение в официальном словаре. В разделе «Произношение по урокам» можно найти оригинальные записи и посмотреть, где остался синтез.")}/><a className="button outline" href="#dictionary/sounds">{tr("Произношение по урокам →")}</a><Dictionary course={course} speech={speech}/></div>}
   {login&&view==='trainer'&&<Trainer course={course} state={state} review={review} speech={speech} open={openLesson}/>}
   {login&&view==='review'&&<div className="wide-page narrow"><PageHeader eyebrow={tr("Интервальное повторение")} title={tr("Карточки")} subtitle={tr("Здесь только материал из пройденных блоков. Повторения через 1, 3, 7, 14 и 30 дней.")}/><ReviewCards key={route} initial={route.split('/')[1]} course={course} state={state} speech={speech} onReview={(id,remembered)=>update(send('review',{id,remembered}))}/></div>}
   {login&&view==='progress'&&<Account course={course} state={state} open={openLesson} review={(difficult,today)=>navigate(today?'review':difficult?'review/hard':'review/all')} settings={()=>setSettings(true)}/>}
   {view==='sources'&&<div className="wide-page"><PageHeader eyebrow={tr("Источники курса · A1 · A2 · B1")} title={tr("Откуда берётся каждый урок.")} subtitle={tr("Отдельно отмечаем проверенные подключения, ограничения и работу, которая ещё впереди.")}/><div className="source-banner"><ShieldCheck/><div><strong>{tr("Речь настоящая. Оценки произношения нет.")}</strong><p>{tr("TTS и ASR подключены к ZLS. Совпадение расшифровки с образцом не оценивает звуки, ударение или интонацию.")}</p></div></div><div className="source-grid">{course.sources.map(s=><article className="source-card" key={s.id}><span className="eyebrow">{s.state}</span><h2>{s.name}</h2><p>{s.scope}</p><small>{s.license}</small><a href={s.url} target="_blank" rel="noreferrer">{tr("Открыть источник")}<ExternalLink size={14}/></a></article>)}</div><div className="remaining"><h2>{tr("Как устроен курс")}</h2><p>{tr("Вводный урок знакомит с программой курса. Памятка с фразами со страницы 5 доступна во вводном уроке и в словаре. Основная программа начинается со страницы 8 и охватывает шесть глав A1. Задания для самостоятельной практики составлены по темам учебника.")}</p></div></div>}

 </main><footer className="colophon"><button onClick={()=>navigate('curriculum')}>Schwätz mat mir ↑</button><button onClick={()=>navigate('sources')}>{tr("Источники и доступ")}</button><button onClick={()=>setSettings(true)}>{tr("Настройки")}</button></footer>
  {settings&&<div className="modal-backdrop" onClick={()=>setSettings(false)}><section className="settings-modal" role="dialog" aria-modal="true" aria-label={tr("Настройки")} onClick={e=>e.stopPropagation()}><button autoFocus className="modal-close icon-button" aria-label={tr("Закрыть настройки")} onClick={()=>setSettings(false)}><X/></button><h2>{tr("Звук и данные")}</h2><p className="microcopy">{tr("Фразы уроков озвучивает Sproochmaschinn. Ссылки LOD помогают сверить отдельные слова и формы.")}</p><label>{tr("Голос в упражнениях")}<select disabled={originals} value={voice} onChange={e=>{speech.stop();setVoice(e.target.value);}}><option value="maxine">{tr("Maxine · женский")}</option><option value="max">{tr("Max · мужской")}</option><option value="claude">{tr("Claude · мужской")}</option></select></label><label>{tr("Скорость воспроизведения")}<select value={speed} onChange={e=>{speech.stop();setSpeed(Number(e.target.value));}}><option value={1}>{tr("Обычная · 1×")}</option><option value={0.8}>{tr("Медленнее · 0,8×")}</option><option value={0.65}>{tr("Очень медленно · 0,65×")}</option></select></label><p className="microcopy">{tr("Голос можно выбрать для обычных упражнений. В диалогах каждый говорит своим голосом. Вступления и итоги читает Maxine.")}</p><hr/><h3>{tr("Ваши данные")}</h3><p>{login?tr('Прогресс сохраняется в вашем кабинете.'):tr('Гостевые занятия временные. Зарегистрируйтесь, чтобы сохранить их.')} {tr("Записи вашего голоса остаются в текущей вкладке до удаления или перехода к другому шагу.")}</p>{login?<div className="settings-actions"><a className="button outline" href="./api/export" download>{tr("Скачать прогресс")}</a><details className="delete-confirm"><summary>{tr("Удалить весь прогресс")}</summary><p>{tr("Удалятся результаты заданий, отметки карточек и сохранённое место во всех уроках. Записи вступлений и сам курс останутся. Действие нельзя отменить.")}</p><button className="button danger" disabled={resetting} onClick={resetProgress}>{resetting?tr('Сбрасываем…'):tr('Удалить мои данные')}</button></details><SignOut/></div>:<div className="action-row"><button className="link" onClick={()=>{setSettings(false);navigate('register')}}>{tr("Создать кабинет")}</button><button className="link" onClick={()=>{setSettings(false);navigate('login')}}>{tr("Войти")}</button></div>}</section></div>}
 </div>;
}

function PageHeader({eyebrow,title,subtitle}:{eyebrow:string;title:string;subtitle:string}){return <div className="page-header"><div className="eyebrow">{eyebrow}</div><h1>{title}</h1><p className="page-subtitle">{subtitle}</p></div>;}
function SoundButton({text,speech,label=tr('Послушать')}:{text:string;speech:Speech;label?:string}){return <button className="button outline sound-button" onClick={()=>speech.playing?speech.stop():speech.speak(text)} disabled={speech.busy}>{speech.busy?<LoaderCircle className="spin" size={18}/>:speech.playing?<Square size={18}/>:<Volume2 size={18}/>} {speech.busy?tr('Готовим аудио…'):speech.playing?tr('Остановить'):label}</button>;}
function SpeechError({speech}:{speech:Speech}){return speech.error?<p role="alert" className="error">{speech.error}</p>:null;}
function Playground({speech}:{speech:Speech}){const [text,setText]=useState('Moien! Ech léiere Lëtzebuergesch.');return <><section className="panel"><div className="card-kicker">{tr("Liesmaschinn · текст в речь")}<Volume2 size={18}/></div><h2>{tr("Послушать фразу")}</h2><label className="field-label" htmlFor="speech-text">{tr("Текст на люксембургском")}</label><textarea id="speech-text" value={text} maxLength={1000} rows={3} onChange={e=>setText(e.target.value)}/>{(!speech.originals||recording(text))&&<SoundButton text={text} speech={speech} label={tr("Слушать")}/>}<AudioSource text={text} onSpeak={speech.speak} originals={speech.originals}/><SpeechError speech={speech}/><p className="microcopy">{tr("Произвольный текст не сохраняется в кеше. Текст озвучивает Sproochmaschinn. В словаре доступны справочные записи LOD.")}</p></section><section className="panel"><div className="card-kicker">{tr("Schreifmaschinn · речь в текст")}<Mic size={18}/></div><h2>{tr("Теперь ваша очередь.")}</h2><Recorder onSound={speech.stop} onAttempt={()=>{}}/></section></>;}

type Entry={id:string;lemma:string;ipa:string;partOfSpeech:string;nRuleForm?:string;audio?:string;translations:{en:string;fr:string;de:string}[];url:string;checkedAt:string};
function Dictionary({course,speech}:{course:Course;speech:Speech}){
 const [query,setQuery]=useState(''),[results,setResults]=useState<{id:string;word_lb:string;pos:string}[]>([]),[entry,setEntry]=useState<Entry|null>(null),[busy,setBusy]=useState(false),[error,setError]=useState('');
 const search=async(q:string)=>{if(!q.trim())return;setQuery(q);setBusy(true);setError('');setEntry(null);try{const data=await api<{results:typeof results}>(`lod?q=${encodeURIComponent(q)}`);setResults(data.results);if(data.results.length===0)setError(tr('Точного результата пока нет. Попробуйте начальную форму слова.'));}catch(e){setError((e as Error).message);}finally{setBusy(false);}};
 const lookup=async(id:string)=>{setBusy(true);setError('');try{setEntry(await api<Entry>(`lod/entry/${encodeURIComponent(id)}`));}catch(e){setError((e as Error).message);}finally{setBusy(false);}};
 return <><form className="search-form" onSubmit={e=>{e.preventDefault();search(query);}}><label htmlFor="word-search" className="sr-only">{tr("Слово в LOD")}</label><input id="word-search" value={query} onChange={e=>setQuery(e.target.value)} placeholder={tr("Например: moien, hëllefen, Numm")} maxLength={80}/><button className="button primary" disabled={busy||!query.trim()}>{busy?tr('Ищем…'):tr('Проверить в LOD')}</button></form>{error&&<p role="alert" className="error">{error}</p>}{results.length>0&&<div className="search-results">{results.map(r=><button key={r.id} onClick={()=>lookup(r.id)} disabled={busy}>{r.word_lb}<small>{r.pos}</small></button>)}</div>}{entry&&<article className="lod-entry"><div className="eyebrow">{tr("Официальный LOD ·")} {entry.id}</div><h2 lang="lb">{entry.lemma}</h2><p className="ipa">/{entry.ipa}/ <span>{entry.partOfSpeech}</span></p>{entry.nRuleForm&&<p>{tr("Форма по n-Reegel:")} <strong>{entry.nRuleForm}</strong></p>}{entry.translations.map((t,i)=><div className="lod-translations" key={i}>{['en','fr','de'].map(lang=><p key={lang}><span>{lang.toUpperCase()}</span>{t[lang as keyof typeof t]||'—'}</p>)}</div>)}{entry.audio&&<div className="native-audio"><span>{tr("Запись слова · LOD · носитель")}</span><audio controls src={entry.audio} onPlay={()=>speech.stop()}/></div>}<a href={entry.url} target="_blank" rel="noreferrer">{tr("Открыть полную статью, формы и примеры")}<ExternalLink size={14}/></a><small>{tr("Получено из LOD")} {new Date(entry.checkedAt).toLocaleDateString(dateLocale)}{tr(". Переводы на русский в карточках курса подготовлены отдельно.")}</small></article>}<details className="dictionary-guide" onToggle={e=>{if(!e.currentTarget.open)speech.stop()}}>
 <summary>{tr("Вводные фразы · с. 5")}</summary>
 <PhraseGuide lesson={course.lessons.find(l=>l.id==='cours')!} speech={speech}/>
 <a href="#lesson/cours/0">{tr("Открыть памятку и дополнительную тренировку →")}</a>
 </details><h2 className="section-title">{tr("Фразы из ваших уроков")}</h2><PhraseCatalog course={course} speech={speech} onSearch={search}/><SpeechError speech={speech}/></>;
}

function PhraseCatalog({course,speech,onSearch}:{course:Course;speech:Speech;onSearch:(query:string)=>void}){
 const letters=useLetters();
 const [filter,setFilter]=useState(''),[page,setPage]=useState(0);
 const phrases=course.cards.filter(c=>c.kind==='phrase'&&(c.lb+' '+c.ru+' '+c.topic).toLocaleLowerCase().includes(filter.toLocaleLowerCase()));
 const count=Math.max(1,Math.ceil(phrases.length/8));const visible=phrases.slice(page*8,(page+1)*8);
 return <><label className="field-label" htmlFor="course-word-filter">{tr("Найти среди фраз курса")}</label><input id="course-word-filter" className="catalog-filter" value={filter} onChange={e=>{setFilter(e.target.value);setPage(0);}} placeholder={tr("Слово, перевод или тема")}/><div className="dictionary-grid">{visible.map(p=><div className="dictionary-card" key={p.id}><span className="eyebrow">{p.topic}</span><strong lang="lb">{p.lb}</strong><p>{p.ru}</p>{/^letter:[A-Z]$/.test(p.id)?<button className="button text" onClick={()=>{speech.stop();letters.play(p.id.slice(-1))}}><Volume2 size={16}/>{tr("Слушать · INLL")}</button>:<><AudioSource text={p.lb} onSpeak={speech.speak} originals={speech.originals}/>{(!speech.originals||recording(p.lb))&&<button className="button text" disabled={speech.busy} onClick={()=>{letters.stop();speech.speak(p.lb)}}><Volume2 size={16}/>{tr("Послушать")}</button>}</>}<div><button className="button text" onClick={()=>onSearch(p.term)}>{tr("Проверить слово")}</button></div></div>)}</div>{letters.err&&<p role="alert">{letters.err}</p>}{!phrases.length&&<p className="note">{tr("Такой фразы пока нет. Для новых слов используйте поиск LOD выше.")}</p>}<div className="catalog-pages"><button className="button outline" disabled={page===0} onClick={()=>setPage(page-1)}>{tr("Предыдущие")}</button><span>{page+1} / {count}</span><button className="button outline" disabled={page>=count-1} onClick={()=>setPage(page+1)}>{tr("Следующие")}</button></div></>;
}

function ReviewCards({course,state,speech,onReview,initial}:{initial?:string;course:Course;state:State;speech:Speech;onReview:(id:string,remembered:boolean)=>Promise<void>}){
 const [index,setIndex]=useState(0),[all,setAll]=useState(initial==='all'||initial==='hard'),[filter,setFilter]=useState(initial==='hard'?'hard':'all');
 const letters=useLetters();
 const available=course.cards.filter(c=>state.introduced?.includes(c.id)||state.reviews[c.id]);
 const [sessionIds]=useState(()=>{const due=available.filter(c=>state.reviews[c.id]&&Date.parse(state.reviews[c.id].due)<=Date.now());const fresh=available.filter(c=>!state.reviews[c.id]);return [...due,...fresh.filter(c=>c.kind==='grammar').slice(0,4),...fresh.filter(c=>c.kind==='phrase').slice(0,6)].slice(0,10).map(c=>c.id);});
 const cards=available.filter(p=>(filter==='all'||p.kind===filter||(filter==='hard'&&state.reviews[p.id]?.lastRecall===false))&&(all||sessionIds.includes(p.id))&&(all||!state.reviews[p.id]||new Date(state.reviews[p.id].due).getTime()<=Date.now()));
 const card=cards[index%Math.max(1,cards.length)];
 const rate=async(id:string,remembered:boolean)=>{speech.stop();await onReview(id,remembered);};
 return <><div className="review-toolbar"><span>{cards.length} {tr("карточек")} {all?tr('для практики'):tr('на сегодня')}</span><button className="button text" onClick={()=>{setAll(!all);if(filter==='hard')setFilter('all');setIndex(0);}}>{all?tr('Только на сегодня'):tr('Всё изученное')}</button></div><div className="filter-tabs">{[['all',tr('Все')],['phrase',tr('Слова и фразы')],['grammar',tr('Грамматика')],['hard',tr('Ещё учу')]].map(([value,label])=><button className={filter===value?'selected':''} key={value} onClick={()=>{setFilter(value);if(value==='hard')setAll(true);setIndex(0);}}>{label}</button>)}</div>{card?<><div className="eyebrow">{card.topic} · {card.kind==='grammar'?tr('Применение правила'):tr('Самостоятельное вспоминание')}</div><RetrievalCard originals={speech.originals} key={card.id+':'+index} card={card} onRate={rate} onSpeak={text=>{if(/^letter:[A-Z]$/.test(card.id))letters.play(card.id.slice(-1));else speech.speak(text,false,card.voice)}}/><div className="action-row"><button className="button outline" onClick={()=>{speech.stop();setIndex(index+1);}}>{cards.length===1?tr('Повторить карточку'):tr('Следующая карточка')}</button><span className="microcopy">{tr("По графику ·")} {memory(state.reviews[card.id]).streak} {tr("из 3")}</span></div><SpeechError speech={speech}/></>:<div className="empty-state"><Check size={36}/><h2>{tr("Пока нет карточек.")}</h2><p>{tr("После первого блока урока здесь появятся знакомые фразы. Для досрочного повторения выберите «Всё изученное».")}</p></div>}<p className="microcopy">{tr("Чтобы закрепить карточку, вспомните ответ без подсказки три раза по графику. Досрочная практика не увеличивает счётчик.")}</p></>;
}

createRoot(document.getElementById('root')!).render(<App/>);
