import {t as tr,dateLocale} from './i18n';
import {Instruction} from './Instruction';
import {useEffect,useRef,useState} from 'react';
import {memory,cardCounts} from '../content/training.mjs';
import {checkWriting} from '../content/homework.mjs';
import {api} from './api';
import {infinitive,recording} from './pronunciation';
import type {Course,Lesson,State} from './types';
import type {useSpeech} from './useSpeech';
import './homework.css';

type Progress={course:Course;l:Lesson;state:State};
export function CardCounts({l,state}:Pick<Progress,'l'|'state'>){
 const {learning,learned,total}=cardCounts(l.cardIds,state.reviews);
 return <span className="card-counts">
  <span>{tr("В процессе запоминания —")} <span>{learning} {tr("из")} {total}</span></span>
  <span>{tr("Закреплено —")} <span>{learned} {tr("из")} {total}</span></span>
 </span>;
}
export function CardProgress({course,l,state}:Progress){
 const [expanded,toggle]=useState(false);
 const ids=l.cardIds.filter(id=>state.finished?.[l.id]||state.introduced?.includes(id)||state.recognized?.[id]||state.reviews[id]);
 if(!ids.length)return null;
 return <details className="progress-cards" onToggle={e=>toggle(e.currentTarget.open)}>
 <summary>{tr("Прогресс по карточкам ·")} {ids.length}</summary>
 {expanded&&<><p>{tr("В процессе запоминания — карточки, которые вы вспомнили без подсказки один или два раза подряд по графику. После третьего раза они переходят в «Закреплено». Выбор в тесте отмечаем отдельно.")}</p>
 {ids.map(id=>{
  const c=course.cards.find(c=>c.id===id)!,r=state.reviews[id],m=memory(r);
  const known=state.recognized?.[id],writing=state.writing?.[l.id]?.[id];
  const due=r&&Date.parse(r.due);
  return <div key={id} className="progress-item">
   <div><b lang="lb">{c.kind==='grammar'?c.ru.replace('___',c.lb):c.lb}</b><span>{c.kind==='grammar'?c.task:c.ru}</span></div>
   <div><strong>{m.level==='learned'?tr('Закреплено'):m.level==='weak'?tr('Трудная'):r?.lastRecall===false?tr('Ещё учу'):m.streak>0?tr('Вспомнили сами'):r?tr('Пока без зачёта по графику'):known?tr('Узнали в тесте'):tr('Без попыток')}</strong>
    <span>{tr("По графику ·")} {m.streak}/3</span>
    {r&&known&&<span>{tr("Узнали в тесте")}</span>}
    {writing!==undefined&&<span>{writing?tr('Написали с первого раза'):tr('Письмо · не с первого раза')}</span>}
    {due&&<span>{due<=Date.now()?tr('Пора повторить'):tr('Повтор · ')+new Date(due).toLocaleString(dateLocale,{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'})}</span>}
   </div>
  </div>
 })}</>}
 </details>
}
export function WritingStatus({l,state}:Pick<Progress,'l'|'state'>){
 const results=Object.values(state.writing?.[l.id]||{});
 return <>{tr("Домашнее задание ·")} {results.length===l.homework.length?tr('верно сразу ')+results.filter(Boolean).length+tr(' из '):results.length+' / '}{l.homework.length}</>
}

// Only words from the published example can be looked up, never the learner's input.
export function LessonLookup({sample}:{sample:string}){
 const [word,pick]=useState(''),[links,set]=useState<{word_lb:string;id:string;pos:string}[]>([]),[busy,wait]=useState(false),[error,fail]=useState('');
 const words=[...new Set(sample.replace(/\bd[’']/gi,' ').match(/[\p{L}]+(?:[-‑][\p{L}]+)*/gu)||[])];
 const lookup=async(q:string)=>{
  wait(true);pick(q);set([]);fail('');
  try{
   const data=await api<{results:{word_lb:string;id:string;pos:string}[]}>('lod?q='+encodeURIComponent(infinitive(q)||q));
   const preferred=recording(sample)?.id;
   const exact=data.results.find(x=>x.id===preferred);
   set(exact?[exact]:data.results.slice(0,4));if(!data.results.length)fail(tr('Статья не найдена. Попробуйте начальную форму в разделе «Словарь».'));
  }catch{fail(tr('LOD сейчас недоступен. Проверка ответа работает без словаря.'))}
  finally{wait(false)}
 };
 return <div className="hw-lookup"><span>{tr("Найти в LOD")}</span>
 {words.map(q=><button type="button" className="link" key={q} disabled={busy} aria-pressed={q===word} onClick={()=>lookup(q)}>{q}</button>)}
 <div role="status">{busy?tr('Поиск…'):error||links.map(x=><a key={x.id} href={'https://lod.lu/artikel/'+encodeURIComponent(x.id)} target="_blank" rel="noreferrer">{x.word_lb}{x.pos==='INTERJ'?tr(' · междометие'):x.pos?.startsWith('SUBST')?tr(' · сущ.'):''} ↗</a>)}</div></div>
}

type Props=Progress&{write:(id:string,answer:string,reveal:boolean)=>Promise<void>;speech:ReturnType<typeof useSpeech>};
export function Homework({l,state,course,write,speech}:Props){
 const saved=state.writing?.[l.id]||{};
 const [deck,choose]=useState<number[]>([]),[step,go]=useState(0);
 const [answer,type]=useState(''),[hint,show]=useState(''),[revealed,reveal]=useState(false);
 const [busy,wait]=useState(false),[error,fail]=useState(''),[tried,attempt]=useState(false);
 const input=useRef<HTMLInputElement>(null),panel=useRef<HTMLElement>(null);
 const all=l.homework.map((_,i)=>i),pending=all.filter(i=>!Object.hasOwn(saved,l.homework[i].id));
 const missed=all.filter(i=>saved[l.homework[i].id]===false),done=!pending.length;
 const task=l.homework[deck[step]],card=task&&course.cards.find(x=>x.id===task.id)!;
 useEffect(()=>{
  if(!location.hash.endsWith('/homework'))return;
  if(pending.length&&pending.length<all.length)choose(pending);
  panel.current?.scrollIntoView({block:'start'});
 },[]);
 const move=(next:number[],index=0)=>{
  speech.stop();type('');show('');reveal(false);attempt(false);fail('');choose(next);go(index);
  requestAnimationFrame(()=>{panel.current?.scrollIntoView({block:'start'});input.current?.focus({preventScroll:true})});
 };
 const submit=async(skip=false)=>{
  if(busy||(!skip&&!answer.trim()))return;
  if(!skip&&/\p{Script=Cyrillic}/u.test(answer)){
   show(tr('Напишите ответ по-люксембургски. Эта попытка не засчитана.'));return;
  }
  const result=checkWriting(card.lb,answer);
  if(!skip&&result.retry){show(tr(result.hint));input.current?.focus();return}
  wait(true);fail('');
  try{
   if(!tried&&!Object.hasOwn(saved,card.id))await write(card.id,answer,skip);
   show(skip?tr('Сверьтесь с образцом и произнесите его вслух.'):tr(result.hint));
   attempt(true);reveal(skip||result.ok);
  }catch{fail(tr('Не удалось сохранить ответ. Повторите проверку.'))}
  finally{wait(false)}
 };
 const insert=(letter:string)=>{
  const el=input.current;if(!el)return;
  const pos=el.selectionStart??answer.length;
  type((answer.slice(0,pos)+letter+answer.slice(el.selectionEnd??pos)).slice(0,300));show('');
  requestAnimationFrame(()=>{el.focus();el.setSelectionRange(pos+1,pos+1)});
 };
 return <section className="homework" data-task={task?.id} ref={panel} aria-label={tr("Домашнее задание")}>
 <div className="meta">{tr("Письменная практика · с.")} {l.pages}</div>
 <h3>{tr("Домашнее задание")}</h3>
 {!task?<>{done?<><p><b>{tr("С первой попытки —")} {all.length-missed.length} {tr("из")} {all.length}.</b> {missed.length?tr('Повторите задания, в которых понадобилась помощь.'):tr('Все ответы совпали с образцами.')}</p>
 <div className="action-row">{!!missed.length&&<button className="button primary" onClick={()=>move(missed)}>{tr("Повторить трудные ·")} {missed.length}</button>}<button className="link" onClick={()=>move(all)}>{tr("Пройти ещё раз")}</button></div>
 <small>{tr("Повтор этой работы — для практики. Следующая проверка по графику будет в карточках.")}</small></>:<>
 <p>{tr("Вспомните два слова или фразы, заполните два пропуска и продолжите диалог или текст из урока. Лучше вернуться к заданию после перерыва.")}</p>
 <button className="button primary" onClick={()=>move(pending)}>{pending.length===all.length?tr('Начать · 5 заданий'):tr('Продолжить · осталось ')+pending.length}</button>
 <small>{tr("Работа по желанию. Сохраняется результат первой попытки, без вашего текста. Он учитывается в карточках по обычному графику.")}</small>
 </>}</>:<form onSubmit={e=>{e.preventDefault();if(!revealed)void submit()}}>
 <div className="meta">{step+1} / {deck.length} · {task.kind==='gap'?<><Instruction action="write" speech={speech}/> {tr("только пропущенную часть")}</>:task.kind==='reply'?tr('Реплика собеседника'):task.kind==='story'?tr('Начало текста'):<><Instruction action="write" speech={speech}/> {tr("по-люксембургски")}</>}</div>
 {task.line&&<p lang="lb" className="hw-line">{task.line}</p>}
 {task.lineRu&&<div className="hw-context">{task.lineRu}</div>}
 <label htmlFor="hw-entry">{task.lineRu?<><span className="meta">{task.kind==='story'?tr('Напишите продолжение'):tr('Ответьте собеседнику')} {tr("по-люксембургски")}</span>«{task.cue}»</>:task.cue}</label>{task.note&&<small>{task.note}</small>}
 <input ref={input} lang="lb" id="hw-entry" autoComplete="off" autoCorrect="off" autoCapitalize="off" spellCheck={false} maxLength={300} placeholder={task.kind==='gap'?tr('Пропущенная часть'):tr('Ответ на люксембургском')} value={answer} readOnly={busy||revealed} onChange={e=>{type(e.target.value);show('')}}/>
 {!revealed&&<div className="hw-letters">{['ä','ë','é','è','ê','î','ô','ü','’'].map(x=><button type="button" key={x} disabled={busy} onClick={()=>insert(x)}>{x}</button>)}</div>}
 <div aria-live="polite">{hint&&<p className="hw-feedback">{hint}</p>}{error&&<p role="alert">{error}</p>}</div>
 {!revealed?<><div className="action-row"><button type="submit" className="button primary" disabled={busy||!answer.trim()}>{busy?tr('Сохраняем…'):tried?tr('Проверить ещё раз'):tr('Проверить')}</button>
 <button type="button" className="link" disabled={busy} onClick={()=>submit(true)}>{tried?tr('Сверить с образцом'):tr('Не помню · показать ответ')}</button></div>
 <small>{tr("Сверяем с образцом урока. Заглавные буквы и знаки в конце фразы можно опустить. Другой вариант может быть верным по смыслу.")}</small></>:<>
 <div className="hw-sample"><span className="meta">{task.kind==='story'?tr('Образец продолжения'):task.kind==='reply'?tr('Образец ответа'):tr('Образец')}</span><strong lang="lb">{task.kind==='gap'?task.line!.replace('___',card.lb):card.lb}</strong>
 {task.explanation&&<p>{task.explanation}</p>}
 {task.kind!=='gap'&&!card.id.startsWith('letter:')&&<button className="link" type="button" disabled={speech.busy} onClick={()=>speech.playing?speech.stop():speech.speak(card.lb,false,card.voice)}>{speech.playing?tr('Остановить'):tr('Послушать образец')}</button>}
 {!card.id.startsWith('letter:')&&<LessonLookup key={card.id} sample={card.lb}/>}</div>
 <button type="button" className="button primary" onClick={()=>move(deck,step+1)}>{step+1===deck.length?tr('Посмотреть результат'):tr('Следующее задание →')}</button></>}
 </form>}
 </section>
}
