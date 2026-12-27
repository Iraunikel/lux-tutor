import {t as tr} from './i18n';
import {createContext,useContext,useRef,useState} from 'react';
import {createPortal} from 'react-dom';
import {Volume2,Check,ArrowRight} from 'lucide-react';
import {AudioSource} from './AudioSource';
import {recording} from './pronunciation';
import {checkWriting} from '../content/homework.mjs';
import type {Card} from './types';

export const Dock=createContext<HTMLElement|null>(null);
type Props={model?:React.ReactNode;originals?:boolean;card:Pick<Card,'id'|'lb'|'ru'|'task'|'kind'>;onRate:(id:string,remembered:boolean)=>Promise<void>;next?:(ok:boolean)=>void;onSpeak:(text:string)=>void;compact?:boolean;last?:boolean};
export function RetrievalCard({model,card,originals,onRate,next,onSpeak,compact=false,last=false}:Props){
 const dock=useContext(Dock);
 const field=useRef<HTMLInputElement>(null);
 const [retry,warn]=useState(false);
 const [answer,setAnswer]=useState(''),[revealed,setRevealed]=useState(false),[forgot,setForgot]=useState(false);
 const [rated,setRated]=useState<boolean|null>(null),[busy,setBusy]=useState(false),[error,setError]=useState('');
 const lock=useRef(false);
 const audio=recording(card.lb),inll=/^letter:[A-Z]$/.test(card.id);
 const contextual=card.id.startsWith('train:'),grammarCard=card.id.startsWith('grammar:'),letter=card.id.startsWith('letter:');
 const openTask=card.kind==='talk';
 const typed=!!answer.trim();
 const match=checkWriting(card.lb,answer);
 // Spoken responses and alternative wording in an open role-play need a human judgement.
 const automatic=forgot?false:typed&&(!openTask||match.ok)?match.ok:null;
 const rate=async(value:boolean,proceed=false)=>{
  if(lock.current)return;
  lock.current=true;setBusy(true);setError('');
  try{
   await onRate(card.id,value);setRevealed(true);setRated(value);
   if(proceed)next?.(value);
  }catch{
   lock.current=false;
   setError(tr('Не удалось сохранить ответ. Повторите попытку. Если занятие открыто в другой вкладке, обновите данные.'));
  }finally{setBusy(false)}
 };
 const reveal=(opened=false)=>{
  if(revealed||busy)return;
  if(!opened&&match.retry){warn(true);field.current?.focus();return}
  setForgot(opened);setRevealed(true);
  // The trainer can save immediately. Lesson rounds advance on save,
  // so keep the feedback on screen until the learner presses Continue.
  if(next&&(opened||automatic!==null))void rate(opened?false:automatic===true);
 };
 const defer=<button className="button outline defer" disabled={busy} onClick={()=>rate(false)}>{busy?tr('Сохраняем…'):last?tr('Отложить и завершить повторение'):tr('Отложить и продолжить')}<ArrowRight size={17}/></button>;
 const forward=last?(next?tr('Итоги серии'):tr('Завершить повторение')):tr('Дальше');
 return <section className={'retrieval-card '+(compact?'compact':'')+(revealed&&automatic!==null?' auto-checked':'')} aria-label={tr("Карточка на вспоминание")}>
 <div className="eyebrow">{contextual?tr('Ответьте по-люксембургски'):grammarCard?tr('Какое слово пропущено?'):letter?tr('Назовите букву по-люксембургски'):tr('Скажите по-люксембургски')}</div>
 {card.task&&<p>{card.task}</p>}<h3>{grammarCard||letter||contextual?card.ru:'«'+card.ru+(['Äddi!','Awar!'].includes(card.lb)?' ('+card.lb[0]+'…)':'')+'»'}</h3>
 {!revealed?<><p>{openTask?tr('Ответьте своими словами. Сравните с примером и оцените себя.'):tr('Напишите ответ из урока для автопроверки или произнесите его и сверьтесь сами.')}</p>
 <label className="sr-only" htmlFor={'recall-'+card.id}>{tr("Ваш ответ по-люксембургски")}</label>
 <input ref={field} id={'recall-'+card.id} lang="lb" autoComplete="off" autoCorrect="off" autoCapitalize="off" spellCheck={false} value={answer} onChange={e=>{warn(false);setAnswer(e.target.value)}} onKeyDown={e=>{if(e.key==='Enter'&&typed&&!e.nativeEvent.isComposing)reveal()}} placeholder={tr("Ответ на люксембургском")}/>
 {retry&&<p role="status" className="spelling-hint">{tr(match.hint)}</p>}
 <div className="action-row"><button className="button primary" disabled={busy} onClick={()=>reveal()}>{typed?tr('Проверить'):tr('Ответила вслух · сверить')}</button>
 <button className="button outline" disabled={busy} onClick={()=>reveal(true)}>{tr('Не помню')}</button></div>
 {dock&&<><p className="microcopy">{tr("Отложенные карточки вернутся на повторение.")}</p>{createPortal(defer,dock)}</>}</>:<>
 {automatic!==null&&<div role="status" className={'practice-caption '+(automatic?'right':'miss')}>{automatic?tr('Верно!'):forgot?tr('Ещё потренируем'):tr('Ответ отличается от образца.')}</div>}
 {model??<><div className="retrieval-answer"><div className="eyebrow">{tr("Образец")}</div><strong lang="lb">{card.lb}</strong>{(inll||audio||!originals)&&<button className="icon-button" aria-label={tr("Послушать ответ карточки")} onClick={()=>onSpeak(card.lb)}><Volume2 size={20}/></button>}</div>
 {inll?<small>{tr("INLL · запись 10")}</small>:<AudioSource text={card.lb} onSpeak={onSpeak} originals={originals}/>}</>}
 {typed&&<p className="microcopy">{tr("Ваш ответ —")} <span lang="lb">{answer}</span><br/>{automatic===null?tr('Сверьте свой вариант с образцом. Другие формулировки тоже могут быть уместны.'):!forgot&&match.hint!=='Верно.'&&tr(match.hint)}</p>}
 {rated!==null?(next?<button className="button primary" onClick={()=>next(rated)}>{forward}<ArrowRight size={17}/></button>:
 <p className="retrieval-saved"><Check size={17}/>{rated?tr('Отмечено как самостоятельное вспоминание.'):tr('Карточка вернётся в ближайшее повторение.')}</p>):
 automatic!==null?<button className="button primary" disabled={busy} onClick={()=>rate(automatic)}>{busy?tr('Сохраняем…'):next?tr('Повторить сохранение'):dock?forward:tr('Сохранить результат')}<ArrowRight size={17}/></button>:
 <><p>{tr('Получилось сказать ответ целиком до сверки? Если фраза показалась знакомой только сейчас, выберите «Ещё учу».')}</p>
 <div className="action-row"><button className="button outline" disabled={busy} onClick={()=>rate(false,true)}>{tr("Ещё учу")}{last?tr(' · завершить повторение'):tr(' · дальше')}</button>
 <button className="button primary" disabled={busy} onClick={()=>rate(true,true)}>{tr("Вспомнила сама")}{last?tr(' · завершить повторение'):tr(' · дальше')}</button></div></>}</>}
 {error&&<p role="alert" className="error">{error} <button className="link" onClick={()=>location.reload()}>{tr("Обновить данные")}</button></p>}</section>;
}
