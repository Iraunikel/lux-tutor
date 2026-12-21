import {CardProgress,WritingStatus} from './Homework';
import {secured} from '../content/training.mjs';
import {useState} from 'react';
import {ArrowRight} from 'lucide-react';
import type {Course,Lesson,State} from './types';
import {Poster} from './Posters';
type Open=(id:string,step?:number,writing?:boolean,audio?:number)=>void;
const shortDate=(s:string)=>new Date(s).toLocaleDateString('ru-RU',{day:'numeric',month:'long'});
export function statusOf(l:Lesson,s:State){
 const finished=!!s.finished?.[l.id],rs=s.rounds?.[l.id];
 const done=l.blocks.map((b,i)=>b.kind==='recap'||b.kind==='mix'?!!rs?.[b.kind]?.finished:!!s.completed?.[l.id]?.includes(i));
 const count=done.slice(1,-1).filter(Boolean).length,total=l.blocks.length-2;
 const active=!!(count||s.bookmarks?.[l.id]||s.checks?.[l.id]||s.visited[l.id]?.length||rs);
 const audio=finished?undefined:l.textbook.find(t=>!t.integrated&&t.first===s.audioBookmarks?.[l.id]&&t.after===s.bookmarks?.[l.id]);
 const step=audio?audio.after:finished?l.blocks.length-1:done.findIndex((v,i)=>i>0&&!v);
 const phase=l.blocks[step].kind;
 const round=phase==='mix'||phase==='recap'?rs?.[phase]:null;
 const position=round?' · сохранено '+round.answers.length+' из '+round.ids.length:'';
 const grammarStep=l.blocks.findIndex(b=>b.kind==='grammar');
 return {finished,active,count,total,audio,step:active?step:0,round,position,done,grammarStep,rule:done[grammarStep]};
}
export function resumePoint(c:Course,s:State){
 const lessons=c.lessons.filter(l=>l.chapter);
 const last=lessons.findIndex(l=>l.id===s.lessonId);
 let l=lessons[Math.max(0,last)];
 if(s.finished?.[l.id])l=lessons.slice(last+1).find(item=>!s.finished?.[item.id])||lessons.find(item=>!s.finished?.[item.id])||l;
 return {l,...statusOf(l,s)};
}
export function Account({course,state,open,review,settings}:{course:Course;state:State;open:Open;review:(difficult:boolean,today?:boolean)=>void;settings:()=>void}){
 const [filter,choose]=useState('Все'),[name,rename]=useState(()=>localStorage.getItem('lux-display:'+state.viewer.login)||''),[edit,setEdit]=useState(false);
 const rows=course.lessons.map(l=>({l,...statusOf(l,state)}));
 const required=rows.filter(x=>x.l.chapter);
 const next=resumePoint(course,state),allDone=required.every(r=>r.finished);
 const completed=required.filter(x=>x.finished).length;
 const tests=Object.values(state.checks||{}).flatMap(x=>Object.values(x));
 const cards=course.cards.filter(x=>state.introduced?.includes(x.id)||state.reviews[x.id]);
 const learned=secured(cards.map(c=>c.id),state.reviews);
 const difficult=cards.filter(x=>state.reviews[x.id]?.lastRecall===false);
 const due=cards.filter(x=>state.reviews[x.id]&&Date.parse(state.reviews[x.id].due)<=Date.now());
 const upcoming=cards.map(x=>state.reviews[x.id]?.due).filter(x=>x&&Date.parse(x)>Date.now()).sort()[0];
 const visible=rows.filter(x=>filter==='Все'||(filter==='Пройдены'?x.finished:filter==='В процессе'?x.active&&!x.finished:filter==='Грамматика'?x.rule:!x.active));
 return <div className="account">
 <div className="account-top"><h1>{name?name+' · мой курс':'Личный кабинет'}</h1>
 <button className="link" onClick={()=>setEdit(!edit)}>{edit?'Закрыть':name?'Изменить имя':'Добавить имя'}</button></div>
 {edit&&<form className="set-name" onSubmit={e=>{e.preventDefault();const n=String(new FormData(e.currentTarget).get('name')||'').trim();localStorage.setItem('lux-display:'+state.viewer.login,n);rename(n);setEdit(false)}}><label>Имя в этом браузере<input name="name" maxLength={32} defaultValue={name}/></label><button className="button primary">Сохранить</button></form>}
 <div className="account-hero">
 <div className="mini-print"><Poster lesson={next.l}/></div>
 <div className="return-to"><div className="meta">{allDone?'Курс пройден':next.active?'Продолжить занятие':'Следующее занятие'} · с. {next.l.pages}</div>
 <h2>{next.l.title}</h2><p>{next.l.subtitle}</p>
 {!allDone&&next.active&&<><progress max={next.total} value={next.count} aria-label="Завершённые шаги"/><p className="meta">Шаг {next.step} из {next.total} · {next.audio?.title||next.l.blocks[next.step].title}{next.position}</p></>}
 <button className="button primary" onClick={()=>allDone?review(false):open(next.l.id,next.step,false,next.audio?.first)}>{allDone?'Повторить карточки':next.round?'Продолжить повторение':next.active?'Продолжить урок':'Начать со вступления'}<ArrowRight size={18}/></button>
 {next.active&&!allDone&&<button className="link" onClick={()=>open(next.l.id,0)}>Послушать вступление</button>}</div>
 <aside className="study-totals">
 <div><b>{completed} / {required.length}</b><span>Уроков пройдено</span></div>
 <div><b>{cards.length?learned+' / '+cards.length:'—'}</b><span>Карточек закреплено</span></div>
 <div><b>{rows.filter(x=>x.rule).length}</b><span>Тем грамматики пройдено</span></div>
 <div><b>{tests.length?tests.filter(Boolean).length+' / '+tests.length:'—'}</b><span>Верно с первой попытки</span></div>
 </aside></div>
 <section className="account-review"><div><h2>Карточки</h2><p>Для закрепления нужны три самостоятельных ответа по графику. Досрочный повтор не увеличивает счётчик.</p><p>Пора повторить — {due.length}.{!due.length&&upcoming?' Ближайшее повторение — '+shortDate(upcoming)+'.':''}</p></div>
 <div><button className="button outline" disabled={!cards.length} onClick={()=>review(false)}>Все карточки · {cards.length}</button>{due.length>0&&<button className="button primary" onClick={()=>review(false,true)}>Повторить сегодня</button>}
 <button className="button outline" onClick={()=>review(true)} disabled={!difficult.length}>Ещё учу · {difficult.length}</button></div></section>
 <div className="account-top"><h2>Мои темы</h2><div className="profile-tabs">{['Все','В процессе','Пройдены','Грамматика','Впереди'].map(f=><button key={f} aria-pressed={filter===f} onClick={()=>choose(f)}>{f}</button>)}</div></div>
 {!visible.length&&<p>Здесь пока нет тем. <button className="link" onClick={()=>choose('Все')}>Показать весь курс</button></p>}
 {course.roadmap.filter(ch=>ch.topics.length).map(ch=>{
  const group=rows.filter(x=>x.l.chapter===ch.chapter),shown=visible.filter(x=>x.l.chapter===ch.chapter);
  if(!shown.length)return null;
  return <section className="profile-chapter" key={ch.chapter}><div className="chapter-label"><span>{ch.chapter?'Глава '+ch.chapter+' · '+ch.title:'Памятка · фразы для занятий'}</span><span>{ch.chapter?group.filter(x=>x.finished).length+' / '+group.length:'По желанию'}</span></div>
  {shown.map(({l,finished,active,count,total,step,position,done,grammarStep,rule,audio})=>{
   const checks=Object.entries(state.checks?.[l.id]||{}),misses=[...new Set(checks.filter(([,ok])=>!ok).map(([k])=>Number(k.split('.')[0])))];
   const rs=state.rounds?.[l.id];
   return <details key={l.id} className="profile-lesson"><summary><span className="meta">с. {l.pages}</span><b>{filter==='Грамматика'?l.structure.title:l.title}</b><span>{filter==='Грамматика'?l.title:l.subtitle}</span>
   <span className="meta">{finished?'Пройдено':active?count+' из '+total+' шагов':'Впереди'} <span className="expand-symbol" aria-hidden="true"/></span></summary>
   <div className="profile-body"><div><p>{l.goal}</p><p><b>{rule?'✓ Правило пройдено':'Грамматика'}</b> · {l.structure.title}</p>
   <p>{finished?'Пройдено '+shortDate(state.finished![l.id]):active?'Дальше — '+(audio?.title||l.blocks[step].title)+position:l.chapter?'Сначала прослушайте вступление к уроку.':'Можно заглядывать сюда в любой момент.'}</p>
   <div className="action-row"><button className="button primary" onClick={()=>open(l.id,filter==='Грамматика'?grammarStep:step,false,filter==='Грамматика'?undefined:audio?.first)}>{filter==='Грамматика'?'Повторить правило':finished?'Итоги урока':active?'Продолжить':l.chapter?'Начать урок':'Открыть памятку'} →</button>
   <button className="link" onClick={()=>open(l.id,0)}>{l.chapter?'Вступление · 2 мин':'Памятка'}</button></div></div>
   <div>{active&&<p>Закреплено карточек — {secured(l.cardIds,state.reviews)} из {l.cardIds.length}.</p>}{(active||l.cardIds.some(id=>state.reviews[id]||state.recognized?.[id]))&&<CardProgress l={l} state={state} course={course}/>}
   {finished&&<button className="link" onClick={()=>open(l.id,l.blocks.length-1,true)}><WritingStatus l={l} state={state}/> →</button>}
   {checks.length>0&&<p>Мини-тесты с первой попытки — {checks.filter(([,ok])=>ok).length} из {checks.length}.</p>}
   {misses.length>0&&<div>Стоит повторить {misses.map(i=><button className="link" key={i} onClick={()=>open(l.id,i)}>{l.blocks[i].title} ↗</button>)}</div>}
   {(['recap','mix'] as const).map(k=>{const r=rs?.[k];return r?<p key={k}>{k==='mix'?'Общее повторение':'Повторение урока'} · {r.finished?'сама вспомнила '+r.answers.filter(Boolean).length:'сохранено '+r.answers.length} из {r.ids.length}</p>:null})}
   {state.orals?.[l.id]&&<p>Устная практика · {state.orals[l.id]==='said'?'выполнена по вашей отметке':'пропущена'}</p>}
   {done.some(Boolean)&&<div><div className="meta">Пройденные шаги</div>{l.blocks.map((b,i)=>done[i]&&<button key={i} className="link" onClick={()=>open(l.id,i)}>{b.title} ↗</button>)}</div>}</div></div>
   </details>
  })}</section>
 })}
 <p className="profile-foot">Урок считается пройденным после двух повторений. Закрепление карточек учитывается отдельно, в том числе в следующих уроках. Мини-тесты и письменные задания проверяет приложение. Устное вспоминание вы оцениваете сами.</p>
 <div className="action-row"><a href="./api/export" download>Скачать прогресс ↗</a><button className="link" onClick={settings}>Настройки и сброс прогресса</button></div>
 </div>
}
