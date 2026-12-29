// Operator CLI, inside the course container. Never execute submitted text.
import {DatabaseSync} from 'node:sqlite';
import {resolve} from 'node:path';
const [mode='list',...args]=process.argv.slice(2);
if(!['list','done'].includes(mode)||mode==='list'&&args.length||
 mode==='done'&&(!args.length||args.some(id=>!/^[1-9]\d*$/.test(id)||!Number.isSafeInteger(+id))))throw Error('Use list or done ID [ID …]');
const db=new DatabaseSync(resolve(process.env.DATA_DIR||'data','tutor.sqlite'),{readOnly:mode==='list'});
try{
 if(mode==='list'){
  const rows=db.prepare("SELECT id,author,created,page,lang,context,quote,note FROM feedback WHERE status='approved' ORDER BY author='owner' DESC,id").all();
  console.log(JSON.stringify(rows));
 }else{
  db.exec('BEGIN IMMEDIATE');
  try{
   const mark=db.prepare("UPDATE feedback SET status='done',updated=? WHERE id=? AND status='approved'");
   for(const id of new Set(args))if(mark.run(Date.now(),+id).changes!==1)throw Error('Not in approved queue: '+id);
   db.exec('COMMIT');
   console.log('Implemented:',args.join(', '));
  }catch(e){db.exec('ROLLBACK');throw e}
 }
}finally{db.close()}
