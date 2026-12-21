import {t as tr} from './i18n';
import {useEffect,useRef,useState} from 'react';
import {recording} from './pronunciation';

export function useSpeech(voice:string,speed:number,originals=false){
 const [active,setActive]=useState('');
 const [busy,setBusy]=useState(false),[playing,setPlaying]=useState(false),[error,setError]=useState('');
 const player=useRef<HTMLAudioElement|null>(null),address=useRef(''),controller=useRef<AbortController|null>(null);
 const release=()=>{
  controller.current?.abort();controller.current=null;
  const a=player.current;player.current=null;
  if(a){a.onerror=a.onended=null;a.pause();a.removeAttribute('src');a.load()}
  if(address.current)URL.revokeObjectURL(address.current);address.current='';
 };
 const stop=()=>{release();setActive('');setPlaying(false);setBusy(false);setError('')};
 useEffect(()=>release,[]);
 useEffect(()=>{if(player.current)player.current.playbackRate=speed},[speed]);
 const speak=async(text:string,native=false,assignedVoice?:string,clip?:string)=>{
  stop();setBusy(true);
  const current=new AbortController();controller.current=current;
  const source=native||originals?recording(text):undefined;
  try{
   let url=source?.ogg&&new Audio().canPlayType('audio/ogg; codecs="vorbis"')?source.ogg:source?.url;
   if(!url&&(originals||native)){stop();setError(tr('Для этого текста нет записи LOD.'));return false}
   if(clip&&!originals&&!native)url='./lectures/'+clip+'.mp3';
   setActive(text);
   if(!url){
    const res=await fetch('./api/speech/tts',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({text,voice:assignedVoice??voice}),signal:current.signal});
    if(!res.ok)throw new Error((await res.json()).error);
    const file=await res.blob();if(current.signal.aborted)return false;
    url=address.current=URL.createObjectURL(file);
   }
   const audio=new Audio(url);player.current=audio;audio.playbackRate=speed;
   audio.onended=()=>{if(player.current===audio)stop()};
   audio.onerror=()=>{if(player.current===audio){stop();setError(source?tr('Не удалось воспроизвести запись LOD. Проверьте соединение или откройте статью словаря.'):tr('Браузер не смог воспроизвести запись.'))}};
   await audio.play();if(current.signal.aborted)return false;
   setPlaying(true);setBusy(false);return true;
  }catch(e){if(!current.signal.aborted){stop();setError(source?tr('Запись LOD сейчас недоступна. Попробуйте ещё раз или откройте словарь.'):e instanceof Error?e.message:tr('Не удалось получить аудио.'))}return false}
 };
 return {voice,speed,originals,active,speak,stop,busy,playing,error};
}
