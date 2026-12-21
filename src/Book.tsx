import {Instruction} from './Instruction';
import {Textbook,track,range,type Exercise} from './Textbook';
import {Homework,CardProgress} from './Homework';
import {secured} from '../content/training.mjs';
import {useLetters} from './useLetters';
export {useLetters} from './useLetters';
import {Next} from './Next';
import {Fragment,useEffect,useRef,useState} from 'react';
import {Volume2,ArrowRight,ArrowLeft,Check,Square} from 'lucide-react';
import type {Course,Lesson,State,StudyItem,Grammar,Microtext,Card,Round} from './types';
import {useSpeech} from './useSpeech';
import {Poster,Swatch} from './Posters';
import {Dock,RetrievalCard} from './RetrievalCard';
import {resumePoint,statusOf} from './Account';
import {Introduction,TeacherPlayer} from './Introduction';
import welcome from './guide-welcome.json';
import {AudioSource} from './AudioSource';
import {recording} from './pronunciation';
import examples from './recap-examples.json';
import {Breakdown,Farewell} from './LessonSupport';
import {Recorder} from './Recorder';
type Speech=ReturnType<typeof useSpeech>;
type Practice={course:Course;speech:Speech;review:(id:string,ok:boolean)=>Promise<void>;write:(id:string,answer:string,reveal:boolean)=>Promise<void>;record:(skill:string,result:string,item?:string,cardId?:string)=>void;next:()=>void;nextName?:string;skip?:()=>void;round?:(kind:Stage,action:string,id?:string,remembered?:boolean)=>Promise<void>};
type Open=(id:string,step?:number,writing?:boolean,audio?:number)=>void;
const grammar=(c:Course,l:Lesson)=>c.grammar.find(g=>g.lessonIds.includes(l.id))!;
const two=(n:number)=>String(n).padStart(2,'0');
const getCard=(course:Course,lb:string)=>course.cards.find(c=>c.lb.toLowerCase()===lb.toLowerCase())!;
const shuffle=<T,>(arr:T[])=>{const x=[...arr];for(let i=x.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[x[i],x[j]]=[x[j],x[i]];}return x;};
export function Archive({course,state,open}:{course:Course;state:State;open:Open}){
 const [rows,setRows]=useState(false),[search,setSearch]=useState(''),[chapter,filter]=useState(-1),[filters,toggle]=useState(false);
 const matches=course.lessons.filter(l=>(chapter===-1||l.chapter===chapter)&&[l.title,l.subtitle,l.pages,l.structure.title,grammar(course,l).title,l.chapter?'':'Введение Вводный урок Памятка Вводные фразы Фразы для занятий',...l.phrases.flatMap(p=>[p.lb,p.ru])].join(' ').toLowerCase().includes(search.trim().toLowerCase()));
 const {l:recent,step:place,audio:resumeAudio}=resumePoint(course,state);
 return <div className="archive"><div className="index-title"><b>{matches.length===1&&!matches[0].chapter?'Введение':'Уроки ('+matches.filter(l=>l.chapter).length+')'}</b><button className="resume" onClick={()=>open(recent.id,place,false,resumeAudio?.first)}>{place?'Продолжить':'Начать'} → {recent.title}</button></div>
 <div className="tools"><button onClick={()=>toggle(!filters)} aria-expanded={filters}>{chapter===-1?'Все главы':chapter?'Глава '+chapter:'Введение'} {filters?'−':'+'}</button><input type="search" aria-label="Поиск по урокам" value={search} onChange={e=>setSearch(e.target.value)} placeholder="Поиск по теме, слову или странице…"/><div><button aria-pressed={!rows} onClick={()=>setRows(false)}>Афиши</button> / <button aria-pressed={rows} onClick={()=>setRows(true)}>Список</button></div></div>
 {filters&&<div className="chapters">{['Все',...course.roadmap.map(ch=>ch.chapter?'Глава '+ch.chapter:'Введение')].map((name,i)=><button key={name} aria-pressed={chapter===i-1} onClick={()=>{filter(i-1);toggle(false)}}>{name}</button>)}</div>}
 <div className={rows?'prints list':'prints'}>{matches.map(l=><button className="print" key={l.id} onClick={()=>open(l.id)}><span className="folio"><span>{l.chapter?'Гл. '+l.chapter:'Введение'}</span><span>с. {l.pages}</span></span>{!rows&&<Poster lesson={l}/>}<b lang="lb">{l.title}</b><span>{l.chapter?l.subtitle:"Вводный урок"}</span>{rows&&<span>{grammar(course,l).title}</span>}{state.finished?.[l.id]?<small>Пройдено · закреплено {secured(l.cardIds,state.reviews)} из {l.cardIds.length} карточек</small>:!!state.bookmarks?.[l.id]&&<small>Остановились на шаге «{statusOf(l,state).audio?.title||l.blocks[state.bookmarks[l.id]].title}»</small>}</button>)}</div>
 {!matches.length&&<p>Ничего не найдено. <button onClick={()=>{setSearch('');filter(-1)}}>Сбросить фильтры</button></p>}</div>;
}

