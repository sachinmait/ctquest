import {moveTo,pathResult,pourState,POUR_ACTIONS,type Challenge,type Attempt as MathAttempt,type Move,type PourAction} from '@/features/maths/engine';
import {traceMaze,traceTraffic} from '@/features/arcade/engine';
import type {Level,Attempt as GameAttempt,Direction,Result} from '@/features/arcade/types';
export type Thing={kind:'box'|'sphere'|'cylinder'|'cone';x:number;y:number;z:number;w:number;h:number;d:number;color:string;action?:string;opacity?:number};
export type Label={text:string;x:number;y:number;z:number;w:number;action?:string};
export type Model={objects:Thing[];labels:Label[];width:number;depth:number;status:string;flat?:boolean};
const mint='#76d5b2', blue='#3394df', cream='#fff2cc', dark='#37536b', amber='#efb94d', purple='#815bd3';
function scene(width:number,depth:number,status:string,flat=false){const model:Model={objects:[],labels:[],width,depth,status,flat};const add=(kind:Thing['kind'],x:number,y:number,z:number,w:number,h:number,d:number,color:string,action?:string,opacity?:number)=>model.objects.push({kind,x,y,z,w,h,d,color,action,opacity});const box=(x:number,y:number,z:number,w:number,h:number,d:number,color:string,action?:string,opacity?:number)=>add('box',x,y,z,w,h,d,color,action,opacity);const label=(text:string,x:number,y:number,z:number,w=1.4,action?:string)=>model.labels.push({text,x,y,z,w,action});return {model,add,box,label};}
const pad=(i:number,n:number)=>i-(n-1)/2;
function tileGrid(s:ReturnType<typeof scene>,n:number,values:(boolean|number)[],offset:number,editable:(i:number)=>string|undefined,locked?:(i:number)=>boolean){
 values.forEach((v,i)=>{const x=pad(i%n,n)+offset,z=pad(Math.floor(i/n),n),a=editable(i);s.box(x,.1,z,.89,.2,.89,v?purple:'#d9e5ed',a);if(v)s.box(x,.26,z,.75,.17,.75,'#9b77ed',a);if(locked?.(i))s.box(x,.38,z,.24,.1,.24,amber);});
}
function routeGrid(size:number,blocks:number[],visited:number[],pos:number,end:number,stops:number[],status:string,action:(i:number)=>string|undefined){
 const s=scene(size+1,size+1,status,true);
 for(let i=0;i<size*size;i++){const x=pad(i%size,size),z=pad(Math.floor(i/size),size),a=action(i);s.box(x,.07,z,.94,.14,.94,blocks.includes(i)?'#677c83':visited.includes(i)?mint:cream,a);if(blocks.includes(i)){s.box(x,.44,z,.73,.68,.72,dark);}if(stops.includes(i)){s.box(x,.31,z,.52,.44,.52,amber,a);}if(i===end){s.box(x,.52,z,.09,.94,.09,dark,a);s.box(x+.25,.86,z,.48,.28,.12,'#e76d56',a);}if(i===pos){s.add('cylinder',x,.4,z,.56,.6,.56,blue,a);s.add('sphere',x,.82,z,.59,.59,.59,'#d4f1ff',a);}}
 return s;
}
export function mathModel(c:Challenge,a:MathAttempt):Model|null{
 if(c.kind==='path'){const {p,visited}=pathResult(c,a.moves);return routeGrid(c.size,c.blocked,visited,p,c.end,c.via,'Moves '+a.moves.length+'/'+c.max+' · stops '+c.via.filter(v=>visited.includes(v)).length+'/'+c.via.length+' · tap a neighbouring square.',i=>a.moves.length<c.max&&(['up','right','down','left'] as Move[]).some(m=>moveTo(p,m,c.size,c.blocked)===i)?'tile:'+i:undefined).model;}
 if(c.kind==='paint'){const s=scene(c.size*2+3,c.size+2,'Tap squares in your design. Gold pegs mark fixed squares.',true);tileGrid(s,c.size,c.source,-(c.size+1)/2,()=>undefined);tileGrid(s,c.size,a.cells,(c.size+1)/2,i=>c.locked[i]===-1?'cell:'+i:undefined,i=>c.locked[i]!==-1);s.label('Source',-(c.size+1)/2,.5,-c.size/2-.7,2);s.label('Your design',(c.size+1)/2,.5,-c.size/2-.7,2);return s.model;}
 if(c.kind==='pour'){const amounts=pourState(c,a.pours),scale=3/Math.max(...c.capacity),s=scene(9,5,'Target '+c.target+' L · Jug A '+amounts[0]+' L · Jug B '+amounts[1]+' L');c.capacity.forEach((n,i)=>{const x=i===0?-2:2,h=n*scale;s.box(x,.08,-.5,1.75,.16,1.75,dark);for(const q of [-1,1]){s.box(x+q*.84,h/2+.12,-.5,.11,h,1.7,'#70b9d2',undefined,.42);s.box(x,h/2+.12,-.5+q*.84,1.7,h,.11,'#70b9d2',undefined,.42);}const fill=amounts[i]!*scale;if(fill>0)s.box(x,fill/2+.16,-.5,1.55,fill,1.55,blue,undefined,.86);s.label((i===0?'A':'B')+': '+amounts[i]+'/'+n+' L',x,h+.46,-.5,2.4);});POUR_ACTIONS.forEach((action,i)=>{const x=(i%3-1)*2.45,z=1.4+Math.floor(i/3)*.9;s.box(x,.17,z,2.2,.24,.72,mint,'pour:'+action);s.label(({fillA:'Fill A',fillB:'Fill B',emptyA:'Empty A',emptyB:'Empty B',AB:'A → B',BA:'B → A'})[action],x,.48,z,1.8,'pour:'+action);});return s.model;}
 if(c.kind!=='slots')return null;
 const v=c.visual;
 if(v.kind==='cubes'){const s=scene(v.heights[0]!.length+2,v.heights.length+2,'Turn the model to inspect the stacks. Front is along the near edge.');v.heights.forEach((row,r)=>row.forEach((h,i)=>{for(let k=0;k<h;k++)s.box(pad(i,row.length),k*.88+.44,pad(r,v.heights.length),.88,.88,.88,['#62b9e5','#83d3bd','#b6a0f2'][k%3]!);}));s.label('FRONT',0,.3,v.heights.length/2+.5,2);s.label('RIGHT',v.heights[0]!.length/2+.6,.3,0,1.5);return s.model;}
 if(v.kind==='fraction'){const s=scene(7,v.denominators.length*1.8+1,'Each strip is the same length. Tap a part to fill up to it, or use the choices below.',true);v.denominators.forEach((d,i)=>{const fixed=v.numerators[i]!>=0;const n=fixed?v.numerators[i]!:Number(c.fields[i]?.options[a.values[i]!])||0;const z=pad(i,v.denominators.length)*1.65;s.label(v.labels[i]+' · '+n+'/'+d,0,.55,z-.62,3.1);for(let j=0;j<d;j++){const x=(j+.5)*5/d-2.5,action=!fixed?'fraction:'+i+':'+(n===j+1?j:j+1):undefined;s.box(x,.17,z,5/d*.94,.34,.78,j<n?blue:'#d9e5ed',action);}});if(v.numerators.every(n=>n>=0))s.model.status='Compare the filled lengths. Choose your answer below.';return s.model;}

 return null;
}
export function mathAction(c:Challenge,a:MathAttempt,id:string):Partial<MathAttempt>|null{
 const [kind,arg,value]=id.split(':'),i=Number(arg);
 if(c.kind==='path'&&kind==='tile'&&a.moves.length<c.max){const {p}=pathResult(c,a.moves);const m=(['up','right','down','left'] as Move[]).find(m=>moveTo(p,m,c.size,c.blocked)===i);return m?{moves:[...a.moves,m]}:null;}
 if(c.kind==='paint'&&kind==='cell'&&c.locked[i]===-1)return {cells:a.cells.map((n,j)=>j===i?1-n:n)};
 if(c.kind==='pour'&&kind==='pour'&&POUR_ACTIONS.includes(arg as PourAction)&&a.pours.length<40)return {pours:[...a.pours,arg as PourAction]};
 if(c.kind==='slots'&&c.visual.kind==='fraction'&&kind==='fraction'&&c.visual.numerators[i]===-1){const n=c.fields[i]?.options.indexOf(value??'')??-1;return n>=0?{values:a.values.map((v,j)=>i===j?n:v)}:null;}
 return null;
}
export function arcadeModel(l:Level,a:GameAttempt,feedback:Result|null):Model|null{
 if(l.kind==='maze'){const index=([x,y]:number[])=>y!*l.size+x!;const tr=feedback?traceMaze(l,a.directions):null;const visited=tr?.visited.map(index)??[index(l.start)];const s=routeGrid(l.size,l.walls.map(index),visited,visited.at(-1)!,index(l.goal),[],a.directions.length+' commands · add arrows and run your program.',()=>undefined);s.model.depth+=2;const dirs=['up','left','down','right'];dirs.forEach((d,i)=>{const x=pad(i,4)*1.15,z=l.size/2+.8;s.box(x,.14,z,1,.25,.75,mint,'dir:'+d);s.label(['↑','←','↓','→'][i]!,x,.5,z,.7,'dir:'+d);});return s.model;}
 if(l.kind==='pixels'){const paired=l.mode!=='code',s=scene(paired?19:10,10,paired?'Tap to paint your pixels. Match the target.':'Read the secret row code below, then tap to paint your pixels.',true);if(paired){tileGrid(s,8,l.rows.join('').split('').map(v=>v==='1'),-4.5,()=>undefined);s.label('Target',-4.5,.5,-4.7,2.8);}tileGrid(s,8,a.pixels,paired?4.5:0,i=>'pixel:'+i);s.label('Your picture',paired?4.5:0,.5,-4.7,2.8);return s.model;}
 if(l.kind==='binary'){const n=a.bits.reduce((sum,v,i)=>sum+(v?2**(4-i):0),0),s=scene(10,4,'Target '+l.target+' · your number '+n+' · tap a switch.');a.bits.forEach((v,i)=>{const x=pad(i,5)*1.65,act='bit:'+i;s.box(x,.22,0,1.5,.44,2,dark,act);s.box(x,.51,v?-.46:.46,1.12,.18,.78,v?mint:'#b3c3ca',act);s.add('sphere',x,.85,-.46,.55,.55,.55,v?amber:'#63758a',act);s.label(String(2**(4-i)),x,1.4,0,1.1,act);s.label(v?'1 · ON':'0 · OFF',x,.7,1.08,1.5,act);});return s.model;}
 if(l.kind==='traffic'){const tr=feedback?traceTraffic(l,a.traffic):null,last=feedback?a.traffic.at(-1):undefined,s=scene(10,6,feedback?(tr?.safe?'Requests served: '+tr.served+'/'+l.requests.length:tr?.reason??'Try again'):'Build a safe signal sequence, then test it.');s.box(0,.1,-.7,9,.2,2.3,dark);for(let i=0;i<5;i++)s.box(.8,.24,-1.6+i*.45,.62,.04,.23,'#ffffff');s.box(-2,.52,-.7,1.45,.7,.84,blue);s.box(-2,.96,-.7,.78,.22,.7,'#d4eaff');for(const x of [-2.5,-1.5])for(const z of [-1.12,-.28])s.add('sphere',x,.33,z,.4,.4,.4,'#253c4e');s.add('cylinder',2,.57,-1.5,.11,1.15,.11,dark);s.box(2,1.45,-1.5,.64,.88,.62,dark);s.add('sphere',2,1.61,-1.15,.32,.32,.32,last==='car'||last==='both'?mint:'#e76d56');s.label('Cars '+(last==='car'||last==='both'?'green':'red'),2,2.16,-1.5,2.1);s.add('cylinder',.8,.57,.85,.11,1.15,.11,dark);s.box(.8,1.45,.85,.56,.78,.55,dark);s.add('sphere',.8,1.5,1.15,.3,.3,.3,last==='walk'||last==='both'?mint:'#e76d56');s.label('Walkers '+(last==='walk'||last==='both'?'green':'red'),.8,2.0,.85,2.2);['car','stop','walk','both'].forEach((id,i)=>{const x=pad(i,4)*2.2;s.box(x,.15,2.3,2,.26,.8,cream,'signal:'+id);s.label(['Cars green','All red','Walk green','Both green'][i]!,x,.47,2.3,1.9,'signal:'+id);});return s.model;}
 return null;
}
export function arcadeAction(l:Level,a:GameAttempt,id:string):Partial<GameAttempt>|null{
 const [kind,arg]=id.split(':'),i=Number(arg);
 if(l.kind==='maze'&&kind==='dir'&&['up','down','left','right'].includes(arg??'')&&a.directions.length<32)return {directions:[...a.directions,arg as Direction]};
 if(l.kind==='pixels'&&kind==='pixel'&&Number.isInteger(i)&&i>=0&&i<64)return {pixels:a.pixels.map((n,j)=>i===j?!n:n)};
 if(l.kind==='binary'&&kind==='bit'&&Number.isInteger(i)&&i>=0&&i<5)return {bits:a.bits.map((n,j)=>j===i?!n:n)};
 if(l.kind==='traffic'&&kind==='signal'&&['car','stop','walk','both'].includes(arg??'')&&a.traffic.length<18)return {traffic:[...a.traffic,arg!]};
 return null;
}

