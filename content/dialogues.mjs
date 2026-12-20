// Cast the speakers, never the people they happen to be talking about.
const exchanges={
 'meet-tom':'АБББ',languages:'АБББ','two-countries':'АБББ',
 'phone-again':'АААБ',email:'АБАБ',questions:'АБАБ'
};
const names={'Том':'max','Анна':'maxine','Сотрудник':'max','Сотрудница':'maxine','Подруга':'maxine','Посетитель':'max','Госпожа Вебер':'maxine'};
const femaleNarrator=new Set(['anna','from-metz','family']);
// B is the baker or salesman in these dialogues. Elsewhere A and B have
// stable voices even when the same person speaks several times in a row.
const maleB=new Set(['dialogue-work','dialogue-overview3','two-countries','phone-again','email']);
export function cast(t){
 const roles=exchanges[t.id];
 const pair=maleB.has(t.id)?{'А':'maxine','Б':'max'}:{'А':'max','Б':'maxine'};
 for(const [i,line] of t.lines.entries()){
  if(roles)line.role=roles[i];
  if(line.role){
   line.voice=names[line.role]||pair[line.role];
   if(!line.voice)throw Error('Missing speaker in '+t.id);
  }else if(femaleNarrator.has(t.id))line.voice='maxine';
 }
 if(t.lines.some(line=>line.role))t.dialogue=t.id;
}
