import {t as tr} from './i18n';
import {useEffect,useRef,useState} from 'react';
import {Mic,Square,Trash2,Upload,Send,LoaderCircle} from 'lucide-react';
import {api} from './api';

type Props={onAttempt:()=>void;onSound:()=>void};
const permission=tr('Браузер не разрешил доступ к микрофону. Разрешите его для этого сайта и проверьте доступ браузера в настройках микрофона системы.');
export function Recorder({onAttempt,onSound}:Props){
 const [transcript,onTranscript]=useState('');
 const [phase,setPhase]=useState<'ready'|'asking'|'recording'|'finishing'>('ready');
 const [seconds,setSeconds]=useState(0),[blob,setBlob]=useState<Blob|null>(null),[url,setUrl]=useState(''),[busy,setBusy]=useState(false),[error,setError]=useState(''),[sent,setSent]=useState(false);
 const recorder=useRef<MediaRecorder|null>(null),stream=useRef<MediaStream|null>(null),timer=useRef<ReturnType<typeof setInterval>|null>(null),controller=useRef<AbortController|null>(null);
 const token=useRef(0),fileInput=useRef<HTMLInputElement>(null),player=useRef<HTMLAudioElement>(null);
 const release=()=>{
  stream.current?.getTracks().forEach(t=>t.stop());stream.current=null;
  if(timer.current)clearInterval(timer.current);timer.current=null;
 };
 const discard=()=>{
  token.current++;controller.current?.abort();controller.current=null;
  const r=recorder.current;recorder.current=null;
  if(r){r.ondataavailable=r.onerror=r.onstop=null;if(r.state!=='inactive')r.stop()}
  player.current?.pause();release();
 };
 const clear=()=>{discard();setPhase('ready');setBlob(null);setSent(false);setBusy(false);onTranscript('');setError('')};
 useEffect(()=>{
  window.addEventListener('pagehide',clear);
  return()=>{window.removeEventListener('pagehide',clear);discard()};
 },[]);
 useEffect(()=>{
  if(!blob){setUrl('');return}
  const local=URL.createObjectURL(blob);setUrl(local);
  return()=>URL.revokeObjectURL(local);
 },[blob]);
 const stop=()=>{
  const r=recorder.current;
  if(!r||r.state==='inactive')return;
  setPhase('finishing');r.stop();release();
 };
 const start=async()=>{
  if(phase!=='ready'||busy)return;
  onSound();player.current?.pause();setError('');
  if(!window.isSecureContext)return setError(tr('Для записи откройте курс по HTTPS или на localhost.'));
  if(!navigator.mediaDevices?.getUserMedia||!window.MediaRecorder)return setError(tr('В этом окне запись недоступна. Откройте этот же урок в Safari или Chrome.'));
  const id=++token.current;
  setPhase('asking');
  const timeout=setTimeout(()=>{if(token.current===id){discard();setPhase('ready');setError(tr('Нет ответа на запрос микрофона. Проверьте разрешение или откройте этот же урок в Safari или Chrome.'))}},20000);
  try{
   const input=await navigator.mediaDevices.getUserMedia({audio:true});
   if(id!==token.current){input.getTracks().forEach(t=>t.stop());return}
   stream.current=input;
   const mime=['audio/webm;codecs=opus','audio/mp4','audio/ogg;codecs=opus','audio/webm'].find(t=>MediaRecorder.isTypeSupported?.(t));
   let capture:MediaRecorder;
   try{capture=new MediaRecorder(input,mime?{mimeType:mime}:undefined)}catch{capture=new MediaRecorder(input)}
   const chunks:Blob[]=[];recorder.current=capture;
   capture.ondataavailable=e=>{if(id===token.current&&e.data.size)chunks.push(e.data)};
   capture.onerror=()=>{if(id!==token.current)return;discard();setPhase('ready');setError(tr('Не удалось записать звук. Проверьте микрофон и повторите попытку.'))};
   capture.onstop=()=>{
    if(id!==token.current)return;
    release();recorder.current=null;setPhase('ready');
    const data=new Blob(chunks,{type:chunks[0]?.type||capture.mimeType||'audio/webm'});
    if(data.size<100){setError(tr('Запись пустая. Скажите фразу и только потом остановите запись.'));return}
    setBlob(data);onAttempt();
   };
   capture.start();setPhase('recording');setSeconds(0);setBlob(null);onTranscript('');setSent(false);
   const started=Date.now();
   timer.current=setInterval(()=>{const n=Math.floor((Date.now()-started)/1000);setSeconds(n);if(n>=60)stop()},250);
  }catch(e){
   if(id!==token.current)return;
   discard();setPhase('ready');
   const name=(e as Error).name;
   setError(name==='NotAllowedError'||name==='SecurityError'?permission:name==='NotFoundError'?tr('Микрофон не найден. Подключите устройство и повторите попытку.'):name==='NotReadableError'?tr('Микрофон занят другим приложением или отключён.'):tr('Не удалось начать запись. Откройте урок в Safari или Chrome и разрешите доступ к микрофону.'));
  }finally{clearTimeout(timeout)}
 };
 const upload=(file?:File)=>{if(!file)return;if(file.size>5*1024*1024)return setError(tr('Загрузите файл до 5 МБ.'));clear();onSound();setBlob(file);onAttempt()};
 const transcribe=async()=>{
  if(!blob||busy)return;
  setBusy(true);setSent(false);onTranscript('');setError('');const current=new AbortController();controller.current=current;
  try{
   let mime=blob.type||'audio/webm';if(mime==='audio/x-m4a'||mime==='video/mp4')mime='audio/mp4';if(mime==='audio/mp3')mime='audio/mpeg';
   const result=await api<{text:string}>('speech/asr',{method:'POST',headers:{'Content-Type':mime},body:blob,signal:current.signal,cache:'no-store'});
   if(!current.signal.aborted){onTranscript(result.text.trim());setSent(!!result.text.trim());if(!result.text.trim())setError(tr('Речь не распознана. Попробуйте записать короткую фразу ещё раз.'))}
  }catch(e){if(!current.signal.aborted)setError(tr('Не удалось получить расшифровку. ')+(e instanceof Error?e.message:tr('Попробуйте ещё раз.')))}
  finally{if(!current.signal.aborted)setBusy(false)}
 };
 const recording=phase==='recording';
 return <div className="recorder">
 <div className="record-actions">
 <button type="button" className={recording?'record-button recording':'record-button'} onClick={recording?stop:phase==='asking'?clear:start} disabled={busy||phase==='finishing'}>
 {recording?<Square size={20}/>:<Mic size={20}/>}
 {recording?tr('Остановить · ')+seconds+tr(' с'):phase==='asking'?tr('Отменить запрос'):phase==='finishing'?tr('Готовим запись…'):blob?tr('Записать заново'):tr('Записать ответ')}</button>
 <button type="button" className="upload-button" disabled={phase!=='ready'||busy} onClick={()=>fileInput.current?.click()}><Upload size={17}/> {tr("Загрузить аудио")}</button>
 <input hidden ref={fileInput} type="file" accept="audio/*,.m4a,.webm,.wav,.mp3,.ogg" disabled={phase!=='ready'||busy} onChange={e=>{upload(e.target.files?.[0]);e.target.value=''}}/>
 </div>
 {phase==='asking'&&<p role="status">{tr("Разрешите доступ к микрофону в окне браузера.")}</p>}
 {recording&&<p role="status">{tr("Идёт запись. Скажите фразу и нажмите «Остановить».")}</p>}
 {blob&&url&&<div className="your-recording"><div className="recording-label"><span>{tr("Послушайте себя")}</span>
 <button className="icon-button" aria-label={tr("Удалить запись")} onClick={clear}><Trash2 size={18}/></button></div>
 <audio ref={player} controls src={url} onPlay={onSound} aria-label={tr("Ваша запись")}/>
 <details><summary>{tr("Распознать текст по желанию")}</summary><p>{sent?tr('Запись обработана сервисом Sproochmaschinn.'):busy?tr('Запись отправлена. Ждём текст…'):tr('Запись пока у вас. По кнопке ниже она отправится в Sproochmaschinn.')}</p>
 <button className="button outline" onClick={transcribe} disabled={busy||phase!=='ready'}>{busy?<LoaderCircle className="spin" size={17}/>:<Send size={17}/>} {busy?tr('Распознаём…'):sent?tr('Распознать ещё раз'):tr('Отправить в Sproochmaschinn')}</button>
 </details>
 <div role="status" aria-live="polite">{busy?tr('Распознаём речь…'):sent&&<div className="heard"><strong>{tr("Расшифровка готова")}</strong><b lang="lb">{transcript}</b>{tr("Так вашу запись распознала Sproochmaschinn. Сервис может перепутать слова. Прослушайте себя и сравните с образцом. Произношение не оценивается.")}</div>}</div></div>}
 <p className="microcopy">{tr("До 60 секунд. Запись хранится только в этой вкладке и удаляется при переходе к следующему шагу.")}</p>
 {error&&<div role="alert" className="error">{error}<p>{tr("Адрес для открытия в другом браузере")}</p><input aria-label={tr("Адрес этого задания")} value={location.href} readOnly onFocus={e=>e.target.select()}/></div>}
 </div>;
}
