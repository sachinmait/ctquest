import type {Level} from '@/features/adventures/types';
import {MAP_ARRANGEMENTS} from '@/features/adventures/grade4';
import {pathMetrics} from '@/features/expedition/models';
import {scene,type Model} from './models';
type Scene=ReturnType<typeof scene>;
const colours=['#f0b760','#74bccc','#f39b8a','#80c69b','#b6a0e4','#d9bf80'];
const ink='#2c4f62',green='#4fa46b',water='#42a7d6',sand='#e9d0a5',cream='#fff0d1';
const rotate=(s:Scene,r:[number,number,number])=>{s.model.objects.at(-1)!.rotation=r;};
const action=(i:number)=>'control:'+i;
const label=(s:Scene,x:number,z:number,text:string,a?:string)=>s.label(text,x,.55,z,1.9,a);
function tree(s:Scene,x:number,z:number,a?:string,h=1){s.add('cylinder',x,h*.42,z,.21,h*.84,.21,'#9a7050',a);s.add('sphere',x,h*.93,z,h*.85,h*.85,h*.85,green,a);}
function flower(s:Scene,x:number,z:number,c:string,a?:string){s.add('cylinder',x,.35,z,.08,.7,.08,green,a);for(let i=0;i<5;i++){const t=i*2*Math.PI/5;s.add('sphere',x+Math.cos(t)*.23,.74,z+Math.sin(t)*.23,.33,.23,.33,c,a);}s.add('sphere',x,.8,z,.31,.21,.31,'#f4cb4d',a);}
function home(s:Scene,x:number,z:number,a?:string,c='#f3d2a7',y=0){s.box(x,.47+y,z,1.15,.94,.98,c,a);s.add('wedge',x,1.12+y,z,1.42,.42,1.16,'#a9624d',a);s.box(x,.34+y,z+.5,.29,.62,.07,ink,a);s.box(x+.34,.62+y,z+.5,.24,.23,.06,'#7fc5e5',a);}
function link(s:Scene,ax:number,az:number,bx:number,bz:number,c:string,w=.16,y=.08){const dx=bx-ax,dz=bz-az;s.box((ax+bx)/2,y,(az+bz)/2,w,.11,Math.hypot(dx,dz),c);rotate(s,[0,Math.atan2(dx,dz),0]);}
function waterTank(s:Scene,x:number,z:number,ratio:number){s.add('cylinder',x,1.1,z,1.65,2.1,1.65,'#82bad1',undefined,.34);if(ratio>0)s.add('cylinder',x,ratio*.95+.12,z,1.48,Math.max(.02,ratio*1.9),1.48,water);s.add('cylinder',x,.07,z,1.82,.14,1.82,ink);}
function tile(s:Scene,x:number,z:number,c:string,a?:string){s.box(x,.08,z,1.5,.16,1.5,c,a);}
function itemStack(s:Scene,x:number,z:number,n:number,c:string,a?:string){for(let j=0;j<Math.min(n,25);j++)s.box(x+(j%3-1)*.35,.24+Math.floor(j/6)*.32,z+(Math.floor(j/3)%2-.5)*.36,.31,.3,.31,c,a);}
function controlLabel(level:Level,v:number[],i:number){return level.controls[i]!.label+': '+level.controls[i]!.options[v[i]!]!;}
/** Only cycle controls whose option indices exist; no derived answers or completion state. */
export function environmentAction(level:Level,v:number[],id:string):[number,number]|null{
 const [k,raw]=id.split(':'),i=Number(raw);if(k!=='control'||!Number.isInteger(i)||i<0||i>=level.controls.length)return null;
 return [i,(v[i]!+1)%level.controls[i]!.options.length];
}
export function environmentModel(level:Level,v:number[],index=0):Model|null{
 const options=v.map((_,i)=>controlLabel(level,v,i)),summary=options.join(' · ');
 const m=level.model;
 if(m?.kind==='budget'){
  const used=v.reduce((n,x,i)=>n+x*m.items[i]!.cost,0),s=scene(Math.max(8,m.items.length*2.2),5,'Used '+used+' of '+m.limit+' '+m.unit+' · Reserve '+m.reserve+'. Tap a tray to change its quantity.',true);
  s.model.theme='workshop';m.items.forEach((it,i)=>{const x=(i-(m.items.length-1)/2)*2.05,a=action(i);s.box(x,.09,0,1.9,.18,2.05,cream,a);itemStack(s,x,0,v[i]!,colours[i%6]!,a);s.label(it.label,x,.5,-1.52,1.9,a);s.label(v[i]+' × '+it.cost,x,.5,1.52,1.8,a);});
  s.label('Left '+(m.limit-used)+' '+m.unit,0,.8,-2.3,2.5);return s.model;
 }
 if(m?.kind==='map'){
  const route=pathMetrics(m,v),s=scene(10,6,'Route: '+route.route.map(i=>m.nodes[i]).join(' → ')+' · '+(route.broken?'Missing connection':route.distance+' units'),true);
  s.model.theme='garden';
  const pos=[[-4,0],[-1.8,-1.6],[-1.8,1.5],[.9,0],[3.8,0],[.9,2]];
  m.edges.forEach(([a,b,n])=>{const p=pos[a]!,q=pos[b]!,selected=route.route.some((x,i)=>i>0&&((x===a&&route.route[i-1]===b)||(x===b&&route.route[i-1]===a)));link(s,p[0]!,p[1]!,q[0]!,q[1]!,selected?'#19734f':'#b6b9af',selected?.27:.11);s.label(String(n),(p[0]!+q[0]!)/2,.33,(p[1]!+q[1]!)/2,.62);});
  m.nodes.forEach((name,i)=>{const [x,z]=pos[i]!,c=i===m.start?'#f8cc63':i===m.end?'#7ed7a6':cream;s.add('cylinder',x!,.12,z!,.83,.24,.83,c);s.add('cylinder',x!,.43,z!,.56,.54,.56,colours[i%6]!);s.label(name,x!,.91,z!,1.56);});return s.model;
 }
 if(m?.kind==='pattern'){
  const s=scene(m.size*2+3,m.size+2,'Tap a tile in your design to cycle its colour.',true);s.model.theme='workshop';
  const palette:Record<string,string>={Blue:'#86c6f3',Gold:'#f7cf64',Green:'#9cdaa7',Red:'#f7a4a3',Indigo:'#a4a9ef',Cream:'#f5e9c9',Rust:'#eca48a',Day:'#f7cf64',Night:'#b4c0e8',Twilight:'#e1b9df'};
  for(const [j,data] of [m.seed,v].entries()){const offset=(j?1:-1)*(m.size+1)/2;data.forEach((n,i)=>s.box(offset+i%m.size-(m.size-1)/2,.12,Math.floor(i/m.size)-(m.size-1)/2,.9,.24,.9,palette[m.palette[n]!]??cream,j?action(i):undefined));s.label(j?'Your design':'Sample',offset,.5,-m.size/2-.75,2);}
  return s.model;
 }
 if(m)return null; // Reading charts, evidence cards and model-training comparisons benefit from 2D.
 const s=scene(9,6,summary);s.model.theme='garden';
 switch(level.scene){
  case'plant':{
   s.model.status='Tap roots, stem or leaves to change their condition. '+summary;
   s.box(0,.4,0,3.4,.8,2.4,sand,action(0));s.box(0,.82,0,3.25,.09,2.25,'#bb9561',action(0));for(const x of [-.65,0,.65]){link(s,0,0,x,1,v[0]?water:'#94664d',.19,.92);}
   s.add('cylinder',0,1.65,0,.34,1.65,.34,v[1]?green:'#926745',action(1));if(v[0]&&v[1])s.add('cylinder',0,1.65,0,.16,1.6,.16,water,action(1));
   for(const x of [-.65,.65]){s.add('sphere',x,2.4,0,1.3,.33,.78,v[2]?green:'#bea886',action(2));rotate(s,[0,0,x*.4]);}
   s.label(options[0]!,0,.65,1.6,2.5,action(0));s.label(options[1]!,1.8,1.7,0,2.5,action(1));s.label(options[2]!,0,3.02,0,2.5,action(2));break;
  }
  case'habitat':{
   s.model.status='Tap a habitat plot to add or remove its feature. '+summary;
   for(let i=0;i<3;i++){const x=(i-1)*2.65,a=action(i);tile(s,x,0,'#bad7a8',a);if(v[i]){if(i===0)s.add('cylinder',x,.18,0,1.35,.14,1.35,'#6bbfe8',a);if(i===1)for(const z of [-.35,.35])flower(s,x,z,'#e9a9c8',a);if(i===2)tree(s,x,0,a,1.5);}label(s,x,1.5,options[i]!,a);}
   s.label(['Frog habitat','Sparrow habitat','Butterfly habitat'][index]??'Habitat',0,.7,-2,3);break;
  }
  case'pollinator':{
   s.model.status='Inspect the garden and selected flower route. '+summary;
   const names=['Red A','Blue A','Red B','Blue B','Yellow A','Yellow B'],c=['#e56d73','#63a2d8','#e56d73','#63a2d8','#f3c255','#f3c255'];
   const pos=names.map((_,i)=>[(i%3-1)*2.4,Math.floor(i/3)*2-1] as const);
   pos.forEach(([x,z],i)=>{flower(s,x,z,c[i]!);s.label(names[i]!,x,1.27,z,1.6);});
   v.forEach((n,i)=>{if(n>=6)return;const p=pos[n]!;s.add('sphere',p[0],1.15,p[1]+.44,.36,.28,.36,'#f7c748');s.label(String(i+1),p[0]-.3+i*.23,1.7,p[1]+.5,.46);if(i>0&&v[i-1]!<6){const q=pos[v[i-1]!]!;link(s,q[0],q[1],p[0],p[1],'#cc963c',.12,.13);}});break;
  }
  case'water':{
   const capacity=Number(level.context?.split(' ')[0]??1),used=v[0]!+v[1]!+v[2]!+(v[3]?0:1);
   s.model.theme='water';s.model.status='Tank '+Math.max(0,capacity-used)+' / '+capacity+' L · '+(used>capacity?'Requested more than available. ':'')+'Tap valves to change amounts.';
   waterTank(s,0,-1.5,Math.max(0,capacity-used)/capacity);link(s,0,-1.5,0,0,ink,.15,.22);
   for(let i=0;i<3;i++){const x=(i-1)*2.55,a=action(i);link(s,0,0,x,1,v[i]?water:'#829ba0',.18,.15);s.add('cylinder',x,.32,.6,.58,.28,.58,v[i]?water:cream,a);if(i===1)flower(s,x,1.45,green,a);else home(s,x,1.45,a,i===0?'#ffd4a0':'#b8cbe9');s.label(options[i]!,x,1.65,1.45,2.1,a);}
   s.add('cylinder',2.5,.36,-1.4,.71,.38,.71,v[3]?green:'#e88f6c',action(3));s.label(options[3]!,2.5,.88,-1.4,2.3,action(3));break;
  }
  case'boat':{
   s.model.theme='water';s.model.status='Tap the hull or either cargo tray to change your setup. '+summary;
   const w=1.65+v[0]!*.52;const delta=v[2]!-v[1]!,tilt=Math.max(-.28,Math.min(.28,-delta*.085));
   const place=(x:number,y:number,z:number,w:number,h:number,d:number,c:string,a:string)=>{s.box(x*Math.cos(tilt)-y*Math.sin(tilt),.55+x*Math.sin(tilt)+y*Math.cos(tilt),z,w,h,d,c,a);rotate(s,[0,0,tilt]);};
   place(0,0,0,w,.34,3.25,'#a26c47',action(0));place(0,.23,0,w*.8,.12,2.9,'#f0ca8b',action(0));
   for(let i=0;i<2;i++){const x=(i-.5)*w*.48,a=action(i+1);place(x,.35,0,w*.44,.1,2.7,'#e8dfba',a);for(let j=0;j<v[i+1]!;j++)place(x,.59+Math.floor(j/3)*.43,(j%3-1)*.67,.43,.43,.5,'#edb456',a);s.label(options[i+1]!,x,.65,2.05,1.85,a);}
   s.label(options[0]!,0,.88,-2.1,2.5,action(0));break;
  }
  case'solar':{
   s.model.status='Tap panels to cycle direction; use the controls to add panels and shade. '+summary;
   const sun=Number(level.context??0),sx=[0,-3.5,3.5][sun]??0;s.add('sphere',sx,3.2,-2.2,.75,.75,.75,'#ffc949');s.label('Sun',sx,3.85,-2.2,1);
   for(let i=0;i<v[1]!+1;i++){const x=(i-v[1]!/2)*1.85;home(s,x,.5,action(0));s.box(x,1.46,.45,1.37,.12,.94,'#246498',action(0));rotate(s,[0,0,[0,-.45,.45][v[0]!]!]);if(!v[2])tree(s,x+.55,-.45,action(2),1.8);}
   s.label(options[0]!,0,.75,2.2,2.7,action(0));break;
  }
  case'terrain':{
   s.model.theme=index===2?'water':'garden';s.model.status='Tap roof, ground or transport to change the settlement. '+summary;
   const h=.2+v[1]!*.33;s.box(-.65,h/2,0,3.5,h,3.4,sand,action(1));home(s,-.65,0,action(1),'#f7ddbd',h);
   // Replace the generic house roof with the selected roof shape.
   const roof=s.model.objects.find((o,i)=>i>0&&o.kind==='wedge')!;roof.action=action(0);if(v[0]===0){roof.kind='box';roof.h=.13;}else if(v[0]===2)roof.opacity=0;
   const a=action(2);s.box(2.25,.13,0,1.3,.25,3.2,v[2]===2?water:'#a7a198',a);if(v[2]===2)s.box(2.25,.38,0,.8,.36,1.35,'#bd7e4c',a);else for(let j=0;j<4;j++)s.box(2.25,.28,j*.68-1,.25,.04,.28,cream,a);
   s.label(options[0]!,0,2.2,0,2.9,action(0));s.label(options[1]!,-.65,.4,2.1,2.7,action(1));s.label(options[2]!,2.25,.6,2.1,2.7,a);break;
  }
  case'map':case'town':{
   s.model.width=7;s.model.depth=7;s.model.flat=true;s.model.status=level.scene==='town'?'Tap any lot to cycle its building or road.':'Turn the model or look straight down to match the map positions.';
   const map=level.scene==='map';const vals=map?MAP_ARRANGEMENTS[index]!:v;
   const mapNames=['Park','School','Clinic','Market','Pond','Library','Bus stop','Home','Tree'];
   vals.forEach((n,i)=>{const x=(i%3-1)*1.85,z=(Math.floor(i/3)-1)*1.85,a=map?undefined:action(i),name=map?mapNames[n]!:level.controls[i]!.options[n]!;tile(s,x,z,'#a8d1a5',a);
    if(['Park','Tree'].includes(name))tree(s,x,z,a,1.25);else if(name==='Pond')s.add('cylinder',x,.16,z,1.2,.14,1.2,water,a);else if(name==='Road'||name==='Bus stop')s.box(x,.15,z,1,.1,1.45,'#757f87',a);else if(name!=='Empty')home(s,x,z,a,colours[n%6]!);s.label(name,x,1.57,z,1.5,a);});break;
  }
  case'garden':{
   s.model.width=7;s.model.depth=6;s.model.status='Tap a planting bed to change its crop. '+summary;
   for(let i=0;i<4;i++){const x=(i%2-.5)*2.6,z=(Math.floor(i/2)-.5)*2.3,a=action(i);s.box(x,.16,z,2.2,.32,1.75,'#b28d63',a);if(v[i])for(let j=0;j<3;j++)flower(s,x+(j-1)*.52,z,['#f1ce63','#80b88b','#9cc06c'][v[i]!-1]!,a);s.label(options[i]!,x,1.3,z,2.1,a);s.label(options[i+4]!,x,.6,z+.9,2.1,action(i+4));}break;
  }
  case'ramp':{
   s.model.theme='workshop';s.model.status='Tap either ramp to change height. Use the surface controls for your fair test.';
   for(let i=0;i<2;i++){const z=(i-.5)*2.45,h=.35+(v[i*2]!+1)*.26,a=action(i*2);s.add('wedge',0,h/2,z,3.8,h,1.4,v[i*2+1]?'#85bcd9':'#caa77a',a);s.add('sphere',-1.65,h+.25,z,.45,.45,.45,'#ed8861',a);s.label(options[i*2]!,0,h+.55,z,2.8,a);s.label(options[i*2+1]!,1.75,.48,z,2.6,action(i*2+1));}break;
  }
  case'gears':{
   s.model.theme='workshop';s.model.flat=true;s.model.status='Tap a gear to change its size. The marked teeth show the final position for your chosen turns.';
   const teeth=[8,12,24],r=[.65,.95,1.6],ta=teeth[v[0]!]!,tb=teeth[v[1]!]!,turn=v[2]!+1;
   for(let i=0;i<2;i++){const n=teeth[v[i]!]!,radius=r[v[i]!]!,x=i?r[v[0]!]!:-r[v[1]!]!,phase=i?-turn*ta/tb*2*Math.PI:turn*2*Math.PI,a=action(i);s.add('cylinder',x,.25,0,2*radius,.42,2*radius,colours[i]!,a);for(let j=0;j<n;j++){const t=j*2*Math.PI/n+phase;s.box(x+Math.sin(t)*(radius+.04),.25,Math.cos(t)*(radius+.04),.22,.43,.25,j===0?'#265564':colours[i]!,a);rotate(s,[0,t,0]);}s.add('cylinder',x,.5,0,.31,.18,.31,ink,a);s.label(n+' teeth',x,.83,0,1.65,a);}
   s.label('Driving turns '+turn,0,.55,2.35,2.5,action(2));break;
  }
  default:return null;
 }
 return s.model;
}
