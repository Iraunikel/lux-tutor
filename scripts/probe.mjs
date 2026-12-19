import { mkdir, writeFile } from 'node:fs/promises';
import { performance } from 'node:perf_hooks';
const root = new URL('../evidence/', import.meta.url);
await mkdir(root, { recursive: true });
const base = 'https://sproochmaschinn.lu';
const report = { checkedAt: new Date().toISOString(), source: base, tests: [] };
async function json(path, options) {
  const res = await fetch(base + path, { ...options, signal: AbortSignal.timeout(30000) });
  if (!res.ok) throw new Error(`${path.split('/').slice(0,3).join('/')} HTTP ${res.status}: ${(await res.text()).slice(0,200)}`);
  return res.json();
}
const session = await json('/api/session', { method: 'POST' });
console.log('Public API session created');
async function poll(id) {
  const until = Date.now() + 180000;
  while (Date.now() < until) {
    const r = await json(`/api/result/${id}`);
    if (r.status === 'completed') return r;
    if (['failed','error'].includes(r.status)) throw new Error(JSON.stringify(r));
    await new Promise(resolve => setTimeout(resolve,1500));
  }
  throw new Error('Public API processing timed out after 180s');
}
const text = 'Moien! Ech léiere Lëtzebuergesch. Wéi geet et Iech?';
try {
  let start = performance.now();
  const job = await json(`/api/tts/${session.session_id}`, { method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify({text,model:'maxine'}) });
  const response = await poll(job.request_id);
  console.log('TTS result shape', Object.keys(response), Object.keys(response.result || {}));
  const result = response.result;
  await writeFile(new URL('tts-shape.json',root), JSON.stringify(response, (key,value) => ['data','audio_data'].includes(key) && typeof value === 'string' ? `[${value.length} chars redacted]` : value, 2));
  const encoded = result.data?.replace(/^data:[^,]+,/, '');
  if (!encoded || typeof encoded !== 'string') throw new Error('No audio data in real TTS result');
  const wav = Buffer.from(encoded,'base64');
  await writeFile(new URL('maxine-sample.wav',root), wav);
  report.tests.push({kind:'tts',text,voice:'maxine',latencyMs:Math.round(performance.now()-start),bytes:wav.length,magic:wav.subarray(0,4).toString(),duration:result.duration,pass:wav.subarray(0,4).toString()==='RIFF'});
  console.log('TTS complete:', report.tests.at(-1));
  start=performance.now();
  const form=new FormData();
  form.append('audio',new Blob([wav],{type:'audio/wav'}),'synthetic-test.wav');
  form.append('enable_speaker_identification','false');
  form.append('language','lb');
  const asrJob=await json(`/api/stt/${session.session_id}`,{method:'POST',body:form});
  const asr=await poll(asrJob.request_id);
  await writeFile(new URL('asr-result.json',root),JSON.stringify(asr,(key,value)=>['data','audio_data'].includes(key)&&typeof value==='string'?`[${value.length} chars]`:value,2));
  report.tests.push({kind:'asr',input:'Sproochmaschinn synthetic speech, NOT beginner microphone speech',latencyMs:Math.round(performance.now()-start),result:asr.result,pass:true});
  console.log('ASR complete:',JSON.stringify(asr.result).slice(0,1800));
} catch(e) { report.error=String(e); console.error(String(e)); process.exitCode=1; }
await writeFile(new URL('speech-probe.json',root),JSON.stringify(report,null,2));
