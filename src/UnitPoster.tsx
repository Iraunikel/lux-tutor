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
 if(/^(?:a2-|b1-)?overview[1-8]$/.test(l.id)){
  const background=[blue,green,red,blue,green,black,blue,red][l.chapter-1];
  return panel(background,repeat(8,i=><g transform={`rotate(${i*45} 150 203)`}>{line('M150 10V108',white,10)}</g>),word('0'+l.chapter,245,123,white));
 }
 if(l.id.includes('-review')&&l.reviewChapters){
  const first=l.reviewChapters[0],last=l.reviewChapters.at(-1);
  return panel(first===1?black:first===3?green:blue,flower(first===1?pink:first===3?sky:yellow,white),word(first+'–'+last,230,62));
 }
 switch(l.id){
 case 'b1-1':return panel(sky,dot(0,414,237,green),dot(290,412,191,yellow),box(154,180,118,109,white),<path d="M135 180L213 104L291 180Z" fill={red}/>,box(197,225,32,64,blue),box(79,106,14,195,black),dot(86,102,77,green),dot(51,99,13,red),dot(112,60,13,red),dot(107,138,13,red));
 case 'b1-2':return panel(pink,word('20',191,202),box(0,215,300,191,black),word('Joer',350,137,pink));
 case 'b1-3':return panel(blue,line('M105 102V55H195V102',white,16),box(10,95,280,254,yellow,18),repeat(2,i=>box(55+i*167,95,22,254,black)),dot(67,360,16,black),dot(233,360,16,black),<g transform="rotate(-16 150 207)">{box(87,165,126,87,white)}{word('LU',236,77,red)}</g>);
 case 'b1-4':return panel(white,word('Fréier',128,100),line('M0 204H276M207 138L277 204L207 270',blue,19),word('Haut',382,125,red));
 case 'b1-5':return panel(black,dot(150,264,139,yellow),<path fill={red} d="M0 0H142Q130 150 29 228Q72 300 92 406H0ZM300 0H158Q170 150 271 228Q228 300 208 406H300Z"/>,line('M0 225H37M263 225H300',white,14));
 case 'b1-6':return panel(yellow,line('M87 280V107L247 57V231',black,20),line('M85 120L250 67',black,51),dot(49,286,48,black),dot(207,239,49,black),word('Live',391,80,red));
 case 'b1-7':return panel(green,box(13,52,237,139,white,30),<path d="M57 179V222L104 179" fill={white}/>,repeat(3,i=>dot(65+67*i,122,16,black)),box(103,229,182,132,pink,29),<path d="M253 356V391L210 354" fill={pink}/>,word('?',337,117,black,197));
 case 'b1-8':return panel(white,dot(150,203,145,red),dot(150,203,122,yellow),repeat(8,i=><g transform={`rotate(${i*45} 150 203)`}>{line('M150 203V67',red,6)}</g>),<path d="M150 203L253 100L300 53V203Z" fill={white}/>,box(80,169,140,68,white),word('Merci',222,55));
 case 'b1-9':return panel(blue,box(18,23,264,225,black,12),box(31,36,238,172,sky),box(126,242,48,42,black),box(76,279,148,13,black),box(103,71,32,101,blue),box(165,71,32,101,blue),word('Paus',389,102,white));
 case 'b1-10':return panel(yellow,<path d="M150 14L298 292H2Z" fill={red}/>,<path d="M150 69L255 265H45Z" fill={white}/>,box(138,138,24,76,black),dot(150,238,13,black),word('Wou?',388,100));
 case 'b1-11':return panel(white,
  // City outside the office window
  box(0,0,300,256,sky),dot(224,53,35,yellow),
  box(0,65,84,190,blue),box(84,131,89,124,green),box(173,100,127,155,red),
  repeat(3,i=><g transform={`translate(0 ${i*35})`}>
   {box(16,81,15,19,white)}{box(49,81,15,19,white)}{box(102,146,17,19,white)}
   {box(196,117,18,18,white)}{box(231,117,18,18,white)}{box(266,117,18,18,white)}
  </g>),
  box(0,224,300,95,white),line('M0 0H300M141 0V224M0 224H300',black,14),box(0,319,300,87,blue),
  // Laptop and coffee
  box(18,193,186,147,black,10),box(29,204,164,119,yellow),
  <path fill={black} d="M66 248H86L113 226V301L86 279H66Z"/>,
  line('M132 246L166 280M166 246L132 280',red,11),
  <path fill={white} d="M5 340H217L202 357H20Z"/>,box(93,340,36,6,black),
  <circle cx="273" cy="311" r="16" stroke={red} strokeWidth="9" fill="none"/>,
  <path fill={red} d="M222 281H274V331A26 26 0 0 1 222 331Z"/>,
  line('M239 270Q246 263 239 255T239 240M255 270Q262 263 255 255T255 240',black,5));
 case 'b1-12':return panel(white,box(0,0,300,86,black),word('Neies',70,79,white),box(14,101,165,155,sky),dot(93,177,61,blue),repeat(7,i=>box(191,101+24*i,95,10,black)),repeat(5,i=>box(14,275+26*i,i===4?155:272,12,black)));
 case 'b1-13':return panel(yellow,hands(71,112,123,6,30,white),hands(229,289,123,14,0,pink));
 case 'b1-14':return panel(green,box(0,203,300,203,pink),line('M68 100H232M150 18V182',white,41),line('M68 306H232',black,41));
 case 'b1-15':return panel(pink,repeat(5,i=>box(i*60,340-i*64,60,339,blue)),line('M23 219L204 38M95 38H204V146',black,17));
 case 'b1-16':return panel(black,box(21,19,258,368,white),word('CV',166,172,blue),repeat(6,i=>box(40,196+30*i,i===5?128:220,10,black)),dot(228,340,36,red));
 case 'b1-17':return panel(sky,box(0,0,300,197,red),repeat(3,i=>box(10+i*100,30,80,86,white,12)),dot(63,195,37,black),dot(237,195,37,black),line('M0 232H300',black,11),word('Gare',368,116));
 case 'b1-18':return panel(white,repeat(3,i=><g transform={`translate(0 ${i*136})`}>{box(0,0,300,131,[blue,green,red][i])}{box(27,17,89,97,white)}{box(139,17,130,97,yellow)}{line('M204 17V114',black,7)}</g>));
 case 'b1-19':return panel(sky,box(0,0,300,44,black),line('M117 0L172 67L138 91L155 117',black,13),<path d="M155 139Q132 189 88 251A84 84 0 1 0 222 251Z" fill={blue}/>,line('M105 286Q95 331 143 344',white,11));
 case 'b1-20':return panel(yellow,box(16,0,181,119,red),line('M191 71H272V172H136V269',black,14),box(9,65,215,92,blue,22),box(111,235,50,172,black,20));
 case 'b1-21':return panel(blue,
  // The mayor announces the new school bus route
  box(14,14,272,137,white,28),<path fill={white} d="M184 145V186L233 145Z"/>,
  box(42,34,214,78,yellow,14),box(42,82,214,8,black),
  repeat(4,i=>box(52+37*i,45,28,30,black,3)),box(200,45,46,30,black,3),
  box(245,93,11,11,red),repeat(2,i=><g>{dot(85+126*i,110,21,black)}{dot(85+126*i,110,8,white)}</g>),
  <path fill={black} d="M40 305V235A73 73 0 0 1 186 235V305Z"/>,
  <path fill={red} d="M12 360A101 75 0 0 1 214 360Z"/>,
  dot(113,238,60,white),<path fill={black} d="M45 233Q49 164 113 164Q177 164 181 233Q146 227 131 196Q111 228 45 233Z"/>,
  dot(94,241,6,black),dot(136,241,6,black),line('M100 264Q115 281 132 264',black,6),
  line('M251 334V276L208 258',black,8),dot(208,258,16,black),
  box(0,331,300,75,white),word('Gemeng',385,62));
 case 'b1-22':return panel(pink,<g transform="rotate(-19 150 130)">{box(55,31,190,224,white)}{line('M96 68L199 173M199 68L96 173',blue,24)}</g>,box(0,240,300,166,black),box(35,230,230,16,black),word('Wal',378,131,yellow));
 case 'b1-23':return panel(blue,word('Fir',158,173,white),box(0,203,300,203,yellow),word('Géint',346,107));
 case 'b1-24':return panel(white,dot(61,205,158,blue),dot(239,205,158,red),<path fill={yellow} d="M150 74A158 158 0 0 1 150 336A158 158 0 0 1 150 74Z"/>,line('M109 188H191M109 222H191',black,16));
 case 'a2-1':return panel(white,box(18,100,264,306,blue),box(38,192,132,142,sky),box(190,192,71,214,yellow),repeat(6,i=>box(50*i,-36,50,194,i%2?pink:red,24)),word('OP',283,62,black,104));
 case 'a2-2':return panel(green,line('M72 297L1 406M228 297L299 406',white,16),box(25,41,250,284,yellow,42),box(45,109,210,111,black,14),word('Esch',89,41),dot(82,271,24,red),dot(218,271,24,red));
 case 'a2-3':return panel(red,dot(150,202,140,white),dot(150,202,115,red),dot(150,202,108,white),word('2',275,200));
 case 'a2-4':return panel(yellow,word('Loyer',90,109),word('€',353,302,blue));
 case 'a2-5':return panel(sky,dot(250,41,67,yellow),box(0,290,300,116,green),box(36,161,228,190,white),<path d="M0 164L150 40L300 164Z" fill={red}/>,box(74,204,62,69,blue),box(166,204,64,147,black));
 case 'a2-6':return panel(pink,box(20,25,260,345,red),box(146,25,8,345,black),dot(119,205,12,black),dot(181,205,12,black),box(31,370,23,36,black),box(246,370,23,36,black));
 case 'a2-7':return panel(blue,dot(150,207,144,yellow),box(0,208,300,198,blue),repeat(6,i=>box(0,209+21*i,300,17-i*3,yellow)),word('6:30',391,108,white));
 case 'a2-8':return panel(white,box(14,266,126,126,blue),dot(224,329,63,red),<path d="M10 250L78 111L146 250Z" fill={green}/>,box(162,122,123,128,yellow),dot(220,63,53,pink));
 case 'a2-9':return panel(red,box(21,46,258,319,white),box(47,20,19,57,black),box(234,20,19,57,black),word('Mëtt.',183,92),line('M28 202L276 94',red,12),word('Don.',324,104,blue));
 case 'a2-10':return panel(yellow,<path fill={blue} d="M-20 130L93 62Q150 128 207 62L320 130L281 216L246 197V376H54V197L19 216Z"/>,dot(150,232,54,white));
 case 'a2-11':return panel(black,word('S',85,84,sky),word('M',209,146,pink),word('L',393,233,yellow));
 case 'a2-12':return panel(white,dot(150,139,115,red),box(35,137,230,102,red),dot(101,143,12,black),dot(199,143,12,black),<path d="M35 171Q150 252 265 171V212A115 115 0 0 1 35 212Z"/>,line('M121 233Q150 255 179 233',white,7),box(0,0,300,77,black),box(0,344,300,62,blue));
 case 'a2-13':return panel(sky,dot(150,154,121,red),box(0,208,300,198,blue),repeat(5,i=>line('M-25 '+(227+i*41)+'q40 -27 80 0t80 0t80 0t80 0t80 0',white,9)));
 case 'a2-14':return panel(green,word('Sa',163,182,white),line('M0 202H300',black,9),word('So',366,182,yellow));
 case 'a2-15':return panel(blue,word('Jan.',395,132,white),line('M4 292 L261 34 M61 34H261V234',yellow,36));
 case 'a2-16':return panel(pink,repeat(3,i=><g transform={`translate(${i*102-1} ${[121,47,182][i]})`}>{box(0,0,99,406,[green,blue,red][i])}{repeat(8,j=>box(14+j%2*41,27+Math.floor(j/2)*68,29,44,white))}</g>));
 case 'a2-17':return panel(white,dot(150,156,141,red),dot(150,156,111,white),dot(81,172,46,black),dot(81,172,36,white),dot(219,172,46,black),dot(219,172,36,white),line('M81 172L109 115H189L219 172M109 115L99 92H77M189 115L179 78H208'),line('M57 63L243 249',red,23),word('Net!',391,111));
 case 'a2-18':return panel(green,line('M68 405V220Q68 157 136 157H262M151 44L265 157L151 270',white,32));
 case 'a2-19':return panel(yellow,<path d="M150 345L24 206C-52 90 91 18 150 122C209 18 352 90 276 206Z" fill={red}/>,line('M0 207H99L127 151L165 268L194 207H300',black,10));
 case 'a2-20':return panel(sky,box(103,14,94,332,white,47),dot(150,322,70,white),box(135,124,30,200,red,15),dot(150,322,45,red),repeat(7,i=>box(168,55+i*26,29,7,black)));
 case 'a2-21':return panel(white,box(0,130,300,146,green),box(77,53,146,300,green),word('Rx',240,107,white));
 case 'a2-22':return panel(blue,repeat(5,i=>box(i*61+5,203-[72,141,89,182,45][i],46,[144,282,178,364,90][i],i%2?yellow:white,23)));
 case 'a2-23':return panel(yellow,box(18,30,264,342,white),word('Annonce',103,55),repeat(6,i=>box(37,131+34*i,i%3===2?128:225,10,black)),line('M165 253L285 373',blue,24),dot(141,216,95,blue),dot(141,216,78,yellow),word('€',259,120));
 case 'a2-24':return panel(red,box(0,92,300,222,white),line('M-8 96L150 218L308 96M-8 310L109 191M308 310L191 191',black,8),dot(150,211,38,blue));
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
 default:return null;
 }
}
