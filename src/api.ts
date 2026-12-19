export async function api<T>(url:string,options:RequestInit={}):Promise<T>{
  const res=await fetch('./api/'+url,{...options,headers:options.body&&typeof options.body==='string'?{'Content-Type':'application/json',...options.headers}:options.headers});
  if(!res.ok){const data=await res.json().catch(()=>({}));throw new Error(data.error||`Не удалось выполнить действие (${res.status}).`);}
  return res.json();
}
export const send=<T>(url:string,data:unknown,method='POST')=>api<T>(url,{method,body:JSON.stringify(data)});
