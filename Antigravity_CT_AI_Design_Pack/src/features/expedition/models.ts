import {control,level,result,tile,type Level,type Result} from '@/features/adventures/types';

// All values are fictional, bounded classroom models, not real-world predictions.
export type Quantity={label:string;icon:string;min:number;max:number;cost:number};
export type BudgetModel={kind:'budget';unit:string;limit:number;reserve:number;items:Quantity[];exact?:boolean};
export type FlowModel={kind:'flow';steps:string[];icons:string[];before:[number,number][]};
export type MapModel={kind:'map';nodes:string[];edges:[number,number,number][];start:number;end:number;required:number[];limit:number;stops:number};
export type SortModel={kind:'sort';items:string[];icons:string[];bins:string[];correct:number[]};
export type PatternModel={kind:'pattern';palette:string[];size:number;seed:number[];rule:'mirror'|'repeat'|'rotate';target:number[]};
export type DataModel={kind:'data';labels:string[];counts:number[];queries:{label:string;options:string[];answer:number}[];unit:string};
export type LearnCard={id:string;dots:number;lines:number;label:0|1};
export type TrainModel={kind:'train';classes:[string,string];pool:LearnCard[];tests:LearnCard[];minimum:number};
export type Model=BudgetModel|FlowModel|MapModel|SortModel|PatternModel|DataModel|TrainModel;
export function nearestCard(cards:LearnCard[],item:LearnCard):0|1|'unsure'{
 if(cards.length===0)return 'unsure';
 const distances=cards.map(c=>Math.abs(c.dots-item.dots)+Math.abs(c.lines-item.lines));
 const closest=Math.min(...distances);
 const labels=new Set(cards.filter((_,i)=>distances[i]===closest).map(c=>c.label));
 return labels.size===1?[...labels][0]!:'unsure';
}

