import {t as tr,translated,dateLocale} from './i18n';
import {useState} from 'react';
import {dailyCards} from '../content/vocabulary.mjs';
import {canArrange,practicePool,practiceSession,type PracticeItem,memory,practiceStage,type TrainingItem} from '../content/training.mjs';
import type {Course,State} from './types';
import {TalkExample,useLetters} from './Book';
import {useSpeech} from './useSpeech';
import {ComprehensionCard} from './ComprehensionCard';
import {PracticeCard} from './PracticeCard';
import {PracticeArt} from './PracticeArt';
import {RetrievalCard} from './RetrievalCard';

const stages={new:tr('Без попыток'),weak:tr('Трудные'),learning:tr('В процессе'),understood:tr('Узнали 3 раза'),learned:tr('Закреплено')};
const kinds:Record<string,string>={picture:tr('Слова из фраз'),gap:tr('Пропуски'),phrase:tr('Слова и фразы'),letters:tr('Алфавит'),grammar:tr('Грамматика'),story:tr('Микротексты'),listening:tr('На слух'),talk:tr('Разговор')};
const category=(c:TrainingItem)=>c.id.startsWith('letter:')?'letters':c.id.startsWith('text:')?'story':c.kind==='rule'?'grammar':c.kind==='dialogue'?'talk':c.kind;
type Props={cardMode?:'all'|'today'|'hard';course:Course;state:State;speech:ReturnType<typeof useSpeech>;review:(id:string,remembered:boolean)=>Promise<void>;open:(id:string,n?:number)=>void};
export function Trainer({course,state,speech,review,open,cardMode}:Props){
 const [ids,start]=useState<string[]|null>(null),[answers,save]=useState<boolean[]>([]);
 const [level,filter]=useState<keyof typeof stages|'all'>('all'),[kind,select]=useState(''),[lesson,choose]=useState(''),[search,query]=useState('');
 const letters=useLetters();
 const [order,arrange]=useState(false);
 const [settings,setSettings]=useState(false);
 const [scheduled,setScheduled]=useState<Set<string>>(new Set());
 const catalog:PracticeItem[]=cardMode?
  course.cards.filter(c=>state.introduced?.includes(c.id)||state.reviews[c.id]):
  translated(practicePool(course,state));
 const pool=cardMode==='hard'?catalog.filter(c=>state.reviews[c.id]?.lastRecall===false):catalog;
 const typeOf=(c:TrainingItem)=>cardMode?c.kind:category(c);
 const filtered=pool.filter(x=>(!kind||typeOf(x)===kind)&&(!lesson||x.lessonId===lesson));
 const byLevel=(c:TrainingItem)=>practiceStage(c,state.reviews[c.id]);
 const recognition=level==='understood'||filtered.some(c=>byLevel(c)==='understood');
 const groups:('all'|keyof typeof stages)[]=recognition?['all','new','learning','weak','understood','learned']:['all','new','learning','weak','learned'];
 const selected=filtered.filter(x=>level==='all'||byLevel(x)===level);
 const focus=cardMode==='today'?dailyCards(selected,state.reviews):selected;
 const item=catalog.find(c=>c.id===ids?.[answers.length]);
 const stop=()=>{letters.stop();speech.stop()};

 const begin=(deck:string[]|null,tiles=false)=>{stop();arrange(tiles);
  setScheduled(new Set(deck?.filter(id=>!state.reviews[id]||Date.parse(state.reviews[id].due)<=Date.now())));
  start(deck);save([]);window.scrollTo(0,0)};
 const series=(group:PracticeItem[],tiles=false)=>begin(practiceSession(group,state.reviews),tiles);
 const advance=(ok:boolean)=>{stop();save(a=>[...a,ok]);window.scrollTo(0,0)};

 const say=(text:string)=>{stop();if(item&&/^letter:[A-Z]$/.test(item.id))letters.play(item.id.slice(-1));else void speech.speak(text,false,item?.voice)};
 const lessons=course.lessons.filter(l=>pool.some(x=>x.lessonId===l.id));
 const topic=(x:TrainingItem)=>course.lessons.find(l=>l.id===x.lessonId)!.title;
 const stat=(x:TrainingItem)=>{const r=state.reviews[x.id],m=memory(r);return m.level==='new'?tr('Без попыток'):stages[byLevel(x)]+tr(' · по графику ')+m.streak+tr('/3 · ошибок ')+r.lapses+(Date.parse(r.due)>Date.now()?tr(' · повтор ')+new Date(r.due).toLocaleString(dateLocale,{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'}):tr(' · пора повторить'))};

 const modes=[
  {id:'cover',title:tr('По картинке'),note:tr('Впишите ответ и переверните карточку.'),group:focus.filter(c=>c.art)},
  {id:'gap',title:tr('Пропуски'),note:tr('Восстановите слово или форму в предложении.'),group:focus.filter(c=>c.gap)},
  {id:'order',title:tr('Соберите фразу'),note:tr('Расставьте слова по порядку. Разминка без зачёта.'),group:focus.filter(canArrange)},
  {id:'sound',title:tr('На слух'),note:tr('Послушайте запись и выберите ответ.'),group:focus.filter(c=>c.kind==='listening')},
 ];
 const due=focus.filter(c=>state.reviews[c.id]&&Date.parse(state.reviews[c.id].due)<=Date.now());
 if(!catalog.length)return <section className="wide-page trainer">
 <h1>{tr('Тренажёр')}</h1><div className="practice-empty"><PracticeArt art="cover"/><div>
 <p>{tr('Здесь появятся слова, грамматика и задания из пройденных блоков. Закончите первую группу слов и нажмите «Дальше».')}</p>
 <button className="button primary" onClick={()=>state.lessonId==='cours'?open('moien',0):open(state.lessonId,state.step)}>{tr('К уроку →')}</button>
 </div></div></section>;
 if(ids){
  const source=course.lessons.find(l=>l.id===item?.lessonId);
  const textId=item?.kind==='story'?source?.blocks[item.step!].textId:undefined;
  const text=textId?course.microtexts.find(t=>t.id===textId):undefined;
  const correct=ids.filter((_,i)=>answers[i]);
  const recalled=correct.filter(id=>!catalog.find(c=>c.id===id)?.passage);
  const counted=recalled.filter(id=>scheduled.has(id)).length;
  const failed=ids.filter((_,i)=>answers[i]===false);
  const check=item?.kind==='grammar'?course.grammar.find(g=>item.id.startsWith('grammar:'+g.id+':'))?.checks[Number(item.id.split(':').at(-1))]:undefined;
  return <section className="wide-page trainer practice-run">
  <div className="trainer-row"><button className="link" onClick={()=>begin(null)}>{tr('← Тренажёр')}</button><span>{item?tr('Задание ')+(answers.length+1)+tr(' из ')+ids.length:tr('Серия завершена')}</span></div>
  <div className="practice-meter" aria-hidden="true">{ids.map((id,i)=><i key={id} className={i===answers.length?'current':i>answers.length?'':answers[i]?'right':'miss'}/>)}</div>
  {item?<div data-task={item.id} key={item.id+':'+answers.length}>
  <div className="practice-meta"><span>{source?.level||'A1'} · {source?.chapter?tr('Глава ')+source.chapter:tr('Введение')} · {tr('с.')} {source?.pages}</span><span>{order?tr('Разминка без зачёта'):stat(item)}</span></div>
  {source&&item.passage?
   <ComprehensionCard item={item} lesson={source} text={text} speech={speech} last={answers.length+1===ids.length} commit={ok=>review(item.id,ok)} next={advance}/>:
   order||item.art||item.gap?
   <PracticeCard item={item} order={order} last={answers.length+1===ids.length} speak={say} originals={speech.originals} explanation={check?.explanation} commit={ok=>review(item.id,ok)} next={advance}/>:
   <div className="practice-classic">
    <RetrievalCard model={item.kind==='talk'&&source?.plan.roles?<TalkExample l={source} speech={speech}/>:null} originals={speech.originals} card={item.kind==='rule'&&source?{...item,task:tr('Вспомните пример из урока.')+' '+source.structure.title}:item} onRate={review} next={advance} onSpeak={say} last={answers.length+1===ids.length}/>
   </div>}
  {(letters.err||speech.error)&&<p role="alert">{letters.err||speech.error}</p>}
  </div>:<div className="practice-summary"><div className="practice-score"><PracticeArt art="finish"/><strong>{answers.filter(Boolean).length}/{ids.length}</strong></div><div>
  <h2>{order?tr('Разминка завершена'):tr('Итоги серии')}</h2>
  <p>{order?tr('Собрано по образцу. Разминка не меняет график повторений.'):tr('Для закрепления учитываются только самостоятельные ответы по графику.')}</p>
  {!order&&<p className="practice-counted">{tr('Вспомнили по графику')} · {counted}
   {recalled.length>counted&&<><br/>{tr('Досрочная практика')} · {recalled.length-counted}</>}
   {correct.length>recalled.length&&<><br/>{tr('Выбрали из списка')} · {correct.length-recalled.length}</>}</p>}
  {!!failed.length&&<><div className="practice-caption">{tr('Стоит повторить')} · {failed.length}</div>
  <details><summary>{tr('Сверить ответы')}</summary><ul>{failed.map(id=><li key={id} lang="lb">{pool.find(c=>c.id===id)?.example||pool.find(c=>c.id===id)?.lb}</li>)}</ul></details>
  <button className="button primary" onClick={()=>begin(failed,order)}>{tr('Повторить трудные →')}</button></>}
  <button className="button outline" onClick={()=>begin(null)}>{tr('К статистике →')}</button></div></div>}
  </section>;
 }
 return <section className="wide-page trainer practice-home">
 <div className="practice-heading">
  <h1>{tr('Тренажёр')}</h1>
  <a className="practice-card-link" href={cardMode?'#trainer':'#trainer/cards'}>{cardMode?tr('← Смешанная серия'):tr('Карточки →')}</a>
  <button className="practice-filter-toggle" aria-expanded={settings} onClick={()=>setSettings(!settings)}>
   {tr('Фильтры')}{!settings&&(lesson||kind)?' · '+[lesson,kind].filter(Boolean).length:''} <span aria-hidden="true">{settings?'−':'+'}</span>
  </button>
 </div>
 {settings&&<div className="training-tools"><select aria-label={tr("Урок тренажёра")} value={lesson} onChange={e=>{choose(e.target.value);filter('all');select('')}}><option value="">{tr("Все пройденные уроки")}</option>{lessons.map(l=><option key={l.id} value={l.id}>{l.level||'A1'} · {l.title}</option>)}</select>
 <select aria-label={tr("Материал тренажёра")} value={kind} onChange={e=>{select(e.target.value);filter('all')}}><option value="">{tr("Все материалы")}</option>{Object.entries(kinds).filter(([id])=>pool.some(c=>typeOf(c)===id&&(!lesson||c.lessonId===lesson))).map(([id,title])=><option key={id} value={id}>{title}</option>)}</select></div>}
 {cardMode&&<nav className="practice-decks" aria-label={tr('Карточки')}>
  <a href="#trainer/cards" aria-current={cardMode==='today'?'page':undefined}>{tr('На сегодня')}</a>
  <a href="#trainer/cards/all" aria-current={cardMode==='all'?'page':undefined}>{tr('Все карточки')}</a>
  <a href="#trainer/cards/hard" aria-current={cardMode==='hard'?'page':undefined}>{tr('Ещё учу')}</a>
 </nav>}
 <section className="practice-mix" aria-labelledby="mix-title">
  <div className="practice-intro">
   <h2 id="mix-title">{cardMode?tr('Карточки'):tr('Смешанная серия')}</h2>
   {cardMode==='today'?<span>{tr('Сначала повторяем по графику, потом берём новые карточки. До 10 за раз.')}</span>:
    cardMode==='hard'?<span>{tr('Здесь карточки, которые не удалось вспомнить в прошлый раз.')}</span>:
    <span>{tr('До 10 заданий из пройденного.')} {tr('Чаще повторяем трудное.')}</span>}
  </div>
  {cardMode!=='today'&&<div className={'trainer-stats'+(recognition?' with-recognition':'')}>
   {groups.map(s=>
    <button key={s} onClick={()=>filter(s)} aria-pressed={s===level}>
     <strong>{s==='all'?filtered.length:filtered.filter(c=>byLevel(c)===s).length}</strong>
     {s==='all'?tr('Все задания'):stages[s]}
    </button>)}
  </div>}
  <button className="practice-start" disabled={!focus.length} onClick={()=>cardMode==='today'?begin(focus.map(c=>c.id)):series(focus)}>
   {cardMode?tr('Начать повторение')+(focus.length?' · '+Math.min(10,focus.length):''):tr('Начать тренировку')} <span aria-hidden="true">→</span>
  </button>
  {!focus.length&&<span className="practice-notice">{cardMode==='today'?tr('На сегодня всё. Для дополнительной практики откройте «Все карточки».'):cardMode==='hard'?tr('Здесь пока нет карточек.'):tr('В этой группе пока нет заданий. Выберите другую группу.')}</span>}
  {!cardMode&&!!due.length&&<button className="practice-due" onClick={()=>series(due)}>{tr('Пора повторить')} · {due.length} →</button>}
 </section>
 {!cardMode&&<>
 <h2 className="practice-formats">{tr('Отдельные форматы')}</h2>
 <div className="practice-modes">{modes.map(({id,title,note,group},i)=><button type="button" className="practice-mode" key={id} disabled={!group.length} onClick={()=>series(group,id==='order')}>
 <span className="practice-folio"><span>0{i+1}</span><span>{group.length?group.length+' ↗':'—'}</span></span>
 <PracticeArt art={id}/><b>{title}</b><span>{group.length?note:tr('Пока нет заданий в этой выборке.')}</span>
 </button>)}</div></>}
 <details><summary>{tr("Как считаются результаты")}</summary><p>{tr('«Узнали 3 раза» означает, что вы трижды подряд по графику выбрали верный ответ к тексту или записи. Для «Закреплено» нужно вспомнить ответ без вариантов.')}</p><p>{tr("Первый самостоятельный ответ засчитывается сразу. Следующая проверка — через сутки, ещё одна — через три дня после второй. Позже срока отвечать можно.")}</p><p>{tr("Досрочный успех сохраняется как практика. Он не меняет срок и не увеличивает счётчик. Если понадобилась подсказка или вы выбрали «Ещё учу», серия начинается заново со следующей проверки. После трёх ошибок задание остаётся в «Трудных» до закрепления.")}</p><p>{tr("Карточки, уроки и тренажёр используют одну историю ответов. Устные ответы вы оцениваете сами.")}</p><p>{tr('Отдельное слово и пропуск получают собственные отметки. Успех в них не закрепляет всю фразу. Сборка из готовых слов служит разминкой.')}</p></details>
 <details className="trainer-list"><summary>{tr("Посмотреть задания и статистику ·")} {focus.length}</summary>
 <input type="search" aria-label={tr("Поиск по пройденному")} placeholder={tr("Слово или перевод")} value={search} onChange={e=>query(e.target.value)}/>
 {focus.filter(c=>(c.lb+' '+c.ru+' '+(c.example||'')+' '+topic(c)).toLowerCase().includes(search.trim().toLowerCase())).map(c=><div key={c.id}><button onClick={()=>begin([c.id])}><b>{c.gap||c.lb}</b><span>{c.gap?c.lb:c.ru}</span></button><div><small>{topic(c)} · {state.reviews[c.id]?.reviews||0} {tr("попыток")}</small><span>{stat(c)}</span></div></div>)}</details>
 <details><summary>{tr("Вернуться к материалам уроков")}</summary>
 {lessons.filter(l=>!lesson||lesson===l.id).map(l=><div className="trained-links" key={l.id}><h3>{l.title}</h3>{l.blocks.map((b,i)=>i===0||state.completed?.[l.id]?.includes(i)?<button key={i} className="link" onClick={()=>open(l.id,i)}>{b.title} ↗</button>:null)}</div>)}</details>
 </section>;
}
