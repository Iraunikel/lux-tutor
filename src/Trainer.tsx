import {t as tr,translated,dateLocale} from './i18n';
import {useRef,useState} from 'react';
import {available,chooseSession,memory,type TrainingItem,type Level} from '../content/training.mjs';
import type {Course,State} from './types';
import {useLetters} from './Book';
import {useSpeech} from './useSpeech';
import {RetrievalCard} from './RetrievalCard';

const stages={new:tr('Без попыток'),weak:tr('Трудные'),learning:tr('В процессе'),learned:tr('Закреплено')};
const kinds:Record<string,string>={phrase:tr('Слова и фразы'),letters:tr('Алфавит'),grammar:tr('Грамматика'),story:tr('Микротексты'),listening:tr('На слух'),talk:tr('Разговор')};
const category=(c:TrainingItem)=>c.id.startsWith('letter:')?'letters':c.id.startsWith('text:')?'story':c.kind==='rule'?'grammar':c.kind==='dialogue'?'talk':c.kind;
type Props={course:Course;state:State;speech:ReturnType<typeof useSpeech>;review:(id:string,remembered:boolean)=>Promise<void>;open:(id:string,n?:number)=>void};
export function Trainer({course,state,speech,review,open}:Props){
 const [ids,start]=useState<string[]|null>(null),[answers,save]=useState<boolean[]>([]);
 const [level,filter]=useState<Level|'all'>('all'),[kind,select]=useState(''),[lesson,choose]=useState(''),[search,query]=useState('');
 const letters=useLetters(),track=useRef<HTMLAudioElement>(null);
 // Keep progress inside the optional practice until both of its reviews are done.
 const pool=translated(available(course,state)).filter(x=>x.lessonId!=='cours'||state.finished?.cours);
 const filtered=pool.filter(x=>(!kind||category(x)===kind)&&(!lesson||x.lessonId===lesson));
 const byLevel=(c:TrainingItem)=>memory(state.reviews[c.id]).level;
 const focus=filtered.filter(x=>level==='all'||byLevel(x)===level);
 const item=pool.find(c=>c.id===ids?.[answers.length]);
 const stop=()=>{letters.stop();speech.stop();track.current?.pause()};
 const begin=(deck:string[]|null)=>{stop();start(deck);save([]);window.scrollTo(0,0)};
 const series=()=>begin(chooseSession(focus,state.reviews));
 const rate=async(id:string,ok:boolean)=>{stop();await review(id,ok);save(a=>[...a,ok]);window.scrollTo(0,0)};
 const say=(text:string)=>{stop();if(item&&/^letter:[A-Z]$/.test(item.id))letters.play(item.id.slice(-1));else void speech.speak(text,false,item?.voice)};
 const lessons=course.lessons.filter(l=>pool.some(x=>x.lessonId===l.id));
 const topic=(x:TrainingItem)=>course.lessons.find(l=>l.id===x.lessonId)!.title;
 const stat=(x:TrainingItem)=>{const r=state.reviews[x.id],m=memory(r);return m.level==='new'?tr('Без попыток'):stages[m.level]+tr(' · по графику ')+m.streak+tr('/3 · ошибок ')+r.lapses+(Date.parse(r.due)>Date.now()?tr(' · повтор ')+new Date(r.due).toLocaleString(dateLocale,{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'}):tr(' · пора повторить'))};
 if(!pool.length)return <section className="wide-page narrow trainer"><h1>{tr("Тренажёр")}</h1><p>{tr("Здесь появятся слова, грамматика и задания из пройденных блоков. Закончите первую группу слов и нажмите «Дальше».")}</p><button className="button primary" onClick={()=>state.lessonId==='cours'?open('moien',0):open(state.lessonId,state.step)}>{tr("К уроку →")}</button></section>;
 if(ids)return <section className="wide-page narrow trainer">
 <div className="trainer-row"><button className="link" onClick={()=>begin(null)}>{tr("← Тренажёр")}</button><span>{item?tr('Задание ')+(answers.length+1)+tr(' из ')+ids.length:tr('Серия завершена')}</span></div>
 {item?<div key={item.id+':'+answers.length}>
 <h2>{topic(item)}</h2><p className="meta">{kinds[category(item)]} · {stat(item)}</p>
 {item.clip?<><audio ref={track} preload="none" controls src={'./lectures/'+item.clip+'.mp3'} onPlay={()=>speech.stop()}/><small>{tr("Диалог · Max и Maxine · синтез речи")}</small></>:item.track?<><audio ref={track} preload="none" controls src={'https://sdl.inll.lu/wp-content/uploads/2023/03/Audio-'+String(item.track).padStart(2,'0')+'.mp3'} onPlay={()=>speech.stop()}/><small>{tr("Запись INLL №")} {item.track}</small></>:null}
 <RetrievalCard originals={speech.originals} card={item} onRate={rate} onSpeak={say} last={answers.length+1===ids.length} passage={item.passage}/>
 {(letters.err||speech.error)&&<p role="alert">{letters.err||speech.error}</p>}
 </div>:<><h1>{answers.filter(Boolean).length} {tr("из")} {answers.length}</h1><p>{tr("Столько раз вы вспомнили ответ без подсказки. Все отметки сохранены. Для закрепления учитываются только ответы по графику.")}</p>
 {ids.some((_,i)=>answers[i]===false)&&<button className="button primary" onClick={()=>begin([...new Set(ids.filter((_,i)=>answers[i]===false))])}>{tr("Повторить трудные →")}</button>}
 <button className="button outline" onClick={()=>begin(null)}>{tr("К статистике →")}</button></>}
 </section>;
 return <section className="wide-page trainer">
 <div className="trainer-row"><h1>{tr("Тренажёр")}</h1><span>{tr("Всего заданий ·")} {pool.length}</span></div>
 <div className="training-tools"><select aria-label={tr("Урок тренажёра")} value={lesson} onChange={e=>{choose(e.target.value);filter('all');select('')}}><option value="">{tr("Все пройденные уроки")}</option>{lessons.map(l=><option key={l.id} value={l.id}>{l.title}</option>)}</select>
 <select aria-label={tr("Материал тренажёра")} value={kind} onChange={e=>{select(e.target.value);filter('all')}}><option value="">{tr("Все материалы")}</option>{Object.entries(kinds).filter(([id])=>pool.some(c=>category(c)===id&&(!lesson||c.lessonId===lesson))).map(([id,title])=><option key={id} value={id}>{title}</option>)}</select></div>
 <div className="trainer-stats">{(['all','weak','learning','learned','new'] as const).map(s=><button key={s} onClick={()=>filter(s)} aria-pressed={s===level}><strong>{s==='all'?filtered.length:filtered.filter(c=>byLevel(c)===s).length}</strong>{s==='all'?tr('Все'):stages[s]}</button>)}</div>
 <div className="trainer-row"><button className="button primary" disabled={!focus.length} onClick={series}>{tr("Начать тренировку →")}</button><span>{tr("До 10 заданий за раз")}</span></div>
 <p>{!focus.length?tr('В этой группе пока нет заданий. Выберите другую группу.'):level==='all'?tr('Чаще повторяем трудное. Знакомые задания тоже возвращаются, чтобы вы их не забывали.'):tr('В серию попадут только задания из выбранной группы.')}</p>
 <details><summary>{tr("Как считаются результаты")}</summary><p>{tr("Для отметки «Закреплено» нужно трижды вспомнить ответ без подсказки. Первый успех засчитывается сразу. Следующая проверка — через сутки, ещё одна — через три дня после второй. Позже срока отвечать можно.")}</p><p>{tr("Досрочный успех сохраняется как практика. Он не меняет срок и не увеличивает счётчик. Если понадобилась подсказка или вы выбрали «Ещё учу», серия начинается заново со следующей проверки. После трёх ошибок задание остаётся в «Трудных» до закрепления.")}</p><p>{tr("Карточки, уроки и тренажёр используют одну историю ответов. Устные ответы вы оцениваете сами.")}</p></details>
 <details className="trainer-list"><summary>{tr("Посмотреть задания и статистику ·")} {focus.length}</summary>
 <input type="search" aria-label={tr("Поиск по пройденному")} placeholder={tr("Слово или перевод")} value={search} onChange={e=>query(e.target.value)}/>
 {focus.filter(c=>(c.lb+' '+c.ru+' '+topic(c)).toLowerCase().includes(search.trim().toLowerCase())).map(c=><div key={c.id}><button onClick={()=>begin([c.id])}><b>{c.kind==='grammar'?c.ru:c.lb}</b><span>{c.kind==='grammar'?c.lb:c.ru}</span></button><div><small>{topic(c)} · {state.reviews[c.id]?.reviews||0} {tr("попыток")}</small><span>{stat(c)}</span></div></div>)}</details>
 <details><summary>{tr("Вернуться к материалам уроков")}</summary>
 {lessons.filter(l=>!lesson||lesson===l.id).map(l=><div className="trained-links" key={l.id}><h3>{l.title}</h3>{l.blocks.map((b,i)=>i===0||state.completed?.[l.id]?.includes(i)?<button key={i} className="link" onClick={()=>open(l.id,i)}>{b.title} ↗</button>:null)}</div>)}</details>
 </section>;
}
