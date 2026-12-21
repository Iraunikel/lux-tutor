import {t as tr} from './i18n';
import {useContext,useState} from 'react';
import {createPortal} from 'react-dom';
import {ArrowRight} from 'lucide-react';
import {Dock} from './RetrievalCard';

export function Next({next,label=tr('Дальше')}:{next:()=>void;label?:string}){
 const dock=useContext(Dock);
 const [busy,lock]=useState(false);
 const button=<button className="button primary proceed" disabled={busy} onClick={async()=>{if(busy)return;lock(true);try{await next();window.scrollTo(0,0)}catch{/* The app shows the save error and keeps the current step. */}finally{lock(false)}}}>{label}<ArrowRight size={18}/></button>;
 return dock?createPortal(button,dock):button;
}
