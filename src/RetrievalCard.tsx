import {createContext,useContext,useState} from 'react';
import {createPortal} from 'react-dom';
import {Volume2,Check,ArrowRight} from 'lucide-react';
import {AudioSource} from './AudioSource';
import {recording} from './pronunciation';
import type {Card} from './types';

export const Dock=createContext<HTMLElement|null>(null);
type Props={originals?:boolean;passage?:string;card:Pick<Card,'id'|'lb'|'ru'|'task'>;onRate:(id:string,remembered:boolean)=>Promise<void>;onSpeak:(text:string)=>void;compact?:boolean;last?:boolean};
export function RetrievalCard({card,originals,passage,onRate,onSpeak,compact=false,last=false}:Props){
 const dock=useContext(Dock);
 const [helped,help]=useState(false);
 const [answer,setAnswer]=useState(''),[revealed,setRevealed]=useState(false),[forgot,setForgot]=useState(false),[rated,setRated]=useState<boolean|null>(null),[busy,setBusy]=useState(false),[error,setError]=useState('');
 const audio=recording(card.lb),inll=/^letter:[A-Z]$/.test(card.id);
 const contextual=card.id.startsWith('train:'),grammarCard=card.id.startsWith('grammar:'),letter=card.id.startsWith('letter:');
 const norm=(s:string)=>s.normalize('NFC').toLocaleLowerCase('lb').replace(/[’‘]/g,"'").replace(/[^\p{L}\p{N}\s']/gu,'').replace(/\s+/g,' ').trim();
 const rate=async(value:boolean)=>{if(busy)return;setBusy(true);setError('');try{await onRate(card.id,value);setRevealed(true);setRated(value);}catch{setError('Не удалось сохранить ответ. Повторите попытку. Если занятие открыто в другой вкладке, обновите данные.');}finally{setBusy(false);}};
 const reveal=(opened=false)=>{setForgot(opened||helped||!!(answer.trim()&&grammarCard&&norm(answer)!==norm(card.lb)));setRevealed(true)};
 const defer=<button className="button outline defer" disabled={busy} onClick={()=>rate(false)}>{busy?'Сохраняем…':last?'Отложить и завершить повторение':'Отложить и продолжить'}<ArrowRight size={17}/></button>;
 return <section className={'retrieval-card '+(compact?'compact':'')} aria-label="Карточка на вспоминание">
 <div className="eyebrow">{rated!==null?'Попытка сохранена':contextual?'Ответьте по-люксембургски':grammarCard?'Какое слово пропущено?':letter?'Назовите букву по-люксембургски':'Скажите по-люксембургски'}</div>
 {passage&&!revealed&&<details onToggle={e=>{if(e.currentTarget.open)help(true)}}><summary>Показать текст · с подсказкой</summary><p lang="lb">{passage}</p></details>}
 {card.task&&<p>{card.task}</p>}<h3>{grammarCard||letter||contextual?card.ru:'«'+card.ru+(['Äddi!','Awar!'].includes(card.lb)?' ('+card.lb[0]+'…)':'')+'»'}</h3>
 {!revealed?<><p>Скажите {grammarCard?'слово':'ответ'} вслух или напишите его.</p>
 <label className="sr-only" htmlFor={'recall-'+card.id}>Ваш ответ по-люксембургски</label>
 <input id={'recall-'+card.id} autoComplete="off" spellCheck={false} value={answer} onChange={e=>setAnswer(e.target.value)} onKeyDown={e=>{if(e.key==='Enter'&&answer.trim())reveal()}} placeholder="Письменный ответ по желанию"/>
 <div className="action-row"><button className="button primary" disabled={busy} onClick={()=>reveal()}>{answer.trim()?'Проверить себя':'Ответила вслух · сверить'}</button>
 <button className="button outline" disabled={busy} onClick={()=>reveal(true)}>Пока не вспоминается — открыть ответ</button></div>
 {dock&&<><p className="microcopy">Отложенные карточки вернутся на повторение.</p>{createPortal(defer,dock)}</>}</>:<>
 <div className="retrieval-answer"><div className="eyebrow">Образец</div><strong lang="lb">{card.lb}</strong>{(inll||audio||!originals)&&<button className="icon-button" aria-label="Послушать ответ карточки" onClick={()=>onSpeak(card.lb)}><Volume2 size={20}/></button>}</div>
 {inll?<small>INLL · запись 10</small>:<AudioSource text={card.lb} onSpeak={onSpeak} originals={originals}/>}
 {answer&&<p className="microcopy">Ваш ответ — {answer}<br/>{norm(answer)===norm(card.lb)?'Текст совпал с образцом.':(grammarCard?'Проверьте окончание и знаки над буквами.':'Сверьте свой вариант с образцом. Другие формулировки тоже могут быть уместны.')}</p>}
 {rated===null?<><p>{forgot?'Посмотрите на образец и повторите вслух. Карточка вернётся в повторение.':'Удалось вспомнить до открытия ответа? Выберите отметку, чтобы продолжить.'}</p>
 <div className="action-row"><button className="button outline" disabled={busy} onClick={()=>rate(false)}>Ещё учу{last?' · завершить повторение':' · дальше'}</button>
 {!forgot&&<button className="button primary" disabled={busy} onClick={()=>rate(true)}>Вспомнила сама{last?' · завершить повторение':' · дальше'}</button>}</div></>:
 <p className="retrieval-saved"><Check size={17}/>{rated?'Отмечено как самостоятельное вспоминание.':'Карточка вернётся в ближайшее повторение.'}</p>}</>}
 {error&&<p role="alert" className="error">{error} <button className="link" onClick={()=>location.reload()}>Обновить данные</button></p>}</section>;
}
