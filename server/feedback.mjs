// The reserved account is provisioned only via migrateOwner, never by registration.
export const canReview=login=>login==='ira';
const states=['pending','approved','done','declined'];
const fail=(status,message)=>{throw Object.assign(Error(message),{status})};
const invalid=()=>fail(400,'Проверьте место и текст правки.');
function field(x,max){
 if(typeof x!=='string'||x.length>max||/[\x00-\x08\x0b-\x1f\x7f]/.test(x))invalid();
 return x.trim();
}
function validPage(page,lessons){
 if(/^#(curriculum|lectures|texts|speaking|sources|dictionary(\/sounds)?|trainer(\/cards(\/(all|hard))?)?)$/.test(page))return true;
 const m=/^#lesson\/([a-z0-9-]+)\/(\d{1,3})(?:\/homework|\/inll\/(\d{1,4}))?$/.exec(page);
 const l=m&&lessons.find(x=>x.id===m[1]);
 return !!l?.blocks[+m[2]]&&(!m[3]||l.textbook.some(t=>t.after===+m[2]&&t.first===+m[3]));
}
export function createFeedback(db){
 db.exec(`CREATE TABLE IF NOT EXISTS feedback(
  id INTEGER PRIMARY KEY, created INTEGER NOT NULL, author TEXT NOT NULL,
  page TEXT NOT NULL, lang TEXT NOT NULL, context TEXT NOT NULL, quote TEXT NOT NULL,
  note TEXT NOT NULL, status TEXT NOT NULL, updated INTEGER NOT NULL);
  CREATE INDEX IF NOT EXISTS feedback_status ON feedback(status,id);`);
 const limits=new Map();
 function limit(key,max,now){
  if(limits.size>1000)for(const [k,v] of limits)if(v.until<=now)limits.delete(k);
  let count=limits.get(key);
  if(!count||count.until<=now){count={n:0,until:now+600000};limits.set(key,count)}
  if(++count.n>max)fail(429,'Слишком много правок подряд. Попробуйте через 10 минут.');
 }
 function handle(req,url,session,input,lessons){
  session.assertCurrent();
  const {login,key}=session.viewer;
  const owner=canReview(login);
  if(req.method==='POST'){
   const now=Date.now();
   if(!owner){
    const ip=process.env.PUBLIC_ORIGIN?.startsWith('https://')&&req.headers['x-forwarded-for']?.split(',').at(-1).trim();
    limit('ip:'+(ip||req.socket.remoteAddress),60,now);
    limit('session:'+key,12,now);
   }
   const page=field(input.page,150),note=field(input.note,1500),quote=field(input.quote,500),context=field(input.context,240);
   if(!note||!validPage(page,lessons)||!['ru','en'].includes(input.lang))invalid();
   const status=owner?'approved':'pending';
   db.prepare('INSERT INTO feedback(created,author,page,lang,context,quote,note,status,updated) VALUES(?,?,?,?,?,?,?,?,?)')
    .run(now,owner?'owner':login?'member':'guest',page,input.lang,context,quote,note,status,now);
   return {status};
  }
  if(!owner)fail(403,'Нет доступа к журналу правок.');
  if(req.method==='GET'){
   const status=url.searchParams.get('status')||'pending',before=Number(url.searchParams.get('before')??Number.MAX_SAFE_INTEGER);
   if(!states.includes(status)||!Number.isSafeInteger(before)||before<=0)invalid();
   const counts=Object.fromEntries(db.prepare('SELECT status,COUNT(*) AS n FROM feedback GROUP BY status').all().map(row=>[row.status,row.n]));
   const items=db.prepare('SELECT * FROM feedback WHERE status=? AND id<? ORDER BY id DESC LIMIT 31').all(status,before);
   return {counts,items:items.slice(0,30),more:items.length>30};
  }
  if(req.method==='PATCH'){
   if(!Number.isSafeInteger(input.id)||!states.includes(input.status)||!states.includes(input.from))invalid();
   if(!db.prepare('UPDATE feedback SET status=?,updated=? WHERE id=? AND status=?').run(input.status,Date.now(),input.id,input.from).changes)
    fail(409,'Запись изменилась. Обновите журнал.');
   return {ok:true};
  }
  fail(405,'Функция не найдена.');
 }
 return {handle};
}