export type Stage=Level & {model:Model};
type Context={title:string;goal:string;hint:string};
const sum=(x:number[])=>x.reduce((a,b)=>a+b,0);
const integers=(max:number)=>Array.from({length:max+1},(_,i)=>String(i));
const isChoice=(m:Model,v:number[])=>v.every(n=>Number.isInteger(n)&&n>=0)&&v.length===(m.kind==='budget'?m.items.length:m.kind==='flow'?m.steps.length:m.kind==='map'?m.stops:m.kind==='sort'?m.items.length:m.kind==='pattern'?m.target.length:m.kind==='train'?m.pool.length:m.queries.length);
export function pathMetrics(m:MapModel,v:number[]){
 const route=[m.start,...v,m.end];let distance=0,broken=0;
 for(let i=1;i<route.length;i++){const x=route[i-1],y=route[i];const e=m.edges.find(([a,b])=>(a===x&&b===y)||(a===y&&b===x));if(e)distance+=e[2];else broken++;}
 return {route,distance,broken,missing:m.required.filter(x=>!route.includes(x)).length,unique:new Set(route).size===route.length};
}
export function evaluate(m:Model,v:number[]):Result{
 if(!isChoice(m,v))return result(false,'Choose a value in every control.',[tile('Setup','Incomplete','alert',false),tile('Result','Try again','gear',false)],'Every part needs a valid choice.');
 switch(m.kind){
 case 'train':{
  const selected=m.pool.filter((_,i)=>v[i]===1),counts=m.classes.map((_,i)=>selected.filter(c=>c.label===i).length);
  const predictions=m.tests.map(c=>nearestCard(selected,c));
  const correct=predictions.filter((p,i)=>p===m.tests[i]!.label).length;
  const ready=v.every(n=>n<=1)&&counts.every(n=>n>=m.minimum);
  const ok=ready&&correct===m.tests.length;
  return result(ok,!ready?'Choose at least '+m.minimum+' example cards for each group.':ok?'Your model matched every test card in this round.':'Some new cards were mismatched. Try a more varied set of examples.',
   [tile('Training cards',String(selected.length),'database',ready),tile('Test matches',correct+'/'+m.tests.length,'check',ok,correct,m.tests.length),
    ...m.tests.map((c,i)=>tile('Test '+c.id,(predictions[i]==='unsure'?'Unsure':m.classes[predictions[i] as 0|1])+' · actual: '+m.classes[c.label],'robot',predictions[i]===c.label))],
   'This small model compares dots and lines with the chosen labelled cards. Equal closest matches from different groups mean unsure. The result is only for this fixed practice test, not every possible card.');}

 case 'budget':{
  const bounded=v.every((n,i)=>n<=m.items[i]!.max);
  const spent=sum(v.map((n,i)=>n*m.items[i]!.cost)),left=m.limit-spent;
  const needs=m.items.filter((x,i)=>v[i]!>=x.min&&v[i]!<=x.max).length;
  const ok=bounded&&needs===m.items.length&&left>=m.reserve&&(!m.exact||left===m.reserve);
  return result(ok,ok?'Your plan meets every condition.':'One or more needs or limits are not met.',[tile('Used',spent+' '+m.unit,'number',spent<=m.limit-m.reserve,Math.min(spent,m.limit),m.limit),tile('Remaining',left+' '+m.unit,'box',left>=m.reserve),tile('Needs met',needs+'/'+m.items.length,'check',needs===m.items.length)],'Multiply each amount by its unit cost, add the results and check the minimum for each group. Leave '+m.reserve+' '+m.unit+' or more'+(m.exact?' (exactly '+m.reserve+')':'')+'.');}
 case 'flow':{
  const unique=new Set(v).size===m.steps.length&&v.every(n=>n<m.steps.length),matched=m.before.filter(([a,b])=>v.indexOf(a)>=0&&v.indexOf(b)>=0&&v.indexOf(a)<v.indexOf(b)).length;
  const ok=unique&&matched===m.before.length;
  return result(ok,ok?'Your sequence follows all the rules.':'Some steps repeat or happen too early.',[tile('Different steps',new Set(v).size+'/'+m.steps.length,'repeat',unique),tile('Order rules met',matched+'/'+m.before.length,'check',matched===m.before.length)],'Use every step exactly once. Check which actions have to happen before other actions. Independent steps may swap places.');}
 case 'map':{
  const {distance,broken,missing,unique}=pathMetrics(m,v),ok=broken===0&&missing===0&&distance<=m.limit&&unique&&v.every(n=>n<m.nodes.length);
  return result(ok,ok?'You found a working route.':'Check connections, stops and your distance limit.',[tile('Distance',broken?'Incomplete':distance+' units','route',broken===0&&distance<=m.limit),tile('Missing required stops',String(missing),'flag',missing===0),tile('Missing links',String(broken),'alert',broken===0),tile('No repeated stop',unique?'Yes':'No','check',unique)],'Only travel along drawn connections. Visit the required places once and add each link’s distance.');}
 case 'sort':{
  const score=m.correct.filter((n,i)=>v[i]===n).length;
  return result(score===m.items.length,score===m.items.length?'Everything is in the right group.':'Check the items in each group.',[tile('Matching rules',score+'/'+m.items.length,'grid',score===m.items.length,score,m.items.length),tile('Different groups used',String(new Set(v).size),'box')],'Read the category rule and check each item rather than guessing from its colour.');}
 case 'pattern':{
  const match=m.target.filter((n,i)=>v[i]===n).length,ok=match===m.target.length;
  return result(ok,ok?'Your design follows the pattern!':'Look at the position of each tile.',[tile('Pattern matches',match+'/'+m.target.length,'grid',ok,match,m.target.length),tile('Rule',m.rule,'repeat')],'Compare the visible pattern with each tile using the stated '+m.rule+' rule.');}
 case 'data':{
  const n=m.queries.filter((q,i)=>q.answer===v[i]).length;
  return result(n===m.queries.length,n===m.queries.length?'Your calculations agree with the data.':'Read the chart again and check your calculations.',[tile('Correct calculations',n+'/'+m.queries.length,'number',n===m.queries.length,n,m.queries.length),tile('Total observed',sum(m.counts)+' '+m.unit,'grid')],'Use the recorded counts, not the size or colour of an illustration.');}
 }
}
function stage(c:Context,model:Model,controls:Level['controls'],example:number[],initial?:number[]):Stage{
 const s=level(c.title,c.goal,controls,example,c.hint,'expedition',v=>evaluate(model,v),initial);
 if(!s.run(example).passed||s.run(s.initial).passed)throw new Error('Bad stage fixtures: '+c.title);
 return {...s,model};
}
export function budget(c:Context,unit:string,limit:number,reserve:number,items:Quantity[],example:number[],exact=false){
 return stage({...c,goal:c.goal+' '+items.map(x=>x.label+': at least '+x.min+', costs '+x.cost+' '+unit+' each').join('; ')+'. Keep '+(exact?'exactly ':'at least ')+reserve+' '+unit+' unused from '+limit+'.'}, {kind:'budget',unit,limit,reserve,items,exact},items.map(x=>control(x.label,integers(x.max),x.icon)),example);
}
export function flow(c:Context,steps:string[],icons:string[],before:[number,number][],example:number[]){
 return stage({...c,goal:c.goal+' '+before.map(([a,b])=>steps[a]+' before '+steps[b]).join('; ')+'. Use each step once.'},{kind:'flow',steps,icons,before},steps.map((_,i)=>control('Step '+(i+1),steps,'arrow')),example);
}
export function route(c:Context,nodes:string[],edges:MapModel['edges'],start:number,end:number,required:number[],limit:number,example:number[]){
 return stage({...c,goal:c.goal+' Start at '+nodes[start]+', visit '+required.map(i=>nodes[i]).join(' and ')+', end at '+nodes[end]+'. Use '+example.length+' middle stops, no repeats, at most '+limit+' distance units.'},{kind:'map',nodes,edges,start,end,required,limit,stops:example.length},example.map((_,i)=>control('Stop '+(i+1),nodes,'route')),example);
}
export function sort(c:Context,items:string[],icons:string[],bins:string[],correct:number[]){
 return stage(c,{kind:'sort',items,icons,bins,correct},items.map((x,i)=>control(x,bins,icons[i])),correct);
}
export function pattern(c:Context,palette:string[],seed:number[],size:number,rule:PatternModel['rule']){
 if(seed.length!==size*size)throw new Error('Pattern size mismatch.');
 const target=seed.map((_,i)=>rule==='mirror'?seed[Math.floor(i/size)*size+size-1-i%size]!:rule==='rotate'?seed[(size-1-i%size)*size+Math.floor(i/size)]!:seed[i]!);
 return stage(c,{kind:'pattern',palette,seed,size,rule,target},target.map((_,i)=>control('Tile '+(Math.floor(i/size)+1)+','+(i%size+1),palette,'grid')),target);
}
export function data(c:Context,labels:string[],counts:number[],unit:string,queries:DataModel['queries']){
 return stage(c,{kind:'data',labels,counts,unit,queries},queries.map(q=>control(q.label,q.options,'number')),queries.map(q=>q.answer));
}
export const qty=(label:string,icon:string,min:number,max:number,cost=1):Quantity=>({label,icon,min,max,cost});
export const task=(title:string,goal:string,hint:string):Context=>({title,goal,hint});
export const query=(label:string,answer:number,other:number[])=>({label,options:[...other,answer].map(String),answer:other.length});

export function train(c:Context,classes:[string,string],pool:LearnCard[],tests:LearnCard[],example:number[],minimum=2){
 if(new Set([...pool,...tests].map(x=>x.id)).size!==pool.length+tests.length)throw new Error('Training and test card IDs overlap');
 return stage(c,{kind:'train',classes,pool,tests,minimum},pool.map(x=>control('Card '+x.id+' · '+classes[x.label],['Leave out','Teach robot'],'robot')),example);
}