type Stage='recap'|'mix';
function Result({r,course,title}:{r:Round;course:Course;title:string}){
 const missed=r.ids.filter((_,i)=>!r.answers[i]);
 const recalled=r.ids.filter((_,i)=>r.answers[i]);
 const entries=(ids:string[])=>ids.map(id=>{
  const c=course.cards.find(c=>c.id===id)!;
  return <p key={id}>{c.ru} → <b lang="lb">{c.lb}</b></p>
 });
 return <section className="score"><h3>{title}</h3><div><b>{r.answers.filter(Boolean).length} из {r.ids.length}</b> вспомнила сама</div>
 {!!recalled.length&&<details><summary>Вспомнила сама ({recalled.length})</summary>{entries(recalled)}</details>}
 {!!missed.length&&<details><summary>Ещё учу ({missed.length})</summary>{entries(missed)}</details>}</section>;
}
function Consolidate({l,state,p,kind,open}:{l:Lesson;state:State;p:Practice;kind:Stage;open:Open}){
 const r=state.rounds?.[l.id]?.[kind],mixed=kind==='mix';
 const missing=l.blocks.findIndex((b,i)=>i>0&&i<l.blocks.findIndex(x=>x.kind==='recap')&&!state.completed?.[l.id]?.includes(i));
 const earlier=p.course.lessons.filter(t=>(!l.reviewChapters||l.reviewChapters.includes(t.chapter))&&t.id!==l.id&&t.blocks.some((b,i)=>(b.items||b.kind==='grammar'||b.kind==='story')&&state.completed?.[t.id]?.includes(i)));
 const letters=useLetters();
 if(missing>0)return <><h2>Сначала закончим урок</h2><p>Остался шаг «{l.blocks[missing].title}». С него продолжим занятие по порядку. Сохранённые ответы останутся на месте.</p><Next next={()=>open(l.id,missing)} label={'Дальше · '+l.blocks[missing].title}/></>;
 if(mixed&&!state.rounds?.[l.id]?.recap?.finished)return <><h2>Сначала повторим этот урок</h2><Next label="Дальше · повторение урока" next={()=>open(l.id,l.blocks.findIndex(x=>x.kind==='recap'))}/></>;
 if(!r)return <><h2>{mixed?'Общее повторение':'Повторение урока'}</h2><p>{mixed?(earlier.length&&l.reviewChapters?'Повторяем главы '+l.reviewChapters.join(', ')+'. Из каждой изученной главы возьмём и фразы, и грамматику. Всего до 12 карточек.':earlier.length?'Смешаем материал этого урока с пройденными темами. До шести карточек. Чаще будут встречаться слова и правила, которые было трудно вспомнить.':'Пока пройдена одна тема. Ещё раз вспомним слова и грамматику на других примерах этого урока.'):'Вспомните по одному примеру из каждой группы слов, грамматическое правило и реплики из микротекстов.'}</p>
 {mixed&&earlier.length>0&&<details><summary>Из каких уроков будут карточки</summary><p>{earlier.map(x=>x.title).join(' · ')}</p></details>}
 <p>Вспомните ответ до того, как откроете карточку. Затем сверьтесь с образцом.</p><Next label={mixed?'Начать общее повторение':'Повторить этот урок'} next={()=>p.round!(kind,'start')}/></>;
 if(r.finished)return <><h2>{mixed?'Общее повторение завершено':'Урок повторён'}</h2><Result r={r} title="По вашим отметкам" course={p.course}/><Next label={mixed?'Дальше · итоги':'Дальше · общее повторение'} next={p.next}/></>;
 const i=r.answers.length,c=p.course.cards.find(c=>c.id===r.ids[i])!;
 return <><div className="meta">{mixed?'Общее повторение':'Повторение урока'}</div>
 <p className="round-hint" role="status">{i+1===r.ids.length?'Последняя карточка':'Карточка '+(i+1)+' из '+r.ids.length}</p>
 <RetrievalCard originals={p.speech.originals} key={c.id} last={i+1===r.ids.length} card={c} onSpeak={text=>{if(/^letter:[A-Z]$/.test(c.id))letters.play(c.id.slice(-1));else p.speech.speak(text,false,c.voice)}} onRate={async(id,b)=>{p.speech.stop();letters.stop();await p.round!(kind,'answer',id,b);window.scrollTo(0,0)}}/>
 {letters.err&&<p role="alert">{letters.err}</p>}</>
}
function TestSummary({l,state}:{l:Lesson;state:State}){
 const results=Object.entries(state.checks?.[l.id]||{});
 if(!results.length)return null;
 const needs=[...new Set(results.filter(([,ok])=>!ok).map(([id])=>l.blocks[+id.split('.')[0]].title))];
 return <section className="score tests-summary"><div className="meta">Мини-тесты</div><h3>Пройдено заданий — {results.length}</h3>
 <p>Сразу верно без подсказки — {results.filter(([,ok])=>ok).length} из {results.length}.</p>
 {needs.length>0?<p>Потребовалась подсказка или ещё одна попытка — {needs.join(', ')}.</p>:null}
 <small>Учитывается первый сохранённый ответ на каждом шаге. Повторное прохождение не меняет этот результат. Карточки и устная речь считаются отдельно.</small></section>
}
function Finish({l,state,p,open,home}:{l:Lesson;state:State;p:Practice;open:Open;home:()=>void}){
 const first=l.blocks.findIndex(x=>x.kind==='recap'),rs=state.rounds?.[l.id],next=p.course.lessons[p.course.lessons.indexOf(l)+1];
 if(!rs?.recap?.finished||!rs?.mix?.finished)return <><h2>Осталось пройти повторение</h2><p>Итоги появятся после повторения урока и общей проверки.</p><Next label="Продолжить занятие" next={()=>open(l.id,first+(rs?.recap?.finished?1:0))}/></>;
 const ids=l.cardIds;
 const learned=secured(ids,state.reviews);
 const due=ids.map(id=>state.reviews[id]?.due).filter(Boolean).sort()[0];
 return <><div className="meta">{l.chapter?"Урок пройден":"Дополнительная тренировка пройдена"}</div><h2>{l.title}</h2>
 <p><b>Закреплено карточек — {learned} из {ids.length}.</b> {learned<ids.length?'Вспомните каждую карточку без подсказки трижды по графику. Повторить для практики можно в любое время.':'Все карточки урока удалось вспомнить трижды по графику.'}</p>
 <CardProgress l={l} state={state} course={p.course}/>
 <Farewell lesson={l.id} speech={p.speech}/>
 <Homework l={l} course={p.course} state={state} write={p.write} speech={p.speech}/>
 <details><summary>Слова и фразы урока</summary>{l.blocks.filter(b=>b.items?.length).map(b=><div key={b.title}><h3>{b.title}</h3>{b.items?.map(x=>x.symbol?<p key={x.symbol} lang="lb">{x.symbol} — {x.lb}</p>:<Line key={x.lb} {...x} speech={p.speech}/>)}</div>)}</details>
 <TestSummary l={l} state={state}/>
 <div className="meta">Карточки · ваша самооценка</div><Result title="Этот урок" r={rs.recap} course={p.course}/><Result title="Общее повторение" r={rs.mix} course={p.course}/>
 <p>Практика вслух {state.orals?.[l.id]==='said'?'выполнена по вашей отметке.':'пропущена.'} Самооценка карточек хранится отдельно от ответов на тесты.</p>
 {!state.viewer.login&&<p><a href="#register">Создать кабинет</a>, чтобы сохранить этот урок и повторять карточки по графику.</p>}
 {state.viewer.login&&due&&<p>Ближайшее повторение в разделе «Карточки» — {new Date(due).toLocaleDateString('ru-RU',{day:'numeric',month:'long'})}.</p>}
 <details><summary>Сверить фразы и правило</summary><Line lb={l.plan.response} ru={l.plan.translation} speech={p.speech}/><p>{l.plan.grammar}</p></details>
 {next?<><h3>Следующий урок</h3><p>{next.title} · с. {next.pages}<br/>{next.goal}</p><Next label={'Следующий урок · '+next.title} next={()=>open(next.id)}/></>:<Next label="К списку уроков" next={home}/>}</>
}
function Hear({text,speech,voice}:{text:string;speech:Speech;voice?:string}){
 if(speech.originals&&!recording(text))return <div className="silent-line" aria-label="Нет записи целиком">—</div>;
 const same=speech.active===text&&speech.playing;
 return <button className="listen"  aria-label={'Послушать '+text} title="Sproochmaschinn" disabled={speech.busy} onClick={()=>same?speech.stop():speech.speak(text,false,voice)}>{same?<Square size={17}/>:<Volume2 size={21}/>}</button>
}
function Line({lb,ru,speech,role,voice}:{lb:string;ru:string;speech:Speech;role?:string;voice?:string}){
 
 return <div className="line"><Hear text={lb} speech={speech} voice={voice}/><div>{role&&<small className="speaker">{role}</small>}<strong lang="lb"><Swatch word={lb}/>{lb}</strong><span>{ru}</span>
 <AudioSource text={lb} onSpeak={speech.speak} originals={speech.originals}/>
 {lb==='ledig'&&<div className="pronunciation">Для этого слова нет подтверждённой записи. Можно сказать «Ech sinn net bestuet» — «Я не замужем / не женат».</div>}
 

 </div></div>
}
function Quiz({values,answer,feedback,done,record,cardId,skill='reading',helped=false,label='Дальше · карточка'}:{cardId?:string;label?:string;values:string[];answer:string;feedback:string;done:()=>void;record:Practice['record'];skill?:string;helped?:boolean}){
 const [order]=useState(()=>shuffle(values)),[pick,setPick]=useState(''),[missed,miss]=useState(false);
 const solved=pick===answer;
 return <><div className="answers">{order.map((v,i)=><button lang="lb" key={i} className={v===pick?(solved?'right':'wrong'):''} disabled={solved} onClick={()=>{setPick(v);if(v!==answer)miss(true);record(skill,v===answer&&!missed&&!helped?'correct':'attempted',!missed?skill:undefined,cardId);}}><span>{two(i+1)}</span>{v}{v===pick&&solved&&<Check size={19}/>}</button>)}</div>
 <div aria-live="polite">{pick&&<p className="reply">{solved?<>{missed||helped?'Получилось с помощью. ':'Richteg! '}{feedback}</>:'Попробуйте ещё раз или откройте разбор ответа.'}</p>}</div>{missed&&!solved&&<button className="link" onClick={()=>setPick(answer)}>Показать ответ и разбор</button>}{solved&&<Next next={done} label={label}/>}</>
}
function Recall({cards,p}:{cards:Card[];p:Practice}){
 const [i,advance]=useState(0),[rated,set]=useState(false);
 const card=cards[i];
 return <><div className="meta">Карточка {i+1} / {cards.length}</div><RetrievalCard originals={p.speech.originals} key={i} card={card} onSpeak={text=>p.speech.speak(text,false,card.voice)} onRate={async(id,b)=>{await p.review(id,b);set(true)}}/>{rated&&<Next label={i<cards.length-1?'Дальше · ещё карточка':p.nextName?'Дальше · '+p.nextName:'Дальше'} next={()=>{p.speech.stop();if(i===cards.length-1)p.next();else{set(false);advance(i+1)}}}/>}</>
}
// Track 10 has a spoken introduction followed by one utterance per letter.
function Vocab({items,kind,p,note,lesson}:{lesson:string;items:StudyItem[];kind:string;p:Practice;note?:string}){
 const [mode,set]=useState(0),[aided,aid]=useState(false),[n]=useState(()=>Math.floor(Math.random()*items.length));
 const extra=examples[lesson as keyof typeof examples];
 const target=items[n],letters=kind==='letters',marked=kind==='marks',audio=useLetters();
 const change=(x:number)=>{p.speech.stop();audio.stop();set(x)};
 
 const recall=items[(n+1)%items.length];
 const sameMeaning=items.filter(x=>x.ru===target.ru).length>1;
 const cue=sameMeaning?target.ru+' Подберите слово, которое начинается с '+target.lb[0]+'.':target.ru;
 const [listen,heard]=useState(false),[silent,skip]=useState(false);
 const ear=items[(n+2)%items.length];
 if(mode===3)return <><h3 lang="lb">Wat héiert Dir?</h3><p><Instruction action="listen" speech={p.speech}/> название буквы и выберите её на письме.</p>
 <button className="button outline" onClick={()=>{audio.play(ear.symbol!);heard(true)}}><Volume2 size={18}/>{listen?'Ещё раз':'Послушать букву'}</button>
 {audio.err&&<p role="alert">{audio.err}</p>}
 {listen&&!audio.err&&!silent&&<Quiz values={items.map(x=>x.symbol!)} answer={ear.symbol!} feedback={ear.symbol+' — '+ear.lb} record={p.record} skill="listening" done={()=>change(2)}/>}
 <button className="link" onClick={()=>{skip(true);change(2)}}>К карточке без проверки слуха</button></>;
 if(mode===2)return <Recall cards={[p.course.cards.find(c=>c.id===recall.cardId)!]} p={letters?{...p,speech:{...p.speech,speak:async()=>{audio.play(recall.symbol!);return true}}}:p}/>;
 return <>{mode===0?<>{note&&<div className="facts"><p>{note}</p></div>}<p>{letters?'Wéi heescht dëse Buschtaf? — «Как называется эта буква?» Сверху буква, под ней её название. Нажмите на букву и повторите за диктором. Для диктовки имени нужны именно названия букв.':marked?'При диктовке сначала назовите букву, затем знак. Mat значит «с». Trema — две точки, Accent aigu — наклон вправо, Accent grave — наклон влево.':'Послушайте и прочитайте фразы. Повторите их вслух.'}</p>
 {letters||marked?<><Breakdown lesson={lesson} text={items[0].symbol!} speech={p.speech}/><div className="letter-grid">{items.map(x=><button key={x.symbol} disabled={marked&&p.speech.originals} aria-label={'Послушать '+x.symbol} className={audio.active===x.symbol!+x.symbol!?'active':''} onClick={()=>letters?audio.play(x.symbol!):p.speech.speak(x.lb)}><b>{x.symbol}</b><span>{x.lb}</span><Volume2 size={17}/></button>)}</div>{letters?<div className="action-row"><button className="button outline" onClick={()=>audio.active?audio.stop():audio.play(items[0].symbol!,items.at(-1)!.symbol!)}>{audio.active?'Остановить':'Послушать всю группу'}</button><small>INLL · запись 10</small></div>:<small>{p.speech.originals?'Синтез отключён. Названия букв со знаками даны для чтения.':'Синтез речи · в названиях знаков есть французские слова.'}</small>}</>:items.map(x=><div key={x.lb}><Line {...x} speech={p.speech}/><Breakdown lesson={lesson} text={x.lb} speech={p.speech} note={x.note}/></div>)}
 {extra&&items.some(x=>x.lb===extra.anchor)&&<section className="recap-examples">
 <h3>Как ответить целой фразой</h3><p>{extra.note}</p>
 {extra.lines.map(([lb,ru])=><Line key={lb} lb={lb} ru={ru} speech={p.speech}/>)}
 </section>}
 <Next next={()=>change(1)} label="Дальше · мини-тест"/></>:<>
 <div className="meta">Микротест · {target.symbol?'Выберите название буквы':'Выберите подходящий перевод'}</div><h3 lang="lb">{letters||marked?'Wéi heescht dëse Buschtaf?':'Wat passt?'}</h3>
 {target.symbol?<div className="big-letter">{target.symbol}</div>:<p>{cue}</p>}
 <Quiz cardId={target.cardId} values={items.map(x=>x.lb)} answer={target.lb} record={p.record} helped={aided} feedback={target.lb+' — '+target.ru} label={letters?'Узнать букву на слух':'Дальше · карточка'} done={()=>change(letters?3:2)}/>
 <button className="link" onClick={()=>{aid(true);change(0)}}>Вернуться к разбору</button></>}
 {audio.err&&<p role="alert">{audio.err}</p>}</>
}
function Spell({p}:{p:Practice}){
 const [name,set]=useState('LEA'), [mode,go]=useState(0), audio=useLetters();
 const letters=p.course.alphabet;
 const items=[...name.toUpperCase()].map(x=>letters.find(row=>row[0]===x));
 if(mode===2)return <Recall cards={[p.course.cards.find(c=>c.id==='letter:M')!]} p={{...p,speech:{...p.speech,speak:async()=>{audio.play('M');return true}}}}/>;
 if(mode===1)return <><h3 lang="lb">Wéi schreift een den Numm?</h3><p>Соберите имя из названий букв.</p><div className="example">emm · i · a</div><Quiz values={['Mia','Mila','Maja']} answer="Mia" feedback="emm → M, i → I, a → A." done={()=>go(2)} record={p.record}/><button className="link" onClick={()=>go(0)}>Вернуться к именам и алфавиту</button></>;
 return <><p>Wéi schreift een den Numm? — «Как пишется имя?» В имени Tom три буквы. При диктовке произнесите три названия букв по отдельности. Нажимайте слева направо. Сравните похожие названия букв — emm (M) и enn (N), i (I) и jott (J).</p>
 {['TOM',name.toUpperCase()].map((s,i)=><div key={i}>{i===1&&<label>Теперь любое имя латиницей<input aria-label="Имя для диктовки" value={name} maxLength={24} onChange={e=>set(e.target.value)}/></label>}<div className="letter-grid">{[...s].map((x,j)=>{const entry=letters.find(row=>row[0]===x);return entry?<button key={j} onClick={()=>audio.play(x)}><b>{x}</b>{entry[1]}</button>:<span key={j}>{x} {p.course.cards.find(c=>c.id==='letter:'+x)?.lb}</span>})}</div></div>)}
 {items.some(x=>!x)&&<small>Для букв со знаками используйте названия из предыдущего блока. Запись INLL охватывает A–Z.</small>}
 <p className="meta">Имя остаётся в этой вкладке.</p><details><summary>Все буквы A–Z</summary><div className="letter-grid">{letters.map(([s,v])=><button key={s} onClick={()=>audio.play(s)}>{s} · {v}</button>)}</div></details>
 {audio.err&&<p>{audio.err}</p>}<Next label="Попробовать другое имя" next={()=>{audio.stop();go(1)}}/></>
}
function Forms({lesson}:{lesson:Lesson}){
 const patterns=lesson.structure.forms;
 const justVerb=['name','overview1','country','address','family'].includes(lesson.id);
 return <>
 <p className="forms-key"><b>● Учу сейчас</b> <span>○ Для справки · учить пока не нужно</span></p>
 {!justVerb&&<dl className="forms">{patterns.map(([label,form,meaning,muted])=><div key={form} className={muted?'later':'focus-row'}><dt>{muted?'○':'●'} {label}</dt><dd><b lang="lb">{form}</b><span>{meaning}</span></dd></div>)}</dl>}
 {lesson.paradigms.map(({verb,meaning,note,rows})=><section className="verb-table" key={verb}>
 <table><caption><b lang="lb">{verb}</b> · {meaning}</caption>
 <thead><tr><th scope="col">Кто</th><th scope="col">Настоящее</th>{rows[0].past&&<th scope="col">Прошедшее</th>}</tr></thead>
 <tbody>{rows.map(r=><tr key={r.person} className={r.active?'focus-row':'later'}>
 <th scope="row"><span aria-label={r.active?'Учим':'Для справки'}>{r.active?'●':'○'}</span> <b lang="lb">{r.person}</b><small>{r.ru}</small></th>
 <td lang="lb">{r.present}</td>{r.past&&<td lang="lb">{r.past}</td>}</tr>)}</tbody></table>
 <p>{note}</p></section>)}
 {lesson.paradigms.length>0&&<details><summary>Как читать местоимения в таблице</summary><p>Заглавное Dir внутри фразы означает вежливое «Вы». Строчное dir обращено к нескольким людям. У них одна и та же форма глагола.</p><p>Hien — «он», si — «она», et — «оно». В люксембургском о знакомой девочке или женщине можно также услышать hatt. Для всех этих слов берём одну форму глагола. Во множественном числе si означает «они».</p><p>В таблице слова даны полностью. В речи перед некоторыми согласными конечное n выпадает, например ech sinn → ech si bestuet («я замужем» или «я женат»).</p></details>}
 </>
}
type ExplanationProps={lesson:Lesson;g:Grammar;speech:Speech};
function GrammarExplanation({lesson,g,speech}:ExplanationProps){
 const topic=lesson.structure;
 return <>
 <Line lb={topic.example} ru={topic.translation} speech={speech}/>
 <p>{topic.meaning}</p><p>{topic.method}</p>
 <Forms lesson={lesson}/>
 {lesson.id==='cours'&&<><h3>Одна просьба, два обращения</h3>
 <Line lb="Kanns du dat widderhuelen?" ru="Можешь это повторить?" speech={speech}/>
 <Line lb="Kënnt Dir dat widderhuelen?" ru="Можете это повторить?" speech={speech}/>
 <Line lb="Kanns du mir hëllefen?" ru="Можешь мне помочь?" speech={speech}/>
 <Line lb="Kënnt Dir mir hëllefen?" ru="Можете мне помочь?" speech={speech}/></>}
 <details><summary>Ещё примеры с переводом</summary>{g.examples.map((e,i)=><Line key={i} lb={e} ru={g.translations[i]} speech={speech}/>)}<p>{g.detail}</p></details>
 </>
}

