import {t as tr} from './i18n';
import {Volume2} from 'lucide-react';
import {infinitive,parts,recording,lodLink,normalize,spelling} from './pronunciation';

import {useLetters} from './useLetters';
const translations:Record<string,string>={
 'lauschtert':tr('Он любит слушать классическую музыку.'),
 'liest':tr('Она читает и смотрит только детективы.'),
 'schwätzt':tr('Он говорит в нос.'),
 'schreift':tr('Напишите своё имя на экзаменационном листе.'),
 'kombinéiert':tr('Она удачно сочетала светлую и тёмную одежду.'),
 'ënnersträicht':tr('Учительница подчёркивает ошибки красной ручкой.')
};
function Spelling({value}:{value:string}){
 const audio=useLetters();
 return <div className="pronunciation">{tr("INLL · нажмите буквы по порядку")}<div className="letter-grid">
 {[...value].map((x,i)=><button key={i} onClick={()=>audio.play(x)}>{x}</button>)}</div>{audio.err&&<p role="alert">{audio.err}</p>}</div>;
}
export function AudioSource({text,onSpeak,originals=false}:{text:string;onSpeak:(s:string)=>void;originals?:boolean}){
 const letters=spelling(text);
 if(letters)return <Spelling value={letters}/>;
 const audio=recording(text);
 const words=parts(text);
 if(!originals){
  const terms:Record<string,string>={'wat heescht dat':'heeschen','ech verstinn dat net':'verstoen','kënnt dir dat widderhuelen wannechgelift':'widderhuelen','kënnt dir dat widderhuelen':'widderhuelen','kanns du dat widderhuelen':'widderhuelen','kanns du mir hëllefen':'hëllefen','kënnt dir mir hëllefen':'hëllefen','gär geschitt':'gär','hues du e blat fir mech':'Blat','kann ech eng kopie kréien wannechgelift':'Kopie'};
  const term=infinitive(text)??terms[normalize(text)]??(!audio||audio.context?words.find(({e})=>!e.context)?.word:undefined);
  const entry=term?recording(term):audio&&!audio.context?audio:undefined;
  return <div className="audio-source"><span>Sproochmaschinn{['schreift','kräizt un'].includes(normalize(text))?tr(' · произношение под вопросом'):''}</span>{entry&&<a className="lod-credit" href={lodLink(entry)} target="_blank" rel="noreferrer" aria-label={tr('Сверить в LOD · ')+(term||text)}>LOD{term?' · '+term:''} ↗</a>}</div>;
 }
 const gloss=translations[normalize(text)];
 const extended=audio&&normalize(audio.spoken)!==normalize(text);
 return <div className="audio-source">
 {extended&&<div className="recorded-text">{audio.context?tr('В примере'):tr('В записи')} · <span lang="lb">{audio.spoken}</span>
 {audio.context&&typeof gloss==='string'&&<div className="context-translation">{gloss}</div>}</div>}
 {audio?<a className="lod-credit" href={lodLink(audio)} target="_blank" rel="noreferrer" aria-label={tr('Открыть в LOD · ')+audio.spoken}>{audio.context?tr('Источник примера'):'LOD'} ↗</a>:<span>{originals?tr('Без записи целиком'):tr('Синтез речи')}</span>}
 {words.length>0&&<details className="word-sounds"><summary>{tr("По словам ·")} {words.length}</summary>
 <p>{tr("Послушайте слова по отдельности. В связной речи звучание может меняться.")}</p>
 {words.map(({word,e})=><div key={e.url}>
 <button onClick={()=>onSpeak(word)} aria-label={tr('Слушать в LOD · ')+e.spoken}><Volume2 size={17}/><b lang="lb">{word}</b></button>
 <div>{normalize(e.spoken)!==normalize(word)&&<div lang="lb">{e.spoken}</div>}
 {e.ipa&&!e.variant&&<span className="word-ipa">[{e.ipa}] </span>}<a className="lod-credit" href={lodLink(e)} target="_blank" rel="noreferrer" aria-label={tr('Открыть в LOD · ')+word}>LOD ↗</a></div>
 </div>)}</details>}
 </div>
}
