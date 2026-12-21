import {t as tr} from './i18n';
import {useEffect,useRef,useState} from 'react';
const offsets=[3.36,5,6.78,8.58,10.46,12.08,13.72,15.28,16.86,18.6,20.24,21.86,23.62,25.36,27.12,28.8,30.5,32.22,34,35.64,37.32,38.98,40.86,42.72,44.78,46.5];
export function useLetters(){
 const audio=useRef<HTMLAudioElement|null>(null),[active,set]=useState(''),[err,error]=useState('');
 const stop=()=>{if(audio.current){audio.current.onloadedmetadata=null;audio.current.ontimeupdate=null;audio.current.pause();}set('')};
 useEffect(()=>()=>{const a=audio.current;if(a){a.onloadedmetadata=a.ontimeupdate=a.onerror=a.onended=null;a.pause();a.removeAttribute('src');a.load()}},[]);
 const play=(letter:string,last=letter)=>{
  stop();error('');
  const a=audio.current??=new Audio('https://sdl.inll.lu/wp-content/uploads/2023/03/Audio-10.mp3');
  const start=offsets[letter.charCodeAt(0)-65]-.27,end=offsets[last.charCodeAt(0)-65]+.89;
  const fail=()=>{stop();error(tr('Не удалось открыть аудио INLL. Названия букв можно разобрать по подписям и повторить позже.'))};
  a.onerror=fail;a.ontimeupdate=()=>{if(a.currentTime>=end)stop()};a.onended=stop;
  set(letter+last);
  const begin=()=>{a.currentTime=start;a.play().catch(e=>{if(e.name!=='AbortError')fail()})};
  if(a.readyState>=1)begin();else a.onloadedmetadata=begin;
 };
 return {play,active,stop,err};
}
