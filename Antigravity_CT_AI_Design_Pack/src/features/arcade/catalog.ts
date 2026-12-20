import type { Game, Level, Tile, Bucket, MazeLevel, Direction, Sample } from './types';
type I=[string,string,string?];
const tile=(item:I,i:number):Tile=>({id:`t${i}`,label:item[0],icon:item[1],note:item[2]});
const bucket=(item:I,i:number):Bucket=>({id:`b${i}`,label:item[0],icon:item[1]});
const order=(title:string,items:I[],instruction='Tap the cards in the order that works.',hint='What must happen before the next step?'):Level=>({kind:'order',title,instruction,hint,tiles:items.map(tile),expected:items.map((_,i)=>`t${i}`)});
const partialOrder=(title:string,items:I[],precedence:[number,number][],instruction='Tap the cards in any valid order.'):Level=>({...order(title,items,instruction),kind:'order',tiles:items.map(tile),expected:items.map((_,i)=>`t${i}`),precedence:precedence.map(([a,b])=>[`t${a}`,`t${b}`])});
const sort=(title:string,b:I[],items:[string,string,number,string?][],instruction='Pick an object, then send it to its matching group.',hint='Look at the rule on each group.'):Level=>({kind:'sort',title,instruction,hint,buckets:b.map(bucket),tiles:items.map(([label,icon,,note],i)=>tile([label,icon,note],i)),expected:Object.fromEntries(items.map((v,i)=>[`t${i}`,`b${v[2]}`]))});
const pattern=(title:string,items:I[],seq:(number|null)[],expected:number[]):Level=>({kind:'pattern',title,instruction:'Choose a tile for each empty space.',hint:'Find the smallest piece that repeats.',palette:items.map(tile),cells:seq.map(n=>n===null?null:`t${n}`),expected:expected.map(n=>`t${n}`)});
const maze=(title:string,size:number,start:[number,number],goal:[number,number],walls:[number,number][],solution:Direction[]):MazeLevel=>({kind:'maze',title,instruction:'Build a path with arrow commands. Run your robot to the flag.',hint:'Imagine each move before adding an arrow. Avoid the rocks.',size,start,goal,walls,solution});
const build=(title:string,slots:I[],parts:I[],correct:number[][],instruction='Pick a part and put it in a matching space.'):Level=>({kind:'build',title,instruction,hint:'Think about what each part does, not just what it looks like.',slots:slots.map(bucket),parts:parts.map(tile),accepted:Object.fromEntries(correct.map((n,i)=>[`b${i}`,n.map(x=>`t${x}`)]))});
const branch=(title:string,cases:I[],actions:I[],correct:number[]):Level=>({kind:'branch',title,instruction:'Attach an action to every situation. Test each situation!',hint:'Ask: IF this happens, THEN what should the character do?',cases:cases.map(bucket),actions:actions.map(tile),expected:Object.fromEntries(correct.map((n,i)=>[`b${i}`,`t${n}`]))});
const loop=(title:string,items:I[],body:number[],repeat:number):Level=>({kind:'loop',title,instruction:'Build a small repeat block that makes the whole trail.',hint:'Look for the piece that repeats. Set how many times it repeats.',palette:items.map(tile),bodyLength:body.length,repeat,target:Array.from({length:repeat},()=>body.map(n=>`t${n}`)).flat()});
const traffic=(title:string,requests:('car'|'walk')[]):Level=>({kind:'traffic',title,instruction:'Serve the waiting requests in order. Use all-red when changing between cars and walkers.',hint:'Cars and people never cross at the same time. Stop both signals before changing.',requests});
const binary=(title:string,target:number):Level=>({kind:'binary',title,instruction:`Switch the lights on or off to make ${target}.`,hint:'Each light is worth its number only when it is on.',target});
const pixel=(title:string,rows:string[],mode:'picture'|'code'):Level=>({kind:'pixels',title,instruction:mode==='picture'?'Paint your grid to match the picture.':'Decode each row: 1 means coloured, 0 means empty.',hint:'Compare one row at a time, from left to right.',rows,mode});
const chart=(title:string,b:I[],observations:number[]):Level=>({kind:'chart',title,instruction:'Count each kind of object and build its bar.',hint:'Count one group at a time. Each object adds one to its bar.',buckets:b.map(bucket),observations:observations.map(i=>`b${i}`)});
const tree=(title:string,questions:I[],leaves:I[],q:number,yes:number,no:number,items:[string,string,boolean,string][]):Level=>({kind:'tree',title,instruction:'Choose a sorting question, connect Yes and No to the correct leaves, then test every object.',hint:'The question must split every object into two groups.',questions:questions.map(tile),leaves:leaves.map(bucket),correctQuestion:`t${q}`,yesLeaf:`b${yes}`,noLeaf:`b${no}`,items:items.map(([label,icon,answer,facts],i)=>({id:`i${i}`,label,icon,answer,facts}))});
function classifier(title:string,variant:number,minimum=4):Level{
 const big=minimum>=15, count=big?10:5, requiredPerClass=big?6:2;
 // Clearly separated synthetic feature clusters; test samples have coordinates not present in the pool.
 const pool:Sample[]=[];for(const label of ['A','B'] as const)for(let i=0;i<count;i++)pool.push({id:`${label}${i}`,label,x:(label==='A'?1:7)+(i%3),y:1+((i+variant)%5),icon:label==='A'?'circle':'triangle'});
 const tests:Sample[]=[{id:'test1',label:'A',x:1.5,y:2.5+variant*.3,icon:'circle'},{id:'test2',label:'B',x:7.5,y:3.5+variant*.2,icon:'triangle'},{id:'test3',label:'A',x:2.5,y:4.5,icon:'circle'},{id:'test4',label:'B',x:8.5,y:1.5,icon:'triangle'}];
 return {kind:'classifier',title,instruction:`Select at least ${minimum} example cards, with both classes. Test the sample model on four new cards.`,hint:'A varied sample from both classes gives the model more useful examples.',classes:['Round specimens','Pointed specimens'],pool,tests,minimum,requiredPerClass};
}
const pix={
 house:['00011000','00111100','01111110','11111111','01100110','01100110','01111110','00000000'],
 heart:['01100110','11111111','11111111','01111110','00111100','00011000','00000000','00000000'],
 tree:['00011000','00111100','00011000','01111110','00111100','11111111','00011000','00011000'],
 arrow:['00010000','00011000','11111100','11111110','11111100','00011000','00010000','00000000'],
 flower:['00100100','01111110','11111111','01111110','00111100','00011000','00111000','00011000'],
 flag:['01111110','01000010','01111110','01000000','01000000','01000000','01000000','00000000'],
};
function game(id:string,title:string,subtitle:string,icon:string,levels:[Level,Level,Level]):Game{return {id,title,subtitle,icon,levels};}
const nature:Game[]=[
 game('G3-U1-M1','Lemonade Kitchen','Put everyday steps in order.','cup',[
 partialOrder('Make lemon water',[['Get a clean glass','cup'],['Pour water','drop'],['Squeeze lemon','lemon'],['Stir','spoon'],['Serve','cup']],[[0,1],[0,2],[1,3],[2,3],[3,4]]),
 order('Pack a school bag',[['Open bag','bag'],['Put books inside','book'],['Close bag','lock'],['Carry to school','school']]),
 order('Make a sandwich',[['Place bread','bread'],['Add filling','leaf'],['Cover with bread','bread'],['Cut and serve','plate']])]),
 game('G3-U1-M2','Butterfly Adventure','Explore the stages of nature.','butterfly',[
 order('Butterfly life cycle',[['Egg','egg'],['Caterpillar','bug'],['Chrysalis','leaf'],['Butterfly','butterfly']]),
 order('Grow a plant',[['Fill pot with soil','pot'],['Plant seed','seed'],['Water gently','drop'],['Shoot grows','sprout'],['Leaves appear','leaf']]),
 order('From cloud to rain',[['Sun warms water','sun'],['Water vapour rises','wind'],['Cloud forms','cloud'],['Rain falls','rain']], 'Arrange a simple water-cycle journey.')]),
 game('G3-U1-M3','Garden Robot Maze','Program a robot to reach a flag.','robot',[
 maze('Find the flower',5,[0,0],[3,2],[[1,0],[1,1],[3,1]],['down','down','right','right','right']),
 maze('Cross the garden',5,[0,4],[4,0],[[0,3],[1,3],[2,3],[3,1],[3,2]],['right','right','right','right','up','up','up','up']),
 maze('Deliver seeds',6,[0,0],[5,5],[[1,0],[1,1],[1,2],[3,3],[4,3],[2,5]],['down','down','down','down','right','right','right','right','right','down'])]),
 game('G3-U1-M4','Fix the Recipe','Debug scrambled instructions.','wrench',[
 partialOrder('Debug the lemonade',[['Get glass','cup'],['Add lemon juice','lemon'],['Add water','drop'],['Add sugar','cube'],['Stir','spoon'],['Serve','plate']],[[0,1],[0,2],[0,3],[1,4],[2,4],[3,4],[4,5]],'Repair this recipe. More than one order works.'),
 order('Repair plant steps',[['Find pot','pot'],['Add soil','seed'],['Plant seed','seed'],['Cover seed','leaf'],['Water gently','drop'],['Place in light','sun']]),
 order('Repair a handwash routine',[['Wet hands','drop'],['Add soap','soap'],['Rub hands','hand'],['Rinse','drop'],['Turn tap off','wrench'],['Dry hands','cloth']])]),
 game('G3-U2-M1','Treasure Sorting','Find and change a sorting rule.','gem',[
 sort('Leaves or seeds',[['Leaves','leaf'],['Seeds','seed']],[['Mango leaf','leaf',0],['Bean seed','seed',1],['Neem leaf','leaf',0],['Pea seed','seed',1]]),
 sort('Sort by size',[['Small','circle'],['Large','circle']],[['Small leaf','leaf',0,'small'],['Large seed','seed',1,'large'],['Small pebble','gem',0,'small'],['Large leaf','leaf',1,'large']]),
 sort('Sort by material',[['Paper','book'],['Metal','key'],['Wood','tree']],[['Notebook','book',0],['Steel spoon','spoon',1],['Wooden block','cube',2],['Cardboard','box',0],['Metal key','key',1],['Wooden ruler','ruler',2]])]),
 game('G3-U2-M2','Rangoli Builder','Discover repeating tiles and numbers.','sparkles',[
 pattern('Flower and leaf',[['Flower','flower'],['Leaf','leaf']], [0,1,0,1,null,1,null,1],[0,0]),
 pattern('Rangoli rhythm',[['Circle','circle'],['Triangle','triangle'],['Square','square']],[0,1,2,0,1,null,0,null,2],[2,1]),
 pattern('Number pattern',[['2','number'],['4','number'],['6','number'],['8','number']],[0,1,2,3,0,null,2,null,0,1,null,3],[1,3,2])]),
 game('G3-U2-M3','Animal Detective','Build a yes/no decision tree.','search',[
 tree('Who has wings?',[['Has wings?','feather'],['Has a tail?','bug'],['Lives in water?','drop']],[['Has wings','feather'],['No wings','paw']],0,0,1,[['Butterfly','butterfly',true,'Has wings'],['Dog','paw',false,'No wings'],['Bird','bird',true,'Has wings'],['Fish','fish',false,'No wings']]),
 tree('Find plants',[['Is a living plant?','sprout'],['Is it red?','flower'],['Is it round?','circle']],[['Plant','sprout'],['Not a plant','cube']],0,0,1,[['Fern','leaf',true,'Living plant'],['Stone','gem',false,'Not living'],['Rose plant','flower',true,'Living plant'],['Pencil','pencil',false,'An object']]),
 tree('Test feet',[['Has four legs?','paw'],['Has wings?','feather'],['Has leaves?','leaf']],[['Four legs','paw'],['Other','circle']],0,0,1,[['Cat','paw',true,'Four legs'],['Duck','bird',false,'Two legs'],['Cow','paw',true,'Four legs'],['Snake','worm',false,'No legs']])]),
 game('G3-U2-M4','Recycling Hero','Build and test waste sorting rules.','recycle',[
 sort('Classroom bins',[['Wet / food','leaf'],['Dry','box']],[['Banana peel','leaf',0],['Dry paper','book',1],['Apple core','apple',0],['Clean bottle','bottle',1]]),
 tree('A food-waste question',[['Is this leftover food?','apple'],['Is it blue?','square'],['Is it large?','box']],[['Food bin','leaf'],['Dry bin','box']],0,0,1,[['Orange peel','lemon',true,'Leftover food'],['Dry newspaper','book',false,'Dry paper'],['Rice leftovers','plate',true,'Leftover food'],['Clean cardboard','box',false,'Dry paper']]),
 sort('Handle tricky waste',[['Food scraps','leaf'],['Clean dry waste','box'],['Ask an adult','help']],[['Peel','apple',0],['Clean paper','book',1],['Broken glass','alert',2],['Leftover rice','plate',0],['Unknown chemical bottle','bottle',2],['Clean carton','box',1]],'Sort safe items; ask an adult about unknown or sharp waste.')]),
 game('G3-U3-M1','Machine Match','Discover inputs, processes and outputs.','gear',[
 sort('People or devices',[['Human action','person'],['Machine action','gear']],[['Person sweeps','hand',0],['Fan blades spin','fan',1],['Child remembers','brain',0],['Door motor opens','door',1]]),
 build('Manual fan',[['Input','hand'],['Process','gear'],['Output','wind']],[['Press switch','switch'],['Motor spins','gear'],['Moving air','wind'],['Take photo','camera'] ],[[0],[1],[2]]),
 build('Sensor door',[['Input','eye'],['Process','gear'],['Output','door']],[['Sensor detects movement','radio'],['Controller checks input','brain'],['Motor opens door','door'],['Play music','music']],[[0],[1],[2]])]),
 game('G3-U3-M2','Sensor Safari','Match sensors to what they detect.','radar',[
 sort('Sensor station',[['Camera','camera'],['Microphone','mic'],['Touch sensor','hand']],[['Light and images','eye',0],['Sound','music',1],['Finger contact','hand',2]]),
 sort('Human sense match',[['Sight','eye'],['Hearing','ear'],['Touch','hand']],[['See a butterfly','butterfly',0],['Hear bell','bell',1],['Feel a rough stone','gem',2],['See colours','flower',0],['Hear a song','music',1]]),
 build('Make a device',[['Detect light','sun'],['Detect sound','ear'],['Detect contact','hand']],[['Camera / light sensor','camera'],['Microphone','mic'],['Touch sensor','hand'],['Motor','gear']],[[0],[1],[2]])]),
 game('G3-U3-M3','Character Coding Playground','Give a character event blocks.','robot',[
 branch('Tap and wave',[['When tapped','hand'],['When bumped','alert']],[['Wave','hand'],['Stop','square'],['Play music','music']],[0,1]),
 branch('Help the robot',[['When flag touched','flag'],['When a rock is hit','gem']],[['Celebrate','sparkles'],['Stop','square'],['Move forward','arrow']],[0,1]),
 branch('Interactive garden',[['When Sun tapped','sun'],['When Cloud tapped','cloud']],[['Flower opens','flower'],['Rain falls','rain'],['Play bell','bell']],[0,1])]),
 game('G3-U3-M4','Invent a Smart Gadget','Assemble a sensor, rule and action.','lightbulb',[
 build('Smart pot',[['Input','drop'],['Process','brain'],['Output','bell']],[['Moisture sensor','drop'],['If soil dry','brain'],['Water reminder','bell'],['Music player','music']],[[0],[1],[2]]),
 build('Smart bag',[['Input','bag'],['Process','brain'],['Output','bell']],[['Weight sensor','scale'],['If bag too heavy','brain'],['Beep reminder','bell'],['Camera','camera']],[[0],[1],[2]]),
 build('Smart lamp',[['Input','sun'],['Process','brain'],['Output','lightbulb']],[['Light sensor','sun'],['If room is dark','brain'],['Switch on lamp','lightbulb'],['Sound recorder','mic']],[[0],[1],[2]])]),
 game('G3-U4-M1','Privacy Shield','Choose what is safe to share.','shield',[
 sort('Sharing cards',[['Keep private','lock'],['Usually safe','share']],[['Home address','home',0],['Favourite colour','flower',1],['Password','key',0],['Favourite fruit','apple',1]]),
 sort('Who should help?',[['Ask trusted adult','person'],['No private details','shield']],[['Unknown person asks address','home',0],['A game asks for password','key',0],['Choosing a game nickname','robot',1],['Choosing a cartoon colour','flower',1]]),
 sort('Protect a friend',[['Ask before sharing','help'],['Safe fictional fact','book'],['Never share password','key']],[['Friend photo','camera',0],['Made-up robot name','robot',1],['Friend login','lock',2],['A fictional story title','book',1],['Friend voice recording','mic',0]])]),
 game('G3-U4-M2','Robot or Human?','Explore what machines can and cannot feel.','heart',[
 sort('Behaviours',[['Living being','heart'],['Programmed device','robot']],[['Dog feels hungry','paw',0],['Speaker plays happy sound','speaker',1],['Friend feels sad','person',0],['Robot displays smile','robot',1]]),
 sort('What do we know?',[['Feeling is possible','heart'],['Action from program','gear']],[['Child laughs','person',0],['Toy robot laughs','robot',1],['Pet seeks comfort','paw',0],['Assistant says sorry','speaker',1]]),
 build('Explain the situation',[['A living friend','person'],['Smart speaker','speaker'],['Kind response','heart']],[['May feel sad','heart'],['Uses programmed words','gear'],['Listen and ask how they feel','ear'],['Machines always feel emotions','alert']],[[0],[1],[2]])]),
 game('G3-U4-M3','Build My Day','Create a balanced routine.','clock',[
 order('A balanced morning',[['Wake and eat breakfast','sun'],['School learning','school'],['Outdoor break','tree'],['Lunch','plate']], 'Arrange a sample morning routine.'),
 build('Plan free time',[['Move your body','foot'],['Explore offline','book'],['Optional screen time','screen'],['Rest','moon']],[['Play outdoors','tree'],['Draw on paper','pencil'],['Play one learning game','screen'],['Relax or sleep','moon'],['Keep watching without breaks','alert']],[[0],[1],[2],[3]]),
 build('After-school choices',[['Talk with family','heart'],['Spend time outdoors','tree'],['Use a screen with a break','screen'],['Get ready for sleep','moon']],[['Chat at dinner','plate'],['Play a ball game','ball'],['Learning game then stretch','robot'],['Read then sleep','book'],['Skip sleep for games','alert']],[[0],[1],[2],[3]])]),
 game('G3-U4-M4','Tech and Nature Fair','Make a mini exhibit board.','trophy',[
 build('Nature exhibit',[['Start','leaf'],['Care','drop'],['Observe','sprout']],[['Plant seed','seed'],['Water soil','drop'],['Watch shoot grow','sprout'],['Play music','music']],[[0],[1],[2]],'Build a three-step plant exhibit.'),
 build('Smart gadget exhibit',[['Input','radio'],['Rule','brain'],['Action','bell']],[['Light sensor','sun'],['If dark','brain'],['Turn on light','lightbulb'],['Record a song','music']],[[0],[1],[2]]),
 build('Choose exhibit evidence',[['Decision tree','tree'],['Smart device','robot'],['Explanation','book']],[['Sorted leaf groups','leaf'],['Waste sorting question','recycle'],['Sensor lamp model','lightbulb'],['Smart pot model','pot'],['Explain your rule','speech'],['Explain why input matters','book']],[[0,1],[2,3],[4,5]],'Choose one item for each exhibit space. Add your real work in the notebook afterwards.')]),
];
const code:Game[]=[
 game('G4-U1-M1','Loop Factory','Create shorter programs with repeats.','repeat',[
 loop('Stamp four stars',[['Stamp','star'],['Turn','rotate']], [0],4),
 loop('A rangoli border',[['Flower','flower'],['Leaf','leaf'],['Circle','circle']],[0,1],3),
 loop('Dance sequence',[['Step','foot'],['Clap','hand'],['Turn','rotate']],[0,1,2],3)]),
 game('G4-U1-M2','Weather Adventure','Make if-then-else rules.','rain',[
 branch('Get ready for school',[['If raining','rain'],['Else dry','sun']],[['Take umbrella','umbrella'],['Wear cap','cap'],['Carry a fan','fan']],[0,1]),
 branch('Look after plants',[['If soil dry','seed'],['Else soil moist','drop']],[['Water gently','drop'],['Do not add water','square'],['Put in dark room','moon']],[0,1]),
 branch('Library rule',[['If book available','book'],['Else borrowed','lock']],[['Borrow book','book'],['Choose another book','search'],['Break shelf','alert']],[0,1])]),
 game('G4-U1-M3','Code Your Character','Choose event and conditional blocks.','code',[
 branch('Game buttons',[['If left button pressed','left'],['If right button pressed','right']],[['Move left','left'],['Move right','right'],['Stop','square']],[0,1]),
 branch('Treasure rules',[['If key collected','key'],['Else no key','lock']],[['Open door','door'],['Keep door shut','lock'],['Drop treasure','gem']],[0,1]),
 branch('Robot rescue',[['If path clear','route'],['If obstacle detected','gem'],['If flag reached','flag']],[['Move forward','arrow'],['Stop','square'],['Celebrate','star'],['Move backwards','left']],[0,1,2])]),
 game('G4-U1-M4','Traffic Controller','Program a safe crossing.','traffic',[
 traffic('One car, one walker',['car','walk']),
 traffic('School arrival',['walk','car','walk']),
 traffic('Busy crossing',['car','walk','walk','car'])]),
 game('G4-U2-M1','Binary Vault','Switch five lights to encode numbers.','lock',[
 binary('Unlock vault 5',5),binary('Unlock vault 19',19),binary('Unlock vault 29',29)]),
 game('G4-U2-M2','Pixel Painter','Draw pictures with 64 little pixels.','grid',[
 pixel('Paint a house',pix.house,'picture'),pixel('Paint a tree',pix.tree,'picture'),pixel('Decode a flower',pix.flower,'code')]),
 game('G4-U2-M3','Data Detective','Count objects and build charts.','chart',[
 chart('Garden tally',[['Leaves','leaf'],['Flowers','flower'],['Seeds','seed']],[0,1,0,2,1,0,2,0,1]),
 chart('Sports equipment',[['Balls','ball'],['Bats','ruler'],['Cones','triangle']],[0,1,0,2,2,0,0,1,2,0,1,2]),
 chart('Library shelf',[['Stories','book'],['Science','flask'],['Comics','speech'],['Art','pencil']],[0,1,2,0,3,1,0,2,3,3,1,0,2,0,1,3])]),
 game('G4-U2-M4','Secret Pixel Postcard','Decode and encode a picture message.','mail',[
 pixel('Decode a heart',pix.heart,'code'),pixel('Decode the arrow',pix.arrow,'code'),pixel('Encode a flag',pix.flag,'picture')]),
 game('G4-U3-M1','Robot Classifier','Test and improve rules.','robot',[
 sort('Test flying rule',[['Can fly','feather'],['Cannot fly','foot']],[['Sparrow','bird',0],['Bat','bat',0],['Penguin','bird',1],['Ostrich','bird',1]]),
 tree('Improve the bird rule',[['Has feathers?','feather'],['Can fly?','wind'],['Has four legs?','paw']],[['Bird','bird'],['Not bird','paw']],0,0,1,[['Sparrow','bird',true,'Has feathers'],['Penguin','bird',true,'Has feathers; cannot fly'],['Bat','bat',false,'Fur; can fly'],['Cat','paw',false,'Fur']]),
 tree('Use another rule',[['Is it a plant?','sprout'],['Is it green?','leaf'],['Is it big?','box']],[['Plant','sprout'],['Other','cube']],0,0,1,[['Rose plant','flower',true,'Plant with leaves'],['Green toy','robot',false,'Plastic toy'],['Cactus','sprout',true,'Living plant'],['Green bottle','bottle',false,'Bottle']])]),
 game('G4-U3-M2','Train Your Robot','Learn using separate training and test examples.','brain',[
 classifier('Train on shapes',0),classifier('Compare new examples',1),classifier('Improve the training set',2,6)]),
 game('G4-U3-M3','Mystery Image Lab','Judge clear and uncertain inputs.','eye',[
 sort('Clear or hard to see',[['Clear','eye'],['Uncertain','help']],[['Clear circle','circle',0,'Clear outline'],['Hidden shape','square',1,'Partly covered'],['Clear triangle','triangle',0,'Clear outline'],['Blurred object','circle',1,'Blurred outline']],'Sort labelled simulated images by how much evidence you can see.'),
 sort('Check the picture',[['Enough evidence','check'],['Need a better view','camera']],[['Sharp leaf photo','leaf',0,'Clear edges'],['Leaf behind paper','leaf',1,'Half hidden'],['Sharp ball photo','ball',0,'Clear edges'],['Dark object','square',1,'Too dark to see']]),
 sort('Make careful claims',[['Describe visible','eye'],['Do not guess','help']],[['Four clear sides','square',0,'Clear outline'],['Shape mostly hidden','triangle',1,'Partly covered'],['Clear three corners','triangle',0,'Clear outline'],['Very blurred shadow','circle',1,'Blurred outline']])]),
 game('G4-U3-M4','AI Training Workshop','Build a varied dataset.','database',[
 classifier('Choose 15 training cards',0,15),classifier('Include different sizes',1,15),classifier('Test another sample set',2,15)]),
 game('G4-U4-M1','Spot the Fake','Separate clues from guesses.','search',[
 sort('Image investigation',[['Visible clue','eye'],['Guess only','help']],[['Two mismatched shadows','sun',0],['Someone says it must be fake','speech',1],['Repeated identical patterns','grid',0],['I dislike this picture','heart',1]]),
 sort('Check a claim',[['Evidence','book'],['Not evidence','alert']],[['Official message from school','school',0],['Forwarded rumour','mail',1],['Dated official notice','book',0],['Many likes','heart',1]]),
 sort('Careful conclusion',[['Verify further','search'],['Do not assume','help']],[['Find the original picture','camera',0],['Judge by colours only','flower',1],['Compare reliable sources','book',0],['Call it fake without checking','alert',1]])]),
 game('G4-U4-M2','Evidence Hunter','Stop, look and ask.','magnify',[
 order('Check a fictional school message',[['Stop before forwarding','square'],['Look at source and date','search'],['Ask a trusted adult','person'],['Share only if confirmed','check']]),
 build('Find the strongest source',[['Claim to check','speech'],['Reliable source','school'],['Action','help']],[['School holiday rumour','mail'],['Official school channel','school'],['Ask teacher before acting','person'],['Most forwarded message','share']],[[0],[1],[2]]),
 sort('Handle messages',[['Verify first','search'],['Do not share','shield']],[['Unconfirmed school notice','mail',0],['Unknown link asking password','key',1],['Message with no date','clock',0],['Private photo of friend','camera',1]])]),
 game('G4-U4-M3','Digital Kindness Quest','Choose kind actions and trace copies.','heart',[
 sort('Respond kindly',[['Kind response','heart'],['Harmful response','alert']],[['Thank a helper','hand',0],['Send an insult','speech',1],['Ask if friend is okay','heart',0],['Forward an embarrassing picture','camera',1]]),
 order('Trace a shared message',[['A message is sent','mail'],['Friend forwards it','share'],['Another person copies it','copy'],['Copies remain with receivers','database']]),
 branch('Choose a safe response',[['If someone is unkind','alert'],['If a friend shares a private photo','camera'],['If a friend asks for help','heart']],[['Do not retaliate; ask adult','person'],['Do not forward; respect privacy','shield'],['Respond kindly','heart'],['Forward to everyone','share']],[0,1,2])]),
 game('G4-U4-M4','Detective Exhibition','Build a responsible-technology exhibit.','trophy',[
 build('Make a verification poster',[['Stop','square'],['Look','eye'],['Ask','help']],[['Pause before sharing','square'],['Check source and date','search'],['Ask teacher','person'],['Forward immediately','share']],[[0],[1],[2]]),
 build('Kindness poster',[['Kind response','heart'],['Privacy reminder','lock'],['Safe action','shield']],[['Encourage a friend','speech'],['Do not share private photo','camera'],['Ask trusted adult for help','person'],['Insult someone','alert']],[[0],[1],[2]]),
 build('Choose final exhibit pieces',[['Verification example','search'],['Kindness example','heart'],['Explanation','book']],[['Check school notice','school'],['Find original source','search'],['Support a friend','heart'],['Ask before sharing a photo','camera'],['Explain why evidence matters','book'],['Explain why privacy matters','lock']],[[0,1],[2,3],[4,5]],'Choose one item for each space. Save your own poster in the learning notebook.')]),
];
export const GAMES:Record<string,Game>=Object.fromEntries([...nature,...code].map(g=>[g.id,g]));
export const getGame=(id:string)=>GAMES[id];
