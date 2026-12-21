import {TeacherPlayer} from './Introduction';
import type {Lesson} from './types';
import alignment from './recap-timings.json';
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
   return {start:rows[i][0],words,stops,end,respond,prompt:respond?'Теперь вы · ответьте вслух':undefined};
  })
 };
}

export function Farewell({speech,lesson}:{speech:Speech;lesson:string}){
 return <TeacherPlayer closing speech={speech} src={'./lectures/'+lesson+'-recap.mp3'} {...recaps[lesson]}/>;
}
