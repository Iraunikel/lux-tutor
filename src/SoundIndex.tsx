import {useMemo,useState} from 'react';
import {Volume2,Square} from 'lucide-react';
import {soundRows} from '../content/sound-index.mjs';
import {normalize,parts,recording,spelling} from './pronunciation';
import {AudioSource} from './AudioSource';
import {useLetters} from './useLetters';
import type {useSpeech} from './useSpeech';
import type {Course} from './types';
const labels={exact:'Совпадает целиком',forms:'Словарные формы',context:'В другом предложении',parts:'Только отдельные слова',missing:'Без записи LOD',letters:'Алфавит INLL'};
function match(text:string,letter?:string):keyof typeof labels{
 if(letter||spelling(text))return 'letters';
 const entry=recording(text);
 if(!entry)return parts(text).length?'parts':'missing';
 return entry.context?'context':normalize(entry.spoken)===normalize(text)?'exact':'forms';
}
export function SoundIndex({course,speech,portable=false,inventory}:{portable?:boolean;inventory?:ReturnType<typeof soundRows>;course:Course;speech:ReturnType<typeof useSpeech>}){
 const letters=useLetters(),[lesson,setLesson]=useState(''),[mode,setMode]=useState(''),[query,setQuery]=useState(''),[scope,setScope]=useState('core'),[count,limit]=useState(12);
 const reset=()=>{letters.stop();speech.stop();limit(12)};
 const rows=useMemo(()=>{
  const seen=new Set<string>();
  return (inventory??soundRows(course)).filter(r=>{
   if(lesson&&r.lesson!==lesson)return false;
   if(scope==='core'&&!['карточка','форма','лексика','диалог','пример','текст целиком','INLL'].includes(r.category))return false;
   if(scope==='intro'&&r.category!=='вступление')return false;
   const key=r.letter?'INLL'+r.letter:normalize(r.text);
   if(seen.has(key))return false;
   seen.add(key);return true;
  }).map(r=>({...r,kind:match(r.text,r.letter)}));
 },[lesson,scope,course,inventory]);
 const filtered=rows.filter(r=>(mode===''||mode===r.kind)&&(normalize(r.text).includes(normalize(query))||normalize(r.letter||'')===normalize(query)));
 const play=(text:string)=>{letters.stop();void speech.speak(text,true)};
 return <div className="wide-page narrow sound-index">
 {portable?<strong className="meta">Schwätz mat mir · A1 / 01–02</strong>:<a href="#dictionary">← Словарь</a>}<h1>Произношение</h1>
 <p>{portable?'Справочник записей LOD. Дополнительные слова примеров указаны рядом.':'Слушайте исходные фразы курса. Для сверки можно отдельно открыть записи LOD. В словарном примере могут звучать дополнительные слова.'}</p>
 <div className="training-tools">
 <select aria-label="Урок" value={lesson} onChange={e=>{reset();setLesson(e.target.value)}}><option value="">Все уроки</option>{course.lessons.map(l=><option key={l.id} value={l.id}>{l.title}</option>)}</select>
 <select aria-label="Часть курса" value={scope} onChange={e=>{reset();setScope(e.target.value)}}><option value="core">Упражнения и диалоги</option><option value="intro">Реплики вступлений</option><option value="all">Все материалы</option></select>
 <select aria-label="Тип записи" value={mode} onChange={e=>{reset();setMode(e.target.value)}}><option value="">Все записи и пропуски</option>{Object.entries(labels).map(([k,v])=><option key={k} value={k}>{v} · {rows.filter(r=>r.kind===k).length}</option>)}</select></div>
 <input type="search" aria-label="Слово или фраза" value={query} onChange={e=>{reset();setQuery(e.target.value)}} placeholder="Найти слово или фразу"/>
 <p className="meta" aria-live="polite">Найдено {filtered.length} · без повторов</p>
 {(speech.error||letters.err)&&<p role="alert">{speech.error||letters.err}</p>}
 {filtered.slice(0,count).map(r=>{
  const active=r.letter?letters.active===r.letter+r.letter:speech.active===r.text;
  const entry=recording(r.text);
  return <section className="line" key={r.lesson+r.category+r.text}>
   {<button className="listen" aria-label={'Слушать '+(r.letter||r.text)} onClick={()=>{if(active){speech.stop();letters.stop()}else if(r.letter){speech.stop();letters.play(r.letter)}else if(portable)play(r.text);else void speech.speak(r.text)}}>{active?<Square size={17}/>:<Volume2 size={20}/>}</button>}
   <div>{portable&&<small>{labels[r.kind]}</small>}<strong lang="lb">{r.letter?r.letter+' · '+r.text:r.text}</strong>
   {portable&&entry?.ipa&&!r.letter&&<span>[{entry.ipa}]</span>}
   {!r.letter&&(portable?<AudioSource text={r.text} originals onSpeak={play}/>:<><AudioSource text={r.text} onSpeak={play}/><details className="more-audio"><summary>Сверить с LOD</summary><small>{labels[r.kind]}</small>{entry&&<button className="button outline" onClick={()=>play(r.text)}>Слушать пример LOD</button>}<AudioSource text={r.text} originals onSpeak={play}/></details></>)}</div>
  </section>})}
 {count<filtered.length&&<button className="button outline" onClick={()=>limit(count+12)}>Показать ещё ↓</button>}
 </div>
}
