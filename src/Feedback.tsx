import {useEffect,useRef,useState} from 'react';
import {PencilLine,X} from 'lucide-react';
import {api,send} from './api';
import {language,dateLocale,t as tr} from './i18n';
import './feedback.css';

const privateArea='input,textarea,select,[contenteditable],.heard,.practice-own,[data-private],.microcopy,.token-answer,.session-actions,.correction-tools,dialog';
const clean=(text:string|undefined|null,n=500)=>(text||'').replace(/\s+/g,' ').trim().slice(0,n);
const element=(node:Node|null)=>node instanceof Element?node:node?.parentElement;
function selected(){
 const sel=window.getSelection();
 if(!sel||sel.isCollapsed||!sel.rangeCount)return '';
 const range=sel.getRangeAt(0);
 if(!element(range.commonAncestorContainer)?.closest('main')||element(range.commonAncestorContainer)?.closest(privateArea))return '';
 if(range.cloneContents().querySelector(privateArea))return '';
 return clean(sel.toString());
}
function excerpt(el:Element){
 if(el.closest(privateArea))return '';
 const cover=el.closest('.print');
 if(cover)return clean(cover.querySelector('b')?.textContent||cover.getAttribute('aria-label'));
 const target=el.closest('button,a,summary')||el.closest('audio,video,img,svg,[lang="lb"],p,li,th,td,h1,h2,h3,h4,label')||el;
 if(target.querySelector(privateArea))return '';
 if(target instanceof HTMLMediaElement)return (target.getAttribute('aria-label')||tr('Аудиозапись'))+' · '+Math.floor(target.currentTime)+' s';
 return clean(target.getAttribute('aria-label')||target.getAttribute('alt')||
  (target instanceof HTMLElement?target.innerText:target.textContent)||target.getAttribute('title'));
}

type Spot={page:string;context:string;quote:string};
export function Feedback({page,label,owner}:{page:string;label:string;owner:boolean}){
 const ref=useRef<HTMLDialogElement>(null),launcher=useRef<HTMLButtonElement>(null);
 const [spot,setSpot]=useState<Spot|null>(null),[picking,pick]=useState(false);
 const [note,write]=useState(''),[busy,wait]=useState(false),[error,warn]=useState(''),[sent,done]=useState(false);
 const [selection,mark]=useState('');
 function open(quote:string,el?:Element){
  const task=el?.closest<HTMLElement>('[data-task]')?.dataset.task||document.querySelector<HTMLElement>('.practice-run [data-task]')?.dataset.task;
  const heading=el?.closest('.homework')?.getAttribute('aria-label')||document.querySelector<HTMLElement>('.leaf h2,.practice-question h2')?.innerText;
  const context=clean([...new Set([label,heading,task].filter(Boolean))].join(' · '),240);
  setSpot({page,context,quote});pick(false);warn('');
  window.getSelection()?.removeAllRanges();
 }
 function close(){
  ref.current?.close();setSpot(null);write('');done(false);pick(false);warn('');launcher.current?.focus({preventScroll:true});
 }
 useEffect(()=>{
  if(spot&&!picking)ref.current?.showModal();
 },[spot,picking]);
 useEffect(()=>{
  const change=()=>mark(selected());
  function key(e:KeyboardEvent){
   if(e.key==='Escape'&&picking){e.preventDefault();if(spot)pick(false);else close();return}
   if(e.key==='Enter'&&(e.ctrlKey||e.metaKey)&&!spot&&!element(e.target as Node)?.closest(privateArea)){
    const text=selected();if(text){e.preventDefault();open(text,element(window.getSelection()?.anchorNode||null)||undefined)}
   }
  }
  function choose(e:MouseEvent){
   if(!picking||!(e.target instanceof Element)||e.target.closest('.correction-tools'))return;
   e.preventDefault();e.stopImmediatePropagation();
   // Native media controls and disabled buttons do not reliably emit click.
   const hit=Array.from(document.querySelectorAll('main audio,main video,main button:disabled')).find(n=>{
    const r=n.getBoundingClientRect();
    return r.width&&r.height&&e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom;
   })||e.target;
   open(excerpt(hit),hit);
  }
  document.addEventListener('selectionchange',change);
  document.addEventListener('keydown',key,true);
  document.addEventListener('click',choose,true);
  document.body.classList.toggle('choosing-spot',picking);
  return ()=>{
   document.removeEventListener('selectionchange',change);
   document.removeEventListener('keydown',key,true);
   document.removeEventListener('click',choose,true);
   document.body.classList.remove('choosing-spot');
  };
 },[page,label,picking,spot]);
 useEffect(()=>{
  const dock=document.querySelector('.step-dock');
  if(!dock)return;
  const observer=new ResizeObserver(()=>launcher.current?.style.setProperty('--dock',dock.getBoundingClientRect().height+'px'));
  observer.observe(dock);
  return ()=>observer.disconnect();
 },[page]);
 async function submit(){
  if(!spot||busy||!note.trim())return;
  wait(true);warn('');
  try{await send('feedback',{...spot,note:note.trim(),lang:language});done(true)}
  catch(e){warn(e instanceof Error?e.message:tr('Попробуйте ещё раз'))}
  finally{wait(false)}
 }
 return <div className="correction-tools">
 <button ref={launcher} type="button" className={'report-launch'+(selection?' selected':'')} hidden={!!spot||picking}
  aria-label={tr('Предложить правку')} title={tr('Выделите текст и нажмите Ctrl+Enter или ⌘+Enter. Или нажмите здесь и укажите место.')}
  onMouseDown={e=>e.preventDefault()} onClick={()=>{const s=selected()||selection;if(s)open(s,element(window.getSelection()?.anchorNode||null)||undefined);else pick(true)}}>
  <PencilLine size={16} aria-hidden="true"/><span>{selection?tr('Предложить правку'):tr('Нашли ошибку?')}</span>
 </button>
 {picking&&<div className="pick-banner"><span role="status">{tr('Нажмите на место, которое хотите исправить.')}</span>
 <button onClick={()=>open('')}>{tr('Вся страница')}</button><button onClick={()=>spot?pick(false):close()}>{tr('Отмена')}</button></div>}
 <dialog ref={ref} className="report-dialog" aria-labelledby="report-title" onCancel={e=>{e.preventDefault();if(!busy)close()}}>
  <button className="report-close" aria-label={tr('Закрыть')} disabled={busy} onClick={close}><X size={21}/></button>
  <h2 id="report-title">{sent?tr('Спасибо за правку!'):tr('Предложить правку')}</h2>
  {sent?<><p role="status">{owner?tr('Правка уже в очереди на внедрение.'):tr('Предложение отправлено на проверку.')}</p>
   <button className="report-submit" onClick={close}>{tr('Готово')}</button></>:
  <form onSubmit={e=>{e.preventDefault();void submit()}}>
   <div className="report-context">{spot?.context}</div>
   {spot?.quote&&<blockquote>{spot.quote}</blockquote>}
   <button type="button" className="report-link" disabled={busy} onClick={()=>{ref.current?.close();pick(true)}}>{spot?.quote?tr('Выбрать другое место'):tr('Указать фрагмент')}</button>
   <label>{tr('Что стоит исправить?')}<textarea required maxLength={1500} rows={4} value={note} onChange={e=>write(e.target.value)}/></label>
   <p>{owner?tr('Ваша правка сразу попадёт в «К внедрению».'):tr('Место и комментарий увидит только автор курса. Не указывайте личные данные.')}</p>
   {error&&<p role="alert">{error}</p>}
   <button className="report-submit" disabled={!note.trim()||busy}>{busy?tr('Отправляем…'):tr('Отправить')}</button>
  </form>}
 </dialog>
 </div>;
}

