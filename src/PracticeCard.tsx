import {useEffect,useRef,useState} from 'react';
import {ArrowRight,Volume2,RotateCcw} from 'lucide-react';
import {t as tr} from './i18n';
import {checkWriting} from '../content/homework.mjs';
import type {PracticeItem} from '../content/training.mjs';
import {PracticeArt} from './PracticeArt';
import {recording} from './pronunciation';

type Props={item:PracticeItem;order:boolean;last:boolean;originals:boolean;explanation?:string;
 speak:(text:string)=>void;commit:(ok:boolean)=>Promise<void>;next:(ok:boolean)=>void};
function scramble(text:string){
 const words=text.split(/\s+/);
 const tokens=[...words];
 for(let i=tokens.length-1;i>0;i--){
  const j=Math.floor(Math.random()*(i+1));
  [tokens[i],tokens[j]]=[tokens[j],tokens[i]];
 }
 if(tokens.join(' ')===text)tokens.push(tokens.shift()!);
 return tokens;
}
export function PracticeCard({item,order,last,originals,speak,commit,next,explanation}:Props){
 const [draft,setDraft]=useState(''),[hint,help]=useState(false),[busy,setBusy]=useState(false),[error,fail]=useState(false);
 const [tokens]=useState(()=>order?scramble(item.lb):[]);
 const [picked,pick]=useState<number[]>([]);
 const [result,show]=useState<{ok:boolean;hint:string;given:string}|null>(null);
 const field=useRef<HTMLInputElement>(null),forward=useRef<HTMLButtonElement>(null);
 const lock=useRef(false);
 const sample=item.example||item.lb;
 const picture=!!item.art&&!order;
 const label=order?tr('Соберите фразу'):picture?(item.kind==='picture'?tr('Напишите слово без артикля'):['flower','summer','winter','leaf'].includes(item.art!)?tr('Назовите время года с артиклем'):tr('Вспомните слово или фразу')):tr('Заполните пропуск по образцу из урока');
 const given=order?picked.map(i=>tokens[i]).join(' '):draft.trim();
 const ready=order?picked.length===tokens.length:!!given;
 const [retry,warn]=useState('');
 const finish=async(reveal=false)=>{
  if(lock.current||result||!reveal&&!ready)return;
  const check=checkWriting(item.lb,given);
  if(!reveal&&check.retry){warn(tr(check.hint));field.current?.focus();return}
  lock.current=true;setBusy(true);fail(false);
  const ok=!hint&&!reveal&&check.ok;
  try{
   if(!order)await commit(ok);
   show({given,ok,hint:reveal||hint&&check.ok?'':tr(check.hint)});
  }catch{fail(true)}finally{setBusy(false);lock.current=false}
 };
 useEffect(()=>{
  if(result){forward.current?.focus({preventScroll:true});window.scrollTo(0,0)}
  else if(!order&&window.matchMedia('(pointer: fine)').matches)field.current?.focus({preventScroll:true});
 },[result,order]);
 function insert(ch:string){
  const el=field.current;if(!el)return;
  const i=el.selectionStart??draft.length,j=el.selectionEnd??i;
  setDraft(draft.slice(0,i)+ch+draft.slice(j));
  el.focus();requestAnimationFrame(()=>el.setSelectionRange(i+1,i+1));
 }
 const listen=(!originals||recording(sample))&&<button type="button" className="practice-listen" onClick={()=>speak(sample)}><Volume2 size={20}/>{tr('Послушать целиком')}</button>;
 const feedback=result?.ok?tr('Верно!'):hint?tr('С подсказкой'):tr('Ещё потренируем');
 return <div className={'practice-stage'+(picture?' illustrated':'')+(result?' checked':'')}>
 {picture&&<div className="picture-plane"><div className="picture-turn">
  <div className="picture-front"><PracticeArt art={item.art!} label={item.ru}/></div>
  <div className="picture-back">{result&&<strong lang="lb">{item.lb}</strong>}</div>
 </div></div>}
 <div className="practice-question">
 {!result?<form onSubmit={e=>{e.preventDefault();void finish()}}>
 <div className="practice-caption">{label}</div>
 {item.gap&&!order?<><h2 lang="lb">{item.gap.split('___')[0]}<span className="practice-blank">…</span>{item.gap.split('___')[1]}</h2><p>{item.kind==='grammar'?item.task:item.ru}</p></>:
 <><h2>{item.ru}</h2>{['Äddi!','Awar!'].includes(item.lb)&&<p>{tr('Вариант на букву')} {item.lb[0]}</p>}</>}
 {order?<><div className="token-answer" lang="lb" aria-live="polite">
 {picked.length?picked.map((index,i)=><button type="button" key={index} onClick={()=>pick(picked.filter((_,k)=>k!==i))}>{tokens[index]}</button>):<span>{tr('Выберите слова по порядку')}</span>}</div>
 <div className="token-bank" lang="lb">{tokens.map((word,i)=><button type="button" key={i} disabled={picked.includes(i)} onClick={()=>pick([...picked,i])}>{word}</button>)}</div>
 <button className="practice-hint" type="button" onClick={()=>pick([])} disabled={!picked.length}><RotateCcw size={15}/>{tr('Собрать заново')}</button>
 </>:<>
 <input ref={field} aria-label={tr('Ваш ответ по-люксембургски')} placeholder={tr('Ответ на люксембургском')} className="practice-input" lang="lb" value={draft} onChange={e=>{warn('');setDraft(e.target.value)}} disabled={busy} autoCorrect="off" autoComplete="off" autoCapitalize="off" spellCheck={false} maxLength={240}/>
 {retry&&<p role="status" className="spelling-hint">{retry}</p>}
 <div className="practice-keys">{[...'äëéèêîôü’'].map(ch=><button type="button" key={ch} onMouseDown={e=>e.preventDefault()} disabled={busy} onClick={()=>insert(ch)}>{ch}</button>)}</div>
 {hint?<p className="practice-clue">{tr('Начало ответа')} <b lang="lb">{item.lb.slice(0,1)}…</b> · {tr('С подсказкой не идёт в зачёт.')}</p>:<button className="practice-hint" type="button" disabled={busy} onClick={()=>{help(true);field.current?.focus()}}>{tr('Подсказать первую букву')}</button>}
 </>}
 <div className="practice-actions"><button className="button primary" disabled={!ready||busy} type="submit">{busy?tr('Сохраняем…'):picture?tr('Перевернуть'):tr('Проверить')} <ArrowRight size={19}/></button>
 <button type="button" className="link" disabled={busy} onClick={()=>finish(true)}>{tr('Не помню')}</button></div>
 {error&&<p role="alert">{tr('Не удалось сохранить ответ. Попробуйте ещё раз.')}</p>}
 </form>:<div className="practice-result" role="status">
 <div className={'practice-caption '+(result.ok?'right':'miss')}>{feedback}</div>
 <h2 lang="lb">{sample}</h2>
 {item.gap&&<p>{item.kind==='grammar'?item.task:item.ru}</p>}
 {picture&&<p>{item.exampleTranslation||item.ru}</p>}
 {result.given&&<p className="practice-own">{tr('Ваш ответ —')} <span lang="lb">{result.given}</span></p>}
 {result.hint&&(!result.ok||result.hint!==tr('Верно.'))&&<p>{result.hint}</p>}
 {explanation&&!result.ok&&<p>{explanation}</p>}
 {!result.ok&&!order&&<p>{tr('Прочитайте образец вслух. В конце можно будет повторить трудные задания.')}</p>}
 {listen}
 <div className="practice-actions"><button ref={forward} className="button primary" onClick={()=>next(result.ok)}>{last?tr('Итоги серии'):tr('Дальше')} <ArrowRight size={19}/></button></div>
 </div>}
 </div></div>
}
