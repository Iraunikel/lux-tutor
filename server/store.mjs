import {createFeedback} from './feedback.mjs';
import {createAccounts} from './accounts.mjs';
import {DatabaseSync} from 'node:sqlite';
import {mkdirSync} from 'node:fs';
import {resolve} from 'node:path';
import {nextReview} from './language.mjs';
export function createStore(directory=process.env.DATA_DIR||'data'){
  mkdirSync(directory,{recursive:true});
  const db=new DatabaseSync(resolve(directory,'tutor.sqlite'));
  db.exec(`PRAGMA journal_mode=WAL; CREATE TABLE IF NOT EXISTS state (id INTEGER PRIMARY KEY CHECK(id=1), value TEXT NOT NULL); CREATE TABLE IF NOT EXISTS audio (key TEXT PRIMARY KEY, bytes BLOB NOT NULL, created INTEGER NOT NULL);`);
  const empty=()=>({version:1,revision:0,lessonId:'cours',step:0,visited:{},skills:{},reviews:{},events:[]});
  const get=()=>{const row=db.prepare('SELECT value FROM state WHERE id=1').get();return row?JSON.parse(row.value):empty();};
  const save=value=>{value.revision=(get().revision||0)+1;db.prepare('INSERT OR REPLACE INTO state(id,value) VALUES(1,?)').run(JSON.stringify(value));};
  return {feedback:createFeedback(db),accounts:createAccounts(db,empty),get,save,close:()=>db.close(),
    event(event){const s=get();s.events.push({...event,at:new Date().toISOString()});s.events=s.events.slice(-500);save(s);return s;},
    review(id,remembered){const s=get();s.reviews[id]={...nextReview(s.reviews[id],remembered),lastRecall:remembered};save(s);return s;},
    audio(key){db.prepare('DELETE FROM audio WHERE created < ?').run(Date.now()-30*86400000);const row=db.prepare('SELECT bytes FROM audio WHERE key=?').get(key);return row?Buffer.from(row.bytes):null;},
    cache(key,bytes){const total=db.prepare('SELECT COALESCE(SUM(length(bytes)),0) AS size FROM audio').get().size;if(total>30*1024*1024)db.exec('DELETE FROM audio WHERE created=(SELECT MIN(created) FROM audio)');db.prepare('INSERT OR REPLACE INTO audio VALUES(?,?,?)').run(key,bytes,Date.now());},
    clearAudio(){db.exec('DELETE FROM audio');},clear(){
     // Keep the revision monotonic. Old in-flight responses must never undo a reset.
     db.exec('BEGIN IMMEDIATE');
     try{
       const fresh=empty();save(fresh);
       db.exec('DELETE FROM audio; COMMIT');
       return fresh;
     }catch(e){db.exec('ROLLBACK');throw e}
   }
  };
}
