import type {ReactNode} from 'react';
import type {Lesson} from './types';

const black='#151515', white='#f3efe3', blue='#193cdb', yellow='#ffda13', red='#ff4228', green='#007948', pink='#ff93c4', sky='#9bd3fc';
const box=(x:number,y:number,w:number,h:number,fill:string,r=0)=><rect x={x} y={y} width={w} height={h} fill={fill} rx={r}/>;
const dot=(cx:number,cy:number,r:number,fill:string)=><circle {...{cx,cy,r,fill}}/>;
const line=(d:string,stroke=black,strokeWidth=9)=><path {...{d,stroke,strokeWidth}} fill="none"/>;
const repeat=(n:number,draw:(i:number)=>ReactNode)=>Array.from({length:n},(_,i)=><g key={i}>{draw(i)}</g>);
const word=(text:string,y:number,size:number,fill=black,x=150)=><text fontFamily="Helvetica Neue,Arial,sans-serif" textAnchor="middle" fontWeight="bold" letterSpacing={-size*.035} {...{x,y,fill}} fontSize={size}>{text}</text>;
const panel=(color:string,...art:ReactNode[])=><>{box(0,0,300,406,color)}{repeat(art.length,i=>art[i])}</>;
const hands=(x:number,y:number,r:number,h:number,m:number,color:string)=><g transform={`translate(${x} ${y}) scale(${r/100})`}>
 {dot(0,0,100,color)}{repeat(12,i=><g transform={`rotate(${i*30})`}>{line('M0 -92V-80',black,5)}</g>)}
 <g transform={`rotate(${30*h+m/2})`}>{line('M0 5V-54',black,12)}</g><g transform={`rotate(${m*6})`}>{line('M0 8V-76',black,7)}</g>{dot(0,0,8,red)}
