import {type ExpansionGame,type Puzzle,card,visual,pick,step,dial,toggle,sum,exact} from './types';
const game=(id:string,title:string,subtitle:string,icon:string,mechanic:string,levels:Puzzle[]):ExpansionGame=>({id:id+'-B',missionId:id,title,subtitle,icon,mechanic,levels:levels as [Puzzle,Puzzle,Puzzle]});
const status=(b:boolean):'good'|'warn'=>b?'good':'warn';

// 17. Run-length encoding: compressed representation of a repeated message.
function compress(title:string,runs:[string,number][]):Puzzle{
 const controls=runs.map(([s],i)=>step(`Run ${i+1}: ${s}`,'repeat',8));
 const text=runs.map(([s,n])=>s.repeat(n)).join('');
 const expansion=(v:number[])=>runs.map(([s],i)=>s.repeat(v[i]??0)).join('');
 return {title,instruction:'Store a repeated message using one symbol and a count for each run. Make the same message with fewer pieces.',hint:'Count each group of the same symbol. Start a new group when the symbol changes.',controls,solution:runs.map(r=>r[1]),check:v=>expansion(v)===text&&runs.every((_,i)=>v[i]!>0)&&runs.length*2<text.length,view:v=>visual('tape','Compression machine',[card('Original','mail',text),card('Packed','box',runs.map(([s],i)=>`${s}×${v[i]}`).join(' | ')),card('Unpacked','copy',expansion(v)||'Empty',status(expansion(v)===text))],`Original: ${text.length} symbols · packed: ${runs.length*2} symbol/count pieces`),feedback:'The unpacked message must exactly match the original.',success:'The message is shorter to store and can be unpacked without loss.'};
}
// 18. Test all input combinations of a two-gate logic circuit, not a branch menu.
const truth=(op:number,a:boolean,b:boolean)=>op===0?a&&b:op===1?a||b:op===2?a!==b:false;
function logic(title:string,targetOp:number,invert:number):Puzzle{
 const controls=[pick('Logic gate','gear',['AND','OR','XOR']),pick('Output switch','switch',['Normal','NOT (reverse)'])];
 const combos=[[false,false],[false,true],[true,false],[true,true]] as const;
 const expected=combos.map(([a,b])=>Number(truth(targetOp,a,b)!==Boolean(invert)));
 const run=(v:number[])=>combos.map(([a,b])=>v[0]!<0||v[1]!<0?-1:Number(truth(v[0]!,a,b)!==Boolean(v[1])));
 return {title,instruction:`Build a two-input gate. The output should follow the goal column for all four tests. AND means both, OR means at least one, XOR means exactly one.`,hint:'Try the gate on all four input pairs. Reverse the output only if needed.',controls,solution:[targetOp,invert],check:v=>exact(run(v),expected),view:v=>visual('cards','Logic test table',combos.map(([a,b],i)=>card(`A=${Number(a)} · B=${Number(b)}`,'switch',`Goal ${expected[i]} · Actual ${run(v)[i]!<0?'—':run(v)[i]}`,status(run(v)[i]===expected[i])))),feedback:'At least one of the four test combinations does not match the goal.',success:'Your logic circuit passes every test.'};
}
// 19. Broadcast a signal; listeners react simultaneously.
function broadcast(title:string,names:string[],goals:number[],msg:string[]):Puzzle{
 const controls=names.map(n=>pick(`Tune ${n}`,'radio',['Listen to red','Listen to blue','Mute']));
 const run=(v:number[])=>msg.map(c=>names.map((_,i)=>Number(v[i]===(c==='red'?0:1))));
 const solution=goals;
 const expected=run(goals);
 return {title,instruction:'Tune every listener to the right message. When the broadcaster sends a colour, all matching listeners react together. Match both target rows.',hint:'A listener can respond to one colour only, or stay silent.',controls,solution,check:v=>run(v).every((r,i)=>exact(r,expected[i]!)),view:v=>visual('timeline','Broadcast rehearsal',msg.map((c,i)=>card(`${c.toUpperCase()} message`,'radio',`Goal: ${names.filter((_,j)=>expected[i]![j]).join(', ')||'none'} · Live: ${names.filter((_,j)=>run(v)[i]![j]).join(', ')||'none'}`,status(exact(run(v)[i]!,expected[i]!))))),feedback:'Compare which listeners react to each message.',success:'Every listener received the intended broadcast.'};
}
// 20. Timed drawbridge controller with overlapping occupancy intervals.
function drawbridge(title:string,boats:number[][],windows:number[][],solution:number[]):Puzzle{
 const controls=[step('Bridge opens at time','clock',9),step('Open for time blocks','clock',6)];
 const end=(v:number[])=>v[0]!+v[1]!;
 const water=(v:number[])=>boats.every(([a,b])=>v[0]!<=a!&&end(v)>=b!);
 const road=(v:number[])=>windows.every(([a,b])=>end(v)<=a!||v[0]!>=b!);
 return {title,instruction:'Choose when the drawbridge opens and for how long. Every boat needs an open bridge; every road window needs it closed.',hint:'Cover all boat time blocks without touching a road-crossing block.',controls,solution,check:v=>v[1]!>0&&end(v)<=10&&water(v)&&road(v),view:v=>visual('timeline','Drawbridge schedule',['Bridge open',...boats.map((_,i)=>`Boat ${i+1}`),...windows.map((_,i)=>`Road window ${i+1}`)].map((n,i)=>{const pair=i===0?[v[0],end(v)]:i<=boats.length?boats[i-1]!:windows[i-boats.length-1]!;return card(n,i===0?'gear':i<=boats.length?'drop':'car',`Time ${pair[0]} to ${pair[1]}`,i===0?'on':i<=boats.length?status(v[0]!<=pair[0]!&&end(v)>=pair[1]!):status(end(v)<=pair[0]!||v[0]!>=pair[1]!));}),'Intervals include the start, but not the end.'),feedback:'Check the boats and road windows. No road user can cross while the bridge is open.',success:'All boats and road windows fit safely in this model.'};
}
// 21. Parity error repair. Flip one bit, check computed row and column parity.
function parity(title:string,original:number[],error:number):Puzzle{
 const corrupt=original.map((x,i)=>i===error?1-x:x);
 const controls=corrupt.map((_,i)=>toggle(`Flip cell ${Math.floor(i/3)+1}, ${i%3+1}`,'grid','Flip','Keep'));
 const bits=(v:number[])=>corrupt.map((x,i)=>x^(v[i]??0));
 const par=(a:number[])=>[0,1,2].flatMap(i=>[sum(a.slice(i*3,i*3+3))%2,sum([a[i]!,a[i+3]!,a[i+6]!])%2]);
 const reference=par(original);
 const solution=corrupt.map((_,i)=>Number(i===error));
 return {title,instruction:'One bit was changed during a transmission. Flip exactly one cell so the row and column parity checks match the reference. An even count of 1s has parity 0; an odd count has parity 1.',hint:'One bad row and one bad column cross at the damaged cell.',controls,solution,check:v=>sum(v)===1&&exact(par(bits(v)),reference),view:v=>({type:'grid',title:'Received packet',columns:3,cards:bits(v).map((x,i)=>({...card(String(x),'grid',`R${Math.floor(i/3)+1} C${i%3+1}`,x?'on':'off'),control:i})),note:`Row checks goal/current: ${[0,2,4].map(i=>reference[i]+'/'+par(bits(v))[i]).join(' · ')}. Column checks: ${[1,3,5].map(i=>reference[i]+'/'+par(bits(v))[i]).join(' · ')}.`}),feedback:'Flip one cell at the intersection of the mismatched row and column.',success:'The packet now passes all six parity checks.'};
}
// 22. Whole-image geometric transform, not recolouring a pixel target.
function transform(title:string,source:number[][],solution:number[]):Puzzle{
 const ops=['Keep','Rotate clockwise','Mirror left-right','Mirror top-bottom'];
 const apply=(m:number[][],op:number)=>op===1?m[0]!.map((_,i)=>m.map(r=>r[i]!).reverse()):op===2?m.map(r=>[...r].reverse()):op===3?[...m].reverse():m;
 const run=(v:number[])=>v.reduce((m,op)=>apply(m,op),source);
 const target=run(solution);
 const controls=[pick('Image command 1','rotate',ops),pick('Image command 2','rotate',ops)];
 return {title,instruction:'Make the picture face the same way as the target using two whole-image commands. You cannot paint individual pixels.',hint:'A turn rotates all pixels together. A mirror flips one direction.',controls,solution,check:v=>exact(run(v).flat(),target.flat()),view:v=>({type:'image',title:'Image transformation studio',matrix:run(v),cards:[card('Target','grid',target.map(r=>r.join('')).join(' / ')),card('Your image','grid',run(v).map(r=>r.join('')).join(' / '))],note:'1 is filled; 0 is blank.'}),feedback:'The transformed image has a different orientation from the target.',success:'Both pictures match through whole-image transformations.'};
}
// 23. Chart-axis calibration: choose a tick size and number of intervals.
function scale(title:string,counts:number[],tick:number,maxTicks:number):Puzzle{
 const controls=[dial('Units per tick','ruler',['1','2','3','4','5','10']),step('Number of tick intervals','chart',8)];
 const ticks=[1,2,3,4,5,10];const stepOf=(v:number[])=>ticks[v[0]!]!;
 const top=(v:number[])=>stepOf(v)*v[1]!;
 return {title,instruction:`Choose a chart scale that fits every bar, uses at most ${maxTicks} tick intervals, and labels each exact bar height at a tick.`,hint:'Choose a tick size that divides all the values. Then make the axis high enough.',controls,solution:[ticks.indexOf(tick),Math.ceil(Math.max(...counts)/tick)],check:v=>v[1]!>=2&&v[1]!<=maxTicks&&top(v)>=Math.max(...counts)&&counts.every(n=>n%stepOf(v)===0)&&top(v)<=Math.max(...counts)+stepOf(v),view:v=>({...visual('bars','Market data chart',counts.map((n,i)=>card(['Apples','Pears','Mangoes'][i]??'Fruit','chart',`${n} fruits · ${(n/stepOf(v)).toFixed(1)} intervals`,status(n<=top(v)&&n%stepOf(v)===0),Math.min(n,top(v)))),`Axis: 0 to ${top(v)}, tick size ${stepOf(v)}`),scaleMax:Math.max(1,top(v))}),feedback:'Some values fall between ticks, the chart is too short, or the scale uses too many ticks.',success:'Your chart scale represents all the values exactly.'};
}
// 24. A small reversible symbol codebook, not binary addition or pixel art.
function courier(title:string,word:string[],dict:string[]):Puzzle{
 const symbols=['Sun','Leaf','Star'];const controls=word.map((_,i)=>pick(`Code block ${i+1}`,'mail',dict));const target=word.map(w=>symbols.indexOf(w));
 return {title,instruction:`Send this message: ${word.join(' · ')}. Use the codebook to encode each symbol. The receiver will decode the blocks.`,hint:'Look up the exact code for each symbol. Codes are different even if they look similar.',controls,solution:target,check:v=>exact(v,target),view:v=>visual('tape','Codebook courier',[...symbols.map((s,i)=>card(s,['sun','leaf','star'][i],dict[i])),card('Sent packet','mail',v.map(x=>dict[x]??'___').join(' | ')),card('Decoded','flag',v.map(x=>symbols[x]??'?').join(' · '))]),feedback:'The receiver got a different message. Look up each symbol again.',success:'Your coded packet decodes into the exact message.'};
}
// 25. Explicit geometric decision rule with a movable boundary, not example training.
function boundary(title:string,points:{x:number;y:number;c:number}[],solution:number[]):Puzzle{
 const controls=[pick('Feature axis','ruler',['Width (x)','Height (y)']),step('Split at value','ruler',9),pick('Class on lower side','circle',['Round','Pointed'])];
 const predict=(v:number[],pt:{x:number;y:number;c:number})=>v[0]!<0||v[2]!<0?-1:(v[0]===0?pt.x:pt.y)<=v[1]!?v[2]!:1-v[2]!;
 return {title,instruction:'Place one straight boundary on the plot to separate round and pointed specimens. Select the axis and which group is on the lower side.',hint:'Look for a gap in the width or height values between the two groups.',controls,solution,check:v=>points.every(pt=>predict(v,pt)===pt.c),view:v=>({type:'plot',title:'Specimen plot',points:points.map((pt,i)=>({x:pt.x,y:pt.y,className:pt.c?'pointed':'round',label:`${pt.c?'Pointed':'Round'} ${i+1}`})),line:v[0]===0?v[1]:undefined,lineY:v[0]===1?v[1]:undefined,cards:points.map((pt,i)=>card(`Specimen ${i+1}`,pt.c?'triangle':'circle',`(${pt.x},${pt.y})`,status(predict(v,pt)===pt.c))),note:'Synthetic two-feature examples.'}),feedback:'At least one specimen is on the wrong side of your boundary.',success:'The geometric rule classifies every plotted specimen.'};
}
// 26. Clean mislabeled training examples, then actually evaluate nearest neighbour.
function labels(title:string,features:number[],trueLabels:number[],wrong:number[],tests:number[]):Puzzle{
 const original=trueLabels.map((c,i)=>wrong.includes(i)?1-c:c);
 const controls=features.map((x,i)=>toggle(`Training card ${i+1}: ${x} cm`,'database','Correct label','Keep label'));
 const edited=(v:number[])=>original.map((c,i)=>c^(v[i]??0));
 const pred=(v:number[],t:number)=>{const nearest=features.map((x,i)=>({i,d:Math.abs(x-t)})).sort((a,b)=>a.d-b.d)[0]!;return edited(v)[nearest.i];};
 const truth=(t:number)=>Number(t>=5);
 const solution=features.map((_,i)=>Number(wrong.includes(i)));
 return {title,instruction:'Fix incorrect labels on training cards. Small specimens are under 5 cm; large specimens are 5 cm or more. Check that a nearest-example model then labels the new test cards correctly.',hint:'Check every label for its measured size. Test examples are not training examples.',controls,solution,check:v=>exact(edited(v),trueLabels)&&tests.every(t=>pred(v,t)===truth(t)),view:v=>visual('cards','Training label repair',[...features.map((x,i)=>({...card(`${x} cm`,'database',`Label: ${edited(v)[i]?'Large':'Small'}`,status(edited(v)[i]===trueLabels[i])),control:i})),...tests.map(t=>card(`New test: ${t} cm`,'search',`Predicts ${pred(v,t)?'Large':'Small'}`,status(pred(v,t)===truth(t))))],'Toy one-feature model with separate new examples.'),feedback:'Some training labels or held-out predictions do not match the measured sizes.',success:'You cleaned the labels and the model passes the new tests.'};
}
// 27. Apply intensity threshold to a noisy light pattern.
function lens(title:string,source:number[][],goal:number[][],solution:number):Puzzle{
 const controls=[dial('Brightness threshold','eye',Array.from({length:10},(_,i)=>String(i)))];
 const mask=(v:number[])=>source.map(r=>r.map(x=>Number(x>=v[0]!)));
 return {title,instruction:'Set a brightness threshold to reveal the bright shape and remove dim background noise. Every pixel at or above the cutoff becomes white.',hint:'Find a cutoff above background values but no higher than the dimmest part of the shape.',controls,solution:[solution],check:v=>exact(mask(v).flat(),goal.flat()),view:v=>({type:'image',title:'Threshold lens',matrix:mask(v),cards:[card('Recorded intensities','eye',source.map(r=>r.join(' ')).join(' / ')),card('Target bright shape','grid',goal.map(r=>r.join('')).join(' / '))],note:`Cutoff ${v[0]}; this is a simplified numeric image.`}),feedback:'Some noise remains, or part of the bright shape disappeared.',success:'The filter reveals the shape without background noise.'};
}
// 28. Fair benchmark using coverage constraints and an actual two-model comparison.
function benchmark(title:string,groups:number[],gold:number[],mA:number[],mB:number[],solution:number[]):Puzzle{
 const controls=groups.map((g,i)=>toggle(`Test ${i+1}: group ${g?'B':'A'}`,'search','Include','Skip')).concat(pick('Select better model','brain',['Model A','Model B','Tie']));
 const tally=(v:number[],pred:number[])=>pred.reduce((n,x,i)=>n+Number(v[i]===1&&x===gold[i]),0);
 const selected=(v:number[])=>groups.filter((_,i)=>v[i]===1);
 const fair=(v:number[])=>selected(v).length===4&&selected(v).filter(x=>x===0).length===2&&selected(v).filter(x=>x===1).length===2;
 const winner=(v:number[])=>tally(v,mA)>tally(v,mB)?0:tally(v,mA)<tally(v,mB)?1:2;
 return {title,instruction:'Build a fair test with exactly 2 examples from each group. Then choose the better model using correct predictions on the same test set, or choose Tie.',hint:'Test both models on exactly the same four examples. Compare their scores.',controls,solution,check:v=>fair(v)&&v.at(-1)===winner(v),view:v=>visual('cards','Model test track',[...groups.map((g,i)=>({...card(`Case ${i+1} · ${g?'Group B':'Group A'}`,'search',`True: ${gold[i]} | A: ${mA[i]} | B: ${mB[i]}`,v[i]?'on':'off'),control:i})),card('Model A','brain',`${tally(v,mA)}/${selected(v).length}`),card('Model B','brain',`${tally(v,mB)}/${selected(v).length}`)],`Group A: ${selected(v).filter(x=>!x).length}; Group B: ${selected(v).filter(Boolean).length}`),feedback:'Make a balanced test set and compare the correct-prediction totals.',success:'Both models faced the same fair benchmark, and your comparison is correct.'};
}
// 29. Evidence provenance: follow a directed citation chain with references.
function source(title:string,names:string[],refs:number[],origin:number):Puzzle{
 const controls=[pick('Choose the first cited source','search',names),pick('Follow its citation','route',names),pick('Identify the original evidence','book',names)];
 const chain=(v:number[])=>v[0]===refs[0]&&v[1]===refs[v[0]!]&&v[2]===refs[v[1]!]&&v[2]===origin;
 const solution=[refs[0]!,refs[refs[0]!]!,origin];
 return {title,instruction:`The claim starts at ${names[0]}. Follow three citation links back to the original evidence. Ignore uncited copies.`,hint:'Each source points to the source it actually cites, not the most popular copy.',controls,solution,check:chain,view:v=>visual('network','Fictional source trail',names.map((n,i)=>card(n,i===origin?'book':'mail',refs[i]===i?'Original record':refs[i]===-1?'No citation':`Cites ${names[refs[i]!]}`,v.includes(i)?'on':'off'))),feedback:'Follow the actual citation links from the starting claim.',success:'You traced the message all the way back to its original evidence.'};
}
// 30. Date-aware evidence: compare effective dates, revisions and source authority.
function timeMachine(title:string,days:number[],hours:number[],official:boolean[],ask:number,solution:number[]):Puzzle{
 const controls=[pick('Select official notice','mail',days.map((d,i)=>`Notice ${i+1} (Day ${d})`)),dial('Set advertised start time','clock',Array.from({length:13},(_,i)=>`${i+7}:00`))];
 const valid=days.map((d,i)=>({d,i})).filter(({d,i})=>d<=ask&&official[i]).sort((a,b)=>b.d-a.d)[0]?.i;
 return {title,instruction:`It is day ${ask} in this pretend story. Choose the most recent official notice that has already been issued, then set its event start time.`,hint:'Future notices have not been issued yet. Unofficial messages cannot replace a school notice.',controls,solution,check:v=>v[0]===valid&&v[1]!+7===hours[valid!],view:v=>visual('timeline','Notice time machine',days.map((d,i)=>card(`Day ${d}: Notice ${i+1}`,'mail',`${official[i]?'Official school notice':'Unofficial forwarded message'} · starts ${hours[i]}:00`,v[0]===i?'on':'off')),`Story date: day ${ask} · Clock ${v[1]!+7}:00`),feedback:'Choose the latest already-issued official notice and match its time.',success:'You checked the correct date, source and update.'};
}
// 31. Simulate message diffusion through a directed network; block forwarding at safe points.
function ripple(title:string,edges:number[][],names:string[],protectedIds:number[],budget:number,solution:number[]):Puzzle{
 const controls=names.slice(1).map(n=>toggle(`Ask ${n} to pause forwarding`,'shield','Pause','Normal'));
 const spread=(v:number[])=>{const visited=new Set([0]);let changed=true;while(changed){changed=false;for(const [a,b] of edges)if(visited.has(a!)&&(a===0||!v[a!-1])&&!visited.has(b!)){visited.add(b!);changed=true;}}return visited;};
 return {title,instruction:`A pretend unverified message starts at ${names[0]}. Ask at most ${budget} people to pause forwarding so it never reaches ${protectedIds.map(i=>names[i]).join(' or ')}.`,hint:'A person who pauses forwarding may receive the message but does not pass it on. Find the important links.',controls,solution,check:v=>sum(v)<=budget&&protectedIds.every(i=>!spread(v).has(i)),view:v=>visual('network','Message ripple',names.map((n,i)=>({...card(n,'person',`${spread(v).has(i)?'Receives message':'Not reached'} · sends to ${edges.filter(e=>e[0]===i).map(e=>names[e[1]!]).join(', ')||'nobody'}`,i&&v[i-1]?'off':spread(v).has(i)?'warn':'good'),control:i>0?i-1:undefined})), `Pauses: ${sum(v)}/${budget}. No messages are actually sent.`),feedback:'The message still reaches a protected person, or too many pauses are used.',success:'You stopped the ripple before it reached the protected people.'};
}
// 32. An exhibit safety audit: inspect a room and switch on specific protective measures.
function audit(title:string,stations:{label:string;icon:string;risk:string;secure:string;unsafe:boolean}[]):Puzzle{
 const controls=stations.map(s=>toggle(s.label,s.icon,'Apply repair','Leave as is'));
 const solution=stations.map(s=>Number(s.unsafe));
 return {title,instruction:'Inspect the exhibition room. Repair every unsafe station and leave already safe stations alone.',hint:'Read what each station does now and what the proposed repair changes.',controls,solution,check:v=>exact(v,solution),view:v=>({type:'grid',title:'Exhibition safety tour',columns:2,cards:stations.map((s,i)=>({...card(s.label,s.icon,v[i]?s.secure:s.risk,v[i]?'on':'off'),control:i})),note:'The notices, recordings and devices are imaginary.'}),feedback:'Some unsafe stations remain, or a safe station was changed unnecessarily.',success:'Your exhibit is safe, respectful and ready for visitors.'};
}
const sourceImg=[[1,0,0],[1,1,0],[0,1,0]];
const sourceImg2=[[0,1,0],[0,1,1],[0,0,1]];
const sourceImg3=[[1,0,1],[1,0,0],[0,0,0]];
const medium=[{x:1,y:2,c:0},{x:2,y:6,c:0},{x:7,y:1,c:1},{x:8,y:7,c:1}];
const byHeight=[{x:1,y:8,c:0},{x:7,y:7,c:0},{x:3,y:1,c:1},{x:8,y:2,c:1}];
const inverse=[{x:8,y:3,c:0},{x:9,y:6,c:0},{x:1,y:4,c:1},{x:2,y:7,c:1}];
const s=(label:string,icon:string,risk:string,secure:string,unsafe:boolean)=>({label,icon,risk,secure,unsafe});
export const GRADE4_EXPANSION=[
 game('G4-U1-M1','Compression Station','Pack repeated messages into counts.','repeat','Run-length encoding',[
 compress('Pattern postal sack',[['A',4],['B',5]]),compress('Robot signal tape',[['X',3],['Y',4],['X',3]]),compress('Long light message',[['R',6],['G',4],['B',5],['R',3]])]),
 game('G4-U1-M2','Logic Gate Lab','Build a rule that passes every input pair.','gear','Truth-table gate synthesis',[
 logic('Both sensors',0,0),logic('Either sensor',1,0),logic('Not exactly one',2,1)]),
 game('G4-U1-M3','Broadcast Band','Tune listeners to a shared signal.','radio','Parallel event broadcasting',[
 broadcast('Two beat drums',['Drum','Bell','Shaker'],[0,1,2],['red','blue']),broadcast('Light band',['Blue lamp','Red lamp','Quiet speaker'],[1,0,2],['blue','red','blue']),broadcast('Garden concert',['Chime','Flute','Drum','Bell'],[0,1,0,1],['red','blue','red'])]),
 game('G4-U1-M4','Drawbridge Dispatcher','Allocate safe time windows.','clock','Interval collision and coverage',[
 drawbridge('One boat',[[3,5]],[[0,2],[6,9]],[3,2]),drawbridge('Two boats',[[2,3],[4,5]],[[0,2],[5,10]],[2,3]),drawbridge('Busy canal',[[4,5],[6,8]],[[0,4],[8,10]],[4,4])]),
 game('G4-U2-M1','Packet Repair Squad','Find the damaged bit with parity.','grid','Two-dimensional parity correction',[
 parity('First signal',[1,0,1,0,1,0,1,1,0],4),parity('Second signal',[0,1,1,1,0,1,1,0,0],2),parity('Rescue transmission',[1,1,0,1,0,1,0,1,1],6)]),
 game('G4-U2-M2','Image Shifter','Rotate and mirror complete images.','rotate','Matrix transformation',[
 transform('Turn the path',sourceImg,[1,0]),transform('Mirror the ribbon',sourceImg2,[2,0]),transform('Rotate and mirror the corner',sourceImg3,[1,2])]),
 game('G4-U2-M3','Market Chart Engineer','Build an honest usable chart scale.','chart','Axis scale calibration',[
 scale('Orchard counts',[4,8,12],2,6),scale('Pear baskets',[6,9,15],3,5),scale('Mango harvest',[10,15,25],5,5)]),
 game('G4-U2-M4','Codebook Courier','Encode a symbol message reversibly.','mail','Dictionary encoding',[
 courier('Garden greeting',['Sun','Leaf','Star'],['001','010','111']),courier('Night delivery',['Star','Sun','Star','Leaf'],['101','011','100']),courier('Secret festival',['Leaf','Leaf','Sun','Star','Sun'],['110','001','010'])]),
 game('G4-U3-M1','Boundary Builder','Move a dividing line through feature space.','ruler','Geometric decision boundary',[
 boundary('Separate by width',medium,[0,4,0]),boundary('Separate by height',byHeight,[1,4,1]),boundary('Reverse the sides',inverse,[0,4,1])]),
 game('G4-U3-M2','Label Rescue','Correct training data before testing.','database','Label correction with nearest-example testing',[
 labels('Measure four specimens',[1,3,6,8],[0,0,1,1],[1],[2,7]),labels('Fix two labels',[1,2,7,9],[0,0,1,1],[0,3],[1.5,8]),labels('Quality workshop',[1,3,6,7,9],[0,0,1,1,1],[1,2],[2,5.8,8])]),
 game('G4-U3-M3','Focus Lens Lab','Filter dim background noise.','eye','Image threshold filtering',[
 lens('Reveal the cross',[[1,7,2],[8,9,7],[2,8,1]],[[0,1,0],[1,1,1],[0,1,0]],5),
 lens('Reveal an L',[[8,2,1],[7,3,2],[9,7,8]],[[1,0,0],[1,0,0],[1,1,1]],5),
 lens('Reveal a diagonal',[[9,4,3],[4,8,2],[1,3,7]],[[1,0,0],[0,1,0],[0,0,1]],6)]),
 game('G4-U3-M4','Model Test Track','Compare models on one fair benchmark.','brain','Balanced comparative model evaluation',[
 benchmark('First head-to-head',[0,0,0,1,1,1],[0,1,0,1,0,1],[0,1,0,1,0,0],[1,1,0,1,1,1],[1,1,0,1,1,0,0]),
 benchmark('Balanced test',[0,0,0,1,1,1],[1,0,1,0,1,0],[0,0,1,0,0,0],[1,0,0,0,1,1],[1,1,0,1,1,0,1]),
 benchmark('Equal scores',[0,0,0,1,1,1],[1,1,0,0,1,0],[1,0,0,0,1,0],[1,1,0,1,1,0],[1,1,0,1,1,0,2])]),
 game('G4-U4-M1','Source Trail Explorer','Trace evidence to the original record.','search','Directed citation provenance',[
 source('The school fair story',['Chat message','Class bulletin','School newsletter','Official fair notice','Uncited copy'],[1,2,3,3,-1],3),
 source('The library story',['Forwarded message','Reading page','Library update','Official library notice','Copy'],[2,3,1,3,-1],3),
 source('The sports story',['Group post','School record','Team update','Club note','No source'],[3,1,1,2,-1],1)]),
 game('G4-U4-M2','Notice Time Machine','Verify the latest official update.','clock','Temporal source reconciliation',[
 timeMachine('Fair day',[1,2,3],[10,11,9],[true,true,false],3,[1,4]),
 timeMachine('Sports club',[1,3,5,4],[8,10,12,9],[true,true,true,false],4,[1,3]),
 timeMachine('Reading event',[2,4,6,7],[9,13,11,8],[true,false,true,true],6,[2,4])]),
 game('G4-U4-M3','Rumour Ripple Stopper','Pause sharing across a message network.','shield','Directed diffusion intervention',[
 ripple('One branch',[[0,1],[1,2],[1,3]],['Sender','Asha','Dev','Mira'],[2,3],1,[1,0,0]),
 ripple('Two branches',[[0,1],[0,2],[1,3],[2,4]],['Sender','Asha','Dev','Mira','Ravi'],[3,4],2,[1,1,0,0]),
 ripple('Long ripple',[[0,1],[1,2],[1,3],[2,4],[3,4],[4,5]],['Sender','Asha','Dev','Mira','Ravi','Dia'],[5],1,[1,0,0,0,0])]),
 game('G4-U4-M4','Exhibit Safety Inspector','Repair a pretend interactive exhibition.','trophy','Interactive safety audit',[
 audit('Welcome room',[s('Public poster','book','Shows event hours','Hides useful hours',false),s('Photo booth','camera','Shares portraits without asking','Asks permission first',true),s('Help desk','person','Trusted adult available','Removes help sign',false),s('Message screen','mail','Posts unverified news','Checks the original notice',true)]),
 audit('Robot room',[s('Robot camera','camera','Records by default','Camera off unless consent given',true),s('Quiet corner','heart','Quiet space available','Removes quiet space',false),s('Training card','database','Only one group represented','Include varied examples',true),s('Instructions','book','Large readable text','Makes text too small',false)]),
 audit('Digital kindness room',[s('Notice wall','mail','Dated official source shown','Removes the date',false),s('Shared photos','camera','Private pictures displayed','Use fictional pictures only',true),s('Comment screen','speech','Insults left visible','Remove harmful content and ask for help',true),s('Exit sign','door','Clear exit visible','Covers the sign',false),s('Answer display','check','Explains mistakes kindly','Mocks wrong answers',false)])])
];
