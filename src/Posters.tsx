import {t as tr} from './i18n';
import {UnitPoster} from './UnitPoster';
import {useId} from 'react';
import type {Lesson} from './types';
const ink='#141413',paper='#f2efe5',red='#ff4228',blue='#193cdb',pink='#ff93c4',yellow='#ffda13',lilac='#aa93fa',mint='#48ce99';
const swatches:Record<string,string>={rout:'#ed2537',wäiss:'#fff',hellblo:'#45b9e8',giel:'#ffd300',gréng:'#159854',schwaarz:'#151515',brong:'#885035',gro:'#999',mof:'#9039c8',orange:'#ff7615',rosa:'#ff97bd',donkelblo:'#1736a2'};
export function Swatch({word}:{word:string}){return swatches[word]?<i className="swatch" style={{background:swatches[word]}}/>:null;}
export function Poster({lesson:l}:{lesson:Lesson}){
 const uid='a'+useId().replace(/[^a-z0-9]/gi,'');
 const label=(t:string,x:number,y:number,size:number,fill=ink,angle=0)=> <text x={x} y={y} fontFamily="Helvetica Neue,Arial,sans-serif" fontWeight="bold" letterSpacing={-size*.018} fontSize={size} fill={fill} transform={'rotate('+angle+' '+x+' '+y+')'}>{t}</text>;
 const rect=(color:string,x=0,y=0,w=300,h=406)=> <rect x={x} y={y} width={w} height={h} fill={color}/>;
 const dot=(x:number,y:number,r:number,c=ink)=><circle cx={x} cy={y} r={r} fill={c}/>;
 const series=(n:number,fn:(i:number)=>React.ReactNode)=>Array.from({length:n},(_,i)=><g key={i}>{fn(i)}</g>);
 const pattern='url(#'+uid+')';
 const center=(text:string,x:number,y:number,size:number,color=ink)=>
  <text x={x} y={y} textAnchor="middle" fontFamily="Helvetica Neue,Arial,sans-serif" fontWeight="bold" letterSpacing={-size*.015} fontSize={size} fill={color}>{text}</text>;
 const face=(x:number,y:number,scale:number,color:string,hair:'bob'|'crop'|'curls'|'fringe',glasses=false)=>
  <g transform={`translate(${x} ${y}) scale(${scale})`}>
   <path d="M-93 154V119A93 74 0 0 1 93 119V154Z" fill={color}/>
   {hair==='bob'&&<path d="M-65 27V-4A65 65 0 0 1 65 -4V39H-65Z" fill={ink}/>}
   {hair==='curls'&&<>{[-48,-28,0,28,48].map((a,i)=><g key={i}>{dot(a,[-15,-40,-49,-40,-15][i],24)}</g>)}</>}
   {dot(0,0,55,color)}
   {hair==='bob'&&<path d="M-56 -14A58 58 0 0 1 56 -14Q32 -17 22 -41Q-1 -13 -56 -14Z" fill={ink}/>}
   {hair==='crop'&&<path d="M-55 -13A57 57 0 0 1 55 -13L31 -29H-55Z" fill={ink}/>}
   {hair==='fringe'&&<path d="M-55 -17A58 58 0 0 1 55 -17H8V-30L-4 -17Z" fill={ink}/>}
   {glasses&&<g fill="none" stroke={ink} strokeWidth="5">
    <circle cx="-19" cy="-3" r="15"/><circle cx="19" cy="-3" r="15"/><path d="M-4 -4H4"/>
   </g>}
   {dot(-19,-3,glasses?4:6)}{dot(19,-3,glasses?4:6)}
   <path d={glasses?"M-19 21Q0 44 19 21":"M-20 15Q0 41 20 15"} fill="none" stroke={ink} strokeWidth="6"/>
  </g>;
 const art=()=>{
 switch(l.id){
 case 'cours':return <>{rect(yellow)}{label('Wat',8,104,116)}{label('heescht',10,173,72)}{label('dat',9,261,103)}{label('?',153,396,219)}{rect(ink,15,365,89,13)}</>;
 case 'moien':return <>{rect('#faeadd')}{dot(150,185,121,red)}{series(16,i=><path d={'M150 185 l0 -189'} stroke={red} strokeWidth="9" transform={'rotate('+i*22.5+' 150 185)'}/>)}{rect('#faeadd',0,188)}{label('Moien',7,259,96)}{label('Äddi',281,284,108,red,180)}{rect(ink,10,384,280,6)}</>;
 case 'feeling':return <>{rect(blue)}{series(3,i=><g transform={'translate('+(i===1?184:12)+' '+(10+i*130)+')'}>{dot(52,55,53,paper)}{dot(34,37,8)}{dot(70,37,8)}<path d={['M19 58 Q52 112 85 58','M19 70 H85','M19 84 Q52 32 85 84'][i]} stroke={ink} strokeWidth="7" fill="none"/></g>)}{label('Ganz',129,55,60,paper)}{label('gutt.',131,108,66,paper)}{label('Et geet.',8,214,47,paper)}{label('Net',135,327,68,paper)}{label('gutt.',135,379,68,paper)}</>;
 case 'name':return <>{rect('#dedbd0')}{rect(pattern)}{series(3,i=><g transform={'rotate('+[-6,5,-4][i]+' 150 '+(75+i*119)+') translate(15 '+(18+119*i)+')'}>{rect([ink,pink,paper][i],0,0,270,125)}{label(['Virnumm','Familljennumm','Numm'][i],9,24,19,i===0?paper:ink)}{label(['Anna','Weber','Tom'][i],9,91,74,i===0?paper:ink)}</g>)}</>;
 case 'alphabet':return <>{rect(pink)}{label('A',10,151,182)}{label('ä',153,151,180)}{label('Ë',6,306,139,blue)}{label('é',107,306,155,blue)}{label('j',217,303,154,blue)}{label('a bee tsee dee',10,389,40)}</>;
 case 'who':return <>{rect(paper)}{dot(144,155,100)}<path d="M12 406Q3 237 146 237T293 406" fill={ink}/>{rect(pattern)}{rect(red,6,123,288,66)}{label('Wien ass dat?',12,173,43)}{label('?',80,387,205,paper)}</>;
 case 'origin':return <>{rect('#eeeae0')}{series(3,i=><g transform={'rotate(-18 150 203)'}>{rect([swatches.rout,'white',swatches.hellblo][i],-90,44+i*105,480,105)}{label(['rout','wäiss','hellblo'][i],40,122+i*105,74)}</g>)}</>;
 case 'languages':return <>{rect('#252423')}{series(7,i=>label(['Moien','Bonjour','Hallo','Hello','Ciao','Olá','Salut'][i],8,49+i*57,54,[yellow,paper,pink][i%3]))}</>;
 case 'school':return <>{rect('#f56232')}{label('Dir',6,149,177)}{label('du',35,387,207)}<path d="M5 219H276m-44-44 44 44-44 44" fill="none" stroke={paper} strokeWidth="18"/></>;
 case 'overview1':case 'overview2':return <>
  {rect(l.id==='overview1'?blue:'#007948')}
  <g transform="translate(150 203)" stroke={paper} fill="none">
   {series(8,i=><path d="M0 -94V-193" strokeWidth="10" transform={`rotate(${i*45})`}/>)}
   <rect x="-66" y="-46" width="54" height="92" rx="27" strokeWidth="18"/>
   {l.id==='overview1'
    ?<path d="M11 -25L43 -46H46V46M15 46H75" strokeWidth="18"/>
    :<path d="M12 -19C12 -57 65 -55 65 -22C65 2 17 20 13 46H76" strokeWidth="18"/>}
  </g></>;
 case 'country':return <>
  {rect('#add3ed')}{rect(pattern)}{rect(ink,144,0,13,406)}
  {[['Dikrech','Diekirch'],['Iechternach','Echternach'],['Esch-Uelzecht','Esch-sur-Alzette']].map(([lb,fr],i)=>
   <g key={lb} transform={`translate(6 ${36+i*118})`}>
    <path fill={yellow} stroke={ink} strokeWidth="5" d={i===1?'M0 45 39 0H286V90H39Z':'M0 0H244L286 45 244 90H0Z'}/>
    {i===1
     ?<text x="160" y="48" textAnchor="middle" fontFamily="Helvetica Neue,Arial,sans-serif" fontSize="36" fontWeight="bold" fill={ink}><tspan fontFamily="Menlo,monospace">{lb[0]}</tspan>{lb.slice(1)}</text>
     :center(lb,125,48,i===0?48:32)}
    <text x={i===1?160:125} y="75" textAnchor="middle" fontFamily="Helvetica Neue,Arial,sans-serif" fontSize="21" fill={ink}>{fr}</text>
   </g>)}
 </>;
 case 'seasons':return <>{rect(paper)}{series(12,i=><g transform={'rotate('+i*30+' 150 197)'}><ellipse cx="150" cy="106" rx="22" ry="64" fill={[blue,'#199455',yellow,red][Math.floor(i/3)]}/></g>)}{dot(150,197,47)}{center('12',150,215,53,paper)}{label('Méint',8,392,55)}</>;
 case 'numbers':return <>{rect('#ddff49')}{center('2',77,266,244)}{center('1',219,266,244,blue)}{center('eenanzwanzeg',150,388,37)}</>;
 case 'phone':return <>{rect(ink)}{series(12,i=><g>{dot(59+i%3*91,57+Math.floor(i/3)*96,41,paper)}{label('123456789*0#'[i],37+i%3*91,81+Math.floor(i/3)*96,72,i===10?red:ink)}</g>)}</>;
 case 'days':return <>{rect('#f3eee1')}{series(7,i=><g>{rect(i===3?red:ink,0,i*58,300,2)}{label(['Méindeg','Dënschdeg','Mëttwoch','Donneschdeg','Freideg','Samschdeg','Sonndeg'][i],8,44+i*58,i===3?40:43,i===3?red:ink)}</g>)}</>;
 case 'birthday':return <>{rect('#a9c5ff')}{rect(paper,20,45,260,315)}{rect(red,20,45,260,54)}{center('Juni',150,91,38,paper)}{center('1',150,331,300)}{series(6,i=>rect(ink,42+40*i,24,11,40))}</>;
 case 'address':return <>{rect(paper)}{series(3,i=><g transform={'translate('+(12+i*95)+' 0)'}><path d={'M0 390V'+(145-i*36)+'l43 -55 43 55V390Z'} fill={[pink,red,blue][i]}/>{series(8,j=>rect(paper,12+j%2*37,172+Math.floor(j/2)*58,24,35))}</g>)}{label('Wou?',8,59,65)}</>;
 case 'email':return <>{rect('#fb6e3d')}{label('@',-10,281,307)}{label('at',10,390,87)}{label('. –',135,379,115)}</>;
 case 'friends':return <>
  {rect('#f4ebde')}
  <path d="M12 12H288V103H116L80 129V103H12Z" fill="#007948"/>
  {center('Wéi geet et?',150,72,44,paper)}
  {face(73,213,1.14,yellow,'bob')}{face(226,205,1.17,lilac,'crop',true)}
  {rect(red,0,331,300,75)}
  {series(2,i=><g transform={'translate('+(i?220:80)+' 0) scale('+(i?1:-1)+' 1)'}>
   <circle cx="32" cy="339" r="14" fill="none" stroke={paper} strokeWidth="8"/>
   <path d="M-33 319H33V336A33 32 0 0 1 -33 336Z" fill={paper}/>
   {rect(ink,-45,368,90,7)}
  </g>)}
 </>;
 case 'family':return <>
  {rect('#f4ebde')}
  {face(73,98,1.12,lilac,'bob')}{face(229,102,1.14,mint,'crop')}
  {rect(lilac,0,235,150,171)}{rect(mint,150,235,150,171)}
  {face(78,267,.90,red,'fringe')}{face(219,274,.86,yellow,'curls')}
 </>;
 case 'citizen':return <>
  {rect('#edebdf')}
  {rect(ink,12,12,276,243)}{rect('#acd5f5',20,20,260,227)}
  <path d="M81 248V228A96 71 0 0 1 273 228V248Z" fill={blue}/>
  {dot(177,118,55,paper)}
  <path d="M121 116A56 56 0 0 1 232 116L211 93H122Z" fill={ink}/>
  <g fill="none" stroke={ink} strokeWidth="5">
   <circle cx="156" cy="119" r="15"/><circle cx="198" cy="119" r="15"/>
   <path d="M171 117H183M160 144Q177 161 194 144"/>
  </g>
  {dot(156,119,4)}{dot(198,119,4)}
  <path d="M30 30H167V80H121V100L96 80H30Z" fill={paper}/>
  {center('Moien!',98,68,38)}
  <g transform="rotate(-12 77 218)">{rect(paper,45,177,70,94)}
   {rect(ink,56,190,30,6)}{series(3,i=>rect(ink,56,207+12*i,48,3))}</g>
  {rect(red,0,241,300,14)}{rect('#edebdf',0,255,300,151)}
  {label('Bierger-',8,321,72)}{label('Center',8,391,80,red)}
 </>;
 case 'festivals':return <>
  {rect(blue)}
  {series(16,i=><path d="M150 -6 172 136 150 178 128 136Z" transform={`rotate(${i*22.5} 150 178)`} fill={i%2?red:yellow}/>)}
  {dot(150,178,86,paper)}
  {center('23',148,189,111)}{center('Juni',149,233,47)}
  {center('Nationalfeierdag',150,393,34,paper)}
 </>;
 default:return <>{rect(paper)}{center(l.title,150,203,Math.min(49,460/l.title.length))}</>;

 }
 };
 const descriptions:Record<string,string>={
  overview1:tr('Повторение первой главы'),overview2:tr('Повторение второй главы'),
  citizen:tr('Сотрудник за окном приёмной Bierger-Center приветствует посетителя'),
  family:tr('Семейный портрет Анны, её мужа и двоих детей'),
  looks:tr('Портрет в профиль с красной серьгой'),
  friends:tr('Старые друзья за чашкой кофе. Один спрашивает, как дела — Wéi geet et?'),
  people:tr('Плёночная кинокамера на штативе'),
  festivals:tr('23 июня — Национальный день Люксембурга')
 };
 return <svg className="poster" viewBox="0 0 300 406" role="img" aria-label={descriptions[l.id]??l.subtitle}><defs><pattern id={uid} width="4" height="4" patternUnits="userSpaceOnUse">{dot(2,2,.81,'#777')}</pattern></defs>{l.level==='A2'||l.chapter>2&&l.id!=='friends'?<UnitPoster lesson={l}/>:art()}</svg>
}
