import entries from './pronunciation.json' with {type:'json'};
type Recording={ogg?:string;url:string;spoken:string;id:string;context?:boolean;variant?:boolean;ipa?:string};
const sources:Record<string,Recording>=entries;
export const normalize=(text:string)=>text.normalize('NFC').toLowerCase().replace(/['‘]/g,'’').replace(/‑/g,'-').replace(/[^\p{L}\p{N}’-]+/gu,' ').trim();
export const recording=(text:string):Recording|undefined=>{
 const key=normalize(text);
 return Object.hasOwn(sources,key)?sources[key]:undefined;
};
const infinitives:Record<string,string>={'lauschtert':'lauschteren','liest':'liesen','schwätzt':'schwätzen','schreift':'schreiwen','kombinéiert':'kombinéieren','kräizt un':'ukräizen','ënnersträicht':'ënnersträichen'};
export const infinitive=(text:string)=>infinitives[normalize(text)];
export const lodLink=(e:Recording)=>'https://lod.lu/artikel/'+e.id+'#pronunciation';
export function sourceName(text:string){
 const e=recording(text);
 if(!e)return 'Синтез речи';
 return e.context?'Пример LOD · '+e.spoken:normalize(e.spoken)!==normalize(text)?'Формы LOD · '+e.spoken:'Запись LOD';
}
export function parts(text:string){
 const seen=new Set([recording(text)?.url]);
 return (text.replace(/\bd['’]/gi,' ').match(/[\p{L}\p{N}]+(?:[-‑][\p{L}\p{N}]+)*/gu)||[]).flatMap(word=>{
  const e=recording(word);
  if(!e||seen.has(e.url))return [];
  seen.add(e.url);return [{word,e}];
 });
}

export function spelling(text:string){
 const key=normalize(text);
 return key==='tee o emm'?'TOM':/^[a-z] [a-z] [a-z]$/.test(key)?key.replaceAll(' ','').toUpperCase():'';
}