const labels=()=>({pending:tr('На проверку'),approved:tr('К внедрению'),done:tr('Внедрено'),declined:tr('Отклонено')});
type Status=keyof ReturnType<typeof labels>;
type Entry=Spot&{id:number;note:string;status:Status;author:string;created:number;lang:string};
type Inbox={items:Entry[];more:boolean;counts:Record<Status,number>};
export function FeedbackLog(){
 const tabs=labels();
 const [tab,setTab]=useState<Status>('pending'),[log,show]=useState<Inbox|null>(null);
 const [error,warn]=useState(''),[busy,wait]=useState(false);
 async function load(status:Status,append=false){
  warn('');wait(true);
  try{
   const next=await api<Inbox>('feedback?status='+status+(append?'&before='+log?.items.at(-1)?.id:''));
   if(append&&log)next.items=[...log.items,...next.items];
   show(next);setTab(status);
  }catch(e){warn((e as Error).message)}finally{wait(false)}
 }
 useEffect(()=>{void load('pending')},[]);
 async function move(item:Entry,status:Status){
  wait(true);warn('');
  try{
   await send('feedback',{id:item.id,from:item.status,status},'PATCH');
   await load(tab);
  }catch(e){warn((e as Error).message)}finally{wait(false)}
 }
 return <section className="correction-log">
  <a href="#progress">{tr('← Личный кабинет')}</a>
  <h1>{tr('Журнал правок')}</h1>
  <nav>{(Object.keys(tabs) as Status[]).map(k=><button key={k} aria-pressed={tab===k} disabled={busy} onClick={()=>load(k)}>{tabs[k]} · {log?.counts[k]||0}</button>)}</nav>
  {error&&<p role="alert">{error}</p>}
  {log&&!log.items.length&&!busy&&<p>{tr('Здесь пока нет правок.')}</p>}
  {log?.items.map(r=><article key={r.id}>
   <small>№ {r.id} · {r.author==='owner'?tr('Моя правка'):r.author==='guest'?tr('Гость'):tr('Участник')} · {new Date(r.created).toLocaleString(dateLocale)} · {r.lang.toUpperCase()}</small>
   <h3><a href={r.page} target="_blank" rel="noopener noreferrer">{r.context||r.page} ↗</a></h3>
   {r.quote&&<blockquote>{r.quote}</blockquote>}<p>{r.note}</p>
   <nav>
    {tab==='pending'&&<button disabled={busy} onClick={()=>move(r,'approved')}>{tr('Принять')}</button>}
    {tab==='approved'&&<button disabled={busy} onClick={()=>move(r,'done')}>{tr('Отметить внедрённой')}</button>}
    {(tab==='pending'||tab==='approved')&&<button disabled={busy} onClick={()=>move(r,'declined')}>{tr('Отклонить')}</button>}
    {tab!=='pending'&&<button disabled={busy} onClick={()=>move(r,'pending')}>{tr('Вернуть на проверку')}</button>}
   </nav>
  </article>)}
  {log?.more&&<button className="report-link" disabled={busy} onClick={()=>load(tab,true)}>{tr('Показать ещё')}</button>}
 </section>;
}
