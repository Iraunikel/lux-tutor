export class LodDictionary {
  constructor(fetcher=fetch){this.fetcher=fetcher;this.cache=new Map();}
  async get(path){
    if(this.cache.has(path)&&Date.now()-this.cache.get(path).at<86400000)return this.cache.get(path).value;
    const res=await this.fetcher('https://lod.lu/api/'+path,{headers:{Accept:'application/json'},signal:AbortSignal.timeout(15000)});
    if(!res.ok)throw new Error(`LOD временно недоступен (${res.status}).`);
    const value=await res.json(); if(this.cache.size>250)this.cache.delete(this.cache.keys().next().value);
    this.cache.set(path,{value,at:Date.now()});return value;
  }
  async search(query){
    const data=await this.get(`en/search?query=${encodeURIComponent(query)}&lang=lb`);
    return {results:(data.results||[]).slice(0,10),source:'https://lod.lu/',checkedAt:new Date().toISOString()};
  }
  async entry(id){
    const data=await this.get(`lb/entry/${encodeURIComponent(id)}`),entry=data.entry;
    if(!entry)throw new Error('В LOD не найдена статья.');
    const meanings=[];
    for(const structure of entry.microStructures||[])for(const unit of structure.grammaticalUnits||[])for(const meaning of unit.meanings||[])meanings.push(meaning);
    return {id:entry.lod_id,lemma:entry.lemma,ipa:entry.ipa,partOfSpeech:entry.partOfSpeech,nRuleForm:entry.nRuleForm,audio:entry.audioFiles?.aac,
      translations:meanings.map(m=>Object.fromEntries(['en','fr','de'].map(lang=>[lang,(m.targetLanguages?.[lang]?.parts||[]).filter(p=>p.type==='translation').map(p=>p.content).join('; ')]))),
      url:`https://lod.lu/artikel/${encodeURIComponent(id)}`,license:'CC0 (dictionary data); example audio excluded',checkedAt:new Date().toISOString()};
  }
}
