import {t as tr} from './i18n';
let key='';
export function bindSession(value:string){
 if(key&&value!==key){location.reload();throw Error(tr('Сеанс изменился.'))}
 key=value;
}
export async function api<T>(url:string,options:RequestInit={}):Promise<T>{
  const res=await fetch('./api/'+url,{...options,headers:{...(options.method&&options.method!=='GET'?{'X-Course-Session':key}:{}),...(typeof options.body==='string'?{'Content-Type':'application/json'}:{}),...options.headers}});
  if(!res.ok){const data=await res.json().catch(()=>({}));throw new Error(tr(data.error||'')||tr('Не удалось выполнить действие (')+res.status+').');}
  return res.json();
}
export const send=<T>(url:string,data:unknown,method='POST')=>api<T>(url,{method,body:JSON.stringify(data)});
