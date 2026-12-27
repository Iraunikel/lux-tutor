import {useMemo,useState} from 'react';
import {AudioLines,Eye,EyeOff,ExternalLink,Search,Square,Volume2} from 'lucide-react';
import {t as tr,dateLocale} from './i18n';
import {vocabulary,searchKey,needsReview} from '../content/vocabulary.mjs';
import type {Course,State} from './types';
import type {useSpeech} from './useSpeech';
import {useLetters} from './useLetters';
import {PhraseGuide} from './Book';
import {LessonLookup} from './Homework';
import {api} from './api';
import './dictionary.css';

type Speech=ReturnType<typeof useSpeech>;
type Entry={id:string;lemma:string;ipa:string;partOfSpeech:string;nRuleForm?:string;audio?:string;translations:{en:string;fr:string;de:string}[];url:string;checkedAt:string};
function WordLookup({sample}:{sample:string}){
 const [open,setOpen]=useState(false);
 return <>
  <button type="button" className="lex-word" aria-expanded={open} aria-label={tr('Найти в LOD')+' · '+sample} onClick={()=>setOpen(!open)}>LOD</button>
  {open&&<LessonLookup sample={sample}/>}
 </>
}

function LodSearch({speech,initial}:{speech:Speech;initial:string}){
 const [query,setQuery]=useState(initial),[results,setResults]=useState<{id:string;word_lb:string;pos:string}[]>([]),[entry,setEntry]=useState<Entry|null>(null),[busy,setBusy]=useState(false),[error,setError]=useState('');
 const search=async(q:string)=>{if(!q.trim())return;setQuery(q);setBusy(true);setError('');setEntry(null);setResults([]);try{const data=await api<{results:typeof results}>(`lod?q=${encodeURIComponent(q)}`);setResults(data.results);if(data.results.length===0)setError(tr('Точного результата пока нет. Попробуйте начальную форму слова.'));}catch(e){setError((e as Error).message);}finally{setBusy(false);}};
 const lookup=async(id:string)=>{setBusy(true);setError('');try{setEntry(await api<Entry>(`lod/entry/${encodeURIComponent(id)}`));}catch(e){setError((e as Error).message);}finally{setBusy(false);}};
 return <>
<form className="search-form" onSubmit={e=>{e.preventDefault();search(query);}}>
<label htmlFor="word-search" className="sr-only">{tr("Слово в LOD")}</label>
<input id="word-search" value={query} onChange={e=>{setQuery(e.target.value);setResults([]);setEntry(null);setError('')}} placeholder={tr("Например: moien, hëllefen, Numm")} maxLength={80}/>
<button className="button primary" disabled={busy||!query.trim()}>{busy?tr('Ищем…'):tr('Проверить в LOD')}</button>
</form>{error&&<p role="alert" className="error">{error}</p>}{results.length>0&&<div className="search-results">{results.map(r=>
<button key={r.id} onClick={()=>lookup(r.id)} disabled={busy}>{r.word_lb}<small>{r.pos}</small>
</button>)}</div>}{entry&&<article className="lod-entry">
<div className="eyebrow">{tr("Официальный LOD ·")} {entry.id}</div>
<h2 lang="lb">{entry.lemma}</h2>
<p className="ipa">/{entry.ipa}/ <span>{entry.partOfSpeech}</span>
</p>{entry.nRuleForm&&<p>{tr("Форма по n-Reegel:")} <strong>{entry.nRuleForm}</strong>
</p>}{entry.translations.map((t,i)=>
<div className="lod-translations" key={i}>{['en','fr','de'].map(lang=>
<p key={lang}>
<span>{lang.toUpperCase()}</span>{t[lang as keyof typeof t]||'—'}</p>)}</div>)}{entry.audio&&<div className="native-audio">
<span>{tr("Запись слова · LOD · носитель")}</span>
<audio controls src={entry.audio} onPlay={()=>speech.stop()}/>
</div>}<a href={entry.url} target="_blank" rel="noreferrer">{tr("Открыть полную статью, формы и примеры")}<ExternalLink size={14}/>
</a>
<small>{tr("Получено из LOD")} {new Date(entry.checkedAt).toLocaleDateString(dateLocale)}{tr(". Переводы на русский в карточках курса подготовлены отдельно.")}</small>
</article>}</>;
}

