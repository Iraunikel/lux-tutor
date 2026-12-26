import {t as tr,translated} from './i18n';
import {TeacherPlayer} from './Introduction';
import type {Lesson} from './types';
import reviewTimes from './reviews-timings.json';
import closingReviews from './closing-reviews.json';
import b1Times from './b1-timings.json';
import closingB1 from './closing-b1.json';
import a2Times from './a2-timings.json';
import closingA2 from './closing-a2.json';
import a1Times from './recap-timings.json';
import {Volume2} from 'lucide-react';
import type {useSpeech} from './useSpeech';
import originals from './recaps.json';
import closing from './closing-a1.json';
const endings={...originals,...closing,...closingA2,...closingB1,...closingReviews};
const alignment={...a1Times,...a2Times,...b1Times,...reviewTimes};
import reading from './reading-notes.json';
import {recording} from './pronunciation';
const glosses:Record<string,Record<string,string>>=translated(reading);
type Speech=ReturnType<typeof useSpeech>;
const notes:Record<string,string>={
 'Wat heescht dat?':tr('Wat — «что», heescht — «означает», dat — «это». В heescht три буквы sch передают один звук [ʃ], близкий к «ш». В конце слышно ещё и t.'),
 'Ech verstinn dat net.':tr('Ech — «я». В ech сочетание ch звучит мягче, чем sch в heescht. Verstinn — «понимаю». Отрицание net стоит после dat.'),
 'Kënnt Dir dat widderhuelen, wannechgelift?':tr('Kënnt Dir — «можете Вы», dat — «это», widderhuelen — «повторить». В конце добавляем вежливое wannechgelift — «пожалуйста». Пишем его слитно.'),
 'Kanns du mir hëllefen?':tr('Kanns du — «можешь ты». Помочь кому? Mir — «мне». В hëllefen две точки над ë — часть буквы. Сравните с ë в kënnt.'),
 'Merci!':tr('Так благодарят. Как и во французском merci, буква c перед i здесь звучит как «с».'),
 'Gär geschitt!':tr('Так отвечают на благодарность. Gär значит «охотно». В geschitt снова встречается sch, как в heescht.'),
 'Lauschtert!':tr('Lauschteren — «слушать». Найдите знакомое sch. В середине слова сразу после sch стоит t. В конце команды — ещё одна t.'),
 'Liest!':tr('Liesen — «читать». Сравните начало lies- в обеих формах. В команде после s добавляется t.'),
 'Schwätzt!':tr('Schwätzen — «говорить». После sch округлите губы для [w], как в начале английского we. Сочетание tz звучит близко к «ц». В конце команды после tz стоит ещё одна t.'),
 'Schreift!':tr('Schreiwen — «писать». В начале sch, затем r. Обратите внимание, как w в schreiwen меняется на f в schreift.'),
 'Kombinéiert!':tr('Kombinéieren — «соединять, сочетать». Найдите общую часть kombinéier-. В команде вместо окончания -en стоит -t.'),
 'Kräizt un!':tr('Kräiz — «крест». В словаре глагол пишется слитно — ukräizen. В команде отделяемая часть un уходит в конец. Буква z звучит близко к «ц».'),
 'Ënnersträicht!':tr('Ënner — «под», ënnersträichen — «подчёркивать». Запомните сочетание äi. Оно встречается и в Kräizt un!'),
 'Hues du e Blat fir mech?':tr('Hues du — «у тебя есть?», e Blat — «лист», fir mech — «для меня». Blat пишется с прописной буквы, как и другие существительные.'),
 'Kann ech eng Kopie kréien, wannechgelift?':tr('Kann ech — «могу я», eng Kopie — «копию», kréien — «получить». Здесь просьбу снова смягчает wannechgelift.')
};
export function Breakdown({text,speech,lesson,note}:{note?:string;text:string;speech:Speech;lesson:string}){
 const hint=note??(lesson==="cours"?notes[text]:glosses[lesson]?.[text]);if(!hint)return null;
 const ref=text==='Schreift!'?text:text==='Kräizt un!'?'ukräizen':'';
 return <div className="read-help"><p>{hint}</p>
 {ref&&<div><button onClick={()=>speech.speak(ref,true)} disabled={speech.busy}><Volume2 size={15}/>LOD · {ref===text?tr('команда в предложении'):tr('формы глагола')}</button>
 <p lang="lb">{recording(ref)?.spoken}</p>{ref===text?tr('«Напишите своё имя на экзаменационном листе». Слушайте первое слово.'):tr('Слышны начальная форма и причастие. Отдельной записи команды здесь нет.')}</div>}
 </div>
}
type RecapLine=[number,string,string,string];
type Alignment={duration:number;lines:{words:number[];stops:number[]}[]};
const recaps:Record<string,{cues:Lesson['introduction'];timings:Lesson['timeline'];duration:number}>={};
for(const [id,rows] of Object.entries(endings) as [string,RecapLine[]][]){
 const {duration,lines}=(alignment as Record<string,Alignment>)[id];
 recaps[id]={
  duration,cues:rows.map(([,lb,ru,en])=>[lb,ru,en]),
  timings:lines.map(({words,stops},i)=>{
   const end=stops[stops.length-1];
   const respond=i+1<rows.length&&rows[i+1][0]-end>3;
   return {start:rows[i][0],words,stops,end,respond,prompt:respond?tr('Теперь вы · ответьте вслух'):undefined};
  })
 };
}

export function Farewell({speech,lesson}:{speech:Speech;lesson:string}){
 return <TeacherPlayer closing speech={speech} src={'./lectures/'+lesson+'-recap.mp3'} {...recaps[lesson]}/>;
}