import type {Puzzle} from '@/features/arcade/expansion/types';
export function expansionModel(p:Puzzle,values:number[]):Model|null{
 const v=p.view(values);
 if(v.type==='stage'&&v.marker){
  const s=scene(7.6,7.6,'Position ('+v.marker.x+', '+v.marker.y+') · tap a square to move your sprite.',true);
  for(let y=0;y<6;y++)for(let x=0;x<6;x++){const px=x-2.5,z=2.5-y,act='stage:'+x+':'+y;s.box(px,.09,z,.92,.18,.92,cream,act);if(v.points?.[0]?.x===x&&v.points[0].y===y){s.box(px,.51,z,.07,.9,.07,dark,act);s.box(px+.21,.81,z,.4,.24,.1,'#e76d56',act);}if(v.marker.x===x&&v.marker.y===y){const size=.38+v.marker.size*.16;s.add('cylinder',px,size*.6+.14,z,size,size*1.1,size,blue,act);s.add('sphere',px,size*1.45+.14,z,size,size,size,'#d8f0f6',act);}}
  for(let i=0;i<6;i++){s.label(String(i),i-2.5,.25,3.25,.5);s.label(String(i),-3.25,.25,2.5-i,.5);}return s.model;
 }
 if(v.type==='image'&&v.matrix?.length&&v.matrix.every(row=>row.length===v.matrix!.length)){const n=v.matrix.length,target=v.cards.find(c=>c.label.toLowerCase().includes('target'))?.detail?.split(' / ').map(r=>r.replace(/\s/g,'').split('').map(Number));const paired=Boolean(target?.length===n&&target.every(r=>r.length===n&&r.every(x=>x===0||x===1)));const s=scene(paired?n*2+3:n+2,n+2,'Compare the pictures as you change the settings below.',true);tileGrid(s,n,v.matrix.flat(),paired?-(n+1)/2:0,()=>undefined);s.label('Your image',paired?-(n+1)/2:0,.5,-n/2-.7,2.6);if(paired){tileGrid(s,n,target!.flat(),(n+1)/2,()=>undefined);s.label('Target',(n+1)/2,.5,-n/2-.7,2.4);}return s.model;}
 if(v.title==='Switchboard'&&p.controls.length===3&&v.cards.length===2){const s=scene(8,5,v.note??'Tap the switches and watch the lamps.');for(let i=0;i<2;i++){const x=i===0?-2:2;s.add('cylinder',x,.35,-.8,.85,.65,.85,dark);s.add('sphere',x,1.02,-.8,.92,.92,.92,v.cards[i]!.state==='on'?amber:'#8495a3');s.label('Lamp '+(i===0?'A':'B')+' · '+(v.cards[i]!.state==='on'?'on':'off'),x,1.68,-.8,2.2);s.box(x,.07,0,.11,.1,2,values[0]?amber:dark);}p.controls.forEach((c,i)=>{const x=pad(i,3)*2.25,act='switch:'+i;s.box(x,.21,1.5,1.95,.35,1.4,dark,act);s.box(x,.48,1.5+(values[i]?-0.3:.3),1.15,.22,.58,values[i]?mint:'#b3c3ca',act);s.label(c.label,x,.94,1.5,2.05,act);});return s.model;}
 if(v.title==='Connector workshop'&&v.cards.every(c=>c.control!==undefined&&typeof c.rotation==='number')){const s=scene(v.cards.length*1.8+1.2,3.5,'Tap a connector to turn it clockwise. Match its direction marks.',true);v.cards.forEach((c,i)=>{const x=pad(i,v.cards.length)*1.8,act='switch:'+c.control!,rot=Math.round(c.rotation!/90);s.box(x,.11,0,1.65,.22,1.65,cream,act);s.add('cylinder',x,.45,0,.38,.46,.38,blue,act);for(let j=0;j<2;j++){const a=(rot+j)*Math.PI/2,dx=Math.sin(a),dz=-Math.cos(a);s.box(x+dx*.38,.4,dz*.38,Math.abs(dx)*.8+.18,.36,Math.abs(dz)*.8+.18,blue,act);}s.label('N',x,.4,-1.05,.47);s.label('E',x+.78,.4,0,.47);s.label('S',x,.4,1.05,.47);s.label('W',x-.78,.4,0,.47);});return s.model;}
 return null;
}
export function expansionAction(p:Puzzle,values:number[],id:string):[number,number][]{
 const [k,a,b]=id.split(':'),i=Number(a),y=Number(b),v=p.view(values);
 if(k==='stage'&&v.type==='stage'&&Number.isInteger(i)&&Number.isInteger(y)&&i>=0&&i<6&&y>=0&&y<6)return [[0,i],[1,y]];
 if(k==='switch'&&Number.isInteger(i)&&i>=0&&i<p.controls.length&&(v.title==='Switchboard'||v.title==='Connector workshop'))return [[i,((values[i]??p.controls[i]!.initial)+1)%p.controls[i]!.options.length]];
 return [];
}