type Scope='mine'|'review'|'all'|'lod'|'guide';
export function Dictionary({course,state,speech}:{course:Course;state:State;speech:Speech}){
 const [scope,setScope]=useState<Scope>('mine'),[query,search]=useState(''),[lesson,choose]=useState('');
 const [hide,cover]=useState(false),[revealed,reveal]=useState<string[]>([]),[limit,more]=useState(24);
 const letters=useLetters();
 const {mine,all}=useMemo(()=>vocabulary(course,state),[course,state]);
 const repeat=mine.filter(e=>needsReview(state.reviews[e.card.id]));
 const pool=scope==='all'?all:scope==='review'?repeat:mine;
 const key=searchKey(query);
 const lessons=[...new Set(pool.flatMap(e=>scope==='all'?[e.lesson]:e.places.map(p=>p.lesson)))];
 const matches=pool.flatMap(entry=>{
  const {card}=entry;
  const place=lesson&&scope!=='all'?entry.places.find(p=>p.lesson.id===lesson):entry;
  if(!place||(lesson&&place.lesson.id!==lesson))return [];
  const text=[card.lb,card.ru,card.term,place.lesson.title,place.lesson.subtitle].join(' ');
  return !key||searchKey(text).includes(key)?[{card,lesson:place.lesson,step:place.step}]:[];
 });
 const reset=()=>{letters.stop();speech.stop();more(24);reveal([])};
 const switchTo=(next:Scope)=>{
  reset();choose('');setScope(next);
  if(next==='guide')search('');
 };
 const tabs:[Scope,string,number?][]=[['mine',tr('Мои слова'),mine.length],['review',tr('Повторить'),repeat.length],['all',tr('Весь курс')],['lod','LOD']];
 const group=scope==='lod'||scope==='guide';
 return <section className="wide-page lexicon">
  <header className="lex-heading">
   <h1>{tr('Словарь')}</h1>
   <div>
    <button className="lex-guide" aria-expanded={scope==='guide'} onClick={()=>switchTo(scope==='guide'?'mine':'guide')}>{tr('Вводные фразы')} {scope==='guide'?'−':'+'}</button>
    <a className="lex-sounds" href="#dictionary/sounds"><AudioLines size={22} aria-hidden="true"/>{tr('Произношение')} →</a>
   </div>
  </header>
  <div className="lex-tabs">
   {tabs.map(([id,label,total])=><button key={id} aria-pressed={scope===id} onClick={()=>switchTo(id)}>{label}{total!=null&&<small>{total}</small>}</button>)}
  </div>
  {scope==='guide'&&<div className="lex-guide-body">
   <h2>{tr('Вводные фразы · с. 5')}</h2>
   <PhraseGuide lesson={course.lessons.find(l=>l.id==='cours')!} speech={speech}/>
   <a className="link" href="#lesson/cours/0">{tr('Открыть памятку и дополнительную тренировку →')}</a>
  </div>}
  {scope==='lod'&&<div className="lex-lod">
   <p>{tr('Ищите слово в начальной форме в официальном словаре люксембургского языка.')}</p>
   <LodSearch speech={speech} initial={query}/>
  </div>}
  {!group&&<>
   <div className="lex-tools">
    <label><Search size={20} aria-hidden="true"/><input type="search" aria-label={tr('Поиск в словаре')} value={query} onChange={e=>{reset();search(e.target.value)}} placeholder={tr('Слово, перевод или тема')}/></label>
    {lessons.length>0&&<select aria-label={tr('Урок')} value={lesson} onChange={e=>{reset();choose(e.target.value)}}>
     <option value="">{tr('Все уроки')}</option>
     {lessons.map(l=><option key={l.id} value={l.id}>{l.level||'A1'} · {l.title}</option>)}
    </select>}
    {!!matches.length&&<button aria-pressed={hide} onClick={()=>{reveal([]);cover(!hide)}}>
     {hide?<Eye size={18}/>:<EyeOff size={18}/>}{hide?tr('Показать перевод'):tr('Скрыть перевод')}
    </button>}
   </div>
   {scope==='review'&&!!repeat.length&&<p className="lex-note">{tr('Здесь фразы, которые пора повторить или было трудно вспомнить.')}</p>}
   {!matches.length?<div className="lex-empty" role="status">
    {key||lesson?<><p>{tr('В этой подборке ничего не найдено.')}</p>
     {scope!=='all'&&<button className="link" onClick={()=>switchTo('all')}>{tr('Искать во всём курсе')} →</button>}
     {key&&<button className="link" onClick={()=>switchTo('lod')}>{tr('Проверить в LOD')} →</button>}
     <button className="link" onClick={()=>{reset();search('');choose('')}}>{tr('Сбросить фильтры')}</button>
    </>:scope==='review'?<><p>{tr('Пока нет слов для повторения.')}</p><button className="link" onClick={()=>switchTo('mine')}>{tr('Мои слова')} →</button></>:
    <><p>{tr('Здесь будут слова и фразы из пройденных блоков. В уроке нажмите «Дальше» после практики.')}</p>
     <a className="button primary" href="#curriculum">{tr('К урокам')} →</a>
     <button className="link" onClick={()=>switchTo('all')}>{tr('Весь курс')} →</button></>}
   </div>:<div className="lex-list">
    {matches.slice(0,limit).map(({card,lesson:l,step},i)=>{
     const letter=/^letter:[A-Z]$/.test(card.id);
     const active=letter?letters.active===card.id.slice(-1).repeat(2):speech.active===card.lb;
     const play=()=>{
      speech.stop();letters.stop();
      if(!active){if(letter)letters.play(card.id.slice(-1));else void speech.speak(card.lb,false,card.voice)}
     };
     return <div key={card.id}>
      {matches[i-1]?.lesson.id!==l.id&&<h2 className="lex-lesson">
       <a href={'#lesson/'+l.id+'/'+step}><span>{l.level||'A1'} · {tr('с.')} {l.pages}</span> <b lang="lb">{l.title}</b> ↗</a>
      </h2>}
      <div className="lex-row">
       <button className="lex-play" onClick={play} aria-label={active?tr('Остановить'):tr('Слушать ')+card.lb} aria-pressed={active}>
        {active?<Square size={16} fill="currentColor"/>:<Volume2 size={20}/>}
       </button>
       <div className="lex-phrase"><strong lang="lb">{card.lb}</strong>
        {['Schreift!','Kräizt un!'].includes(card.lb)&&<small>{tr('Произношение под вопросом')}</small>}
       </div>
       {hide&&!revealed.includes(card.id)?<button className="lex-reveal" onClick={()=>reveal([...revealed,card.id])}>{tr('Показать перевод')} +</button>:<span className="lex-translation">{card.ru}</span>}
       {!card.id.startsWith('letter:')&&/\p{L}/u.test(card.lb)&&<WordLookup sample={card.lb}/>}
      </div>
     </div>
    })}
    {matches.length>limit&&<button className="button outline" onClick={()=>more(limit+24)}>{tr('Показать ещё ↓')} · {limit} / {matches.length}</button>}
   </div>}
  </>}
  {!group&&matches.length>0&&<p className="lex-note">{tr('Озвучка фраз — Sproochmaschinn. Записи букв — INLL.')}</p>}
  {(letters.err||speech.error)&&<p role="alert">{letters.err||speech.error}</p>}
 </section>
}
