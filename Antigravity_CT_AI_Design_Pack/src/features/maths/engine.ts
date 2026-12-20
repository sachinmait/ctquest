/** Pure, browser-local challenge states. No answer is inferred from a click alone. */
export type Skill='Abstraction'|'Pattern recognition'|'Decomposition'|'Algorithmic thinking';
export type Field={label:string;options:string[]};
export type Visual=
 | {kind:'code';shift:number;message:string;decode:boolean}
 | {kind:'sequence';items:string[]}
 | {kind:'cubes';heights:number[][];question:string}
 | {kind:'net';faces:{x:number;y:number;name:string}[]}
 | {kind:'fraction';denominators:number[];numerators:number[];labels:string[]}
 | {kind:'measure';weights:number[];target:number;unit:string}
 | {kind:'chart';labels:string[];values:number[];unit:string;keyValue?:number;build?:boolean}
 | {kind:'clock';minutes:number}
 | {kind:'compass';direction:number;turns:number[]}
 | {kind:'table';headers:string[];rows:string[][]}
 | {kind:'tokens';labels:string[];values:string[]}
 | {kind:'shape';items:{name:string;shape:string;count:number}[]};
type Base={goal:string;hint:string;why:string};
export type Slots=Base&{kind:'slots';fields:Field[];example:number[];check:(a:number[])=>boolean;visual:Visual};
export type Paint=Base&{kind:'paint';size:number;source:number[];target:number[];locked:number[];operation:string};
export type Move='up'|'right'|'down'|'left';
export type Path=Base&{kind:'path';size:number;start:number;end:number;blocked:number[];via:number[];max:number;example:Move[];labels:Record<number,string>};
export type PourAction='fillA'|'fillB'|'emptyA'|'emptyB'|'AB'|'BA';
export type Pour=Base&{kind:'pour';capacity:[number,number];target:number;example:PourAction[]};
export type Pairs=Base&{kind:'pairs';left:string[];right:string[];valid:number[]};
export type Challenge=Slots|Paint|Path|Pour|Pairs;
export type Attempt={values:number[];cells:number[];moves:Move[];pours:PourAction[];pairs:number[]};
export const blank=(c:Challenge):Attempt=>({values:c.kind==='slots'?c.fields.map(()=>-1):[],cells:c.kind==='paint'?c.locked.map((n,i)=>n===-1?0:c.target[i]!):[],moves:[],pours:[],pairs:[]});
const same=(a:number[],b:number[])=>a.length===b.length&&a.every((n,i)=>n===b[i]);
const add=(a:number[])=>a.reduce((n,x)=>n+x,0);
const unique=<T,>(a:T[])=>[...new Set(a)];
const numOptions=(correct:number,extra:number[]=[]):string[]=>unique([correct,...extra,correct+1,correct+2,Math.max(0,correct-1)]).slice(0,5).sort((a,b)=>a-b).map(String);
const field=(label:string,options:string[]):Field=>({label,options});
const answerIndex=(f:Field,value:string|number)=>f.options.indexOf(String(value));
export function slots(goal:string,hint:string,why:string,visual:Visual,fields:Field[],answers:(string|number)[],rule?:(v:string[])=>boolean):Slots{
 const example=answers.map((a,i)=>answerIndex(fields[i]!,a));
 if(example.some(x=>x<0))throw Error('Missing fixture: '+goal);
 return {kind:'slots',goal,hint,why,visual,fields,example,check:(a)=>a.length===fields.length&&a.every((n,i)=>Number.isInteger(n)&&n>=0&&n<fields[i]!.options.length)&&(rule?rule(a.map((n,i)=>fields[i]!.options[n]!)):same(a,example))};
}
export function one(goal:string,hint:string,why:string,visual:Visual,label:string,answer:number,extra:number[]=[]){return slots(goal,hint,why,visual,[field(label,numOptions(answer,extra))],[answer]);}
export function pattern(items:(number|string)[],missing:number[],choices:(number|string)[],rule:string,context:string):Slots{
 const displayed=items.map((x,i)=>missing.includes(i)?'?':String(x));
 const f=missing.map(i=>field('Space '+(i+1),unique(choices.map(String))));
 return slots('Complete '+context+'.','Look at how the nearby pieces change. '+rule,'The pattern continues using this rule: '+rule,{kind:'sequence',items:displayed},f,missing.map(i=>items[i]!));
}
export function cipher(word:string,shift:number,decode=false):Slots{
 const alphabet='ABCDEFGHIJKLMNOPQRSTUVWXYZ';const encode=(w:string,s:number)=>[...w].map(ch=>alphabet[(alphabet.indexOf(ch)+s+26)%26]).join('');
 const shown=decode?encode(word,shift):word, answer=decode?word:encode(word,shift);
 return slots((decode?'Decode ':'Encode ')+shown+' using a shift of '+shift+'.','Move '+shift+' letters '+(decode?'backwards':'forwards')+'. Wrap around at the end of the alphabet.','A shared shift rule lets us reverse a short code. It is a puzzle code, not modern password security.', {kind:'code',message:shown,shift,decode},[...answer].map((_,i)=>field('Letter '+(i+1),[...alphabet])),[...answer]);
}
export function digits(d:number[],condition:'largest'|'smallest'|'largestEven'|'smallestOdd',clue?:string):Slots{
 const arrangements=(xs:number[]):number[][]=>xs.length===1?[xs]:xs.flatMap((n,i)=>arrangements(xs.filter((_,j)=>j!==i)).map(a=>[n,...a]));
 const possible=arrangements(d).filter(a=>a[0]!==0&&(!condition.endsWith('Even')||a.at(-1)!%2===0)&&(!condition.endsWith('Odd')||a.at(-1)!%2===1));
 const nums=possible.map(a=>Number(a.join('')));const best=condition.startsWith('largest')?Math.max(...nums):Math.min(...nums);
 const words={largest:'largest number',smallest:'smallest number',largestEven:'largest even number',smallestOdd:'smallest odd number'}[condition];
 return slots('Build the '+words+' using each digit exactly once.'+(clue?' '+clue:''),'Start with the place that has the greatest effect. Check the last digit if there is an odd/even rule.','Place value and the final-digit rule help us compare all possible arrangements.', {kind:'tokens',labels:d.map((_,i)=>'Digit '+(i+1)),values:d.map(String)},d.map((_,i)=>field('Place '+(i+1),unique(d.map(String)))),[...String(best)]);
}
export function arithmetic(start:number,steps:{op:'+'|'-'|'×';n:number}[],context:string):Slots{
 let n=start;const answers=steps.map(s=>{n=s.op==='+'?n+s.n:s.op==='-'?n-s.n:n*s.n;return n;});
 return slots(context+' Start at '+start+'. Complete each stop.','Work out the first change, then use that result at the next stop.','An algorithm passes the result of one step to the next.',{kind:'sequence',items:[String(start),...steps.flatMap(s=>[s.op+' '+s.n,'?'])]},steps.map((s,i)=>field('After step '+(i+1)+' ('+s.op+s.n+')',numOptions(answers[i]!,[start,answers[i]!+s.n]))),answers);
}
export function allocate(labels:string[],weights:number[],target:number,unit:string,max:number[],example:number[],goal:string,extra?:(v:number[])=>boolean):Slots{
 return slots(goal+' Make exactly '+target+' '+unit+'.','Multiply each chosen amount by its value. Add those amounts and compare with the target.','An exact plan satisfies the total and every limit.',{kind:'measure',target,weights,unit},labels.map((s,i)=>field(s+' ('+weights[i]+' '+unit+' each)',Array.from({length:max[i]!+1},(_,j)=>String(j)))),example,(v)=>{const a=v.map(Number);return add(a.map((n,i)=>n*weights[i]!))===target&&(!extra||extra(a));});
}
export function fraction(den:number[],num:number[],goal:string,labels?:string[]):Slots{
 return slots(goal,'Divide each whole into equal-sized pieces. Compare parts of the same whole, not just the number of pieces.','A fraction describes equal parts of a whole; different partitions can show the same amount.',{kind:'fraction',denominators:den,numerators:num.map(()=>-1),labels:labels??den.map((_,i)=>'Strip '+(i+1))},den.map((d,i)=>field((labels?.[i]??'Strip '+(i+1))+' · filled parts out of '+d,Array.from({length:d+1},(_,j)=>String(j)))),num);
}
export function compareFractions(a:[number,number],b:[number,number],context:string):Slots{
 const relation=a[0]*b[1]===b[0]*a[1]?'Equal':a[0]*b[1]>b[0]*a[1]?'First':'Second';
 return slots(context+' Which strip shows more of the same whole? Choose Equal if they match.','Compare the shaded lengths. A part of a strip is not always the same size as a part of another strip.','Comparing equal wholes makes fraction comparisons meaningful.',{kind:'fraction',denominators:[a[1],b[1]],numerators:[a[0],b[0]],labels:['First','Second']},[field('Larger fraction',['First','Second','Equal'])],[relation]);
}
export function transform(source:number[],size:number,operation:'right'|'left'|'mirror'|'water'|'half'|'fold',goal:string):Paint{
 const target=Array(size*size).fill(0) as number[];const locked=Array(size*size).fill(-1) as number[];
 source.forEach((v,i)=>{const r=Math.floor(i/size),c=i%size;
 const j=operation==='right'?c*size+(size-1-r):operation==='left'?(size-1-c)*size+r:operation==='mirror'?r*size+size-1-c:operation==='water'?(size-1-r)*size+c:operation==='half'?(size-1-r)*size+size-1-c:r*size+size-1-c;
 if(operation==='fold'){if(c<Math.floor(size/2)){target[i]=v;target[j]=v;locked[i]=v;}}else target[j]=v;
 });
 const name={right:'quarter-turn right',left:'quarter-turn left',mirror:'left-right reflection',water:'top-bottom reflection',half:'half-turn',fold:'complete the mirror half'}[operation];
 return {kind:'paint',size,source:operation==='fold'?source.map((v,i)=>i%size<Math.floor(size/2)?v:0):source,target,locked,operation:name,goal:goal+' '+name.charAt(0).toUpperCase()+name.slice(1)+'.',hint:operation==='fold'?'Match the distance of each square from the middle line.':'Follow one marked square and work out where it moves. Then repeat for every other square.',why:'The transformed design keeps the position relationships determined by '+name+'.'};
}
export function blocks(heights:number[][],question:'total'|'hidden'|'front'|'right',column=0):Slots{
 const total=add(heights.flat()),visible=heights.flat().filter(n=>n>0).length;
 const answer=question==='total'?total:question==='hidden'?total-visible:question==='front'?Math.max(...heights.map(r=>r[column]!)):Math.max(...heights[column]!);
 const goal=question==='total'?'How many cubes are in all the stacks?':question==='hidden'?'How many cubes are below the top cube of each non-empty stack?':question==='front'?'Look from the front. How tall is column '+(column+1)+' in the skyline?':'Look from the right. How tall is row '+(column+1)+' in the skyline?';
 return one(goal,'Use the height of each stack. From the top you see one cube per occupied position; a skyline uses the tallest stack in that line.','A different viewpoint can hide cubes. A stack plan gives the information needed to count them.',{kind:'cubes',heights,question},'Number of cubes',answer,[visible,total,Math.max(...heights.flat())]);
}
export function cubeNet(labels:string[],which:number):Slots{
 // Fixed cross net: center (0,0), left, right, above, below, far right. Opposite pairs verified by fold orientation.
 const pos=[[1,1],[0,1],[2,1],[1,0],[1,2],[3,1]];
 const opposite=[5,2,1,4,3,0];
 const a=labels[opposite[which]!]!;
 return slots('Fold the net in your mind. Which face will be opposite '+labels[which]+'?','Imagine the centre face as the base. Fold its four neighbours upward, then close the last face.','Opposite cube faces never share an edge once the net is folded.',{kind:'net',faces:pos.map(([x,y],i)=>({x:x!,y:y!,name:labels[i]!}))},[field('Opposite face',labels)],[a]);
}
const dirs:Record<Move,[number,number]>={up:[-1,0],right:[0,1],down:[1,0],left:[0,-1]};
export function moveTo(p:number,m:Move,size:number,blocked:number[]):number|null{
 const [dr,dc]=dirs[m];const r=Math.floor(p/size)+dr,c=p%size+dc;const q=r*size+c;
 return r<0||r>=size||c<0||c>=size||blocked.includes(q)?null:q;
}
export function pathResult(c:Path,moves:Move[]){
 let p=c.start;const visited=[p];for(const m of moves){if(!Object.hasOwn(dirs,m))return {p,visited,valid:false};const q=moveTo(p,m,c.size,c.blocked);if(q===null)return {p,visited,valid:false};p=q;visited.push(p);}
 return {p,visited,valid:moves.length<=c.max&&p===c.end&&c.via.every(v=>visited.includes(v))};
}
export function route(size:number,start:number,end:number,blocked:number[],via:number[],goal:string,labels:Record<number,string>={},extra=2):Path{
 const q:{p:number;m:Move[];v:number[]}[]=[{p:start,m:[],v:[]}],seen=new Set<string>();let best:Move[]|undefined;
 while(q.length){const x=q.shift()!;const v=unique([...x.v,...(via.includes(x.p)?[x.p]:[])]).sort((a,b)=>a-b);const key=x.p+':'+v.join(',');if(seen.has(key))continue;seen.add(key);if(x.p===end&&via.every(n=>v.includes(n))){best=x.m;break;}for(const m of Object.keys(dirs) as Move[]){const y=moveTo(x.p,m,size,blocked);if(y!==null)q.push({p:y,m:[...x.m,m],v});}}
 if(!best)throw Error('No route: '+goal);
 return {kind:'path',size,start,end,blocked,via,max:best.length+extra,example:best,labels,goal:goal+' Visit every marked stop, then reach the flag in at most '+(best.length+extra)+' moves.',hint:'Trace a safe route in your mind first. Look for a short way between the stops.',why:'A sequence of moves can satisfy several map constraints. More than one route may work.'};
}
export const POUR_ACTIONS:PourAction[]=['fillA','fillB','emptyA','emptyB','AB','BA'];
export function pourStep(cap:[number,number],amount:[number,number],action:PourAction):[number,number]{
 const [a,b]=amount,[x,y]=cap;
 switch(action){case'fillA':return[x,b];case'fillB':return[a,y];case'emptyA':return[0,b];case'emptyB':return[a,0];case'AB':{const n=Math.min(a,y-b);return[a-n,b+n];}case'BA':{const n=Math.min(b,x-a);return[a+n,b-n];}}
}
export function pourState(c:Pour,actions:PourAction[]):[number,number]{return actions.reduce((a,m)=>pourStep(c.capacity,a,m),[0,0] as [number,number]);}
export function pour(cap:[number,number],target:number,context:string):Pour{
 const queue:{a:[number,number];m:PourAction[]}[]=[{a:[0,0],m:[]}],seen=new Set<string>();let example:PourAction[]|undefined;
 while(queue.length){const x=queue.shift()!;const k=x.a.join(',');if(seen.has(k))continue;seen.add(k);if(x.a.includes(target)){example=x.m;break;}for(const m of POUR_ACTIONS)queue.push({a:pourStep(cap,x.a,m),m:[...x.m,m]});}
 if(!example)throw Error('Impossible jug target');
 return {kind:'pour',capacity:cap,target,example,goal:context+' Measure exactly '+target+' litres in either container.',hint:'Fill, empty or pour into the other container until it is full. Track both amounts.',why:'Each pour transfers only what fits. A sequence of allowed transfers can make a new amount.'};
}
export function pairs(left:string[],right:string[],valid:(l:number,r:number)=>boolean,goal:string,hint:string):Pairs{
 const good=left.flatMap((_,i)=>right.flatMap((_,j)=>valid(i,j)?[i*right.length+j]:[]));
 if(!good.length||good.length===left.length*right.length)throw Error('Pair choices need both valid and invalid combinations');
 return {kind:'pairs',left,right,valid:good,goal,hint,why:'Listing combinations systematically helps find all possibilities without duplicates.'};
}
export function order(labels:string[],solution:string[],context:string,clue:string):Slots{
 return slots(context+' Arrange the cards. '+clue,'Start with a card whose position is fixed. Then use each relationship to place another card.','An ordering solution must satisfy every relationship together.',{kind:'tokens',labels:labels.map((_,i)=>'Card '+(i+1)),values:labels},labels.map((_,i)=>field('Position '+(i+1),labels)),solution);
}
export function chart(labels:string[],vals:number[],question:'total'|'difference'|'build'|'largest'|'key',indices:[number,number]=[0,1],keyValue=1):Slots{
 const visual:Visual={kind:'chart',labels,values:vals,unit:'items',keyValue:question==='key'?keyValue:undefined,build:question==='build'};
 if(question==='build')return slots('Build the bars from the counts.','Read one count at a time and set its bar to the same value.','Each bar represents a quantity using the same scale.',visual,labels.map((l,i)=>field(l,numOptions(vals[i]!,[0,vals[(i+1)%vals.length]!]))),vals);
 if(question==='largest'){const biggest=labels[vals.indexOf(Math.max(...vals))]!;return slots('Which group has the most items?','Compare the bar heights on the same scale.','The longest bar represents the greatest quantity.',visual,[field('Largest group',labels)],[biggest]);}
 const answer=question==='total'?add(vals):question==='difference'?Math.abs(vals[indices[0]]!-vals[indices[1]]!):vals[indices[0]]!*keyValue;
 const goal=question==='total'?'How many items are shown altogether?':question==='difference'?'How many more items does the larger of '+labels[indices[0]]+' and '+labels[indices[1]]+' have?':'Each symbol is worth '+keyValue+' items. How many items does '+labels[indices[0]]+' represent?';
 return one(goal,'Read the labels and scale before adding, subtracting or multiplying.','A chart uses a common unit or key to represent data.',visual,'Number of items',answer,vals);
}
export function clock(start:number,duration:number,context:string):Slots{
 const end=(start+duration)%720;const fmt=(n:number)=>{n=(n+720)%720;return (Math.floor(n/60)||12)+':'+String(n%60).padStart(2,'0');};
 return slots(context+' starts at '+fmt(start)+' and lasts '+duration+' minutes. When does it finish?','Move the minute hand forward by the duration. Cross into the next hour after 60 minutes.','Elapsed time can be added to a start time to find the finish time.',{kind:'clock',minutes:start},[field('Finish time',unique([fmt(end),fmt(start),fmt(end+10),fmt(end+60),fmt(end-5)]).sort())],[fmt(end)]);
}
export function compass(start:number,turns:number[],context:string):Slots{
 const names=['North','North-east','East','South-east','South','South-west','West','North-west'];const answer=((start+add(turns.map(n=>n/45)))%8+8)%8;
 return slots(context+' Start facing '+names[start]+'. Turn '+turns.map(n=>Math.abs(n)+'° '+(n<0?'left':'right')).join(', then ')+'. Where do you face?','A right turn moves clockwise. A left turn moves in the opposite direction. Keep track of the direction after each turn.','Angles describe turns, including their amount and direction.',{kind:'compass',direction:start,turns},[field('Final direction',names)],[names[answer]!]);
}
export function tablePuzzle(headers:string[],rows:string[][],goal:string,answer:number,hint:string):Slots{return one(goal,hint,'Read the relevant values and combine them without confusing the units.',{kind:'table',headers,rows},'Answer',answer);}
export function shapeCount(items:{name:string;shape:string;count:number}[],goal:string,sides:number):Slots{
 const answer=add(items.filter(i=>Number(i.shape)===sides).map(i=>i.count));
 return one(goal,'Count only the shapes with the requested number of sides. Add the counts.','A shape can be grouped by a property such as the number of sides.',{kind:'shape',items},'Matching shapes',answer);
}
export function solved(c:Challenge,a:Attempt):boolean{
 switch(c.kind){
 case'slots':return c.check(a.values);
 case'paint':return same(c.target,a.cells);
 case'path':return pathResult(c,a.moves).valid;
 case'pour':return a.pours.length>0&&a.pours.length<=40&&a.pours.every(x=>POUR_ACTIONS.includes(x))&&pourState(c,a.pours).includes(c.target);
 case'pairs':return same([...a.pairs].sort((x,y)=>x-y),[...c.valid].sort((x,y)=>x-y));
 }
}
export function fixture(c:Challenge):Attempt{
 const a=blank(c);switch(c.kind){case'slots':a.values=c.example;break;case'paint':a.cells=c.target;break;case'path':a.moves=c.example;break;case'pour':a.pours=c.example;break;case'pairs':a.pairs=c.valid;break;}return a;
}