</g>;
const flower=(fill:string,core:string)=><g transform="translate(150 210)">{repeat(12,i=><ellipse cy="-100" rx="26" ry="78" fill={fill} transform={`rotate(${30*i})`}/>)}{dot(0,0,62,core)}</g>;
const cup=<>{box(182,185,101,103,black,50)}{dot(235,236,30,white)}<path d="M22 170H234V238A106 100 0 0 1 22 238Z" fill={black}/>{line('M8 348H284',black,16)}{repeat(3,i=><g transform={`translate(${i*60} 0)`}>{line('M69 150C9 100 120 90 61 29',red,12)}</g>)}</>;
const apple=(x:number,y:number,c:string)=><g transform={`translate(${x} ${y})`}>{dot(-23,0,50,c)}{dot(23,0,50,c)}{line('M0 -26L-8 -68',black,7)}<ellipse cx="22" cy="-58" rx="25" ry="11" fill={green} transform="rotate(-18 22 -58)"/></g>;
const loaf=(c:string)=><g transform="rotate(29 150 203)">{box(60,-5,180,416,c,90)}{repeat(4,i=><g transform={`translate(0 ${i*82})`}>{line('M95 108L203 49',black,14)}</g>)}</g>;
const route=(bg:string,c:string)=><>{box(0,0,300,406,bg)}{line('M49 -1V107L247 292V407',c,20)}{[[49,39],[49,107],[148,199],[247,292],[247,365]].map(([x,y])=><g key={y}>{dot(x,y,24,black)}{dot(x,y,14,white)}</g>)}</>;
const face=(x:number,y:number,r:number,c:string)=><g>{dot(x,y,r,c)}{dot(x-r*.33,y-r*.2,r*.08,black)}{dot(x+r*.33,y-r*.2,r*.08,black)}{line(`M${x-r*.36} ${y+r*.22}q${r*.36} ${r*.5} ${r*.72} 0`,black,r*.08)}</g>;
const fork=<>{line('M31 36V133Q31 198 88 198T145 133V36M88 36V380M234 36V380',black,19)}<path d="M234 27Q155 82 202 220H234Z" fill={black}/></>;
export function UnitPoster({lesson:l}:{lesson:Lesson}){
 switch(l.id){
 case 'work':return panel(yellow,loaf(white));
 case 'jobs':return panel(pink,word('Ver-',105,115),word('keefer',208,96),box(0,230,300,176,black),word('in',379,193,pink));
 case 'places':return panel(blue,box(28,85,244,321,white),repeat(12,i=>box(49+i%3*74,112+Math.floor(i/3)*78,53,52,blue)),box(103,14,94,34,red),box(133,0,34,76,red));
 case 'commute':return panel(yellow,box(21,62,258,283,blue,44),box(43,119,214,119,sky),box(144,119,12,120,blue),dot(73,291,21,white),dot(227,291,21,white),box(42,336,47,38,black,9),box(211,336,47,38,black,9),word('Bus',105,42,white));
 case 'ads':return panel(white,repeat(11,i=>box(12,13+i*36,276,12,black)),<g transform="rotate(-11 150 203)">{box(-15,101,330,200,red)}{word('Mir',193,96,white)}{word('sichen',276,89,white)}</g>);
 case 'clock':return panel(red,hands(150,148,138,2,15,white),word('2:15',382,108));
 case 'hours':return panel(black,hands(96,106,94,8,0,yellow),hands(202,301,94,4,0,sky),word('vu',128,60,white,244),word('bis',324,58,white,52));
 case 'vacancy':return panel(green,word('nach',92,100,white),word('fräi?',212,142,white),<path d="M19 362Q150 185 281 362L230 403L192 341Q150 320 108 341L70 403Z" fill={yellow}/>);
 case 'transport':return route(sky,red);
 case 'day':return panel(blue,box(0,0,300,204,sky),dot(150,204,129,yellow),box(0,204,300,202,blue),dot(150,288,78,white),dot(188,260,76,blue));
 case 'routine':return panel(white,cup);
 case 'hobbies':return panel(pink,dot(150,157,144,black),repeat(7,i=><circle cx="150" cy="157" r={70+10*i} stroke={white} fill="none"/>),dot(150,157,55,red),dot(150,157,8,pink),word('Musek',390,93));
 case 'often':return panel(green,word('2×',175,215,white),repeat(7,i=>box(10+i*41,216,34,123,[1,4].includes(i)?yellow:white)),word('d’Woch',391,58,white));
 case 'weekend':return panel(black,repeat(8,i=><path d={`M${i*42-21} 0L150 321L${i*42+6} 0Z`} fill={i%2?pink:yellow}/>),word('Concert',391,75,white));
 case 'holiday':return panel(sky,dot(158,141,108,yellow),repeat(5,i=><g transform={`translate(0 ${i*39})`}>{line('M-50 232Q0 198 50 232T150 232T250 232T350 232',blue,25)}</g>));
 case 'tomorrow':return panel(white,word('Haut',109,115),line('M9 10L282 139M12 138L282 13',red,14),line('M150 154V264M79 206L150 273L221 206'),word('Muer',386,112));
 case 'leisure':return panel(black,box(20,20,260,366,white),box(41,42,218,322,pink),dot(152,140,75,red),<path d="M41 364V264L170 185L259 276V364Z" fill={blue}/>);
 case 'market':return panel(green,<path d="M63 381V178L100 99V34H200V99L237 178V381Z" fill={white}/>,box(93,20,114,39,blue),box(63,195,174,128,blue),word('Mëllech',276,44,white));
 case 'shopping':return panel(sky,line('M75 186V96A75 75 0 0 1 225 96V186',black,18),box(14,150,272,236,red),repeat(11,i=>box(30+i*22,250,6+i%3*3,98,white)));
 case 'fruit':return panel(white,repeat(6,i=>apple(75+150*(i%2),79+132*Math.floor(i/2),i===2?yellow:red)));
 case 'bakery':return panel(pink,repeat(2,i=><g transform={`translate(150 ${104+i*198})`}>{dot(0,0,96,yellow)}{line('M0 2C-22 -35 43 -40 38 1C34 66 -62 62 -60 -1C-59 -86 76 -95 81 -1',black,12)}</g>));
 case 'food':return panel(yellow,box(10,11,280,384,white,83),dot(149,123,76,yellow),dot(149,283,76,yellow));
 case 'menu':return panel(black,repeat(3,i=><g transform={`translate(0 ${i*135})`}>{box(0,1,300,133,[pink,red,yellow][i])}{word(['Entrée','Haaptplat','Dessert'][i],91,[88,61,73][i])}</g>));
 case 'restaurant':return panel(white,fork);
 case 'specialities':return panel(pink,box(0,111,300,39,black),box(26,104,248,244,black,48),box(15,86,270,24,green),dot(150,73,23,black),repeat(3,i=><g transform={`translate(0 ${i*57})`}>{line('M73 174Q105 126 151 174T228 174',green,22)}</g>));
 case 'news':return panel(red,<g fill="none" strokeWidth="23"><circle cx="116" cy="136" r="95" stroke={yellow}/><circle cx="184" cy="270" r="95" stroke={white}/></g>);
 case 'party':return panel(blue,repeat(3,i=><g transform={`translate(${i*80} 0)`}>{box(56,112,26,130,white)}<path d="M69 14Q9 99 69 102Q124 96 69 14Z" fill={yellow}/></g>),box(10,207,280,176,pink,16),box(10,277,280,32,red));
 case 'tree':return panel(white,line('M72 77H228M150 77V210M56 312V210H244V312M150 210V312'),face(78,77,65,pink),face(222,77,65,sky),repeat(3,i=>face(54+i*96,312,44,[yellow,red,pink][i])));
 case 'roots':return panel(blue,dot(150,172,140,sky),repeat(3,i=><ellipse cx="150" cy="172" rx={39+48*i} ry="139" stroke={blue} strokeWidth="6" fill="none"/>),line('M10 172H290M33 95H267M33 249H267',blue,6),word('Famill',391,88,white));
 case 'looks':return panel(pink,
  <path fill={black} d="M8 306V134H121V306Z"/>,
  <path fill={white} d="M121 79H192V111H247V163L278 208H247V258Q247 285 220 285H184V359H89L121 281Z"/>,
  <path fill={black} d="M8 135H163L184 79V135H258Q250 17 129 17C62 17 8 71 8 135Z"/>,
  <path fill={black} d="M192 162H240L216 178Z"/>,
  <path fill={red} d="M209 235L247 224L258 235L247 246Z"/>,
  <path fill={blue} d="M0 406A134 95 0 0 1 268 406Z"/>,
  <circle cx="119" cy="248" r="37" fill="none" stroke={red} strokeWidth="14"/>);
 case 'doctor':return panel(white,box(8,99,284,94,red),box(103,4,94,284,red),word('16:30',391,102));
 case 'pain':return panel(blue,face(150,254,128,yellow),repeat(5,i=><g transform={`rotate(${i*34-68} 150 254)`}>{line('M150 2L134 55H165L150 111',white,11)}</g>),box(88,276,124,71,yellow),line('M103 327Q150 273 197 327',black,9));
 case 'friends':return panel(green,
  <g transform="rotate(13 99 133)">
   <path fill={white} d="M37 119A67 71 0 0 1 171 119V170A60 60 0 0 1 111 230H61Z"/>,
   <path fill={black} d="M24 176V101A75 76 0 0 1 99 25Q166 25 178 98H84V136H60V176Z"/>,
   {dot(56,143,17,white)}
   {line('M88 130q11 13 22 0M99 171q17 19 36 0',black,5)}
  </g>,
  <path fill={red} d="M0 406V264Q0 198 65 193L165 207L204 406Z"/>,
  <g transform="rotate(-16 207 147)">
   <path fill={white} d="M148 128A63 68 0 0 1 274 128V194H180V206H148Z"/>,
   <path fill={black} d="M139 135V117A70 70 0 0 1 279 117V224H176V135Z"/>,
   {dot(178,153,16,white)}
  </g>,
  <path fill={sky} d="M119 406V259Q119 205 180 192L241 183Q302 196 310 282V406Z"/>,
  <path fill={sky} d="M74 297L211 313V389L64 364Z"/>,
  <g transform="translate(78 303) rotate(9)">
   <path fill={white} d="M0 0L-34 -8L-37 6H-50A7 7 0 0 0 -50 20H-58A7 7 0 0 0 -58 34H-51A7 7 0 0 0 -51 48H-41A7 7 0 0 0 -41 62H0Z"/>
  </g>,
  <path fill={red} d="M0 253L209 212L223 279L68 315Q0 330 0 253Z"/>,
  <g transform="translate(207 213) rotate(-12)">
   <path fill={white} d="M0 0L26 -15A7 7 0 0 1 34 -3L25 5H53A7 7 0 0 1 53 19H63A7 7 0 0 1 63 33H57A7 7 0 0 1 57 47H46A7 7 0 0 1 46 61H0Z"/>
  </g>);
 case 'people':return panel(red,
  line('M42 412L121 264L200 412M121 264V412',black,17),
  box(85,264,72,31,black),box(22,144,191,128,black),
  box(0,164,30,23,black),box(202,180,36,55,black),
  <path fill={black} d="M231 180L288 150V265L231 235Z"/>,
  box(42,163,61,10,white),box(42,183,61,10,white),box(42,203,61,10,white),
  repeat(2,i=><g transform={i?'translate(208 79) scale(1.12)':'translate(71 88)'}>
   {dot(0,0,62,black)}{dot(0,0,7,white)}
   {repeat(5,j=><g transform={`rotate(${j*72+18*i})`}>{dot(0,-36,15,red)}</g>)}
  </g>));
 case 'review14':case 'review56':return panel(l.id==='review14'?black:blue,flower(l.id==='review14'?pink:yellow,white),word(l.id==='review14'?'1–4':'5–6',230,62));
 case 'overview3':case 'overview4':case 'overview5':case 'overview6':
 return panel([red,blue,green,black][l.chapter-3],repeat(8,i=><g transform={`rotate(${i*45} 150 203)`}>{line('M150 10V108',white,10)}</g>),word('0'+l.chapter,245,123,white));
 default:return null;
 }
}
