// Operator only. Verify the owner's identity before issuing a temporary code.
import {createStore} from './store.mjs';
if(!process.stdout.isTTY||process.argv.length!==3)throw Error('Run interactively: node server/recovery.mjs LOGIN');
const store=createStore();
try{
 console.log('Single-use code (valid for 15 minutes):',store.accounts.temporaryCode(process.argv[2]));
}finally{store.close()}
