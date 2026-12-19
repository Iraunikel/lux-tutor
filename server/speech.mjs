const pause = (ms, signal) => new Promise((resolve,reject)=>{
  if(signal?.aborted)return reject(signal.reason);
  const onAbort=()=>{clearTimeout(timer);reject(signal.reason);};
  const timer=setTimeout(()=>{signal?.removeEventListener('abort',onAbort);resolve();},ms);
  signal?.addEventListener('abort',onAbort,{once:true});
});
export class SpeechError extends Error {constructor(message,status=502){super(message);this.status=status;}}

export class Sproochmaschinn {
  constructor({base='https://sproochmaschinn.lu',fetcher=fetch,pollInterval=1000,timeout=120000}={}){this.base=base;this.fetcher=fetcher;this.pollInterval=pollInterval;this.timeout=timeout;this.session=null;this.created=0;this.sessionPromise=null;this.active=0;this.lastCheck=null;}
  async request(path,options={},signal){
    let response;
    try {response=await this.fetcher(this.base+path,{...options,signal:AbortSignal.any([AbortSignal.timeout(30000),...(signal?[signal]:[])])});}
    catch(e){throw new SpeechError(e.name==='TimeoutError'?'Сервис речи не ответил вовремя. Попробуйте ещё раз.':'Не удалось связаться с Sproochmaschinn. Проверьте подключение.',504);}
    if(!response.ok)throw new SpeechError(response.status===429?'Сервис просит подождать: достигнут лимит запросов. Попробуйте через минуту.':`Sproochmaschinn вернул ошибку ${response.status}.`,response.status===429?429:502);
    return response.json();
  }
  async getSession(signal){
    if(this.session&&Date.now()-this.created<8*60000)return this.session;
    if(!this.sessionPromise)this.sessionPromise=this.request('/api/session',{method:'POST'},signal).then(r=>{if(!r.session_id)throw new SpeechError('Сервис не выдал сессию.');this.session=r.session_id;this.created=Date.now();return this.session;}).finally(()=>this.sessionPromise=null);
    return this.sessionPromise;
  }
  async run(kind,payload,signal){
    if(this.active>=2)throw new SpeechError('Уже выполняются два речевых запроса. Дождитесь их завершения.',429);
    this.active++;let id;
    try{
      const session=await this.getSession(signal);
      const job=await this.request(`/api/${kind}/${session}`,payload,signal); id=job.request_id;
      if(!id)throw new SpeechError('Сервис не вернул номер задания.');
      const deadline=Date.now()+this.timeout;
      while(Date.now()<deadline){
        const result=await this.request(`/api/result/${encodeURIComponent(id)}${kind==='stt'?'?style=verbatim':''}`,{},signal);
        if(result.status==='completed'&&result.result){this.lastCheck=new Date().toISOString();return result.result;}
        if(['error','failed','cancelled'].includes(result.status))throw new SpeechError('Сервис не смог обработать запись. Повторите попытку.');
        await pause(this.pollInterval,signal);
      }
      throw new SpeechError('Обработка заняла больше двух минут. Повторите попытку позже.',504);
    } finally {
      this.active--;
      if(id&&signal?.aborted)this.fetcher(`${this.base}/api/request/${encodeURIComponent(id)}`,{method:'DELETE',signal:AbortSignal.timeout(5000)}).catch(()=>{});
    }
  }
  async synthesize(text,voice,signal){
    const result=await this.run('tts',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({text,model:voice})},signal);
    if(result.type!=='audio_file'||typeof result.data!=='string')throw new SpeechError('Сервис не вернул аудио.');
    const bytes=Buffer.from(result.data.replace(/^data:[^,]+,/,''),'base64');
    if(bytes.subarray(0,4).toString()!=='RIFF')throw new SpeechError('Неожиданный формат аудио от сервиса.');
    return {bytes,mime:'audio/wav',duration:result.duration,provider:'Sproochmaschinn',voice};
  }
  async transcribe(bytes,mime,signal){
    const form=new FormData();
    const ext=mime.includes('mp4')?'m4a':mime.includes('ogg')?'ogg':mime.includes('wav')?'wav':mime.includes('mpeg')?'mp3':mime.includes('flac')?'flac':mime.includes('aac')?'aac':'webm';
    form.append('audio',new Blob([bytes],{type:mime}),`recording.${ext}`);form.append('language','lb');form.append('enable_speaker_identification','false');
    const result=await this.run('stt',{method:'POST',body:form},signal);
    if(result.type!=='transcription'||typeof result.text!=='string')throw new SpeechError('Сервис не вернул текст записи.');
    return {text:result.text,language:result.language,duration:result.duration,provider:'Sproochmaschinn',style:'verbatim'};
  }
}