function GrammarReference({lesson,g,speech}:ExplanationProps){
 const [expanded,setExpanded]=useState(false);
 const heading=useRef<HTMLButtonElement>(null);
 const close=()=>{
  speech.stop();setExpanded(false);
  heading.current?.focus({preventScroll:true});
  heading.current?.scrollIntoView?.({block:'nearest'});
 };
 return <section className="grammar-reference" aria-labelledby="grammar-heading">
 <h2 id="grammar-heading"><button ref={heading} aria-expanded={expanded} aria-controls="grammar-detail" onClick={()=>expanded?close():setExpanded(true)}>
 Грамматика урока<span aria-hidden="true">{expanded?'−':'+'}</span></button></h2>
 <div className="grammar-topic">{lesson.structure.title}</div>
 <div id="grammar-detail" hidden={!expanded}>
 {expanded&&<div className="structure preview">
 <GrammarExplanation lesson={lesson} g={g} speech={speech}/>
 {speech.error&&<p role="alert" className="error">{speech.error}</p>}
 <button className="link" onClick={close}>Свернуть грамматику ↑</button>
 </div>}
 </div>
 </section>
}

export function Rule({g,p,lesson}:{g:Grammar;p:Practice;lesson:Lesson}){
 const [mode,go]=useState(-1),[helped,help]=useState(false),[pick,set]=useState(''),[missed,miss]=useState(false);
 const q=g.checks[mode],solved=q&&pick===q.answer;
 const [orders]=useState(()=>g.checks.map(q=>shuffle(q.options)));
 if(mode===2)return <Recall cards={[p.course.cards.find(c=>c.id==='grammar:'+g.id+':0')!]} p={p}/>;
 const topic=lesson.structure;
 return <><h2>{mode<0?topic.title:'Выберите слово для пропуска'}</h2>{mode<0?<div className="structure">
 <GrammarExplanation lesson={lesson} g={g} speech={p.speech}/>
 <p className="next-exercise">Сначала выберите слово из списка. Затем вспомните его без подсказок.</p>
 <Next next={()=>{p.speech.stop();go(0)}} label="Дальше · два примера"/></div>:<>
 <div className="meta">Пример {mode+1} / 2</div><h3 lang="lb">Wat feelt?</h3>{q.task&&<p>{q.task}</p>}<p className="example" lang="lb">{q.prompt}</p>
 <div className="answers">{orders[mode].map((v,i)=><button key={i} disabled={solved} className={pick===v?(solved?'right':'wrong'):''} onClick={()=>{set(v);if(v!==q.answer)miss(true);p.record('grammar',v===q.answer&&!helped&&!missed?'correct':'attempted',!missed?'grammar'+mode:undefined)}}><span>{'ABCDE'[i]}</span>{v}</button>)}</div>
 {pick&&<p role="status">{solved?q.explanation:'Попробуйте ещё раз. Можете открыть правило ниже.'}</p>}
 {missed&&!solved&&<button className="link" onClick={()=>set(q.answer)}>Показать ответ и разбор</button>}
 {solved&&<Next next={()=>{go(mode+1);set('');miss(false);help(false)}} label={mode===0?'Дальше · второй пример':'Дальше · карточка'}/>}
 <details key={mode} onToggle={e=>{if(e.currentTarget.open)help(true)}}><summary>Вспомнить правило</summary><Forms lesson={lesson}/><p>{topic.method}</p><p>{g.detail}</p></details></>}</>
}
export function Story({t,p}:{t:Microtext;p:Practice}){
 const [mode,go]=useState(0),[heard,listen]=useState(false),[read,show]=useState(false),[hinted,hint]=useState(false);
 const proof=t.lines[t.evidence],whole=t.lines.map(x=>x.lb).join(' ');
 const playingWhole=p.speech.playing&&p.speech.active===whole;
 const playAll=!p.speech.originals&&<button className="button primary" disabled={p.speech.busy} onClick={async()=>{if(playingWhole)p.speech.stop();else if(await p.speech.speak(whole,false,t.lines[0]?.voice,t.dialogue&&t.dialogue+'-dialogue'))listen(true)}}><Volume2 size={18}/>{playingWhole?'Остановить':p.speech.busy?'Готовим запись…':t.dialogue?'Послушать диалог целиком':'Послушать целиком · синтез'}</button>;
 if(mode===2)return <Recall cards={t.lines.slice(0,2).map(x=>({...getCard(p.course,x.lb),voice:x.voice}))} p={p}/>;
 return <><div className="meta">Микротекст · {t.level}</div><h2>{t.title}</h2>
 {mode===0?<><p><Instruction action="read" speech={p.speech}/> текст и послушайте каждую фразу. Затем ответьте на вопрос по памяти.</p><div className="facts prep"><b lang="lb">{t.question}</b><p>{t.gloss}</p><p>{t.note}</p></div>{t.dialogue&&playAll}{t.lines.map((x,i)=><Line key={i} {...x} speech={p.speech}/>)}<Next next={()=>{p.speech.stop();go(1)}} label="Скрыть текст и перейти к вопросу"/></>:<>
 <h3 lang="lb">{t.question}</h3><details><summary>Перевод вопроса</summary>{t.gloss}</details>
 <div className="action-row">{playAll}<button className="link" onClick={()=>{show(true);hint(true);go(0);p.speech.stop()}}>Прочитать снова</button></div>
 {(heard||read)&&<Quiz key={t.id} values={t.options} answer={t.options[t.answer]} record={p.record} helped={hinted} skill={read?'reading':'listening'} feedback={proof.lb+' — '+proof.ru+(t.id==='monday'?' После вторника идёт среда.':'')} done={()=>{p.speech.stop();go(2)}}/>}
 {!heard&&!read&&<button className="link" onClick={()=>show(true)}>Ответить по памяти без аудио</button>}</>}</>
}
function Lab({l,p}:{l:Lesson;p:Practice}){
 const s=l.study,[failed,fail]=useState(false),[phase,setPhase]=useState<'learn'|'practice'|'read'|'quiz'|'card'>('learn');
 const [heard,listen]=useState(false),[reading,read]=useState(!s.track&&!s.clip),[helped,help]=useState(false);
 const player=useRef<HTMLAudioElement>(null);
 const src=l.sources.filter(a=>a.title.startsWith('LLO'));
 const sample=getCard(p.course,s.sample);
 const move=(step:typeof phase)=>{player.current?.pause();p.speech.stop();setPhase(step);window.scrollTo(0,0)};
 if(phase==='card')return <Recall cards={[sample]} p={p}/>;
 const row=l.textbook.find(r=>r.integrated);
 if(phase==='practice'&&row)return <Textbook row={row} speech={p.speech} label={'К мини-тесту · запись '+two(s.track)} next={()=>move('quiz')}
 quiz={{track:s.track,question:s.translation,heard:()=>listen(true),help:()=>help(true),read:()=>{read(true);move('read')}}}/>;
 if(phase==='learn')return <><h2>{s.track||s.clip?'Что нужно услышать':'Как попросить помощи'}</h2>
 <p>{s.focus}</p><div className="facts prep"><b lang="lb">{s.question}</b><p>{s.translation}</p><p>{s.note}</p></div>
 {s.track||s.clip?<p>Послушайте запись или прочитайте короткий учебный пример. Для ответа достаточно уловить нужную деталь.</p>:p.course.grammar[0].examples.map((lb,i)=><Line key={lb} lb={lb} ru={p.course.grammar[0].translations[i]} speech={p.speech}/>)}
 {src.length>0&&<details><summary>Дополнительно · {src[0].title}</summary><p>{s.extension}</p>{src.map(x=><p key={x.url}><a href={x.url} target="_blank" rel="noreferrer">{x.title} ↗</a></p>)}<p>Откроется отдельная вкладка. Выполните задание и вернитесь к этому шагу. Для продолжения достаточно материалов урока.</p></details>}
 <Next label={row?'Дальше · INLL '+range(row):s.clip?'Дальше · запись или текст':'Скрыть примеры и ответить'} next={()=>move(row?'practice':'quiz')}/></>;
 if(phase==='read')return <><div className="meta">{s.clip?'Чтение · диалог из урока':'Чтение · учебный пример по мотивам записи'}</div>
 <h3 lang="lb">{s.question}</h3><p>{s.translation}</p><p className="example" lang="lb">{s.passage}</p>
 <Next label="Скрыть текст и ответить" next={()=>move('quiz')}/></>;
 return <><h2>{reading?'Ответьте по памяти':heard&&s.track?'Вопрос по записи '+two(s.track):'Вопрос по записи'}</h2>
 <h3 lang="lb">{s.question}</h3><details><summary>Перевод вопроса</summary>{s.translation}</details>
 {!reading&&<><div className="meta"><Instruction action="listen" speech={p.speech}/> · {s.clip?'Диалог · Max и Maxine · синтез речи':heard?'Послушать ещё раз · INLL '+two(s.track):'INLL · аудио '+two(s.track)+' · оригинальная запись'}</div><audio ref={player} controls preload="none" src={s.clip?'./lectures/'+s.clip+'.mp3':track(s.track)} onPlay={()=>p.speech.stop()} onPlaying={()=>listen(true)} onError={()=>fail(true)}/>{failed&&<p role="alert">Запись недоступна. Можно выполнить задание по тексту.</p>}
 <button className="link" onClick={()=>{read(true);move('read')}}>Прочитать пример вместо аудио</button></>}
 {(heard||reading)&&<Quiz key={reading?'text':'sound'} values={s.options} answer={s.options[0]} record={p.record} skill={reading?'reading':'listening'} helped={helped} feedback={s.explanation} done={()=>move('card')}/>}
 {reading&&(s.track>0||s.clip)&&<button className="link" onClick={()=>{help(true);move('read')}}>Прочитать снова</button>}
 <button className="link" onClick={()=>{if(reading||heard)help(true);read(!s.track&&!s.clip);listen(false);fail(false);move('learn')}}>Вернуться к разбору</button></>
}
function Talk({l,p}:{l:Lesson;p:Practice}){
 const [active,start]=useState(false),[check,set]=useState(false);
 return <><h2>{l.study.scene}</h2><p>{l.study.task}</p>
 {!active?<><div className="meta">Образец целиком</div><Line lb={l.plan.response} ru={l.plan.translation} speech={p.speech}/><p>Прослушайте образец целиком и повторите вслух. На следующем экране останется только задание.</p><details><summary>Слова для разговора</summary>{l.blocks.flatMap(b=>b.kind==='words'?b.items!:[]).map((x,i)=><Line key={i} {...x} speech={p.speech}/>)}</details><Next label="Попробовать без образца" next={()=>{p.speech.stop();start(true)}}/></>:<>
 <p><Instruction action="speak" speech={p.speech}/>. Если хотите сравнить свой голос с образцом, запишите ответ.</p><Recorder onSound={p.speech.stop} onAttempt={()=>p.record('reproduction','attempted')}/>
 {!check?<><Next label="Я произнесла вслух" next={()=>{set(true);p.record('transfer','self-reported')}}/><button className="link" onClick={()=>start(false)}>Вернуться к образцу</button></>:<><h3>Один из вариантов ответа</h3><Line lb={l.plan.response} ru={l.plan.translation} speech={p.speech}/><p>Сверьте свою реплику с образцом. Вы могли выбрать другие имена и слова.</p><Next next={p.next} label="Дальше · повторение урока"/></>}
 {!check&&<button className="link" onClick={p.skip}>Пропустить речь и перейти к повторению</button>}</>}</>
}
type Part={label:string;description:string;steps:number[]};
function partsOf(l:Lesson,prior:boolean):Part[]{
 const parts=[
  {label:l.id==='alphabet'?'Буквы и имена':'Слова и фразы',description:l.plan.vocabulary,kinds:['letters','marks','spell','words']},
  {label:'Грамматика',description:l.plan.title+(/^(Как|Почему|Когда|С какого|Куда)/.test(l.plan.title)?'?':'.'),kinds:['grammar']},
  {label:'Текст и аудио',description:l.study.clip?'Прочитайте диалог «'+l.study.scene+'», затем восстановите услышанный ответ.':l.study.track?'Прочитайте текст и послушайте запись INLL № '+two(l.study.track)+'. '+l.study.translation:'Прочитайте диалог и выберите вежливую просьбу о помощи.',kinds:['story','lab']},
  {label:'Разговор',description:l.study.task,kinds:['talk']},
  {label:'Повторение',description:prior?'Закрепим этот урок, затем добавим карточки из предыдущих занятий.':'Сначала карточки урока, затем те же слова и правила в других примерах.',kinds:['recap','mix']}
 ];
 return parts.map(({label,description,kinds})=>({label,description,steps:l.blocks.flatMap((b,i)=>kinds.includes(b.kind)?[i]:[])}));
}
function AudioLinks({l,i,open,current}:{l:Lesson;i:number;open:Open;current?:Exercise}){
 return <>{l.textbook.filter(t=>t.after===i&&!t.integrated).map(t=>
 <li key={t.first} className="inll-entry"><button aria-current={current===t?'step':undefined} onClick={()=>open(l.id,i,false,t.first)}>
 <span>♪</span><span>{t.title} · INLL {range(t)}</span>{current===t?'←':'→'}</button></li>)}</>
}
function labLabel(l:Lesson,i:number){
 const row=l.textbook.find(t=>t.integrated&&t.after===i);
 return row?row.title+' · INLL '+range(row):l.blocks[i].title;
}
function LessonPlan({parts,lesson,open,doneAt}:{parts:Part[];lesson:Lesson;open:Open;doneAt:(step:number)=>unknown}){
 return <section className="lesson-plan" id="lesson-plan" tabIndex={-1}>
 <h2>План занятия</h2>
 <ol>{parts.map(part=><li key={part.label}><details>
 <summary><b>{part.label}</b><span>{part.description}</span></summary>
 <ol className="contents">{part.steps.map(i=><Fragment key={i}><li><button onClick={()=>open(lesson.id,i)}><span>{two(i)}</span><span>{lesson.blocks[i].kind==='grammar'?lesson.structure.title:labLabel(lesson,i)}</span>{doneAt(i)?'✓':'→'}</button></li><AudioLinks l={lesson} i={i} open={open}/></Fragment>)}</ol>
 </details></li>)}</ol>
 </section>
}
const lessonUnit=(n:number)=>({one:'урок',few:'урока'} as Record<string,string>)[new Intl.PluralRules('ru').select(n)]||'уроков';
const chapterGoals=[
 'Поздороваться, представиться и назвать своё имя по буквам.',
 'Назвать дату рождения, адрес и номер телефона.',
 'Рассказать о работе, спросить, который час, и понять расписание.',
 'Описать свой день и поделиться планами на выходные.',
 'Купить продукты на рынке и заказать обед в ресторане.',
 'Рассказать о близких, записаться к врачу и объяснить, что болит.'
];
function CourseOutline({lessons}:{lessons:Lesson[]}){
 return <details className="course-outline">
  <summary>Чему вы научитесь в каждой главе</summary>
  <ol>{chapterGoals.map((goal,i)=>{
   const group=lessons.filter(l=>l.chapter===i+1);
   if(!group.length)return null;
   return <li key={i}><b>Глава {i+1} · Уроки {lessons.indexOf(group[0])+1}–{lessons.indexOf(group[group.length-1])+1}</b>{goal}</li>;
  })}</ol>
  <p>В каждом уроке вы услышите речь, разберёте новые фразы и грамматику, а затем проверите себя в коротких заданиях. Для повторения есть карточки и письменная практика.</p>
 </details>
}
export function PhraseGuide({lesson,speech}:{lesson:Lesson;speech:Speech}){
 const sections=lesson.blocks.filter(b=>b.items?.length);
 const groups=[
  {title:'Спросить преподавателя',items:[
   ...sections[0].items!,
   {lb:'Entschëllegt, ech hunn eng Fro.',ru:'Извините, у меня вопрос.'},
   {lb:'Wéi seet een «bonjour» op Lëtzebuergesch?',ru:'Как по-люксембургски сказать «bonjour»? Вместо bonjour подставьте своё слово.'},
   {lb:'Ech hunn dat net verstanen.',ru:'Я этого не понял / не поняла.'}
  ]},
  {title:'Обратиться к соседу',items:sections[1].items!},
  {title:'Понять устное задание',items:sections[2].items!},
  {title:'Выполнить задание на бумаге',items:[...sections[3].items!,{lb:'Notéiert!',ru:'Запишите!'}]},
  {title:'Попросить лист, ручку или копию',items:[...sections[4].items!,{lb:'Kanns du mir e Bic léinen, wannechgelift?',ru:'Можешь одолжить мне ручку, пожалуйста?'}]}
 ];
 return <div className="phrase-guide">{groups.map(({title,items})=><details key={title}>
  <summary>{title}</summary>
  {items.map(x=><div className="guide-row" key={x.lb}><Hear text={x.lb} speech={speech}/><div><b lang="lb">{x.lb}</b><span>{x.ru}</span></div></div>)}
 </details>)}{speech.error&&<p role="alert">{speech.error}</p>}</div>
}
export function Book({l,step,state,open,home,p,audio}:{audio?:Exercise;l:Lesson;step:number;state:State;open:Open;home:()=>void;p:Practice}){
 const b=l.blocks[step],g=grammar(p.course,l),saved=state.bookmarks?.[l.id]||0;
 const status=statusOf(l,state),resume=status.step||1;
 const activities=l.textbook.filter(t=>!t.integrated&&t.after===step);
 const back=()=>{
  const prev=audio?activities[activities.indexOf(audio)-1]:l.textbook.filter(t=>!t.integrated&&t.after===step-1).at(-1);
  open(l.id,audio?step:step-1,false,prev?.first);
 };
 const regular=p.course.lessons.filter(x=>x.chapter);
 const guide=p.course.lessons.find(x=>x.id==='cours')!;
 const optional=l===guide;
 const index=regular.indexOf(l);
 const [practice,showPractice]=useState(false);
 const name=(i:number)=>{const a=l.blocks[i];return a.kind==='end'?'Итоги и домашнее задание':a.kind==='grammar'?'Грамматика':labLabel(l,i)};
 const [expand,toggle]=useState(false),[dock,setDock]=useState<HTMLDivElement|null>(null);
 const done=state.completed?.[l.id]||[];
 const doneAt=(i:number)=>{const k=l.blocks[i].kind;return k==='recap'||k==='mix'?state.rounds?.[l.id]?.[k]?.finished:k==='end'?state.finished?.[l.id]:done.includes(i)};
 const kind=b.kind;
 const parts=partsOf(l,p.course.lessons.some(x=>x.id!==l.id&&state.completed?.[x.id]?.length));
 const part=parts.find(x=>x.steps.includes(step));
 const total=l.blocks.length-2;
 const summary=kind==='end';
 const position=summary?statusOf(l,state).count:step;
 const progressLabel=summary?'Пройдено шагов':'Шаг';
 const steps=(ids:number[])=><ol key={ids[0]} className="contents">{ids.map(i=><Fragment key={i}><li><button aria-current={!audio&&step===i?'step':undefined} onClick={()=>open(l.id,i)}><span>{i===0?'·':i===total+1?'→':two(i)}</span><span>{name(i)}</span>{!audio&&step===i?'←':doneAt(i)?'✓':''}</button></li><AudioLinks l={l} i={i} open={open} current={audio}/></Fragment>)}</ol>;
 const map=<nav className="lesson-map" aria-label="Шаги занятия">
 <button className="intro-return" onClick={()=>open(l.id,0)}>{optional?'К вводному уроку':'Вступление и план'}</button>
 {parts.map(group=>group.steps.length===1?steps(group.steps):<details key={group.label} open={group===part}>
 <summary>{group.label}<small>{group.steps.filter(i=>doneAt(i)).length} / {group.steps.length}</small></summary>{steps(group.steps)}</details>)}
 {steps([total+1])}</nav>;
 return <article className="book"><div className="crumb"><button onClick={home}>← Все уроки</button>
 <b>{l.chapter?'Глава '+l.chapter:'Введение'} / с. {l.pages} / {step===0&&!optional?'Урок '+two(index+1)+' из '+regular.length:l.title}
 {optional&&step>0&&<button className="intro-link" onClick={()=>open(regular[0].id)}>К главе 1 →</button>}</b>
 {step===0&&optional?<button onClick={()=>open(regular[0].id)}>К главе 1 →</button>:step===0?<button onClick={()=>{const plan=document.getElementById('lesson-plan');plan?.focus({preventScroll:true});plan?.scrollIntoView({block:'start'})}}>К плану ↓</button>:<button className="toggle-steps" onClick={()=>toggle(!expand)} aria-expanded={expand}>Шаги урока {expand?'−':'+'}</button>}</div>
 {step>0&&expand&&<div className="mobile-map">{map}</div>}
 <div className={'spread '+(step===0?'cover':'')}><aside className="margin">{step===0?<Poster lesson={l}/>:<><h4>{l.title}</h4>{map}</>}</aside>
 <Dock.Provider value={step?dock:null}><section className="leaf" key={l.id+step}>
 {step===0?<><h1 lang="lb">{l.title}</h1>
 {optional?<><p className="lead">Добро пожаловать! Впереди {regular.length} {lessonUnit(regular.length)} в шести главах. Начнём с простого приветствия и постепенно научимся вести короткие разговоры на люксембургском.</p>
 <CourseOutline lessons={regular}/>
 <TeacherPlayer welcome speech={p.speech} src="./lectures/cours-welcome.mp3?v=2" cues={welcome.cues as Lesson['introduction']} timings={welcome.timings} duration={welcome.duration}/>
 <h2 className="guide-heading">Вводные фразы</h2>
 <p>Как спросить, что означает слово, или попросить повторить? Пока просто послушайте. Эти фразы ещё не раз встретятся на занятиях, и со временем вы их запомните.</p>
 <p>Памятку можно открыть здесь или в разделе «Словарь» → «Вводные фразы».</p>
 <PhraseGuide lesson={guide} speech={p.speech}/>
 <div className="action-row"><Next label={'Начать главу 1 · '+regular[0].title} next={()=>open(regular[0].id)}/></div>
 <button className="optional-practice" aria-expanded={practice} onClick={()=>showPractice(!practice)}>{practice?'−':'+'} {status.finished?'Тренировка и итоги':saved?'Продолжить тренировку':'Дополнительная тренировка'} · по желанию</button>
 </>:<p className="lead">{l.goal}</p>}
 {(!optional||practice)&&<>
 {optional&&<p>После завершения тренировки эти фразы появятся в тренажёре. Чтобы просто послушать их, достаточно памятки.</p>}
 <Introduction lesson={l} speech={p.speech}/>
 <LessonPlan parts={parts} lesson={l} doneAt={doneAt} open={open}/>
 <GrammarReference lesson={l} g={g} speech={p.speech}/>{p.speech.error&&<p role="alert" className="error">{p.speech.error}</p>}
 <div className="action-row launch">{saved>0?<><Next next={()=>open(l.id,resume,false,status.audio?.first)} label={'Продолжить · '+(status.audio?.title||name(resume))}/><button className="link" onClick={p.next}>С первого шага →</button></>:<Next next={p.next} label={(optional?'Начать тренировку · ':'Начать урок · ')+name(1)}/>}</div>
 </>}
 </>:<>
 {kind!=='end'&&<div className="waypoint"><span>Шаг {step} из {total} · {audio?'Практика INLL'+(activities.length>1?' · '+(activities.indexOf(audio)+1)+' из '+activities.length:''):part?.label}</span>
 {!audio&&doneAt(step)&&kind!=='recap'&&kind!=='mix'&&<button className="link" onClick={()=>activities.length?open(l.id,step,false,activities[0].first):open(l.id,step+1)}>Пройдено · дальше →</button>}</div>}
 {audio?<Textbook row={audio} speech={p.speech} label={'Дальше · '+p.nextName} next={p.next}/>:<>
 {b.items&&<><h2>{b.title}</h2><Vocab lesson={l.id} items={b.items} kind={b.kind} note={b.note} p={p}/></>}
 {b.kind==='spell'&&<><h2>Диктуем имя</h2><Spell p={p}/></>}
 {b.kind==='grammar'&&<Rule lesson={l} g={g} p={p}/>}
 {b.kind==='story'&&<Story t={p.course.microtexts.find(t=>t.id===b.textId)!} p={p}/>}
 {b.kind==='lab'&&<Lab l={l} p={p}/>}
 {b.kind==='talk'&&<Talk l={l} p={p}/>}
 {(kind==='recap'||kind==='mix')&&<Consolidate kind={kind} p={p} state={state} l={l} open={open}/>}
 {kind==='end'&&<Finish l={l} state={state} p={p} open={open} home={home}/>}</>}
 {p.speech.error&&<p role="alert" className="error">{p.speech.error}</p>}
 </>}
 </section></Dock.Provider></div>
 {step>0&&<div className="step-dock">
 <button className="previous" onClick={back}><ArrowLeft size={16}/> Назад</button>
 <div className="dock-detail"><progress aria-label={summary?progressLabel:"Текущий шаг урока"} value={position} max={total}/><span>{progressLabel} {position} из {total}</span></div>
 <div className="dock-actions" ref={setDock}/>
 </div>}</article>
}
export function Library({course,p,open}:{course:Course;p:Practice;open:Open}){
 const [i,choose]=useState(0),[rules,toggle]=useState(false);
 const t=course.microtexts[i],l=course.lessons.find(x=>x.id===t.lessonId)!;
 const select=(index:number)=>{p.speech.stop();choose(index);toggle(false);window.scrollTo(0,0)};
 const props={...p,nextName:rules?'следующий текст':'грамматика',record:(skill:string,result:string)=>p.record(skill+'@'+l.id,result)};
 return <div className="leaf standalone"><label className="meta">История {i+1} / {course.microtexts.length}<select value={i} onChange={e=>select(+e.target.value)}>{course.microtexts.map((x,j)=><option key={x.id} value={j}>{two(j+1)}　{x.title}</option>)}</select></label>
 <button className="link" onClick={()=>open(l.id)}>{l.title} · c. {l.pages} →</button>
 {rules?<Rule lesson={l} key={t.id} g={grammar(course,l)} p={{...props,next:()=>select((i+1)%course.microtexts.length)}}/>:<Story key={t.id} t={t} p={{...props,next:()=>{p.speech.stop();toggle(true);window.scrollTo(0,0)}}}/>}
 {p.speech.error&&<p role="alert">{p.speech.error}</p>}</div>
}
