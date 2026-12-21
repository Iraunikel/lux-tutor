import {test} from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {createAccounts} from '../server/accounts.mjs';

test('An existing account can use a temporary code for 15 minutes without losing history',async t=>{
 const db=new DatabaseSync(':memory:');
 t.after(()=>db.close());
 db.exec('CREATE TABLE profiles(login TEXT PRIMARY KEY,password TEXT NOT NULL,progress TEXT NOT NULL)');
 const saved={lessonId:'moien',step:4,revision:12};
 db.prepare('INSERT INTO profiles VALUES(?,?,?)').run('legacy','unused',JSON.stringify(saved));
 const accounts=createAccounts(db,()=>({}));
 const guest=()=>accounts.identify({method:'GET',headers:{},socket:{remoteAddress:'local'}},{setHeader(){}},true);
 const reset=code=>guest().auth('recover',{login:'legacy',password:'replacement for testing',code});
 assert.throws(()=>accounts.temporaryCode('absent'));
 const expired=accounts.temporaryCode('legacy');
 const row=db.prepare('SELECT * FROM recovery').get();
 assert.ok(!JSON.stringify(row).includes(expired));
 assert.ok(Math.abs(row.expires-Date.now()-900000)<1000);
 t.mock.method(Date,'now',()=>row.expires);
 await assert.rejects(reset(expired),{status:401});
 const fresh=accounts.temporaryCode('LEGACY');
 const pair=await Promise.allSettled([reset(fresh),reset(fresh)]);
 assert.equal(pair.filter(x=>x.status==='fulfilled').length,1);
 assert.equal(pair.find(x=>x.status==='rejected').reason.status,401);
 assert.deepEqual(JSON.parse(db.prepare('SELECT progress FROM profiles').get().progress),saved);
 assert.equal(db.prepare('SELECT expires FROM recovery').get().expires,null);
});
