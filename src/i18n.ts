export type Language='ru'|'en';
const key='lux-course-language';
export function preferredLanguage():Language{
 const query=new URLSearchParams(location.search).get('lang');
 if(query==='ru'||query==='en')return query;
 try{const saved=localStorage.getItem(key);if(saved==='en'||saved==='ru')return saved}catch{}
 for(const tag of navigator.languages?.length?navigator.languages:[navigator.language]){
  const code=tag.toLowerCase().split('-')[0];
  if(code==='ru'||code==='en')return code;
 }
 return 'ru';
}
export const language=preferredLanguage();
export const dateLocale=language==='en'?'en-GB':'ru-RU';
export function switchLanguage(next:Language){
 if(next===language)return;
 const url=new URL(location.href);
 try{localStorage.setItem(key,next);url.searchParams.delete('lang')}catch{url.searchParams.set('lang',next)}
 if(url.href===location.href)location.reload();else location.replace(url.href);
}
let dictionary:Record<string,string>={};
export async function prepareLanguage(){
 document.documentElement.lang=language;
 if(language==='en'){
  const status=document.querySelector('#startup [role=status]');
  if(status)status.textContent='Opening the course…';
  dictionary=(await import('./english.json')).default;
 }
}
export function t(source:string){
 if(language==='ru'||!/[а-яё]/i.test(source))return source;
 const key=source.trim();
 if(!Object.hasOwn(dictionary,key)){
  const position=key.match(/№ (\d+)\.$/)?.[1];
  if(key.startsWith('Похоже, пропущено слово на месте №'))return 'There may be a word missing at position '+position+'.';
  if(key.startsWith('Проверьте написание или форму слова'))return 'Check the spelling or form of '+(position?'word '+position:'the word')+'.';
  return source;
 }
 return source.replace(key,()=>dictionary[key]);
}
// Translate display values only. Keep keys, lesson IDs, audio references and
// the order of the original answers intact.
export function translated<T>(source:T):T{
 if(language==='ru')return source;
 if(typeof source==='string')return t(source) as T;
 if(Array.isArray(source))return source.map(translated) as T;
 if(!source||typeof source!=='object')return source;
 return Object.fromEntries(Object.entries(source).map(([k,v])=>[k,k==='introduction'?v:translated(v)])) as T;
}
