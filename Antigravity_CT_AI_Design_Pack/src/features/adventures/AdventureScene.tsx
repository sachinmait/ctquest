import {ModelView} from '@/features/expedition/ModelView';
import {useId,type ReactNode} from 'react';
import {GameIcon} from '@/features/arcade/GameIcon';
import {MAP_ARRANGEMENTS} from './grade4';
import type {Adventure,Level} from './types';
const ink='#19334a',blue='#2387bc',green='#327855',rose='#cf6578';
const names=['Asha','Dev','Mira','Ravi','Ira','Kabir'];
const points=[[320,48],[165,132],[475,132],[96,226],[540,226],[230,226]];
const mapNames=['Park','School','Clinic','Market','Pond','Library','Bus stop','Home','Tree'];
const mapIcons=['tree','school','heart','bag','drop','book','car','home','sprout'];
const months=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const colours=['#d75168','#4c8bcb','#d75168','#4c8bcb','#e5a626','#e5a626'];
const box=(x:number,y:number,w:number,h:number,fill:string,stroke=ink,rx=12)=> <rect x={x} y={y} width={w} height={h} rx={rx} fill={fill} stroke={stroke} strokeWidth="2"/>;
const tx=(x:number,y:number,s:string,size=18,fill=ink)=> <text x={x} y={y} textAnchor="middle" fontSize={size} fontWeight="700" fill={fill}>{s}</text>;
const line=(x1:number,y1:number,x2:number,y2:number,color=ink,w=4)=> <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={color} strokeWidth={w} strokeLinecap="round"/>;
const ico=(x:number,y:number,name:string,size=48)=> <foreignObject x={x-size/2} y={y-size/2} width={size} height={size} aria-hidden="true"><div className="adventure-scene-icon"><GameIcon name={name} size={size-4}/></div></foreignObject>;
const card=(x:number,y:number,title:string,icon:string,fill='#fff8e4')=><g>{box(x-63,y-55,126,108,fill)}{ico(x,y-14,icon,48)}{tx(x,y+35,title,17)}</g>;
const circle=(x:number,y:number,r:number,fill:string,stroke=ink)=> <circle cx={x} cy={y} r={r} fill={fill} stroke={stroke} strokeWidth="2"/>;
const field=(title:string,content:ReactNode)=><g>{tx(320,25,title,17)}{content}</g>;
const labelGrid=(items:string[],icons:string[],cols=3)=>items.map((s,i)=>{const x=110+(i%cols)*210,y=55+Math.floor(i/cols)*83;return <g key={i}>{box(x-97,y-25,194,72,'#fffdf6')}{ico(x-58,y+10,icons[i]??'box',38)}{tx(x+15,y+16,s,17)}</g>;});
function baseScene(spec:Adventure,level:Level,a:number[],index:number,uid:string):{content:ReactNode;alt:string}{
 const val=(i:number)=>a[i]??0,opts=(i:number)=>level.controls[i]?.options[val(i)]??'';
 let content:ReactNode;let alt=level.controls.map((c,i)=>c.label+': '+opts(i)).join('; ');
 switch(level.scene){
 case 'family':{
 const path=a.map(i=>names[i]).join(' → ');
 content=<>{[[0,1],[0,2],[1,3],[3,5],[2,4]].map(([i,j])=><g key={i+'-'+j}>{line(points[i!]![0]!,points[i!]![1]!,points[j!]![0]!,points[j!]![1]!,'#76956b',6)}</g>)}{points.map(([x,y],i)=><g key={i}>{circle(x!,y!,34,a.includes(i)?'#fbe59d':'#e7f5e4')}{ico(x!,y!-4,'person',36)}{tx(x!,y!+48,names[i]!,15)}</g>)}</>;alt='Family connections: Asha linked to Dev and Mira; Dev linked to Ravi; Ravi linked to Kabir; Mira linked to Ira. Your path: '+path;break;}
 case 'mela':
 content=<>{box(65,48,510,216,'#ffefcb')}{box(65,48,510,40,'#e6854d')}{tx(320,74,'MELA STALL',20)}{card(190,175,opts(0)+' fruit','apple','#fff3cd')}{card(320,175,opts(1)+' cards','book','#fff8e4')}{card(460,175,'₹'+opts(2)+' back','bag','#e0f5e6')}</>;break;
 case 'calendar':
 content=months.map((m,i)=>{const x=72+(i%6)*99,y=72+Math.floor(i/6)*116,placed=a.map((a,j)=>a===i?j+1:null).filter(Boolean);return <g key={m}>{box(x-43,y-32,86,96,placed.length?'#ffe8a1':'#fffdf5')}{tx(x,y-9,m,17)}{placed.map((p,j)=><g key={p}>{circle(x-21+j*21,y+25,13,j%2?rose:green)}{tx(x-21+j*21,y+30,String(p),14,'white')}</g>)}</g>;});break;
 case 'plant':
 content=<>{box(130,205,380,76,'#d8b485')}{line(320,226,320,79,val(1)?green:'#946248',22)}{[[-50,24],[0,28],[50,20]].map(([dx,dy],i)=><g key={i}>{line(320,224,320+dx!,224+dy!,val(0)?blue:'#997d57',8)}</g>)}<ellipse cx="270" cy="105" rx="65" ry="26" transform="rotate(23 270 105)" fill={val(2)?'#64ac6f':'#b4a18b'} stroke={ink}/><ellipse cx="365" cy="78" rx="60" ry="24" transform="rotate(-25 365 78)" fill={val(2)?'#64ac6f':'#b4a18b'} stroke={ink}/>{ico(475,45,'sun',55)}{tx(150,70,'Leaves',18)}{line(185,73,245,94)}{tx(165,162,'Stem',18)}{line(200,165,300,165)}{tx(475,241,'Roots',18)}{line(430,240,365,251)}{val(0)===1&&<g className="adventure-pulse">{ico(320,183,'drop',30)}</g>}</>;break;
 case 'pollinator':
 content=<>{colours.map((f,i)=>{const x=110+i%3*210,y=88+Math.floor(i/3)*115;return <g key={i}>{line(x,y+34,x,y+58,green,8)}{[0,1,2,3,4].map(j=><circle key={j} cx={x+Math.cos(j*Math.PI*2/5)*25} cy={y+Math.sin(j*Math.PI*2/5)*25} r="17" fill={f} stroke="#5d3c4a"/>)}{circle(x,y,13,'#ffdf6c')}{tx(x,y+68,['Red A','Blue A','Red B','Blue B','Yellow A','Yellow B'][i]!,16)}{a.includes(i)&&ico(x+48,y-22,'bug',38)}</g>;})}</>;break;
 case 'habitat':
 content=<>{box(20,43,600,230,'#ddf3dc')}{val(0)===1&&<ellipse cx="180" cy="222" rx="125" ry="40" fill="#79c7e7" stroke={ink}/ >}{val(1)===1&&[0,1,2,3].map(i=><g key={i}>{ico(270+i*65,225,'flower',52)}</g>)}{val(2)===1&&<g>{box(495,130,25,104,'#b68b5f')}{circle(507,95,60,'#64a76b')}</g>}{ico(310,126,['paw','bird','butterfly'][index]!,80)}{tx(320,45,['Frog','Sparrow','Butterfly'][index]!,20)}</>;break;
 case 'water':{
 const supply=Number(level.context?.split(' ')[0]??0),left=Math.max(0,supply-val(0)-val(1)-val(2)-(val(3)?0:1));content=<>{box(248,37,144,97,'#d9f0f7')}{box(253,42+(1-left/supply)*87,134,Math.max(1,left/supply*87),'#5bbce9','none',5)}{tx(320,30,'Tank · '+supply+' L',18)}{line(320,134,320,169,blue,12)}{line(110,169,530,169,blue,12)}{[0,1,2].map((j)=><g key={j}>{line(110+j*210,169,110+j*210,208,val(j)?blue:'#9aabb1',12)}{circle(110+j*210,169,14,val(j)?green:'#d1d5db')}{ico(110+j*210,230,['home','leaf','school'][j]!,38)}{tx(110+j*210,280,opts(j),18)}</g>)}{ico(442,121,'drop',31)}{tx(511,122,val(3)?'Leak shut':'Leak open',16)}</>;break;}
 case 'farm':
 content=<>{card(110,132,'Harvest','sprout','#e0f5dd')}{line(180,132,230,132,green,6)}{card(320,132,opts(0),'car','#fff2c9')}{line(390,132,445,132,green,6)}{card(530,132,'Market','bag','#fbd9c5')}{tx(320,241,opts(1)+' · '+opts(2),19)}</>;break;
 case 'playground':
 content=field('Playground plan',<>{[0,1,2,3].map(i=>{const x=170+(i%2)*300,y=90+Math.floor(i/2)*118;const hazard=level.example[i]===1;return <g key={i}>{box(x-137,y-45,274,104,hazard?'#ffedda':'#e5f5e5')}{ico(x-88,y+5,['route','alert','door','recycle'][i]!,47)}{tx(x+30,y-9,['Path','Swing','Gate','Litter'][i]!,19)}{tx(x+30,y+17,hazard?'Problem here':'Safe',15)}{tx(x+30,y+41,val(i)?'Action chosen':'Unchanged',14)}</g>;})}</>);alt=(level.context??'')+' '+alt;break;
 case 'material':
 content=<>{card(175,115,opts(0),'flask','#e1efff')}{card(465,115,opts(1),'flask','#f8e7ff')}{circle(175,218,21,val(2)===0?green:'#b9d0d2')}{circle(465,218,21,val(2)===1?green:'#b9d0d2')}{tx(175,225,'A',20,'white')}{tx(465,225,'B',20,'white')}{tx(320,273,'Test water, bending and light',18)}</>;break;
 case 'pottery':{
 const h=(val(0)+1)*33+35,w=(val(1)+1)*22+25,m=(val(2)+1)*18+10,top=260-h;const d=`M ${320-m/2},${top} C ${320-m/2},${top+30} ${320-w},${top+45} ${320-w/1.5},${top+h*.68} Q ${320-w/1.5},260 ${320},260 Q ${320+w/1.5},260 ${320+w/1.5},${top+h*.68} C ${320+w},${top+45} ${320+m/2},${top+30} ${320+m/2},${top} Z`;content=<><defs><clipPath id={uid+"-pot-shape"}><path d={d}/></clipPath><linearGradient id={uid+"-clay"}><stop stopColor="#9b492e"/><stop offset=".5" stopColor="#e99b62"/><stop offset="1" stopColor="#aa5637"/></linearGradient></defs><ellipse cx="320" cy="265" rx="150" ry="14" fill="#9c7a68" opacity=".4"/><path d={d} fill={`url(#${uid}-clay)`} stroke={ink} strokeWidth="3"/><ellipse cx="320" cy={top} rx={m/2} ry="10" fill="#793d2b" stroke="#f0b483" strokeWidth="4"/><g clipPath={`url(#${uid}-pot-shape)`}>{val(3)===0?Array.from({length:11},(_,i)=><circle key={i} cx={220+i*20} cy={top+h*.55} r="5" fill="#fff0c1"/>):val(3)===1?<path d={`M 195,${top+h*.6} q 20,-20 40,0 t 40,0 t 40,0 t 40,0 t 40,0 t 40,0`} stroke="#fff0c1" strokeWidth="8" fill="none"/>:val(3)===2?Array.from({length:7},(_,i)=><ellipse key={i} cx={235+i*27} cy={top+h*.55} rx="9" ry="16" fill="#f8dfa0" transform={`rotate(25 ${235+i*27} ${top+h*.55})`}/>):null}</g>{line(490,top,490,260,ink,2)}{tx(540,(top+260)/2,'H '+(val(0)+1),18)}{tx(320,291,'Width '+(val(1)+1)+' · Opening '+(val(2)+1),18)}</>;break;}
 case 'repair':
 content=<>{card(110,125,level.title,'wrench','#e9e0fa')}{line(178,125,245,125,green,5)}{card(320,125,opts(0),'box','#fff1d7')}{line(389,125,450,125,green,5)}{card(530,125,opts(1),'wrench','#e0f4e1')}{ico(320,245,'recycle',48)}{tx(405,250,opts(2),20)}</>;break;
 case 'council':
 content=<>{[0,1,2].map(i=>{const x=110+i*210;return <g key={i}>{card(x,87,['Park','School','Library'][i]!,['tree','school','book'][i]!) }{Array.from({length:val(i)},(_,j)=><g key={j}>{circle(x-52+(j%3)*52,169+Math.floor(j/3)*47,16,'#f7d16d')}{tx(x-52+(j%3)*52,175+Math.floor(j/3)*47,'1',15)}</g>)}{tx(x,277,val(i)+' tokens',18)}</g>;})}</>;break;
 case 'map':{
 const pattern=MAP_ARRANGEMENTS[index]!;content=<>{pattern.map((p,i)=>{const x=110+i%3*210,y=52+Math.floor(i/3)*94;return <g key={i}>{box(x-95,y-43,190,87,'#dcefe1')}{ico(x-42,y-2,mapIcons[p]!,40)}{tx(x+25,y+4,mapNames[p]!,17)}</g>;})}</>;alt=pattern.map((p,i)=>['Top-left','Top-centre','Top-right','Middle-left','Centre','Middle-right','Bottom-left','Bottom-centre','Bottom-right'][i]+': '+mapNames[p]).join('; ');break;}
 case 'nature':{
 const counts=(level.context??'').split(',').map(Number);const things=counts.flatMap((n,i)=>Array.from({length:n},()=>['bird','butterfly','flower'][i]!));const order=[...things].sort((a,b)=>a.localeCompare(b));content=<>{box(20,24,600,251,'#d8efdc')}{order.map((name,i)=><g key={i}>{ico(85+(i%5)*115,70+Math.floor(i/5)*115,name,53)}</g>)}<ellipse cx="530" cy="249" rx="64" ry="16" fill="#6ec5e3"/></>;alt='Habitat observations, in scene order: '+order.join(', ');break;}
 case 'solar':
 content=<>{ico([320,100,540][Number(level.context)]!,49,'sun',74)}{box(55,185,530,90,'#bedfbc')}{Array.from({length:val(1)+1},(_,i)=>{const x=115+i*135;return <g key={i}>{box(x-50,176,100,75,'#f3d7ae')}{<polygon points={`${x-65},176 ${x},131 ${x+65},176`} fill="#8d6c50" stroke={ink}/>}<g transform={`rotate(${[0,-18,18][val(0)]} ${x} 161)`}>{box(x-46,144,92,34,'#265b8d')}{line(x,145,x,176,'#9dd9ed',2)}</g>{!val(2)&&<ellipse cx={x} cy="161" rx="56" ry="30" fill="#223844" opacity=".55"/>}</g>;})}{tx(320,291,opts(0)+' facing · '+opts(2)+' site',17)}</>;break;
 case 'food':
 content=<>{[0,1,2].map(i=><g key={i}>{card(110+i*210,125,opts(i),'apple',['#e2f1d9','#f9e5b3','#f5d5d5'][i])}{circle(110+i*210,230,25,'#fffdf4')}{tx(110+i*210,237,String(i+1),20)}</g>)}</>;break;
 case 'hygiene':
 content=<>{[0,1].map(i=>{const x=175+i*290;const zones=val(1)+1;return <g key={i}>{box(x-105,48,210,200,'#f9d9bc')}{ico(x,73,'hand',47)}{Array.from({length:4},(_,j)=><g key={j}>{box(x-90+j%2*94,104+Math.floor(j/2)*69,86,60,j<zones?'#bddfec':'#ffe9c7')}{tx(x-47+j%2*94,140+Math.floor(j/2)*69,'Zone '+(j+1),15)}</g>)}{tx(x,274,opts(i===0?0:2),18)}</g>;})}</>;break;
 case 'boat':{
 const w=160+val(0)*65,tilt=(val(2)-val(1))*5;content=<><rect x="0" y="202" width="640" height="98" fill="#98d7ed"/><path className="adventure-wave" d="M 0 212 Q 40 194 80 212 T 160 212 T 240 212 T 320 212 T 400 212 T 480 212 T 560 212 T 640 212" stroke="#429fc7" strokeWidth="6" fill="none"/><g transform={`rotate(${Math.max(-25,Math.min(25,tilt))} 320 201)`}><path d={`M ${320-w/2},172 L ${320+w/2},172 L ${320+w/2-42},243 L ${320-w/2+42},243 Z`} fill="#a76b42" stroke={ink} strokeWidth="4"/>{[0,1].map(i=>Array.from({length:val(i+1)},(_,j)=><g key={i+'-'+j}>{box(320+(i===0?-55:15)+(j%2)*26,145-Math.floor(j/2)*27,25,25,'#f2b84a',ink,3)}</g>))}</g>{tx(118,52,'Left '+val(1),22)}{tx(522,52,'Right '+val(2),22)}{tx(320,92,opts(0)+' hull',18)}</>;break;}
 case 'paper':
 content=<>{card(110,83,opts(0)+' old','recycle','#def1de')}{card(110,215,opts(1)+' new','leaf','#e8efbe')}{line(180,83,248,145,green,5)}{line(180,215,248,145,green,5)}{card(320,145,opts(2)+' water','drop','#d7edfa')}{line(390,145,460,145,green,5)}{card(530,145,'Sheets','book','#fff4cb')}</>;break;
 case 'terrain':
 content=<>{index===0?<polygon points="0,250 140,60 290,235 420,85 640,250" fill="#9ab5a5"/>:index===2?<path d="M0 225 Q 200 165 410 240 T640 230 L640 300 H0Z" fill="#86cae3"/>:<rect x="0" y="190" width="640" height="110" fill="#e4dca8"/>}{box(232,210-val(1)*15,176,23,'#b59765')}{box(255,116-val(1)*15,130,95,'#f5d9ab')}{val(0)===0?box(240,103-val(1)*15,160,19,'#aa6946'):val(0)===1?<polygon points={`240,${116-val(1)*15} 320,${65-val(1)*15} 400,${116-val(1)*15}`} fill="#bf7555" stroke={ink}/>:null}{box(300,159-val(1)*15,35,52,'#8a643e')}{ico(500,222,['car','route','drop'][val(2)]!,48)}{tx(320,281,opts(2),18)}</>;break;
 case 'sky':{
 const theta=val(0)*Math.PI/4,mx=365-140*Math.cos(theta),my=145+110*Math.sin(theta),rot=val(1)*Math.PI/2;content=<>{circle(70,145,45,'#f9c455')}{tx(70,210,'Sun',18)}{[0,1,2].map(i=><g key={i}>{line(130,100+i*45,180,100+i*45,'#e8b33c',3)}</g>)}<ellipse cx="365" cy="145" rx="140" ry="110" fill="none" stroke="#7a96ac" strokeDasharray="5 8" strokeWidth="2"/>{circle(365,145,63,'#35679b')}<path d="M365 82 A63 63 0 0 0 365 208Z" fill="#91d8f0"/>{circle(365-55*Math.cos(rot),145+55*Math.sin(rot),8,'#ffe36d')}{tx(365,154,'Earth',17,'white')}{circle(mx,my,23,'#52647a')}<path d={`M ${mx} ${my-23} A23 23 0 0 0 ${mx} ${my+23} Z`} fill="#f2ebcf"/>{tx(mx,my<65?my+45:my-32,'Moon',15)}{tx(320,289,'Sunlight travels left to right',17)}</>;break;}
 case 'town':
 content=labelGrid(a.map((_,i)=>opts(i)),a.map(x=>['square','home','route','school','tree','heart'][x]!),3);break;
 case 'garden':
 content=<>{[0,1,2,3].map(i=>{const x=170+i%2*300,y=85+Math.floor(i/2)*130;return <g key={i}>{box(x-135,y-52,270,102,'#e4c69e')}{ico(x-70,y, ['square','seed','leaf','sprout'][val(i)]!,55)}{tx(x+30,y-8,opts(i),20)}{tx(x+30,y+20,opts(i+4)+' water',17)}</g>;})}</>;break;
 case 'ramp':
 content=<>{[0,1].map(i=>{const x=40+i*320,h=(val(i*2)+1)*27;return <g key={i}>{line(x,245,x+240,245,ink,5)}<polygon points={`${x},245 ${x},${245-h} ${x+200},245`} fill={val(i*2+1)?'#9dcbe6':'#c8a47b'} stroke={ink} strokeWidth="3"/>{circle(x+24,235-h,16,'#ed8d66')}{tx(x+120,275,opts(i*2)+' · '+opts(i*2+1),18)}</g>;})}</>;break;
 case 'gears':{
 const sizes=[43,64,91],aSize=sizes[val(0)]!,bSize=sizes[val(1)]!;const gear=(x:number,s:number,teeth:number,colour:string)=><g>{circle(x,145,s,colour)}{Array.from({length:teeth},(_,i)=><rect key={i} x={x-5} y={145-s-7} height="16" width="10" rx="2" fill={colour} stroke={ink} transform={`rotate(${360*i/teeth} ${x} 145)`}/>)}{circle(x,145,14,'#fff7da')}{tx(x,150,String(teeth),15)}</g>;content=<>{gear(320-bSize,aSize,[8,12,24][val(0)]!,'#edb667')}{gear(320+aSize,bSize,[8,12,24][val(1)]!,'#75bbbe')}{tx(220,275,'Driving',19)}{tx(440,275,'Driven',19)}</>;break;}
 default:content=field(spec.title,labelGrid(a.map((_,i)=>opts(i)),level.controls.map(c=>c.icon)));
 }
 return {content,alt};
}
export function AdventureScene({spec,level,values,index=0,compact=false,onChange}:{spec:Adventure;level:Level;values:number[];index?:number;compact?:boolean;onChange?:(i:number,n:number)=>void}){
 const uid=useId();
 if(level.model)return <ModelView model={level.model} values={values} compact={compact} onChange={onChange}/>;
 const {content,alt}=baseScene(spec,level,values,index,uid);
 return <svg className="adventure-scene" role="img" aria-label={alt} viewBox="0 0 640 300" xmlns="http://www.w3.org/2000/svg"><rect width="640" height="300" rx="18" fill="#f7f5eb"/>{content}</svg>;
}
