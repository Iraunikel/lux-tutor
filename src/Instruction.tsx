import {t as tr} from './i18n';
import {Square,Volume2} from 'lucide-react';
import type {useSpeech} from './useSpeech';

const cues={
 listen:['Lauschtert!',tr('Послушайте')],
 read:['Liest!',tr('Прочитайте')],
 speak:['Schwätzt!',tr('Скажите вслух')],
 write:['Schreift!',tr('Напишите')],
 note:['Notéiert!',tr('Запишите')]
};

// A spoken direction is a complete utterance, never a review attempt.
export function Instruction({action,speech}:{action:keyof typeof cues;speech:ReturnType<typeof useSpeech>}){
 const [lb,ru]=cues[action];
 const active=speech.playing&&speech.active===lb;
 return <><button type="button" className="instruction" disabled={speech.busy}
  aria-label={(active?tr('Остановить '):tr('Послушать '))+lb}
  onClick={()=>{if(active)speech.stop();else{document.querySelectorAll('audio').forEach(el=>el.pause());void speech.speak(lb)}}}>
  {active?<Square size={15}/>:<Volume2 size={16}/>}<span lang="lb">{lb}</span></button> — {ru}</>;
}
