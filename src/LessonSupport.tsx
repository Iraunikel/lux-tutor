import {useEffect,useRef,useState} from 'react';
import {Volume2} from 'lucide-react';
import type {useSpeech} from './useSpeech';
import originals from './recaps.json';
import closing from './closing-a1.json';
const endings={...originals,...closing};
import reading from './reading-notes.json';
import {recording} from './pronunciation';
const glosses:Record<string,Record<string,string>>=reading;
type Speech=ReturnType<typeof useSpeech>;
const notes:Record<string,string>={
 'Wat heescht dat?':'Wat — «что», heescht — «означает», dat — «это». В heescht три буквы sch передают один звук [ʃ], близкий к «ш». В конце слышно ещё и t.',
 'Ech verstinn dat net.':'Ech — «я». В ech сочетание ch звучит мягче, чем sch в heescht. Verstinn — «понимаю». Отрицание net стоит после dat.',
 'Kënnt Dir dat widderhuelen, wannechgelift?':'Kënnt Dir — «можете Вы», dat — «это», widderhuelen — «повторить». В конце добавляем вежливое wannechgelift — «пожалуйста». Пишем его слитно.',
 'Kanns du mir hëllefen?':'Kanns du — «можешь ты». Помочь кому? Mir — «мне». В hëllefen две точки над ë — часть буквы. Сравните с ë в kënnt.',
 'Merci!':'Так благодарят. Как и во французском merci, буква c перед i здесь звучит как «с».',
 'Gär geschitt!':'Так отвечают на благодарность. Gär значит «охотно». В geschitt снова встречается sch, как в heescht.',
 'Lauschtert!':'Lauschteren — «слушать». Найдите знакомое sch. В середине слова сразу после sch стоит t. В конце команды — ещё одна t.',
 'Liest!':'Liesen — «читать». Сравните начало lies- в обеих формах. В команде после s добавляется t.',
 'Schwätzt!':'Schwätzen — «говорить». После sch округлите губы для [w], как в начале английского we. Сочетание tz звучит близко к «ц». В конце команды после tz стоит ещё одна t.',
 'Schreift!':'Schreiwen — «писать». В начале sch, затем r. Обратите внимание, как w в schreiwen меняется на f в schreift.',
 'Kombinéiert!':'Kombinéieren — «соединять, сочетать». Найдите общую часть kombinéier-. В команде вместо окончания -en стоит -t.',
 'Kräizt un!':'Kräiz — «крест». В словаре глагол пишется слитно — ukräizen. В команде отделяемая часть un уходит в конец. Буква z звучит близко к «ц».',
 'Ënnersträicht!':'Ënner — «под», ënnersträichen — «подчёркивать». Запомните сочетание äi. Оно встречается и в Kräizt un!',
 'Hues du e Blat fir mech?':'Hues du — «у тебя есть?», e Blat — «лист», fir mech — «для меня». Blat пишется с прописной буквы, как и другие существительные.',
 'Kann ech eng Kopie kréien, wannechgelift?':'Kann ech — «могу я», eng Kopie — «копию», kréien — «получить». Здесь просьбу снова смягчает wannechgelift.'
};
export function Breakdown({text,speech,lesson,note}:{note?:string;text:string;speech:Speech;lesson:string}){
 const hint=note??(lesson==="cours"?notes[text]:glosses[lesson]?.[text]);if(!hint)return null;
 const ref=text==='Schreift!'?text:text==='Kräizt un!'?'ukräizen':'';
 return <div className="read-help"><p>{hint}</p>
 {ref&&<div><button onClick={()=>speech.speak(ref,true)} disabled={speech.busy}><Volume2 size={15}/>LOD · {ref===text?'команда в предложении':'формы глагола'}</button>
 <p lang="lb">{recording(ref)?.spoken}</p>{ref===text?'«Напишите своё имя на экзаменационном листе». Слушайте первое слово.':'Слышны начальная форма и причастие. Отдельной записи команды здесь нет.'}</div>}
 </div>
}
export function Farewell({speech,lesson}:{speech:Speech;lesson:string}){
 const cues=(endings as Record<string,(string|number)[][]>)[lesson];
 const ref=useRef<HTMLAudioElement>(null),[time,set]=useState(0),[lang,choose]=useState(()=>localStorage.getItem('lux-captions')||'ru');
 const [error,fail]=useState(false);
 const cue=cues?.filter(c=>Number(c[0])<=time).at(-1)??cues?.[0];
 useEffect(()=>{if(speech.busy||speech.playing)ref.current?.pause()},[speech.busy,speech.playing]);
 useEffect(()=>{if(ref.current)ref.current.playbackRate=speech.speed},[speech.speed]);
 if(!cue)return null;
 return <section className="lecture closing"><div className="lecture-head"><strong>Итоги с преподавателем<small>Maxine · синтез речи</small></strong><select value={lang} aria-label="Перевод итогов" onChange={e=>{choose(e.target.value);localStorage.setItem('lux-captions',e.target.value)}}><option value="ru">Русский</option><option value="en">English</option><option value="off">Выкл.</option></select></div>
 <div className="caption"><div lang="lb">{cue[1]}</div>{lang!=='off'&&<div lang={lang}>{cue[lang==='ru'?2:3]}</div>}</div>
 <audio ref={ref} controls preload="metadata" src={'./lectures/'+lesson+'-recap.mp3'} onPlay={speech.stop} onError={()=>fail(true)} onTimeUpdate={e=>set(e.currentTarget.currentTime)} aria-label="Слушать итоги урока"/>
 <small>В паузах ответьте вслух. Затем сравните свой вариант с ответом преподавателя.</small>
 {error&&<p role="alert">Запись недоступна. Ниже можно прочитать все реплики.</p>}
 <details><summary>Текст итогов</summary>{cues.map(([at,lb,ru,en])=><button className="cue" key={at} onClick={()=>{const a=ref.current!;a.currentTime=+at;void a.play().catch(()=>fail(true))}}><span className="cue-index">{Math.floor(+at/60)}:{String(Math.floor(+at%60)).padStart(2,'0')}</span><span lang="lb">{lb}{lang!=='off'&&<small lang={lang}>{lang==='ru'?ru:en}</small>}</span></button>)}</details></section>
}
