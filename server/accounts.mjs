import {randomBytes,createHash} from 'node:crypto';
import {hash,compare} from 'bcryptjs';
import {nextReview} from './language.mjs';

const random=()=>randomBytes(32).toString('hex');
const digest=value=>createHash('sha256').update(value).digest('hex');
const day=86400000;
function fail(status,message){throw Object.assign(new Error(message),{status})}
const invalid='Сеанс изменился или истёк. Обновите страницу и войдите снова.';
const credentials='Проверьте логин и пароль.';
export function createAccounts(db,empty){
 db.exec(`CREATE TABLE IF NOT EXISTS profiles(
   login TEXT PRIMARY KEY, password TEXT NOT NULL, progress TEXT NOT NULL);
   CREATE TABLE IF NOT EXISTS sessions(
   token TEXT PRIMARY KEY, login TEXT NOT NULL REFERENCES profiles(login),expires INTEGER NOT NULL);
   CREATE INDEX IF NOT EXISTS session_expiry ON sessions(expires);`);
 const guests=new Map(),attempts=new Map();
 const secure=process.env.PUBLIC_ORIGIN?.startsWith('https://');
 const path=process.env.COOKIE_PATH||'/';
 if(!/^\/[A-Za-z0-9_/-]*$/.test(path))throw Error('Invalid COOKIE_PATH');
 const cookie=(res,value,age)=>res.setHeader('Set-Cookie','lux_session='+value+'; Path='+path+'; HttpOnly; SameSite=Lax'+(secure?'; Secure':'')+(age?'; Max-Age='+age:''));
 const query=db.prepare('SELECT login FROM sessions WHERE token=? AND expires>?');
 const remove=db.prepare('DELETE FROM sessions WHERE token=?');
 const profile=db.prepare('SELECT password FROM profiles WHERE login=?');
 const read=db.prepare('SELECT progress FROM profiles WHERE login=?');
 const save=db.prepare('UPDATE profiles SET progress=? WHERE login=?');
 const insert=db.prepare('INSERT OR IGNORE INTO profiles(login,password,progress) VALUES(?,?,?)');
 let lastSweep=0,working=0;
 function identify(req,res,allowNew=false){
  const token=/\blux_session=([a-f0-9]{64})(?:;|$)/.exec(req.headers.cookie||'')?.[1];
  const now=Date.now();
  if(now-lastSweep>60000){
   db.prepare('DELETE FROM sessions WHERE expires<=?').run(now);
   for(const [id,g] of guests)if(g.expires<=now)guests.delete(id);
   for(const [id,a] of attempts)if(a.until<=now)attempts.delete(id);
   lastSweep=now;
  }
  let id=token&&digest(token);
  const login=id?query.get(id,now)?.login:null;
  let guest=guests.get(id);
  if(!login&&(!guest||guest.expires<=now)){
   if(!allowNew)fail(401,invalid);
   if(guests.size>=3000)guests.delete(guests.keys().next().value);
   const raw=random();id=digest(raw);cookie(res,raw);
   guest={expires:now+day,progress:empty()};guests.set(id,guest);
  }
  const viewer={login:login||null,key:digest('tab:'+id)};
  if(!allowNew&&req.method!=='GET'&&req.headers['x-course-session']!==viewer.key)fail(403,invalid);
  if(guest)guest.expires=now+day;
  const assertCurrent=()=>{
   if(login?!query.get(id,Date.now()):guests.get(id)!==guest)fail(401,invalid);
  };
  function get(){
   assertCurrent();
   return login?JSON.parse(read.get(login).progress):structuredClone(guest.progress);
  }
  function put(value){
   value.revision=(get().revision||0)+1;
   if(login)save.run(JSON.stringify(value),login);
   else guest.progress=structuredClone(value);
  }
  const scoped={get,save:put,clear(){const fresh=empty();put(fresh);return fresh},
   review(card,remembered){const s=get();s.reviews[card]=nextReview(s.reviews[card],remembered);put(s);return s}};
  const end=()=>{guests.delete(id);remove.run(id)};
  const issue=user=>{
   const raw=random();
   db.prepare('INSERT INTO sessions VALUES(?,?,?)').run(digest(raw),user,Date.now()+30*day);
   cookie(res,raw,30*86400);
  };
  async function auth(action,input){
   if(action==='logout'){end();cookie(res,'',0);return}
   if(action==='change'?!login:!!login)fail(403,invalid);
   const user=action==='change'?login:String(input.login||'').trim().normalize('NFC').toLowerCase();
   if(!/^[\p{L}\p{N}][\p{L}\p{N}_.-]{2,31}$/u.test(user))fail(400,'Логин — от 3 до 32 букв или цифр. Можно использовать точку, дефис и подчёркивание.');
   const pw=input.password;
   if(typeof pw!=='string'||!pw.trim()||Buffer.byteLength(pw)>72||(action!=='login'&&pw.length<10))
    fail(400,'Пароль должен содержать не менее 10 символов и занимать до 72 байт.');
   // Only the production reverse proxy supplies the actual client address.
   const ip=secure?req.headers['x-forwarded-for']?.split(',').at(-1).trim()||req.socket.remoteAddress:req.socket.remoteAddress;
   const a=attempts.get(ip);
   const counter=a&&a.until>Date.now()?a:{n:0,until:Date.now()+600000};
   attempts.set(ip,counter);
   if(++counter.n>30||working>=4)fail(429,'Слишком много попыток. Попробуйте позже.');
   working++;
   try{
    if(action==='register'){
     const encoded=await hash(pw,12);
     assertCurrent();
     if(user==='ira'||!insert.run(user,encoded,JSON.stringify(get())).changes)fail(409,'Этот логин уже занят. Выберите другой.');
    }else{
     const entry=profile.get(user);
     const current=action==='change'?input.current:pw;
     if(typeof current!=='string'||Buffer.byteLength(current)>72)fail(400,credentials);
     const ok=await compare(current,entry?.password||'$2b$12$'+'0'.repeat(53));
     if(!ok||!entry)fail(401,credentials);
     const replacement=action==='change'?await hash(pw,12):null;
     assertCurrent();
     if(profile.get(user)?.password!==entry.password)fail(401,invalid);
     if(replacement){
      db.prepare('UPDATE profiles SET password=? WHERE login=?').run(replacement,user);
      db.prepare('DELETE FROM sessions WHERE login=?').run(user);
     }
    }
    end();issue(user);
   }finally{working--}
  }
  return {viewer,scoped,auth};
 }
 function migrateOwner(encoded){
  if(!/^\$2[aby]\$\d\d\$[./a-zA-Z0-9]{53}$/.test(encoded))throw Error('Owner hash required');
  db.exec('BEGIN IMMEDIATE');
  try{
   const legacy=db.prepare('SELECT value FROM state WHERE id=1').get();
   if(!legacy||profile.get('ira'))throw Error('Check owner migration status');
   insert.run('ira',encoded,legacy.value);
   db.exec('DELETE FROM state WHERE id=1');
   db.exec('COMMIT');
  }catch(e){db.exec('ROLLBACK');throw e}
 }
 return {identify,migrateOwner};
}
