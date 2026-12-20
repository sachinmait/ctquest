import { type ExpansionGame,type Puzzle,card,visual,pick,step,dial,toggle,sum,exact } from './types';
const game=(id:string,title:string,subtitle:string,icon:string,mechanic:string,levels:Puzzle[]):ExpansionGame=>({id:id+'-B',missionId:id,title,subtitle,icon,mechanic,levels:levels as [Puzzle,Puzzle,Puzzle]});
const choices=(n:number)=>Array.from({length:n},(_,i)=>String(i+1));
const vals=(v:number[],i:number)=>v[i]??0;
const status=(b:boolean):'good'|'warn'=>b?'good':'warn';

// 1. Resource scheduling: three jobs, two helpers, dependencies and real time intervals.
function schedule(title:string,names:string[],dur:number[],deadline:number):Puzzle{
 const controls=names.map((name,i)=>pick(name,['box','hand','flag'][i]!,choices(deadline)));
 const finish=(v:number[],i:number)=>vals(v,i)+dur[i]!;
 const actual=(v:number[])=>v.every((s,i)=>s>=0&&finish(v,i)<=deadline)&&finish(v,0)<=v[2]!&&finish(v,1)<=v[2]!;
 const solution=[0,0,Math.max(dur[0]!,dur[1]!)];
 return {title,instruction:'Two helpers can work at the same time. Start the two preparation jobs before the final job. Finish before the clock runs out.',hint:'Start both preparation jobs together. The final job waits for both.',controls,solution,check:actual,
 view:v=>visual('timeline','Plan the work',names.map((n,i)=>card(n,controls[i]!.icon,v[i]!<0?`${dur[i]} time blocks`:`Starts block ${v[i]!+1} · ends after block ${finish(v,i)}`,v[i]!<0?'off':finish(v,i)<=deadline?'on':'warn',dur[i])),`Deadline: ${deadline} blocks. ${names[2]} needs both jobs finished.`), feedback:'Check that both preparation jobs end before the last one, and that nothing runs past the deadline.',success:'Two helpers saved time! Your plan fits.'};
}
// 2. Energy/water growth simulation over days; a simple, clearly labelled toy model.
function grow(title:string,weather:number[],need:number):Puzzle{
 const controls=weather.map((n,i)=>step(`Water on day ${i+1} (${n?'sunny':'cloudy'})`,'drop',3));
 const simulate=(v:number[])=>{let moisture=1,health=0;return weather.map((sun,i)=>{moisture=Math.min(5,moisture+vals(v,i));const ok=moisture>=2&&moisture<=4; if(ok)health+=sun?2:1;const record={moisture,health,ok};moisture=Math.max(0,moisture-(sun?2:1));return record;});};
 const solution=weather.map((_,i)=>i===0?2:weather[i-1]?2:1);
 return {title,instruction:'Give the seedling water each day. Keep its soil between 2 and 4 drops when the sun comes out.',hint:'Sunny days dry the soil by two drops. Cloudy days dry it by one.',controls,solution,check:v=>simulate(v).every(x=>x.ok)&&simulate(v).at(-1)!.health>=need,view:v=>visual('bars','The plant diary',simulate(v).map((x,i)=>card(`Day ${i+1}`,weather[i]?'sun':'cloud',`Soil ${x.moisture}/5 · growth ${x.health}`,status(x.ok),x.moisture)), 'Simplified plant model; real plants need species-specific care.'),feedback:'Try a different watering plan. Too much and too little both hurt this model plant.',success:'Your plant stayed healthy throughout the diary.'};
}
// 3. Graph construction with a tight bridge-material budget.
function bridge(title:string,costs:number[],budget:number):Puzzle{
 const edges:[[number,number],[number,number],[number,number],[number,number],[number,number]]=[[0,1],[1,3],[0,2],[2,3],[1,2]];
 const names=['Camp','Island A','Island B','Tower'];
 const controls=edges.map(([a,b],i)=>toggle(`${names[a]} ↔ ${names[b]} · ${costs[i]} planks`,'route','Build','Skip'));
 const reach=(v:number[])=>{const seen=new Set([0]);for(let k=0;k<4;k++)edges.forEach(([a,b],i)=>{if(v[i]&&(seen.has(a)||seen.has(b))){seen.add(a);seen.add(b);}});return seen;};
 const spent=(v:number[])=>sum(v.map((n,i)=>n*costs[i]!));
 const solution=costs[0]!+costs[1]!<=budget?[1,1,0,0,0]:[0,0,1,1,0];
 return {title,instruction:`Build bridges from Camp to Tower using at most ${budget} planks. You can choose any connected route.`,hint:'Look at the total cost of each two-bridge route.',controls,solution,check:v=>reach(v).has(3)&&spent(v)<=budget,view:v=>visual('network','Island links',edges.map(([a,b],i)=>({...card(`${names[a]} ↔ ${names[b]}`,'route',`${costs[i]} planks`,v[i]?'on':'off'),control:i})), `Planks used: ${spent(v)}/${budget}. Tower ${reach(v).has(3)?'connected':'not connected'}.`),feedback:'The tower needs a continuous connection within the plank budget.',success:'You connected the islands without wasting planks.'};
}
// 4. Debug a function using independent test values rather than reordering steps.
function repair(title:string,inputs:number[],a:number,b:number):Puzzle{
 const opts=['+ 1','+ 2','× 2','× 3','− 1','− 2'];
 const ops=[(x:number)=>x+1,(x:number)=>x+2,(x:number)=>x*2,(x:number)=>x*3,(x:number)=>x-1,(x:number)=>x-2];
 const controls=[pick('First number machine','gear',opts),pick('Second number machine','wrench',opts)];
 const target=(x:number)=>ops[b]!(ops[a]!(x));
 const run=(v:number[],x:number)=>ops[v[1]??-1]?.(ops[v[0]??-1]?.(x)??NaN)??NaN;
 return {title,instruction:'Repair both machine settings so all three test numbers come out right.',hint:'Try each operation and watch how it changes more than one number.',controls,solution:[a,b],check:v=>inputs.every(x=>run(v,x)===target(x)),view:v=>visual('cards','Test bench',inputs.map(x=>card(`${x} goes in`,'gear',`Expected ${target(x)} · actual ${Number.isFinite(run(v,x))?run(v,x):'—'}`,status(run(v,x)===target(x))))),feedback:'Some test numbers still come out wrong. Try a different machine setting.',success:'All the number tests work! You repaired the machine.'};
}
// 5. Find a unique matching object using multiple simultaneous features.
function mystery(title:string,target:number,objects:{name:string;colour:number;shape:number;size:number}[]):Puzzle{
 const colours=['Red','Blue','Green'],shapes=['Round','Square','Triangle'],sizes=['Small','Large'];const item=objects[target]!;
 const controls=[pick('Colour clue','sparkles',['Any',...colours]),pick('Shape clue','triangle',['Any',...shapes]),pick('Size clue','ruler',['Any',...sizes])];
 const matches=(v:number[])=>objects.filter(o=>(v[0]!<=0||o.colour===v[0]!-1)&&(v[1]!<=0||o.shape===v[1]!-1)&&(v[2]!<=0||o.size===v[2]!-1));
 const solution=[item.colour+1,item.shape+1,item.size+1];
 return {title,instruction:`The treasure is ${colours[item.colour]!.toLowerCase()}, ${shapes[item.shape]!.toLowerCase()} and ${sizes[item.size]!.toLowerCase()}. Find clues that leave only ${item.name}.`,hint:'One clue may match several objects. Combine clues until only the treasure remains.',controls,solution,check:v=>matches(v).length===1&&matches(v)[0]===item,view:v=>visual('cards','Mystery collection',objects.map(o=>card(o.name,['circle','square','triangle'][o.shape],`${colours[o.colour]} · ${sizes[o.size]}`,matches(v).includes(o)?'on':'off')), `${matches(v).length} possible objects`),feedback:'More than one object matches, or the treasure has been left out.',success:'Your clues identify exactly one treasure.'};
}
// 6. Rotate individual connectors to form a continuous path, not a picture pattern.
function turntable(title:string,turns:number[]):Puzzle{
 const controls=turns.map((_,i)=>dial(`Rotate connector ${i+1}`,'rotate',['0°','90°','180°','270°']));
 const edges=[[0,1],[1,2],[2,3],[3,0]];
 const desired=turns.map(t=>edges[t]!);
 const actual=(v:number[],i:number)=>edges[vals(v,i)]!;
 return {title,instruction:'Turn each elbow connector so its two openings match the direction marks beside it.',hint:'Every quarter-turn moves both openings one side clockwise.',controls,solution:turns,check:v=>v.every((_,i)=>exact(actual(v,i),desired[i]!)),view:v=>({type:'grid',title:'Connector workshop',columns:turns.length,cards:turns.map((_,i)=>({...card(`Connector ${i+1}`,'rotate',`Open now: ${['N','E','S','W'][actual(v,i)[0]!]} + ${['N','E','S','W'][actual(v,i)[1]!]} · Needs ${['N','E','S','W'][desired[i]![0]!]} + ${['N','E','S','W'][desired[i]![1]!]}`,status(exact(actual(v,i),desired[i]!))),control:i,rotation:vals(v,i)*90}))}),feedback:'At least one connector still faces the wrong edges.',success:'All connector openings line up!'}; 
}
// 7. Constraint satisfaction with positions and clues, no classification tree.
function cluegrid(title:string,names:string[],target:number[]):Puzzle{
 const controls=names.map(n=>pick(`Place ${n}`,'paw',['Left','Middle','Right']));
 const clues=`${names[target.indexOf(0)]} is left of ${names[target.indexOf(1)]}. ${names[target.indexOf(2)]} is on the right.`;
 return {title,instruction:`Seat all three visitors using the clues. ${clues}`,hint:'A seat can hold only one visitor. Start with the visitor whose place is fixed.',controls,solution:target,check:v=>new Set(v).size===3&&v[target.indexOf(0)]!<v[target.indexOf(1)]!&&v[target.indexOf(2)]===2,view:v=>({type:'grid',title:'Three seats',columns:3,cards:['Left','Middle','Right'].map((n,i)=>card(n,'school',names.filter((_,j)=>v[j]===i).join(' + ')||'Empty',names.filter((_,j)=>v[j]===i).length>1?'warn':'on'))}),feedback:'One visitor may be in the wrong seat or sharing a seat. Read the two clues again.',success:'All visitors have their own correct seat.'};
}
// 8. Exact resource packing using reusable containers.
function pack(title:string,n:number,sizes:number[],limit:number,solution:number[]):Puzzle{
 const controls=sizes.map(s=>step(`${s}-seat reusable tray`,'box',limit));
 const places=(v:number[])=>sum(v.map((x,i)=>x*sizes[i]!));
 return {title,instruction:`Make exactly ${n} snack spaces using no more than ${limit} reusable trays. No spare spaces!`,hint:'Multiply each tray size by how many trays you choose, then add.',controls,solution,check:v=>places(v)===n&&sum(v)<=limit,view:v=>visual('meter','Snack tray capacity',sizes.map((s,i)=>card(`${s} spaces per tray`,'box',`${v[i]} trays × ${s} = ${v[i]!*s}`,v[i]?'on':'off',v[i]!*s)),`${places(v)}/${n} snack spaces · ${sum(v)}/${limit} trays`),feedback:'Match the exact snack count and stay within the tray limit.',success:'You served everyone with no wasted spaces.'};
}
// 9. Boolean switching circuit, real live lamp state.
function circuit(title:string,goal:number[],invert:boolean):Puzzle{
 const controls=['Main switch','Lamp A switch','Lamp B switch'].map(n=>toggle(n,'switch'));
 const run=(v:number[])=>[Number(Boolean(v[0]&&v[1])),Number(Boolean(v[0]&&(invert?!v[2]:v[2])))];
 const solution=[1,goal[0]!,invert?1-goal[1]!:goal[1]!];
 return {title,instruction:`Power Lamp A ${goal[0]?'on':'off'} and Lamp B ${goal[1]?'on':'off'}. The main switch feeds both lamps.${invert?' Lamp B has a reverse switch.':''}`,hint:'The main switch must be on for either lamp to shine.',controls,solution,check:v=>exact(run(v),goal),view:v=>visual('network','Switchboard',run(v).map((x,i)=>card(`Lamp ${i?'B':'A'}`,'lightbulb',x?'Glowing':'Dark',x?'on':'off')), `Main power ${v[0]?'on':'off'}`),feedback:'The lamps do not match the requested states.',success:'The circuit lights exactly the lamps you need.'};
}
// 10. Calibrate a sensing band on real readings rather than match device icons.
function calibrate(title:string,readings:number[],target:number[],lo:number,hi:number):Puzzle{
 const controls=[dial('Lowest accepted reading','radar',Array.from({length:11},(_,i)=>String(i))),dial('Highest accepted reading','radar',Array.from({length:11},(_,i)=>String(i)))];
 const detected=(v:number[])=>readings.map(x=>Number(x>=v[0]!&&x<=v[1]!));
 return {title,instruction:'Set the two sensor limits. Accept the wanted readings and reject all other readings.',hint:'Place the lower limit just before the smallest wanted reading and the upper limit just after the largest.',controls,solution:[lo,hi],check:v=>v[0]!<=v[1]!&&exact(detected(v),target),view:v=>visual('bars','Calibration test strip',readings.map((r,i)=>card(`Reading ${r}`,'radar',`${target[i]?'Want':'Reject'} · detector ${detected(v)[i]?'accepts':'rejects'}`,status(detected(v)[i]===target[i]),r)),`Simulated readings. Accepted range: ${v[0]} to ${v[1]}`),feedback:'Some readings are not handled correctly. Adjust the range.',success:'The sensor detects the wanted readings and rejects the rest.'};
}
// 11. Place a sprite at an exact coordinate and scale using live stage.
function stage(title:string,target:number[]):Puzzle{
 const controls=[step('Across','right',5),step('Up','arrow',5),dial('Sprite size','ruler',['Small','Medium','Large'])];
 return {title,instruction:`Move the sprite to column ${target[0]}, row ${target[1]} and set its size to ${['small','medium','large'][target[2]!]}. The grid starts at zero.`,hint:'Across changes the horizontal position; Up changes the vertical position.',controls,solution:target,check:v=>exact(v,target),view:v=>({type:'stage',title:'Live sprite stage',note:`Position (${v[0]}, ${v[1]})`,cards:[card('Target','flag',`(${target[0]}, ${target[1]})`)],marker:{x:v[0]!,y:v[1]!,size:v[2]!},points:[{x:target[0]!,y:target[1]!,className:'target',label:'Target'}]}),feedback:'Check both coordinates and the size of your sprite.',success:'Your sprite is exactly where you wanted it.'};
}
// 12. Device energy design: select required functions while satisfying a finite budget.
function power(title:string,features:string[],costs:number[],required:number[],budget:number):Puzzle{
 const controls=features.map((s,i)=>toggle(`${s} · ${costs[i]} units`,'switch','Enable','Off'));
 const spent=(v:number[])=>sum(v.map((x,i)=>x*costs[i]!));
 const solution=features.map((_,i)=>Number(required.includes(i)));
 return {title,instruction:`Enable ${required.map(i=>features[i]).join(' and ')} while using no more than ${budget} battery units.`,hint:'Turn off functions that the gadget does not need.',controls,solution,check:v=>required.every(i=>v[i]===1)&&spent(v)<=budget,view:v=>visual('meter','Energy meter',features.map((n,i)=>({...card(n,'switch',`${v[i]?'Using':'Saving'} ${costs[i]} units`,v[i]?'on':'off'),control:i})), `Energy: ${spent(v)} / ${budget}`),feedback:'A required function is off, or the energy limit was exceeded.',success:'Your gadget does the job within its battery budget.'};
}
// 13. Redact a fictional message precisely without removing safe public information.
function redact(title:string,parts:string[],sensitive:number[]):Puzzle{
 const controls=parts.map(n=>toggle(n,'lock','Hide','Keep'));
 const solution=parts.map((_,i)=>Number(sensitive.includes(i)));
 return {title,instruction:'Make the pretend notice safe to share. Hide private details but leave the helpful public information visible.',hint:'Protect passwords, contact details, personal addresses and identifying details. Do not hide public event information.',controls,solution,check:v=>exact(v,solution),view:v=>visual('document','Preview of the fictional notice',parts.map((n,i)=>({...card(v[i]?'████████':n,v[i]?'lock':'mail',v[i]?'Hidden':'Visible',v[i]?'off':'on'),control:i})),'All details in this puzzle are fictional.'),feedback:'Check the private parts of the notice again. Keep the public information readable.',success:'Your notice protects privacy and still tells people what they need.'};
}
// 14. Gripper simulation: optimize robot physical control for material limits.
function grip(title:string,minimum:number,maximum:number,weight:number,distance:number):Puzzle{
 const controls=[step('Gripper strength','hand',8),step('Travel speed','wind',5)];
 const safe=(v:number[])=>v[0]!>=minimum&&v[0]!<=maximum&&v[1]!>=1&&v[1]!*weight<=distance;
 return {title,instruction:`Move the object safely. Grip strength must be ${minimum}–${maximum}; speed × weight must not exceed ${distance}. Weight is ${weight}.`,hint:'Too little grip drops it; too much grip damages it. Slow down a heavy object.',controls,solution:[minimum,1],check:safe,view:v=>visual('meter','Robot grip test',[card('Grip','hand',v[0]!<minimum?'Too loose':v[0]!>maximum?'Too tight':'Safe strength',status(v[0]!>=minimum&&v[0]!<=maximum),v[0]),card('Motion','wind',`Load × speed = ${v[1]!*weight}`,status(v[1]!>=1&&v[1]!*weight<=distance),v[1])], 'A simple imaginary robot control model.'),feedback:'The object needs a safe grip and a safe moving speed.',success:'The robot moved the object safely using precise instructions.'};
}
// 15. Clock arithmetic: calculate a finishing time, not reorder a routine.
function clock(title:string,start:number,minutes:number):Puzzle{
 const end=(start+minutes)%720;
 const controls=[dial('Hour hand','clock',Array.from({length:12},(_,i)=>String(i===0?12:i))),dial('Minutes','clock',Array.from({length:12},(_,i)=>String(i*5).padStart(2,'0')))];
 const solution=[Math.floor(end/60),end%60/5];
 const fmt=(m:number)=>`${Math.floor(m/60)%12||12}:${String(m%60).padStart(2,'0')}`;
 return {title,instruction:`Start at ${fmt(start)}. Spend ${minutes} minutes on the activity. Set the finish time.`,hint:'Add the minutes first. When they reach 60, move to the next hour.',controls,solution,check:v=>v[0]!*60+v[1]!*5===end,view:v=>({type:'clock',title:'Clock captain',clock:v[0]!*60+v[1]!*5,cards:[card('Start','clock',fmt(start)),card('Activity','clock',`${minutes} min`),card('Your finish','flag',fmt(v[0]!*60+v[1]!*5))]}),feedback:'Think about crossing the hour. Add the activity time to the start.',success:'Your finish time is correct.'};
}
// 16. 2D exhibit spatial planning: no overlap and reserve a clear entrance cell.
function exhibit(title:string,shapes:number[][],reserved:number,solution:number[]):Puzzle{
 const size=4;const controls=shapes.map((s,i)=>pick(`Place exhibit ${i+1} (${s[0]}×${s[1]})`,'box',Array.from({length:16},(_,n)=>`Row ${Math.floor(n/4)+1}, col ${n%4+1}`)));
 const occupied=(v:number[])=>{const cells=Array.from({length:16},()=>[] as number[]);let bad=false;shapes.forEach(([w,h],i)=>{const anchor=v[i]!;if(anchor<0){bad=true;return;}const x=anchor%4,y=Math.floor(anchor/4);for(let a=0;a<w!;a++)for(let b=0;b<h!;b++){if(x+a>=size||y+b>=size)bad=true;else cells[(y+b)*4+x+a]!.push(i+1);}});return {cells,bad};};
 return {title,instruction:`Fit all three exhibits into a 4×4 room. Do not overlap and leave the marked entrance space empty.`,hint:'Start with the widest exhibit. Each choice marks its top-left corner.',controls,solution,check:v=>{const x=occupied(v);return !x.bad&&x.cells[reserved]!.length===0&&x.cells.every(c=>c.length<=1);},view:v=>({type:'grid',title:'Exhibition floor',columns:4,cards:occupied(v).cells.map((c,i)=>card(i===reserved?'Entrance':c.length?c.map(x=>`Exhibit ${x}`).join(' + '):'Empty',i===reserved?'door':c.length?'box':undefined,`R${Math.floor(i/4)+1} C${i%4+1}`,c.length>1||i===reserved&&c.length?'warn':c.length?'on':'off'))}),feedback:'Keep the exhibits inside the room, separate and away from the entrance.',success:'Everything fits, with a clear entrance.'};
}
const objects=[{name:'Ruby',colour:0,shape:0,size:0},{name:'Sapphire',colour:1,shape:0,size:1},{name:'Jade',colour:2,shape:2,size:0},{name:'Amber',colour:0,shape:1,size:1},{name:'Topaz',colour:1,shape:2,size:0}];
export const GRADE3_EXPANSION=[
 game('G3-U1-M1','Picnic Planner','Plan jobs done together.','clock','Parallel task scheduling',[
 schedule('Picnic setup',['Wash fruit','Lay mat','Serve picnic'],[2,2,1],3),schedule('Reading corner',['Bring books','Arrange rugs','Open corner'],[3,2,1],4),schedule('Art stall',['Mix colours','Set paper','Start painting'],[2,3,2],5)]),
 game('G3-U1-M2','Seedling Keeper','Run a tiny growth simulation.','sprout','Resource simulation',[
 grow('Three sunny days',[1,1,1],6),grow('Cloudy spell',[0,0,1],4),grow('Changing weather',[1,0,1,0],6)]),
 game('G3-U1-M3','Island Bridge Builder','Connect islands with a plank budget.','route','Weighted network connectivity',[
 bridge('Cross the lagoon',[2,2,5,2,4],4),bridge('Visit the tower',[4,4,2,3,4],5),bridge('Save more planks',[3,3,5,3,5],6)]),
 game('G3-U1-M4','Number Machine Repair','Debug a machine by running tests.','wrench','Function composition debugging',[
 repair('Double then add',[1,3,5],2,0),repair('Add then triple',[2,4,6],1,3),repair('Triple then subtract',[1,4,7],3,5)]),
 game('G3-U2-M1','Mystery Backpack','Use clues to find one treasure.','gem','Intersection of attribute filters',[
 mystery('Find Ruby',0,objects),mystery('Find Jade',2,objects),mystery('Find Amber',3,objects)]),
 game('G3-U2-M2','Connector Turntable','Turn elbow connectors to match edges.','rotate','Spatial rotation',[
 turntable('Two elbows',[1,3]),turntable('Three elbows',[2,1,3]),turntable('Four elbows',[3,2,1,2])]),
 game('G3-U2-M3','Clue Grid Cafe','Seat visitors with logic clues.','paw','All-different spatial constraints',[
 cluegrid('Animal cafe',['Cat','Rabbit','Duck'],[1,2,0]),cluegrid('Forest seats',['Owl','Deer','Fox'],[2,0,1]),cluegrid('Garden visitors',['Bird','Bee','Frog'],[0,2,1])]),
 game('G3-U2-M4','Zero Waste Picnic','Pack just enough reusable trays.','box','Exact capacity optimisation',[
 pack('Six friends',6,[2,3,4],2,[0,2,0]),pack('Nine friends',9,[2,3,5],3,[2,0,1]),pack('Twelve friends',12,[3,4,5],3,[0,3,0])]),
 game('G3-U3-M1','Lamp Switchboard','Light the right connected lamps.','lightbulb','Live circuit switching',[
 circuit('One lamp',[1,0],false),circuit('Two lamps',[1,1],false),circuit('Reverse switch',[0,1],true)]),
 game('G3-U3-M2','Sensor Tuning Lab','Tune a sensor with sample readings.','radar','Interval detection calibration',[
 calibrate('Detect medium light',[1,3,4,7,9],[0,1,1,0,0],3,4),calibrate('Sound band',[0,2,5,6,8],[0,0,1,1,0],5,6),calibrate('Pressure band',[1,2,3,7,8,10],[0,1,1,1,0,0],2,7)]),
 game('G3-U3-M3','Sprite Stage Director','Move a sprite by coordinates.','flag','Coordinate and scale control',[
 stage('Centre stage',[2,2,1]),stage('High stage',[4,4,2]),stage('Side stage',[5,1,1])]),
 game('G3-U3-M4','Battery Buddy','Power a helpful gadget efficiently.','switch','Conditional resource budgeting',[
 power('Smart torch',['Lamp','Bell','Fan'],[3,2,4],[0],3),power('Plant monitor',['Sensor','Bell','Decorative lights'],[2,2,3],[0,1],4),power('Quiet library helper',['Display','Sensor','Music','Fan'],[4,2,3,3],[0,1],6)]),
 game('G3-U4-M1','Secret Ink Editor','Redact private information.','lock','Selective data redaction',[
 redact('Club notice',['Drawing club meets Friday','Test password: abc123','Bring crayons','Pretend home address'],[1,3]),redact('Library flyer',['Public library opens at 10','Fictional student phone number','Books available','Personal PIN: 1234'],[1,3]),redact('School fair',['Fair in hall','Pretend pupil ID 009','Open 11–2','Private family photo caption','Bring a water bottle'],[1,3])]),
 game('G3-U4-M2','Robot Gripper Rescue','Control strength and speed.','hand','Physical set-point constraints',[
 grip('Move a sponge',1,3,1,4),grip('Move a toy block',3,6,2,4),grip('Carry a fragile model',2,3,3,3)]),
 game('G3-U4-M3','Clock Captain','Work out the end of a healthy activity.','clock','Elapsed-time clock arithmetic',[
 clock('Reading time',7*60+20,25),clock('Outdoor play',4*60+45,30),clock('Bedtime routine',8*60+50,35)]),
 game('G3-U4-M4','Exhibition Floor Planner','Fit exhibits into a room.','box','Spatial rectangle packing',[
 exhibit('Garden exhibit',[[2,1],[1,2],[1,1]],15,[0,2,8]),exhibit('Machine fair',[[2,2],[1,2],[2,1]],0,[5,3,12]),exhibit('Privacy fair',[[1,3],[2,2],[2,1]],15,[0,1,9])])
];
