import type { Attempt, Direction, Level, MazeLevel, Sample, TrafficLevel, Result } from './types';
const eq=(a:unknown[],b:unknown[])=>a.length===b.length&&a.every((v,i)=>v===b[i]);
const result=(passed:boolean,success:string,failure:string):Result=>({passed,text:passed?success:failure});
export function traceMaze(l:MazeLevel,commands:Direction[]) {
  const [sx,sy]=l.start;let x=sx,y=sy;
  const visited:[number,number][]=[[x,y]];
  for(const d of commands){
    const [dx,dy]=d==='up'?[0,-1]:d==='down'?[0,1]:d==='left'?[-1,0]:[1,0];
    const nx=x+dx,ny=y+dy;
    if(nx<0||ny<0||nx>=l.size||ny>=l.size||l.walls.some(([wx,wy])=>wx===nx&&wy===ny))return {visited,collision:true,reached:false};
    x=nx;y=ny;visited.push([x,y]);
  }
  return {visited,collision:false,reached:x===l.goal[0]&&y===l.goal[1]};
}
export function traceTraffic(l:TrafficLevel,phases:string[]){
  let previous='stop',served=0;const trace:string[]=[];
  for(const phase of phases){
    if(phase==='both')return {safe:false,served,trace,reason:'Cars and walkers would cross together.'};
    if(phase!=='stop'&&previous!=='stop'&&previous!==phase)return {safe:false,served,trace,reason:'Add an all-red stop between different green signals.'};
    if(phase==='car'||phase==='walk'){
      if(l.requests[served]===phase){served++;trace.push(phase==='car'?'Car passed':'Walker crossed');}
      else trace.push('No matching request yet');
    }else trace.push('Both signals red');
    previous=phase;
  }
  return {safe:true,served,trace,reason:''};
}
export function classify(samples:Sample[],test:Sample):'A'|'B'|'uncertain' {
  if(!samples.length)return 'uncertain';
  const scored=samples.map(s=>({label:s.label,d:(s.x-test.x)**2+(s.y-test.y)**2}));
  const min=Math.min(...scored.map(s=>s.d));const labels=new Set(scored.filter(s=>s.d===min).map(s=>s.label));
  return labels.size===1?[...labels][0]!:'uncertain';
}
export function evaluate(l:Level,a:Attempt):Result{
 switch(l.kind){
  case 'order': {const complete=a.order.length===l.expected.length&&new Set(a.order).size===l.expected.length&&a.order.every(id=>l.expected.includes(id));const passed=complete&&(l.precedence?l.precedence.every(([x,y])=>a.order.indexOf(x)<a.order.indexOf(y)):eq(a.order,l.expected));return result(passed,'That sequence works! Each step is in its place.','Try changing the order. Think about what must happen first.');}
  case 'sort': {const n=l.tiles.filter(t=>a.mapping[t.id]===l.expected[t.id]).length;return result(n===l.tiles.length,'Every object is in a matching group.',`${n} of ${l.tiles.length} match the rule. Move the remaining objects.`);}
  case 'pattern': {const blanks=l.cells.flatMap((cell,i)=>cell===null?[i]:[]);const n=blanks.filter((i,j)=>a.fills[i]===l.expected[j]).length;return result(n===blanks.length,'You found the repeating rule.','Look at the pattern before the empty spaces.');}
  case 'maze': {const x=traceMaze(l,a.directions);return result(x.reached&&!x.collision,'Your robot reached the goal! ',x.collision?'The robot hit a wall or left the garden. Edit your commands.':'The robot has not reached the flag yet.');}
  case 'build': {const n=l.slots.filter(s=>l.accepted[s.id]?.includes(a.mapping[s.id]??'')).length;return result(n===l.slots.length,'Your parts work together!',`${n} of ${l.slots.length} parts fit their role. Try another part.`);}
  case 'loop': {const seq=Array.from({length:a.repeat},()=>a.body).flat();return result(a.body.length===l.bodyLength&&eq(seq,l.target),'Your short loop makes the full sequence.','The repeated pattern does not match yet. Adjust the actions or repeat count.');}
  case 'branch': {const all=l.cases.every(c=>a.mapping[c.id]===l.expected[c.id]&&a.tested.includes(c.id));return result(all,'Both situations work. You tested your rule!', 'Set and test every situation, then adjust any action that does not fit.');}
  case 'traffic': {const r=traceTraffic(l,a.traffic);return result(r.safe&&r.served===l.requests.length,'All requests were served safely!',r.safe?`${r.served} of ${l.requests.length} requests served. Add a safe signal.`:r.reason);}
  case 'binary': {const value=a.bits.reduce((n,b,i)=>n+(b?2**(4-i):0),0);return result(value===l.target,`${value} opens the vault!`,`Your lights show ${value}. Try to make ${l.target}.`);}
  case 'pixels': {const p=l.rows.join('').split('').map(x=>x==='1');const n=p.filter((v,i)=>v===a.pixels[i]).length;return result(n===64,'All 64 pixels match. Your message is ready!',`${n} of 64 pixels match. Look for a row that needs changing.`);}
  case 'chart': {const expected=Object.fromEntries(l.buckets.map(b=>[b.id,l.observations.filter(x=>x===b.id).length]));return result(l.buckets.every(b=>expected[b.id]===a.counts[b.id]),'Your bars match the data!', 'Count the objects in each group again.');}
  case 'classifier': {
   const training=l.pool.filter(s=>a.training.includes(s.id));
   if(training.length<l.minimum||['A','B'].some(x=>training.filter(t=>t.label===x).length<l.requiredPerClass))return {passed:false,text:`Choose at least ${l.minimum} varied examples, including ${l.requiredPerClass} of each class.`};
   const n=l.tests.filter(t=>classify(training,t)===t.label).length;
   return result(n===l.tests.length,`The sample model classified ${n}/${l.tests.length} new examples. Try another set to see what changes.`,`The model classified ${n}/${l.tests.length} new examples. Try different training cards.`);
  }
  case 'tree': {
   const n=l.items.filter(t=>a.question===l.correctQuestion&&a.mapping[t.id]===(t.answer?a.yes:a.no)).length;
   return result(a.question===l.correctQuestion&&a.yes===l.yesLeaf&&a.no===l.noLeaf&&n===l.items.length,'Your question and branches work for every test item!','Choose a question that separates the items, set its yes/no leaves, then classify each test item.');
  }
 }
}
