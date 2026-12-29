import {canReview} from './feedback.mjs';
import {checkWriting} from '../content/homework.mjs';
import {practicePool} from '../content/training.mjs';
import {markBlock,roundAction} from './sequence.mjs';
import http from 'node:http';
import {readFile,stat} from 'node:fs/promises';
import {resolve,dirname,extname,sep} from 'node:path';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
import {course,lessons} from '../content/course.mjs';
import {Sproochmaschinn} from './speech.mjs';
import {LodDictionary} from './lod.mjs';
import {createStore} from './store.mjs';
import {compareTranscript,nextReview} from './language.mjs';

const root=resolve(dirname(fileURLToPath(import.meta.url)),'..');
const shared=createStore(process.env.DATA_DIR||resolve(root,'data'));
const speech=new Sproochmaschinn(); const lod=new LodDictionary();
const port=Number(process.env.PORT||4317),host=process.env.HOST||'127.0.0.1';
const json=(res,status,value)=>{res.writeHead(status,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store'});res.end(JSON.stringify(value));};
async function body(req,limit=24000){const chunks=[];let size=0;for await(const chunk of req){size+=chunk.length;if(size>limit)throw Object.assign(new Error('Файл слишком большой.'),{status:413});chunks.push(chunk);}return Buffer.concat(chunks);}
async function data(req,max){try{const input=JSON.parse((await body(req,max)).toString());if(!input||typeof input!=='object'||Array.isArray(input))throw Error();return input;}catch(e){if(e.status)throw e;throw Object.assign(new Error('Некорректные данные запроса.'),{status:400});}}
const media=new Set([
 'cours-welcome',
 ...lessons.flatMap(l=>[l.id,l.id+'-recap',...(l.study.clip?[l.study.clip]:[])]),
 ...course.microtexts.filter(t=>t.dialogue).map(t=>t.dialogue+'-dialogue')
]);
const validId=id=>typeof id==='string'&&lessons.some(l=>l.id===id);
const text=(value,max=1000)=>typeof value==='string'&&value.trim()&&value.length<=max;
const bucket=[];
function limit(){const now=Date.now();while(bucket.length&&bucket[0]<now-60000)bucket.shift();if(bucket.length>=10)throw Object.assign(new Error('До 10 новых озвучиваний в минуту. Подождите немного.'),{status:429});bucket.push(now);}
let vite;
if(process.env.NODE_ENV!=='production'){
  const {createServer}=await import('vite');vite=await createServer({root,server:{middlewareMode:true,hmr:false},appType:'spa'});
}
const server=http.createServer(async(req,res)=>{
  res.setHeader('X-Content-Type-Options','nosniff');res.setHeader('Referrer-Policy','strict-origin-when-cross-origin');
  res.setHeader('X-Frame-Options','DENY');res.setHeader('Permissions-Policy','microphone=(self)');
  const url=new URL(req.url,'http://localhost');
  const expectedOrigin=process.env.PUBLIC_ORIGIN||`http://${req.headers.host}`;
  if(req.headers.origin&&req.headers.origin!==expectedOrigin)return json(res,403,{error:'Запрос из другого приложения отклонён.'});
  const allowedHosts=new Set(['127.0.0.1','localhost','[::1]',...(process.env.PUBLIC_ORIGIN?[new URL(process.env.PUBLIC_ORIGIN).hostname]:[])]);
  let hostname;try{hostname=new URL(`http://${req.headers.host}`).hostname;}catch{return json(res,400,{error:'Некорректный адрес.'});}
  if(!allowedHosts.has(hostname))return json(res,403,{error:'Неизвестный адрес приложения.'});
  const abort=new AbortController();res.on('close',()=>{if(!res.writableEnded)abort.abort(new Error('Client disconnected'));});
  try{
    const lecture=/^\/lectures\/([a-z0-9-]+)\.mp3$/.exec(url.pathname);
    if(lecture&&['GET','HEAD'].includes(req.method)){
      if(!media.has(lecture[1]))return json(res,404,{error:'Урок не найден.'});
      const bytes=await readFile(resolve(root,'content','lectures',lecture[1]+'.mp3'));
      const size=bytes.length,range=req.headers.range;
      let start=0,end=size-1;
      if(range){
        const m=/^bytes=(\d*)-(\d*)$/.exec(range);
        if(m&&m[1]){start=Number(m[1]);if(m[2])end=Math.min(end,Number(m[2]))}
        else if(m&&m[2])start=Math.max(0,size-Number(m[2]));
        else start=size;
        if(start>end){res.writeHead(416,{'Content-Range':'bytes */'+size});return res.end()}
        res.setHeader('Content-Range','bytes '+start+'-'+end+'/'+size);
      }
      res.writeHead(range?206:200,{'Content-Type':'audio/mpeg','Content-Length':end-start+1,'Accept-Ranges':'bytes','Cache-Control':'no-cache'});
      return res.end(req.method==='HEAD'?undefined:bytes.subarray(start,end+1));
    }
    if(url.pathname==='/api/course'&&req.method==='GET')return json(res,200,course);
    if(url.pathname==='/api/status'&&req.method==='GET')return json(res,200,{stage:course.stage,speech:{provider:'Sproochmaschinn',mode:'live',lastSuccess:speech.lastCheck,phoneticAssessment:false},teacher:{mode:'prepared-lessons',dynamic:false},storage:'local SQLite',audioRetention:'Recordings are not stored; verified lesson TTS cache expires after 30 days.'});
    const personal=/^\/api\/(feedback|state|events|studied|round|homework|review|export|auth\/(?:login|register|logout|change|backup|recover))$/.test(url.pathname);
    const session=personal?shared.accounts.identify(req,res,url.pathname==='/api/state'&&req.method==='GET'):null;
    const store=session?.scoped;
    const reply=s=>json(res,200,{...s,viewer:{...session.viewer,canReview:canReview(session.viewer.login)}});
    if(session&&url.pathname==='/api/feedback'){
      const input=['POST','PATCH'].includes(req.method)?await data(req,12000):{};
      return json(res,200,shared.feedback.handle(req,url,session,input,lessons));
    }
    if(session&&url.pathname.startsWith('/api/auth/')&&req.method==='POST'){
      const result=await session.auth(url.pathname.split('/').pop(),await data(req,2048));
      return json(res,200,{ok:true,...result});
    }
    if(session&&!session.viewer.login&&(url.pathname==='/api/export'||req.method==='DELETE'))return json(res,401,{error:'Сначала войдите в личный кабинет.'});
    if(url.pathname==='/api/state'&&req.method==='GET')return reply(store.get());
    if(url.pathname==='/api/state'&&req.method==='PUT'){
      const input=await data(req);
      if(!validId(input.lessonId)||!Number.isInteger(input.step)||input.step<0||input.step>=lessons.find(l=>l.id===input.lessonId).blocks.length)return json(res,400,{error:'Неизвестный шаг урока.'});
      const state=store.get();state.lessonId=input.lessonId;state.step=input.step;
      if(input.step>0){
        const {lessonId,step,audio}=input;
        if(audio!==undefined&&!lessons.find(l=>l.id===lessonId).textbook.some(t=>!t.integrated&&t.after===step&&t.first===audio))
          return json(res,400,{error:'Неизвестное аудиозадание.'});
        state.bookmarks??={};state.bookmarks[lessonId]=step;
        if(audio){state.audioBookmarks??={};state.audioBookmarks[lessonId]=audio;}
        else if(state.audioBookmarks)delete state.audioBookmarks[lessonId];
      }
      store.save(state);return reply(state);
    }
    if(url.pathname==='/api/events'&&req.method==='POST'){
      const input=await data(req);
      if(!validId(input.lessonId)||!['familiarity','listening','reading','grammar','reproduction','transfer'].includes(input.skill)||!['viewed','attempted','correct','self-reported'].includes(input.result))return json(res,400,{error:'Неизвестный тип учебного события.'});
      const state=store.get();const key=input.lessonId+':'+input.skill;
      const step=Number.isInteger(input.step)&&input.step>0?lessons.find(l=>l.id===input.lessonId).blocks[input.step]:null;
      const grammarIndex=step?.kind==='grammar'&&input.skill==='grammar'&&typeof input.item==='string'
        ? /^grammar(0|[1-9]\d*)$/.exec(input.item)?.[1] : undefined;
      const grammarCheck=grammarIndex!==undefined&&course.grammar.some(g=>g.lessonIds.includes(input.lessonId)&&Number(grammarIndex)<g.checks.length);
      if(step&&(grammarCheck||input.item==='reading'||input.item==='listening')){
        state.checks??={};state.checks[input.lessonId]??={};
        const key=input.step+'.'+input.item;
        state.checks[input.lessonId][key]??=input.result==='correct';
      }
      // Recognition is useful feedback, but choosing an option is not a recall.
      if(input.result==='correct'&&input.skill==='reading'&&typeof input.cardId==='string'){
        const block=lessons.find(l=>l.id===input.lessonId).blocks[input.step];
        if(block?.items?.some(item=>item.cardId===input.cardId)){
          state.recognized??={};state.recognized[input.cardId]=true;
        }
      }
      state.skills[key]??={attempts:0,correct:0,selfReported:0};state.skills[key].attempts++;if(input.result==='correct')state.skills[key].correct++;if(input.result==='self-reported')state.skills[key].selfReported++;
      state.visited[input.lessonId]??=[];if(Number.isInteger(input.step)&&input.step>=0&&input.step<lessons.find(l=>l.id===input.lessonId).blocks.length&&!state.visited[input.lessonId].includes(input.step))state.visited[input.lessonId].push(input.step);
      store.save(state);return reply(state);
    }
    if(url.pathname==='/api/studied'&&req.method==='POST'){
      const input=await data(req);const state=store.get();
      const l=lessons.find(x=>x.id===input.lessonId);
      if(!l||!markBlock(course,state,l,input.step,input.skipped===true))return json(res,400,{error:'Неизвестный материал.'});
      store.save(state);return reply(state);
    }
    if(url.pathname==='/api/round'&&req.method==='POST'){
      const input=await data(req),state=store.get();
      const l=lessons.find(x=>x.id===input.lessonId);
      if(!l||!roundAction(course,state,l,input))return json(res,409,{error:'Проверьте, все ли задания выполнены. Если эта карточка уже сохранена, обновите страницу.'});
      store.save(state);return reply(state);
    }
    if(url.pathname==='/api/homework'&&req.method==='POST'){
      const input=await data(req),s=store.get();
      const l=lessons.find(l=>l.id===input.lessonId);
      const task=l?.homework.find(t=>t.id===input.id);
      if(!task||!s.finished?.[l.id]||!(input.reveal===true||text(input.answer,300)))
        return json(res,400,{error:'Сначала пройдите урок и выберите задание из него.'});
      if(input.reveal!==true&&/\p{Script=Cyrillic}/u.test(input.answer))
        return json(res,400,{error:'Напишите ответ по-люксембургски.'});
      const card=course.cards.find(c=>c.id===task.id);
      s.writing??={};
      const first=s.writing[l.id]??={};
      if(!Object.hasOwn(first,card.id)){
        const ok=input.reveal!==true&&checkWriting(card.lb,input.answer).ok;
        first[card.id]=ok;
        s.reviews[card.id]=nextReview(s.reviews[card.id],ok);
        store.save(s);
      }
      // Never retain typed text. Corrections and duplicate requests are practice.
      return reply(s);
    }
    if(url.pathname==='/api/review'&&req.method==='POST'){
      const input=await data(req);
      if(!session.viewer.login&&String(input.id).startsWith('train:'))return json(res,401,{error:'Для тренажёра нужен вход.'});
      const ids=(String(input.id).startsWith('train:')?practicePool(course,store.get()):course.cards).map(p=>p.id);
      if(!ids.includes(input.id)||typeof input.remembered!=='boolean')return json(res,400,{error:'Карточка не найдена.'});
      return reply(store.review(input.id,input.remembered));
    }
    if(url.pathname==='/api/export'&&req.method==='GET'){res.setHeader('Content-Disposition','attachment; filename="lux-tutor-progress.json"');return json(res,200,store.get());}
    if(url.pathname==='/api/state'&&req.method==='DELETE')return reply(store.clear());
    if(url.pathname==='/api/speech/tts'&&req.method==='POST'){
      const input=await data(req);
      if(!text(input.text)||!['maxine','max','claude'].includes(input.voice))return json(res,400,{error:'Нужны текст (до 1000 знаков) и голос.'});
      // Cache only published course text, never arbitrary playground input or personal answers.
      const known=course.grammar.some(g=>g.examples.includes(input.text))||lessons.some(l=>[...l.introduction.map(c=>c[0]),l.structure.example,l.plan.response,l.study.model,l.listen.text,l.speaking.expected,l.transfer.model,l.guided.answer,...l.phrases.map(p=>p.lb)].includes(input.text))||course.microtexts.some(t=>t.lines.map(l=>l.lb).join(' ')===input.text||t.lines.some(l=>l.lb===input.text))||course.cards.some(c=>c.lb===input.text);
      const key=createHash('sha256').update(input.voice+':'+input.text).digest('hex');
      const cached=known?shared.audio(key):null;let bytes=cached;
      if(!bytes){limit();const result=await speech.synthesize(input.text,input.voice,abort.signal);bytes=result.bytes;if(known)shared.cache(key,bytes);}
      res.writeHead(200,{'Content-Type':'audio/wav','Cache-Control':'no-store','X-Audio-Source':'Sproochmaschinn','X-Audio-Cache':cached?'hit':'miss'});return res.end(bytes);
    }
    if(url.pathname==='/api/speech/asr'&&req.method==='POST'){
      const mime=(req.headers['content-type']||'').split(';')[0];
      if(!['audio/webm','audio/mp4','audio/aac','audio/ogg','audio/wav','audio/x-wav','audio/mpeg','audio/flac'].includes(mime))return json(res,415,{error:'Поддерживаются WebM, M4A/AAC, Ogg, WAV, MP3 и FLAC.'});
      const bytes=await body(req,5*1024*1024);if(bytes.length<100)return json(res,400,{error:'Запись слишком короткая.'});
      limit();const result=await speech.transcribe(bytes,mime,abort.signal);return json(res,200,result);
    }
    if(url.pathname==='/api/compare'&&req.method==='POST'){
      const input=await data(req);const lesson=lessons.find(l=>l.id===input.lessonId);
      if(!lesson||!text(input.actual,3000))return json(res,400,{error:'Не найдена фраза для сравнения.'});
      return json(res,200,compareTranscript(lesson.speaking.expected,input.actual));
    }
    if(url.pathname==='/api/lod'&&req.method==='GET'){
      const q=url.searchParams.get('q');if(!text(q,80))return json(res,400,{error:'Введите слово (до 80 знаков).'});
      return json(res,200,await lod.search(q));
    }
    if(url.pathname.startsWith('/api/lod/entry/')&&req.method==='GET'){
      const id=url.pathname.split('/').pop();if(!/^[A-Z0-9_\-]{1,60}$/i.test(id))return json(res,400,{error:'Некорректная статья.'});return json(res,200,await lod.entry(id));
    }
    if(url.pathname.startsWith('/api/'))return json(res,404,{error:'Функция не найдена.'});
    if(vite)return vite.middlewares(req,res,()=>json(res,404,{error:'Страница не найдена.'}));
    const dist=resolve(root,'dist');let path=resolve(dist,'.'+decodeURIComponent(url.pathname));
    if(path!==dist&&!path.startsWith(dist+sep))return json(res,403,{error:'Нет доступа.'});
    let info;try{info=await stat(path);}catch{}if(!info?.isFile())path=resolve(dist,'index.html');
    const mime={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.svg':'image/svg+xml','.png':'image/png','.json':'application/json'}[extname(path)]||'application/octet-stream';
    res.writeHead(200,{'Content-Type':mime,'Cache-Control':'no-cache'});res.end(await readFile(path));
  }catch(error){if(!res.writableEnded&&!res.destroyed)json(res,error.status||502,{error:error.status?error.message:'Не удалось выполнить действие.'});}
});
server.requestTimeout=180000;
server.listen(port,host,()=>console.log(`Local: http://${host}:${server.address().port}`));
for(const signal of ['SIGINT','SIGTERM'])process.on(signal,()=>server.close(async()=>{shared.close();await vite?.close();process.exit(0);}));
