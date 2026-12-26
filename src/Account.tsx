import {t as tr,dateLocale} from './i18n';
import {CardProgress,CardCounts,WritingStatus} from './Homework';
import {secured} from '../content/training.mjs';
import {useState} from 'react';
import {ArrowRight} from 'lucide-react';
import type {Course,Lesson,State} from './types';
import {Poster} from './Posters';
type Open=(id:string,step?:number,writing?:boolean,audio?:number)=>void;
const shortDate=(s:string)=>new Date(s).toLocaleDateString(dateLocale,{day:'numeric',month:'long'});
export function statusOf(l:Lesson,s:State){
 const finished=!!s.finished?.[l.id],rs=s.rounds?.[l.id];
 const done=l.blocks.map((b,i)=>b.kind==='recap'||b.kind==='mix'?!!rs?.[b.kind]?.finished:!!s.completed?.[l.id]?.includes(i));
 const count=done.slice(1,-1).filter(Boolean).length,total=l.blocks.length-2;
 // The last visited step can be ahead of the first unchecked step.
 const saved=s.bookmarks?.[l.id]??(s.lessonId===l.id?s.step:0);
 const bookmark=saved>0&&l.blocks[saved]?saved:0;
 const active=!!(count||bookmark||s.checks?.[l.id]||s.visited[l.id]?.length||rs);
 const audio=finished?undefined:l.textbook.find(t=>!t.integrated&&t.first===s.audioBookmarks?.[l.id]&&t.after===bookmark);
 const missing=done.findIndex((v,i)=>i>0&&!v);
 const step=finished?l.blocks.length-1:bookmark||(missing>0?missing:1);
 const phase=l.blocks[step].kind;
 const round=phase==='mix'||phase==='recap'?rs?.[phase]:null;
 const position=round?tr(' · сохранено ')+round.answers.length+tr(' из ')+round.ids.length:'';
 const grammarStep=l.blocks.findIndex(b=>b.kind==='grammar');
 return {finished,active,count,total,audio,step:active?step:0,round,position,done,grammarStep,rule:done[grammarStep]};
}
export function resumePoint(c:Course,s:State){
 const lessons=c.lessons.filter(l=>l.chapter);
 const last=lessons.findIndex(l=>l.id===s.lessonId);
 const current=lessons[last];
 const unfinished=(l:Lesson)=>!s.finished?.[l.id];
 const started=lessons.find(l=>unfinished(l)&&statusOf(l,s).active);
 const l=current&&unfinished(current)?current:
  started??lessons.slice(last+1).find(unfinished)??lessons.find(unfinished)??current??lessons[0];
 return {l,...statusOf(l,s)};
}
export function Account({course,state,open,review,settings}:{course:Course;state:State;open:Open;review:(difficult:boolean,today?:boolean)=>void;settings:()=>void}){
 const [filter,choose]=useState(tr('Все')),[name,rename]=useState(()=>localStorage.getItem('lux-display:'+state.viewer.login)||''),[edit,setEdit]=useState(false);
 const rows=course.lessons.map(l=>({l,...statusOf(l,state)}));
 const required=rows.filter(x=>x.l.chapter);
 const next=resumePoint(course,state),allDone=required.every(r=>r.finished);
 const completed=required.filter(x=>x.finished).length;
 const tests=Object.values(state.checks||{}).flatMap(x=>Object.values(x));
 const studiedRules=new Set(rows.filter(r=>r.rule).map(r=>r.l.id));
 const grammarCount=course.grammar.filter(g=>g.lessonIds.some(id=>studiedRules.has(id))).length;
 const cards=course.cards.filter(x=>state.introduced?.includes(x.id)||state.reviews[x.id]);
 const learned=secured(cards.map(c=>c.id),state.reviews);
 const difficult=cards.filter(x=>state.reviews[x.id]?.lastRecall===false);
 const due=cards.filter(x=>state.reviews[x.id]&&Date.parse(state.reviews[x.id].due)<=Date.now());
 const upcoming=cards.map(x=>state.reviews[x.id]?.due).filter(x=>x&&Date.parse(x)>Date.now()).sort()[0];
 const visible=rows.filter(x=>filter===tr('Все')||(filter===tr('Пройдены')?x.finished:filter===tr('В процессе')?x.active&&!x.finished:filter===tr('Грамматика')?x.rule:!x.active));
 return <div className="account">
 <div className="account-top"><h1>{name?name+tr(' · мой курс'):tr('Личный кабинет')}</h1>
 <button className="link" onClick={()=>setEdit(!edit)}>{edit?tr('Закрыть'):name?tr('Изменить имя'):tr('Добавить имя')}</button></div>
 {edit&&<form className="set-name" onSubmit={e=>{e.preventDefault();const n=String(new FormData(e.currentTarget).get('name')||'').trim();localStorage.setItem('lux-display:'+state.viewer.login,n);rename(n);setEdit(false)}}><label>{tr("Имя в этом браузере")}<input name="name" maxLength={32} defaultValue={name}/></label><button className="button primary">{tr("Сохранить")}</button></form>}
 <div className="account-hero">
 <div className="mini-print"><Poster lesson={next.l}/></div>
 <div className="return-to"><div className="meta">{allDone?tr('Курс пройден'):next.active?tr('Продолжить занятие'):tr('Следующее занятие')} {tr("· с.")} {next.l.pages}</div>
 <h2>{next.l.title}</h2><p>{next.l.subtitle}</p>
 {!allDone&&next.active&&<><progress max={next.total} value={next.count} aria-label={tr("Завершённые шаги")}/><p className="meta">{tr("Шаг")} {next.step} {tr("из")} {next.total} · {next.audio?.title||next.l.blocks[next.step].title}{next.position}</p></>}
 <button className="button primary" onClick={()=>allDone?review(false):open(next.l.id,next.step,false,next.audio?.first)}>{allDone?tr('Повторить карточки'):next.round?tr('Продолжить повторение'):next.active?tr('Продолжить урок'):tr('Начать со вступления')}<ArrowRight size={18}/></button>
 {next.active&&!allDone&&<button className="link" onClick={()=>open(next.l.id,0)}>{tr("Послушать вступление")}</button>}</div>
 <aside className="study-totals">
 <div><b>{completed} / {required.length}</b><span>{tr("Уроков пройдено")}</span>
 {(['A1','A2','B1'] as const).map(level=>{
  const group=required.filter(r=>(r.l.level||'A1')===level);
  return <small key={level} style={{display:'block'}}>{level} · {group.filter(r=>r.finished).length} / {group.length}</small>;
 })}</div>
 <div><b>{cards.length?learned+' / '+cards.length:'—'}</b><span>{tr("Карточек закреплено")}</span></div>
 <div><b>{grammarCount}</b><span>{tr("Тем грамматики пройдено")}</span></div>
 <div><b>{tests.length?tests.filter(Boolean).length+' / '+tests.length:'—'}</b><span>{tr("Верно с первой попытки")}</span></div>
 </aside></div>
 <section className="account-review"><div><h2>{tr("Карточки")}</h2><p>{tr("Для закрепления нужны три самостоятельных ответа по графику. Досрочный повтор не увеличивает счётчик.")}</p><p>{tr("Пора повторить —")} {due.length}.{!due.length&&upcoming?tr(' Ближайшее повторение — ')+shortDate(upcoming)+'.':''}</p></div>
 <div><button className="button outline" disabled={!cards.length} onClick={()=>review(false)}>{tr("Все карточки ·")} {cards.length}</button>{due.length>0&&<button className="button primary" onClick={()=>review(false,true)}>{tr("Повторить сегодня")}</button>}
 <button className="button outline" onClick={()=>review(true)} disabled={!difficult.length}>{tr("Ещё учу ·")} {difficult.length}</button></div></section>
 <div className="account-top"><h2>{tr("Мои темы")}</h2><div className="profile-tabs">{[tr('Все'),tr('В процессе'),tr('Пройдены'),tr('Грамматика'),tr('Впереди')].map(f=><button key={f} aria-pressed={filter===f} onClick={()=>choose(f)}>{f}</button>)}</div></div>
 {!visible.length&&<p>{tr("Здесь пока нет тем.")} <button className="link" onClick={()=>choose(tr('Все'))}>{tr("Показать весь курс")}</button></p>}
 {course.roadmap.filter(ch=>ch.topics.length).map(ch=>{
  const group=rows.filter(x=>x.l.level===ch.level&&x.l.chapter===ch.chapter),shown=visible.filter(x=>x.l.level===ch.level&&x.l.chapter===ch.chapter);
  if(!shown.length)return null;
  return <section className="profile-chapter" key={(ch.level||'A1')+ch.chapter}><div className="chapter-label"><span>{ch.chapter?(ch.level||'A1')+' · '+tr('Глава ')+ch.chapter+' · '+ch.title:tr('Вводный урок')}</span><span>{ch.chapter?group.filter(x=>x.finished).length+' / '+group.length:tr('По желанию')}</span></div>
  {shown.map(({l,finished,active,count,total,step,position,done,grammarStep,rule,audio})=>{
   const checks=Object.entries(state.checks?.[l.id]||{}),misses=[...new Set(checks.filter(([,ok])=>!ok).map(([k])=>Number(k.split('.')[0])))];
   const rs=state.rounds?.[l.id];
   return <details key={l.id} className="profile-lesson"><summary><span className="meta">{tr("с.")} {l.pages}</span><b>{filter===tr('Грамматика')?l.structure.title:l.title}</b><span>{filter===tr('Грамматика')?l.title:l.subtitle}</span>
   <span className="meta">{finished?tr('Пройдено'):active?count+tr(' из ')+total+tr(' шагов'):tr('Впереди')} <span className="expand-symbol" aria-hidden="true"/></span></summary>
   <div className="profile-body"><div><p>{l.goal}</p><p><b>{rule?tr('✓ Правило пройдено'):tr('Грамматика')}</b> · {l.structure.title}</p>
   <p>{finished?tr('Пройдено ')+shortDate(state.finished![l.id]):active?tr('Дальше — ')+(audio?.title||l.blocks[step].title)+position:l.chapter?tr('Сначала прослушайте вступление к уроку.'):tr('Можно заглядывать сюда в любой момент.')}</p>
   <div className="action-row"><button className="button primary" onClick={()=>open(l.id,filter===tr('Грамматика')?grammarStep:step,false,filter===tr('Грамматика')?undefined:audio?.first)}>{filter===tr('Грамматика')?tr('Повторить правило'):finished?tr('Итоги урока'):active?tr('Продолжить'):l.chapter?tr('Начать урок'):tr('Открыть памятку')} →</button>
   <button className="link" onClick={()=>open(l.id,0)}>{l.chapter?tr('Вступление · 2 мин'):tr('Вводный урок')}</button></div></div>
   <div>{active&&<p><CardCounts l={l} state={state}/></p>}{(active||l.cardIds.some(id=>state.reviews[id]||state.recognized?.[id]))&&<CardProgress l={l} state={state} course={course}/>}
   {finished&&<button className="link" onClick={()=>open(l.id,l.blocks.length-1,true)}><WritingStatus l={l} state={state}/> →</button>}
   {checks.length>0&&<p>{tr("Мини-тесты с первой попытки —")} {checks.filter(([,ok])=>ok).length} {tr("из")} {checks.length}.</p>}
   {misses.length>0&&<div>{tr("Стоит повторить")} {misses.map(i=><button className="link" key={i} onClick={()=>open(l.id,i)}>{l.blocks[i].title} ↗</button>)}</div>}
   {(['recap','mix'] as const).map(k=>{const r=rs?.[k];return r?<p key={k}>{k==='mix'?tr('Общее повторение'):tr('Повторение урока')} · {r.finished?tr('сама вспомнила ')+r.answers.filter(Boolean).length:tr('сохранено ')+r.answers.length} {tr("из")} {r.ids.length}</p>:null})}
   {state.orals?.[l.id]&&<p>{tr("Устная практика ·")} {state.orals[l.id]==='said'?tr('выполнена по вашей отметке'):tr('пропущена')}</p>}
   {done.some(Boolean)&&<div><div className="meta">{tr("Пройденные шаги")}</div>{l.blocks.map((b,i)=>done[i]&&<button key={i} className="link" onClick={()=>open(l.id,i)}>{b.title} ↗</button>)}</div>}</div></div>
   </details>
  })}</section>
 })}
 <p className="profile-foot">{tr("Урок считается пройденным после двух повторений. Закрепление карточек учитывается отдельно, в том числе в следующих уроках. Мини-тесты и письменные задания проверяет приложение. Устное вспоминание вы оцениваете сами.")}</p>
 <div className="action-row"><a href="./api/export" download>{tr("Скачать прогресс ↗")}</a><button className="link" onClick={settings}>{tr("Настройки и сброс прогресса")}</button></div>
 </div>
}
