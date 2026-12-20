import type {StudioSpec} from './catalog';
import { classify } from '@/features/arcade/engine';
import type { Sample } from '@/features/arcade/types';
export const MOVES=['Up','Right','Down','Left'];
export const TARGETS=[{cell:4,label:'Pond',icon:'drop'},{cell:20,label:'Flower bed',icon:'flower'},{cell:24,label:'Big tree',icon:'tree'}];
export const ROCKS=[6,7,13,16];
export function routeResult(v:number[]){
 const goal=TARGETS[v[0]!]!.cell;
 const trace=[0];let position=0,collision=false;
 for(const cmd of v.slice(1)){
  if(cmd===4)break;
  const x=position%5,y=Math.floor(position/5);
  const deltas=[[0,-1],[1,0],[0,1],[-1,0]];
  const [dx,dy]=deltas[cmd]!;
  const nx=x+dx!,ny=y+dy!,next=ny*5+nx;
  if(nx<0||nx>4||ny<0||ny>4||ROCKS.includes(next)){collision=true;break;}
  position=next;trace.push(position);
 }
 return {trace,goal,collision,reached:!collision&&position===goal};
}
export const MOTIFS=[{name:'Leaf',icon:'leaf',colour:'#276348'},{name:'Flower',icon:'flower',colour:'#b52c61'},{name:'Sun',icon:'sun',colour:'#a05508'},{name:'Diamond',icon:'gem',colour:'#2543a0'},{name:'Star',icon:'star',colour:'#7244a6'},{name:'Circle',icon:'circle',colour:'#087a81'}];
export const SENSORS=[{name:'Light sensor',states:['Dark','Bright'],icon:'sun'},{name:'Touch sensor',states:['Not touched','Touched'],icon:'hand'},{name:'Moisture sensor',states:['Dry','Wet'],icon:'drop'}];
export const OUTPUTS=[{name:'Lamp',icon:'lightbulb'},{name:'Bell',icon:'bell'},{name:'Fan',icon:'fan'}];
export function gadgetResult(v:number[],state:number){return {active:state===v[1],sensor:SENSORS[v[0]!]!,output:OUTPUTS[v[2]!]!};}
export const COMICS=[
 {scene:'A friend asks for your pretend password.',icon:'lock',responses:['Keep it private.','Ask why they need it.','Ask a trusted adult for help.'],endings:['The friend makes their own password.','An adult helps keep the account safe.','They talk about privacy.']},
 {scene:'A robot says it feels sad.',icon:'robot',responses:['Remember it follows a program.','Speak kindly to people nearby.','Ask how the robot was programmed.'],endings:['I learn machines do not feel.','We talk about real feelings.','We find the rule behind its words.']},
 {scene:'A screen reminds you to take a break.',icon:'screen',responses:['Put the device down.','Choose a drawing activity.','Ask a friend to play away from the screen.'],endings:['I draw a picture.','We play a board game.','I return later when ready.']},
];
export const STAGE_MOVES=[{name:'Wave',icon:'hand'},{name:'Clap',icon:'star'},{name:'Turn',icon:'rotate'},{name:'Hop',icon:'foot'},{name:'Umbrella',icon:'umbrella'},{name:'Bow',icon:'heart'}];
export function stageResult(v:number[],rain:boolean){return rain?[v[5]!]:Array.from({length:v[4]!+1},()=>v.slice(0,4)).flat();}
export function pixelRows(v:number[]){return Array.from({length:8},(_,i)=>v.slice(i*8,i*8+8).join(''));}
const sample=(id:string,label:'A'|'B',x:number,y:number):Sample=>({id,label,x,y,icon:label==='A'?'leaf':'flower'});
export const EXAMPLES=[sample('a1','A',1,2),sample('a2','A',2,4),sample('a3','A',2,7),sample('a4','A',3,9),sample('b1','B',7,2),sample('b2','B',8,4),sample('b3','B',8,7),sample('b4','B',9,9)];
export const NEW_EXAMPLES=[sample('t1','A',3,3),sample('t2','B',7,8),sample('t3','A',4,9),sample('t4','B',6,2)];
export function exampleResult(v:number[]){
 const training=EXAMPLES.filter((_,i)=>v[i]===1);
 const tests=NEW_EXAMPLES.map(t=>({...t,prediction:classify(training,t)}));
 return {training,tests,matched:tests.filter(t=>t.prediction===t.label).length};
}
export const DETECTIVES=[
 {claim:'The school fair has moved to Thursday.',sources:['Dated school notice: Fair on Friday.','Unsigned message: Fair on Thursday.','Friend says: I think it is Thursday.'],actions:['Check with a teacher.','Pause before forwarding.','Find a newer school notice.']},
 {claim:'A picture shows a flying elephant.',sources:['Caption: Edited picture for a story.','Unlabelled copy: Flying elephant!','Animal guide: Elephants cannot fly.'],actions:['Find the original picture.','Ask an adult about the edit.','Say the picture needs checking.']},
 {claim:'The library is closed tomorrow.',sources:['Library sign: Open tomorrow, 10 to 2.','Old message: Closed last Monday.','Anonymous post: Closed tomorrow.'],actions:['Check the date on the sign.','Ask the librarian.','Wait for a confirmed update.']},
];
export function studioSummary(s:StudioSpec,v:number[]):string{
 switch(s.id){
  case '3.1':{const r=routeResult(v);return `${TARGETS[v[0]!]!.label}: ${r.trace.length-1} moves made. ${r.collision?'A blocked move':r.reached?'Reached destination':'Not at destination yet'}.`;}
  case '3.2':return `${v.slice(0,4).map(i=>MOTIFS[i]!.name).join(' · ')} repeated ${v[4]!+2} times.`;
  case '3.3':return `If ${SENSORS[v[0]!]!.states[v[1]!]}, ${OUTPUTS[v[2]!]!.name} on; otherwise off.`;
  case '3.4':return `${COMICS[v[0]!]!.scene} ${COMICS[v[0]!]!.responses[v[1]!]}`;
  case '4.1':return `${v.slice(0,4).map(i=>STAGE_MOVES[i]!.name).join(' · ')}; repeat ${v[4]!+1} times. If raining: ${STAGE_MOVES[v[5]!]!.name}.`;
  case '4.2':return `${v.filter(x=>x===1).length} coloured pixels; eight binary rows.`;
  case '4.3':{const r=exampleResult(v);return `${r.training.length} training examples; ${r.matched}/4 matching test labels (toy data).`;}
  case '4.4':return `${DETECTIVES[v[0]!]!.claim} ${DETECTIVES[v[0]!]!.actions[v[2]!]}`;
 }
}
