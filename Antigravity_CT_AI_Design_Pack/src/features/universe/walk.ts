import type {TrackId} from '@/features/learningPath/path';

export type Point={x:number;z:number};
export type NodeId=string;
export type WalkNode=Point&{id:NodeId;place?:TrackId};
export const STATIONS:Record<TrackId,Point>={maths:{x:-5.7,z:-4.1},tech:{x:5.7,z:-4.1},twau:{x:-5.7,z:4.1},challenges:{x:5.7,z:4.1}};
const ringOrder:TrackId[]=['maths','tech','challenges','twau'];
const radius=1.26;
const stationRadius=Math.hypot(5.7,4.1);
const radial=(id:TrackId,r:number)=>({x:STATIONS[id].x*r/stationRadius,z:STATIONS[id].z*r/stationRadius});
const nodes:WalkNode[]=[],edges:[NodeId,NodeId][]=[];
for(let i=0;i<ringOrder.length;i++){
 const id=ringOrder[i]!,next=ringOrder[(i+1)%4]!;
 const p=radial(id,radius),q=radial(next,radius),mid={x:p.x+q.x,z:p.z+q.z},len=Math.hypot(mid.x,mid.z);
 nodes.push({id:'hub-'+id,...p},{id:'bend-'+id,x:mid.x*radius/len,z:mid.z*radius/len},{id:'bridge-'+id,...radial(id,1.63)},{id:'mid-'+id,...radial(id,(1.63+stationRadius-2.42)/2)},{id:'landing-'+id,...radial(id,stationRadius-2.42)},{id:'visit-'+id,...radial(id,stationRadius-2.10),place:id});
 edges.push(['hub-'+id,'bend-'+id],['bend-'+id,'hub-'+next],['hub-'+id,'bridge-'+id],['bridge-'+id,'mid-'+id],['mid-'+id,'landing-'+id],['landing-'+id,'visit-'+id]);
}
export const WALK_NODES=Object.fromEntries(nodes.map(n=>[n.id,n])) as Record<NodeId,WalkNode>;
export const WALK_EDGES=edges;
export const WALK_START='bend-challenges';
export const WALK_STATION_IDS=ringOrder.map(id=>'visit-'+id);
export const edgeKey=(a:NodeId,b:NodeId)=>[a,b].sort().join('|');
export const neighborIds=(id:NodeId)=>edges.flatMap(([a,b])=>a===id?[b]:b===id?[a]:[]);
export const pointBetween=(a:Point,b:Point,t:number):Point=>({x:a.x+(b.x-a.x)*t,z:a.z+(b.z-a.z)*t});
export function routeBetween(start:NodeId,end:NodeId):NodeId[]{
 if(start===end)return [];
 const queue:[NodeId,NodeId[]][]=[[start,[]]],seen=new Set([start]);
 for(let i=0;i<queue.length;i++){
  const [cur,path]=queue[i]!;
  for(const next of neighborIds(cur)){
   if(seen.has(next))continue;const candidate=[...path,next];if(next===end)return candidate;
   seen.add(next);queue.push([next,candidate]);
  }
 }
 return [];
}
export type WalkingState={node:NodeId;edge:{from:NodeId;to:NodeId;t:number}|null;queue:NodeId[];facing:number;destination:TrackId|null};
export const createWalker=():WalkingState=>({node:WALK_START,edge:null,queue:[],facing:0,destination:null});
export const walkingPoint=(state:WalkingState):Point=>state.edge?pointBetween(WALK_NODES[state.edge.from]!,WALK_NODES[state.edge.to]!,state.edge.t):WALK_NODES[state.node]!;
export const walkingPlace=(s:WalkingState):TrackId|null=>!s.edge&&!s.queue.length?WALK_NODES[s.node]!.place??null:null;
export const walkingMoving=(s:WalkingState)=>!!s.edge||s.queue.length>0;
export function walkTo(s:WalkingState,node:NodeId):WalkingState{
 if(!WALK_NODES[node])return s;
 const start=s.edge?.to??s.node;
 return {...s,queue:routeBetween(start,node),destination:WALK_NODES[node]!.place??null};
}
export function haltWalk(s:WalkingState):WalkingState{
 // Stop at the next safe waypoint, never in the middle of a bridge segment.
 if(!s.edge)return {...s,queue:[],destination:null};
 return {...s,queue:[],destination:null,edge:{...s.edge},node:s.node};
}
export function chooseStep(s:WalkingState,direction:Point):WalkingState{
 const origin=s.edge?.to??s.node,p=WALK_NODES[origin]!,length=Math.hypot(direction.x,direction.z);
 if(!length)return s;
 const scores=neighborIds(origin).map(id=>{const q=WALK_NODES[id]!,dx=q.x-p.x,dz=q.z-p.z;return {id,score:(dx*direction.x+dz*direction.z)/(Math.hypot(dx,dz)*length)};}).sort((a,b)=>b.score-a.score);
 if(!scores[0]||scores[0].score<.23)return s;
 return {...s,queue:[scores[0].id],destination:null};
}
export function advanceWalk(s:WalkingState,distance:number):WalkingState{
 const next={...s,queue:[...s.queue],edge:s.edge?{...s.edge}:null};let rest=Math.max(0,distance);
 for(let guard=0;guard<128&&rest>0;guard++){
  if(!next.edge){
   const target=next.queue.shift();if(!target)break;
   if(!neighborIds(next.node).includes(target)){next.queue=[];break;}
   next.edge={from:next.node,to:target,t:0};
  }
  const e=next.edge,a=WALK_NODES[e.from]!,b=WALK_NODES[e.to]!,length=Math.hypot(b.x-a.x,b.z-a.z);
  next.facing=Math.atan2(b.x-a.x,b.z-a.z);
  const need=(1-e.t)*length;
  if(rest>=need){rest-=need;next.node=e.to;next.edge=null;}
  else{e.t+=rest/length;rest=0;}
 }
 return next;
}
export function nearestWalkNode(p:Point,maxDistance=.85):NodeId|null{
 let best:NodeId|null=null,dist=maxDistance;
 for(const n of nodes){const d=Math.hypot(p.x-n.x,p.z-n.z);if(d<dist){dist=d;best=n.id;}}
 return best;
}
