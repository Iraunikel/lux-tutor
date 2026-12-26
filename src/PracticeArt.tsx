import type {ReactNode} from 'react';
const ink='#141414',cream='#f5f0e2',red='#ff4228',blue='#193cdb',pink='#ff93c4',sky='#9ed6fa',yellow='#ffda13',green='#007948';
const rect=(x:number,y:number,w:number,h:number,fill:string,r=0)=><rect {...{x,y,fill}} width={w} height={h} rx={r}/>;
const dot=(cx:number,cy:number,r:number,fill:string)=><circle {...{cx,cy,r,fill}}/>;
const path=(d:string,fill:string)=><path {...{d,fill}}/>;
const line=(d:string,stroke=ink,strokeWidth=9)=><path {...{d,stroke,strokeWidth}} fill="none"/>;
const repeat=(n:number,fn:(i:number)=>ReactNode)=>Array.from({length:n},(_,i)=><g key={i}>{fn(i)}</g>);
const words=(s:string,y:number,size:number,color=ink)=><text x="160" fill={color} fontSize={size} fontFamily="Helvetica Neue,Arial,sans-serif" letterSpacing={-size*.055} fontWeight="bold" textAnchor="middle" {...{y}}>{s}</text>;
const flower=<>{repeat(12,i=><ellipse cy="-57" rx="18" ry="46" transform={`rotate(${i*30})`} fill={cream}/>)}{dot(0,0,39,yellow)}{dot(0,0,15,ink)}</>;
const apple=<>{path('M0 -48Q-80 -85 -74 0Q-65 86 0 63Q65 86 74 0Q80 -85 0 -48',red)}{line('M0 -41L-8 -87',ink,12)}{path('M0 -49Q8 -98 68 -93Q56 -44 0 -49',green)}</>;
const home=<>{rect(-62,-20,124,111,cream)}{path('M-80 -20L0 -90L80 -20',red)}{rect(-15,27,30,64,ink)}{rect(-50,-6,25,26,blue)}{rect(24,-6,25,26,blue)}</>;
const book=<>{path('M160 66Q101 23 30 46V195Q100 178 160 219Q220 178 290 195V46Q219 23 160 66',cream)}{line('M160 66V218',ink,6)}{repeat(5,i=><g transform={`translate(0 ${i*21})`}>{line('M49 73Q101 66 138 88M182 88Q220 66 271 73',ink,5)}</g>)}</>;
const bench=<>{line('M-65 -47V51M65 -47V51',ink,12)}{rect(-90,-45,180,35,yellow)}{rect(-99,1,198,16,yellow)}</>;
const pine=<>{rect(-6,40,12,39,ink)}{path('M0 -95L-45 -23H-27L-62 24H-42L-78 66H78L42 24H62L27 -23H45Z',green)}</>;
const cup=<>{line('M214 111H247C281 111 282 177 218 177',cream,17)}{path('M61 95H231V149A85 68 0 0 1 61 149Z',cream)}{rect(39,211,233,10,ink)}</>;
const frame=(bg:string,...art:ReactNode[])=><>{rect(0,0,320,240,bg)}{repeat(art.length,i=>art[i])}</>;
const shift=(x:number,y:number,scale:number,node:ReactNode)=><g transform={`translate(${x} ${y}) scale(${scale})`}>{node}</g>;
function drawing(id:string,label:string){
 if(id.startsWith('#'))return frame(cream,dot(160,120,101,ink),dot(160,120,96,id));
 switch(id){
 case 'finish':return frame(blue,shift(160,120,1.08,flower),dot(160,120,68,yellow));
 case 'cover':return frame(sky,shift(160,135,1.22,apple));
 case 'gap':return frame(yellow,words('Wéi',96,112),rect(22,186,157,12,ink),<text x="185" y="200" fontWeight="bold" fontFamily="Arial" fontSize="126" fill={blue}>?</text>);
 case 'order':return frame(pink,repeat(3,i=><g transform={`translate(0 ${i*69}) rotate(${[-5,4,-3][i]} 160 50)`}>{rect([18,94,42][i],18,[190,212,162][i],65,[ink,blue,cream][i])}<text x={[29,104,57][i]} y="70" fontWeight="bold" fontFamily="Arial" fontSize="57" letterSpacing="-3" fill={i===2?ink:cream}>{['ech','léieren','elo'][i]}</text></g>));
 case 'sound':return frame(blue,repeat(17,i=>{const h=[15,42,76,45,103,156,194,88,41,97,153,119,76,35,62,29,12][i];return rect(10+i*18,120-h/2,12,h,i===6?yellow:cream,6)}));
 case 'number':return frame(blue,words(label,167,Math.min(143,475/label.length),cream));
 case 'hello':case 'bye':case 'talk':return frame(id==='hello'?green:blue,
  <g transform={id==='bye'?'translate(320 0) scale(-1 1)':''}>{dot(63,246,117,pink)}{dot(85,109,78,yellow)}{path('M6 105A79 79 0 0 1 161 85L112 57Q92 90 6 105',ink)}{dot(88,105,6,ink)}{dot(131,105,6,ink)}{line('M93 130Q112 155 134 130',ink,6)}
  {id==='talk'?<>{path('M181 40H305V111H222L186 140V111H181Z',cream)}{repeat(3,i=>dot(211+i*31,76,7,ink))}</>:<g transform="rotate(15 236 139)">{rect(205,145,67,113,pink)}{rect(194,93,85,79,yellow,38)}{repeat(4,i=>rect(194+i*22, [62,39,48,66][i],19,87,yellow,10))}{line('M217 151L165 99',yellow,21)}{line('M156 68L136 52M170 48L158 19',cream,6)}</g>}</g>);
 case 'sunrise':case 'sunset':case 'noon':case 'summer':return frame(id==='sunset'?pink:sky,
  <g transform={`translate(160 ${id==='noon'?122:172})`}>{repeat(12,i=><g transform={`rotate(${i*30})`}>{line('M0 -78V-114',id==='sunset'?red:yellow,10)}</g>)}{dot(0,0,68,id==='sunset'?red:yellow)}</g>,
  id==='noon'?null:<>{rect(0,165,320,75,blue)}{repeat(3,i=>rect(112+i*12,178+i*17,96-i*24,7,cream))}{id!=='summer'&&<g transform={id==='sunset'?'translate(0 147) scale(1 -1)':''}>{line('M40 118V39M17 63L40 39L63 63',ink,8)}</g>}</>);
 case 'moon':case 'tomorrow':return frame(blue,dot(152,121,96,cream),dot(201,77,83,blue),repeat(5,i=>shift([48,199,258,283,85][i],[48,80,40,168,211][i],i===1?1.2:.67,path('M0 -26L6 -6L24 0L6 6L0 26L-6 6L-24 0L-6 -6Z',yellow))),id==='tomorrow'&&line('M95 143H231M193 105L231 143L193 181',red,12));
 case 'happy':case 'sad':case 'okay':case 'head':case 'hair':return frame(id==='sad'?sky:green,id==='hair'&&rect(56,99,208,141,ink),dot(160,120,99,yellow),dot(125,104,9,ink),dot(195,104,9,ink),line(id==='sad'?'M114 177Q160 116 206 177':id==='okay'?'M115 154H205':'M114 144Q160 205 206 144'),id==='hair'&&path('M56 100A104 93 0 0 1 264 100L207 59Q161 99 56 100',ink));
 case 'flower':return frame(green,shift(160,120,1,flower));
 case 'leaf':return frame(cream,line('M55 231L232 54',ink,9),path('M74 205Q45 41 259 19Q263 222 74 205',red),line('M74 205L218 61M121 158V95M160 119H220',ink,6));
 case 'winter':return frame(blue,repeat(6,i=><g transform={`rotate(${i*60} 160 120)`}>{line('M160 120V9M128 35L160 65L192 35',cream,10)}</g>));
 case 'tree':return frame(pink,shift(160,135,1.25,pine),dot(160,22,17,yellow),dot(147,93,10,red),dot(188,144,12,yellow),dot(115,183,12,red));
 case 'rain':return frame(sky,repeat(6,i=>line(`M${76+i*37} 136l-31 75`,blue,10)),dot(162,86,62,cream),dot(86,103,42,cream),dot(231,100,45,cream),rect(85,91,145,54,cream));
 case 'flag':return frame(cream,rect(30,18,8,207,ink),rect(38,22,245,48,red),rect(38,70,245,48,'white'),rect(38,118,245,48,'#00a4de'));
 case 'phone':return frame(pink,rect(98,10,124,220,ink,18),rect(106,25,108,181,cream,6),dot(160,218,6,cream),repeat(9,i=>dot(130+(i%3)*30,83+Math.floor(i/3)*31,10,blue)));
 case 'book':return frame(red,book);
 case 'books':return frame(sky,repeat(4,i=><g transform={`translate(${[41,60,35,58][i]} ${22+i*50})`}>{rect(0,0,210,49,[green,yellow,red,ink][i],10)}{rect(20,8,190,33,cream)}</g>));
 case 'paper':case 'copy':case 'pencil':return frame(id==='pencil'?yellow:blue,id==='copy'&&rect(50,21,159,182,sky),<g transform="rotate(-8 160 120)">{rect(82,25,156,190,cream)}{repeat(4,i=>rect(105,60+i*26,110,5,ink))}</g>,id==='pencil'&&<g transform="rotate(35 224 129)">{rect(199,14,41,158,red)}{path('M199 172H240L219 217Z',ink)}{rect(199,3,41,24,pink)}</g>);
 case 'bike':return frame(yellow,repeat(2,i=><g>{dot(77+i*166,157,62,ink)}{dot(77+i*166,157,52,cream)}</g>),line('M77 157L121 79H212L153 157H77M153 157L110 52M243 157L198 38H238',blue,10),rect(78,39,61,14,ink),dot(153,157,12,ink));
 case 'train':case 'bus':case 'car':return frame(id==='train'?green:sky,id==='train'&&line('M73 240L148 120M247 240L172 120',ink,12),
  id==='car'?path('M46 127L87 58H208L260 127Z',red):rect(18,45,284,136,id==='bus'?yellow:cream,21),
  id==='car'?path('M79 111L103 72H190L225 111Z',ink):repeat(id==='bus'?5:2,i=>rect(31+i*(id==='bus'?53:132),62,id==='bus'?45:125,62,ink,6)),
  rect(18,119,284,65,id==='car'?red:id==='bus'?yellow:cream,12),repeat(2,i=><g>{dot(77+166*i,177,30,ink)}{dot(77+166*i,177,13,id==='train'?yellow:cream)}</g>),id==='train'&&rect(18,131,284,13,blue));
 case 'coffee':case 'tea':return frame(id==='coffee'?red:green,cup,repeat(3,i=>line(`M${106+i*38} 76q-17 -13 0 -28t0 -29`,cream,7)),id==='tea'?<>{line('M168 97V142',ink,3)}{rect(151,140,34,32,yellow)}</>:<ellipse cx="146" cy="99" rx="82" ry="10" fill="#502515"/>);
 case 'bread':case 'bakery':return frame(id==='bakery'?cream:blue,<g transform="rotate(-25 160 120)">{rect(23,70,274,105,'#f59624',55)}{repeat(4,i=>line(`M${81+i*48} 73l25 55`,yellow,19))}</g>,id==='bakery'&&repeat(8,i=>rect(i*40,0,40,52,i%2?pink:red,12)));
 case 'cheese':return frame(red,path('M38 115L225 30L285 100V190H38Z',yellow),path('M38 115L225 30L285 100Z',cream),dot(94,147,20,'#fb8411'),dot(210,133,24,'#fb8411'),dot(171,174,11,'#fb8411'));
 case 'butter':return frame(blue,rect(21,166,278,23,cream,10),rect(57,92,206,75,yellow),path('M57 92L81 59H281L263 92Z','#fff2a1'));
 case 'apples':return frame(sky,shift(98,136,.86,apple),shift(226,136,.86,apple));
 case 'milk':case 'water':case 'oil':case 'bottle':return frame(id==='water'?blue:id==='milk'?sky:pink,path('M132 28H188V67Q219 89 219 113V213H101V113Q101 89 132 67Z',id==='oil'?green:cream),rect(127,18,66,21,ink),rect(101,123,118,63,id==='oil'?yellow:id==='water'?sky:id==='milk'?blue:green),id==='water'&&path('M160 129Q124 177 160 179Q196 177 160 129',blue));
 case 'table':return frame(yellow,rect(29,72,262,29,red),rect(45,101,23,108,ink),rect(252,101,23,108,ink));
 case 'jacket':return frame(sky,path('M114 22H206L273 58V195H222V223H98V195H47V58Z',blue),path('M114 22L160 93L206 22Z',cream),line('M160 94V222M98 94V196M222 94V196',ink,6),repeat(3,i=>dot(175,117+i*33,6,yellow)));
 case 'park':return frame(sky,line('M42 216L94 35H228L280 216',red,15),line('M123 39V158M197 39V158',ink,5),rect(107,155,106,17,yellow));
 case 'bench':return frame(green,shift(160,128,1.35,bench));
 case 'benches':return frame(green,shift(100,72,.88,bench),shift(218,175,.88,bench));
 case 'windows':return frame(red,repeat(2,i=><g transform={`translate(${26+i*148} 39)`}>{rect(0,0,120,165,cream)}{rect(10,10,100,145,sky)}{line('M60 10V155M10 80H110',cream,9)}</g>));
 case 'balcony':return frame(cream,rect(91,16,138,209,sky),line('M160 16V220M40 122H280M37 213H283',ink,11),repeat(9,i=>rect(48+i*27,124,6,89,ink)));
 case 'pharmacy':return frame(cream,path('M124 15H196V84H265V156H196V225H124V156H55V84H124Z',green));
 case 'forest':return frame(sky,shift(81,145,.98,pine),shift(236,145,.98,pine),shift(160,120,1.22,pine));
 case 'garden':return frame(sky,rect(0,162,320,78,green),repeat(3,i=><g transform={`translate(${61+i*98} ${98-i%2*34})`}>{rect(-4,0,8,109,ink)}{shift(0,0,.49,flower)}</g>));
 case 'house':case 'school':return frame(sky,shift(160,120,1.2,home),id==='school'&&<>{dot(160,80,23,cream)}{line('M160 64V80L171 85',ink,5)}</>);
 case 'village':return frame(sky,rect(0,145,320,95,green),shift(71,97,.77,home),shift(241,83,.77,home),shift(160,144,1,home));
 case 'clock':return frame(red,dot(160,120,105,cream),repeat(12,i=><g transform={`rotate(${i*30} 160 120)`}>{rect(155,24,10,18,ink)}</g>),line('M160 51V120L219 149'));
 case 'music':return frame(pink,path('M80 55L240 20V154H225V69L95 96V181H80Z',ink),dot(61,181,34,ink),dot(206,154,34,ink));
 default:return frame(blue,shift(160,120,1.07,flower));
 }
}
export function PracticeArt({art,label=''}:{art:string;label?:string}){
 return <svg className="practice-art" viewBox="0 0 320 240" aria-hidden="true" focusable="false">{drawing(art,label)}</svg>
}
