import {SpatialStage} from '@/features/spatial/SpatialStage';
import {arcadeModel,arcadeAction} from '@/features/spatial/models';
import { useEffect, useState } from 'react';
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, Bot, Flag, Footprints, Gem, Lock, Minus, PersonStanding, Play, Plus, Repeat, RotateCcw } from 'lucide-react';
import { GameIcon } from './GameIcon';
import { classify, traceMaze, traceTraffic } from './engine';
import type { Attempt, Bucket, Direction, Level, Result, Tile } from './types';

const colors=['mint','blue','peach','violet','gold','pink'];
function useTraceStep(length:number,started:boolean){
 const [step,setStep]=useState(0);
 useEffect(()=>{
  if(!started||length===0){setStep(0);return;}
  if(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches||document.documentElement.dataset.reducedMotion==='true'){setStep(Math.max(0,length-1));return;}
  setStep(0); let i=0;
  const timer=window.setInterval(()=>{i++;setStep(i);if(i>=length-1)window.clearInterval(timer);},260);
  return ()=>window.clearInterval(timer);
 },[length,started]);
 return Math.min(step,Math.max(0,length-1));
}
function TileFace({tile,size=40}:{tile:Tile|Bucket;size?:number}){return <><span className="game-object" data-look={'note' in tile&&String(tile.note).includes('Blurred')?'blurred':undefined}><GameIcon name={tile.icon} size={size}/></span><span>{tile.label}</span>{'note'in tile&&tile.note&&<small>{tile.note}</small>}</>;}
function shuffled<T extends {id:string}>(items:T[]){return [...items].sort((a,b)=>((Number(a.id.replace(/\D/g,''))+2)*7%11)-((Number(b.id.replace(/\D/g,''))+2)*7%11));}
type Props={level:Level; a:Attempt; update:(patch:Partial<Attempt>)=>void; feedback:Result|null};
const dirIcons={up:ArrowUp,down:ArrowDown,left:ArrowLeft,right:ArrowRight};
const dirLabels={up:'Up',down:'Down',left:'Left',right:'Right'};
function TileButton({tile,index,selected,disabled,onClick}:{tile:Tile|Bucket;index:number;selected?:boolean;disabled?:boolean;onClick:()=>void}){
 return <button type="button" className="arcade-tile" data-tile={tile.id} data-colour={colors[index%colors.length]} aria-pressed={selected} disabled={disabled} onClick={onClick}><TileFace tile={tile}/></button>;
}
function Slot({tile,label,onClick,selected}:{tile?:Tile;label:string;onClick:()=>void;selected?:boolean}){return <button type="button" className="arcade-slot" data-slot-label={label} aria-label={tile?`${label}: ${tile.label}`:label} aria-pressed={selected} onClick={onClick}>{tile?<TileFace tile={tile} size={30}/>:<><Plus size={27} aria-hidden="true"/><span>{label}</span></>}</button>;}
function Palette({tiles,chosen,onChoose,exclude=[]}:{tiles:Tile[];chosen:string;onChoose:(id:string)=>void;exclude?:string[]}){
 return <div className="arcade-palette">{shuffled(tiles).map((t,i)=><TileButton key={t.id} tile={t} index={i} disabled={exclude.includes(t.id)} selected={chosen===t.id} onClick={()=>onChoose(t.id)}/>)}</div>;
}
function SortBoard({tiles,buckets,a,update,feedback}:Props&{tiles:Tile[];buckets:Bucket[]}){
 const [selected,setSelected]=useState('');
 const current=tiles.find(t=>t.id===selected);
 return <div className="arcade-sort">
 <div className="arcade-palette">{shuffled(tiles).map((t,i)=><TileButton key={t.id} tile={{...t,note:a.mapping[t.id]?`${t.note?t.note+' · ':''}In: ${buckets.find(b=>b.id===a.mapping[t.id])?.label??''}`:t.note}} index={i} selected={selected===t.id} onClick={()=>setSelected(t.id)}/>)}</div>
 <p className="arcade-prompt" aria-live="polite">{current?`Send ${current.label} to a group.`:'Pick an object above.'}</p>
 <div className="arcade-buckets">{buckets.map((b,i)=><button key={b.id} type="button" className="arcade-bucket" data-bucket={b.id} data-colour={colors[i%colors.length]} disabled={!current} onClick={()=>{update({mapping:{...a.mapping,[selected]:b.id}});setSelected('');}} aria-label={`Put ${current?.label??'object'} in ${b.label}`}><GameIcon name={b.icon} size={35}/><strong>{b.label}</strong><span>{tiles.filter(t=>a.mapping[t.id]===b.id).length} objects</span><div className="bucket-items">{tiles.filter(t=>a.mapping[t.id]===b.id).map(t=><span key={t.id} data-correct={feedback&&feedback.passed?'true':undefined}>{t.label}</span>)}</div></button>)}</div>
 </div>;
}
function OrderBoard({level,a,update}:{level:Extract<Level,{kind:'order'}>;a:Attempt;update:Props['update']}){
 const tile=(id:string)=>level.tiles.find(t=>t.id===id);
 return <div className="stack-md">
 <div className="arcade-track" role="group" aria-label="Your sequence">{level.expected.map((_,i)=><div className="track-cell" key={i}><span className="track-number">{i+1}</span><Slot tile={tile(a.order[i]??'')} label={`Step ${i+1}`} onClick={()=>{if(a.order[i])update({order:a.order.filter((_,n)=>n!==i)});}}/></div>)}</div>
 <Palette tiles={level.tiles} chosen="" exclude={a.order} onChoose={id=>update({order:[...a.order,id]})}/>
 <button className="btn btn-secondary" type="button" disabled={!a.order.length} onClick={()=>update({order:a.order.slice(0,-1)})}><RotateCcw size={18}/> Undo last step</button></div>;
}
function PatternBoard({level,a,update}:{level:Extract<Level,{kind:'pattern'}>;a:Attempt;update:Props['update']}){
 const [selected,setSelected]=useState(''); const t=(id:string)=>level.palette.find(x=>x.id===id);
 return <div className="stack-md"><div className="pattern-track">{level.cells.map((cell,i)=>cell!==null?<div className="pattern-tile" data-colour={colors[Number(cell.slice(1))%6]} key={i}><TileFace tile={t(cell)!} size={36}/></div>:<Slot key={i} tile={t(a.fills[i]??'')} label={`Blank ${i+1}`} onClick={()=>{if(selected)update({fills:{...a.fills,[i]:selected}});}}/>)}</div><Palette tiles={level.palette} chosen={selected} onChoose={setSelected}/><p className="arcade-prompt">{selected?'Tap an empty space to place your tile.':'Pick a tile first.'}</p></div>;
}
function MazeBoard({level,a,update,feedback}:{level:Extract<Level,{kind:'maze'}>;a:Attempt;update:Props['update'];feedback:Result|null}){
 const trace=feedback?traceMaze(level,a.directions):null;
 const step=useTraceStep(trace?.visited.length??0,Boolean(feedback));
 const visible=trace?.visited.slice(0,step+1)??[];const pos=visible.at(-1)??level.start;
 return <div className="maze-layout"><div className="garden-grid" style={{gridTemplateColumns:`repeat(${level.size},minmax(0,1fr))`}} role="img" aria-label={`Garden ${level.size} by ${level.size}. Start column ${level.start[0]+1} row ${level.start[1]+1}. Goal column ${level.goal[0]+1} row ${level.goal[1]+1}. Rocks at ${level.walls.map(([x,y])=>`${x+1},${y+1}`).join('; ')}. Robot at ${pos[0]+1},${pos[1]+1}.`}>
 {Array.from({length:level.size**2},(_,i)=>{const x=i%level.size,y=Math.floor(i/level.size),wall=level.walls.some(w=>w[0]===x&&w[1]===y),robot=pos[0]===x&&pos[1]===y,goal=level.goal[0]===x&&level.goal[1]===y,visited=visible.some(v=>v[0]===x&&v[1]===y);return <div key={i} className={`garden-cell ${wall?'rock':''} ${visited?'visited':''} ${goal?'goal':''} ${robot?'robot':''}`} aria-hidden="true">{robot?<Bot size={32}/>:wall?<Gem size={25}/>:goal?<Flag size={30}/>:visited?<Footprints size={22}/>:<span/>}</div>})}</div>
 <div className="maze-controls stack-md"><h3>Program your robot</h3><div className="command-buttons">{(Object.keys(dirIcons) as Direction[]).map(d=>{const Icon=dirIcons[d];return <button key={d} className="arcade-command" type="button" onClick={()=>update({directions:[...a.directions,d]})} disabled={a.directions.length>=32}><Icon size={29} aria-hidden="true"/>{dirLabels[d]}</button>})}</div><div className="program-strip" role="group" aria-label="Program commands">{a.directions.length?a.directions.map((d,i)=>{const Icon=dirIcons[d];return <button type="button" key={i} className="program-token" onClick={()=>update({directions:a.directions.filter((_,n)=>n!==i)})} aria-label={`Remove command ${i+1}: ${dirLabels[d]}`}><Icon size={21}/></button>}):<span>Add arrow commands</span>}</div><button type="button" className="btn btn-secondary" disabled={!a.directions.length} onClick={()=>update({directions:a.directions.slice(0,-1)})}>Undo last arrow</button></div></div>;
}
function BuildBoard({level,a,update,branch=false}:{level:Extract<Level,{kind:'build'|'branch'}>;a:Attempt;update:Props['update'];branch?:boolean}){
 const [selected,setSelected]=useState('');
 const parts=level.kind==='branch'?level.actions:level.parts,slots=level.kind==='branch'?level.cases:level.slots;
 return <div className="stack-md"><div className="build-slots">{slots.map((s,i)=><div key={s.id} className="build-station" data-colour={colors[i%colors.length]}><div className="build-label"><GameIcon name={s.icon} size={31}/><strong>{s.label}</strong></div><Slot tile={parts.find(t=>t.id===a.mapping[s.id])} label={`Place part: ${s.label}`} onClick={()=>{if(selected)update({mapping:{...a.mapping,[s.id]:selected},tested:a.tested.filter(x=>x!==s.id)});}}/>{branch&&<button type="button" className="btn btn-secondary" disabled={!a.mapping[s.id]} onClick={()=>update({tested:[...new Set([...a.tested,s.id])]})}><Play size={17}/>{a.tested.includes(s.id)?'Tested':'Test action'}</button>}{branch&&a.tested.includes(s.id)&&<small role="status">Action: {parts.find(t=>t.id===a.mapping[s.id])?.label}</small>}</div>)}</div>
 <Palette tiles={parts} chosen={selected} onChoose={setSelected}/><p className="arcade-prompt">{selected?'Tap the space where the part belongs.':'Pick a part below the spaces.'}</p></div>;
}
function LoopBoard({level,a,update}:{level:Extract<Level,{kind:'loop'}>;a:Attempt;update:Props['update']}){
 const t=(id:string)=>level.palette.find(x=>x.id===id)!;
 return <div className="stack-md"><h3>Target trail</h3><div className="loop-trail">{level.target.map((id,i)=><div key={i} className="pattern-tile" data-colour={colors[Number(id.slice(1))%6]}><TileFace tile={t(id)} size={27}/></div>)}</div>
 <div className="repeat-box"><div className="repeat-count"><Repeat size={27}/><strong>Repeat</strong><button className="btn btn-secondary" disabled={a.repeat<=1} onClick={()=>update({repeat:a.repeat-1})} aria-label="Decrease repeats"><Minus size={20}/></button><strong>{a.repeat} times</strong><button className="btn btn-secondary" disabled={a.repeat>=8} onClick={()=>update({repeat:a.repeat+1})} aria-label="Increase repeats"><Plus size={20}/></button></div><div className="program-strip">{a.body.length?a.body.map((id,i)=><button type="button" key={i} className="program-token" onClick={()=>update({body:a.body.filter((_,n)=>n!==i)})}><GameIcon name={t(id).icon} size={26}/>{t(id).label}</button>):<span>Add actions to repeat</span>}</div></div>
 <Palette tiles={level.palette} chosen="" onChoose={id=>{if(a.body.length<4)update({body:[...a.body,id]});}}/>
 <h3>Your loop makes</h3><div className="loop-trail" aria-live="polite">{Array.from({length:a.repeat},()=>a.body).flat().map((id,i)=><div key={i} className="pattern-tile" data-colour={colors[Number(id.slice(1))%6]}><TileFace tile={t(id)} size={27}/></div>)}</div></div>;
}
const signals:Tile[]=[{id:'car',label:'Cars green',icon:'car'},{id:'stop',label:'All red',icon:'square'},{id:'walk',label:'Walkers green',icon:'foot'},{id:'both',label:'Both green',icon:'alert'}];
function TrafficBoard({level,a,update,feedback}:{level:Extract<Level,{kind:'traffic'}>;a:Attempt;update:Props['update'];feedback:Result|null}){
 const r=feedback?traceTraffic(level,a.traffic):null; const step=useTraceStep(feedback?a.traffic.length:0,Boolean(feedback));
 const last=feedback?a.traffic[step]:undefined;
 return <div className="stack-md"><div className="traffic-world"><div className="road"><span className="road-divider"/><div className="road-car"><GameIcon name="car" size={48}/><span>Car</span></div><div className="zebra"/><div className="walker"><PersonStanding size={45}/></div></div><div className="signal-box"><span>Car light <i aria-hidden="true" className={last==='car'||last==='both'?'signal-green':'signal-red'} /> {last==='car'||last==='both'?'Green':'Red'}</span><span>Walk light <i aria-hidden="true" className={last==='walk'||last==='both'?'signal-green':'signal-red'} /> {last==='walk'||last==='both'?'Green':'Red'}</span></div></div><h3>Waiting in order</h3><div className="loop-trail">{level.requests.map((r,i)=><div key={i} className="pattern-tile" data-colour={i<(feedback?traceTraffic(level,a.traffic).served:0)?'mint':'gold'}><GameIcon name={r==='car'?'car':'foot'} size={30}/>{r==='car'?'Car':'Walker'}</div>)}</div><div className="program-strip">{a.traffic.map((p,i)=><button type="button" key={i} className="program-token" onClick={()=>update({traffic:a.traffic.filter((_,n)=>n!==i)})}>{signals.find(s=>s.id===p)?.label} ×</button>)}</div><Palette tiles={signals} chosen="" onChoose={id=>{if(a.traffic.length<18)update({traffic:[...a.traffic,id]});}}/>{r&&<p aria-live="polite">{r.trace.join(' · ')}</p>}</div>;
}
function BinaryBoard({level,a,update}:{level:Extract<Level,{kind:'binary'}>;a:Attempt;update:Props['update']}){
 const n=a.bits.reduce((sum,b,i)=>sum+(b?2**(4-i):0),0);
 return <div className="binary-vault"><div className="vault-head"><Lock size={45}/><div><small>Combination</small><strong>{level.target}</strong></div><div><small>Your number</small><strong>{n}</strong></div></div><div className="bit-switches">{a.bits.map((on,i)=><button type="button" className={`bit-switch ${on?'on':''}`} key={i} aria-pressed={on} aria-label={`Switch ${2**(4-i)}: ${on?'on':'off'}`} onClick={()=>update({bits:a.bits.map((v,j)=>i===j?!v:v)})}><span>{2**(4-i)}</span><i/><b>{on?'1':'0'}</b></button>)}</div></div>;
}
function PixelBoard({level,a,update}:{level:Extract<Level,{kind:'pixels'}>;a:Attempt;update:Props['update']}){
 const [row,setRow]=useState(1),[column,setColumn]=useState(1);
 const selectedPixel=(row-1)*8+column-1;
 const currentRows=Array.from({length:8},(_,r)=>a.pixels.slice(r*8,(r+1)*8).map(v=>v?'1':'0').join(''));
 return <div className="stack-md"><div className="pixel-workbench"><div><h3>{level.mode==='code'?'Secret row code':'Target picture'}</h3>{level.mode==='code'?<div className="pixel-code">{level.rows.map((r,i)=><code key={i}>{r}</code>)}</div>:<div className="pixel-palette" role="img" aria-label={`Target pixel pattern rows: ${level.rows.join(', ')}`}>{level.rows.join('').split('').map((v,i)=><span key={i} className={v==='1'?'lit':''}/>)}</div>}</div><div><h3>Paint your pixels</h3><div className="pixel-palette editable">{a.pixels.map((v,i)=><button type="button" key={i} className={v?'lit':''} aria-pressed={v} aria-label={`Row ${Math.floor(i/8)+1}, column ${i%8+1}, ${v?'coloured':'empty'}`} onClick={()=>update({pixels:a.pixels.map((x,n)=>n===i?!x:x)})}/>)}</div></div><div><h3>Your row code</h3><div className="pixel-code" role="group" aria-label="Encoded row values">{currentRows.map((r,i)=><code key={i}>{r}</code>)}</div></div></div>
 <details className="pixel-access"><summary>Choose a pixel by row and column</summary><div className="pixel-access-controls"><label>Row <select value={row} onChange={e=>setRow(Number(e.target.value))}>{Array.from({length:8},(_,i)=><option key={i} value={i+1}>{i+1}</option>)}</select></label><label>Column <select value={column} onChange={e=>setColumn(Number(e.target.value))}>{Array.from({length:8},(_,i)=><option key={i} value={i+1}>{i+1}</option>)}</select></label><button type="button" className="btn btn-secondary" onClick={()=>update({pixels:a.pixels.map((x,n)=>n===selectedPixel?!x:x)})}>{a.pixels[selectedPixel]?'Erase':'Colour'} pixel</button></div></details>
</div>;
}
function ChartBoard({level,a,update}:{level:Extract<Level,{kind:'chart'}>;a:Attempt;update:Props['update']}){
 return <div className="chart-play"><div className="observation-tray" role="group" aria-label="Objects to count">{level.observations.map((id,i)=>{const b=level.buckets.find(x=>x.id===id)!;return <span key={i} data-colour={colors[Number(id.slice(1))%6]} role="img" aria-label={b.label}><GameIcon name={b.icon} size={32}/></span>})}</div><div className="arcade-bars">{level.buckets.map((b,i)=>{const n=a.counts[b.id]??0;return <div key={b.id} className="arcade-bar"><strong>{n}</strong><div className="bar-column" role="group" aria-label={`${b.label}: ${n}`}>{Array.from({length:n},(_,j)=><span data-colour={colors[i%6]} key={j}/>)}</div><GameIcon name={b.icon} size={28}/><strong>{b.label}</strong><div className="bar-buttons"><button type="button" className="btn btn-secondary" disabled={n<=0} onClick={()=>update({counts:{...a.counts,[b.id]:n-1}})} aria-label={`Remove one ${b.label}`}><Minus size={20}/></button><button type="button" className="btn btn-secondary" disabled={n>=level.observations.length} onClick={()=>update({counts:{...a.counts,[b.id]:n+1}})} aria-label={`Add one ${b.label}`}><Plus size={20}/></button></div></div>})}</div></div>;
}
function ClassifierBoard({level,a,update,feedback}:{level:Extract<Level,{kind:'classifier'}>;a:Attempt;update:Props['update'];feedback:Result|null}){
 const training=level.pool.filter(t=>a.training.includes(t.id));
 return <div className="stack-md"><div className="sample-meter"><span>Selected: <b>{training.length}/{level.minimum} minimum</b></span><span>{level.classes[0]}: {training.filter(s=>s.label==='A').length}</span><span>{level.classes[1]}: {training.filter(s=>s.label==='B').length}</span></div><div className="sample-tray">{level.pool.map(t=><button type="button" key={t.id} className="sample-card" data-sample={t.id} aria-pressed={a.training.includes(t.id)} onClick={()=>update({training:a.training.includes(t.id)?a.training.filter(id=>id!==t.id):[...a.training,t.id]})}><span className={`sample-shape sample-${t.label}`}><GameIcon name={t.icon} size={30}/></span><strong>{t.label==='A'?level.classes[0]:level.classes[1]}</strong><small>Features {t.x}, {t.y}</small></button>)}</div><h3>New examples (not used for training)</h3><div className="test-tray">{level.tests.map((t,i)=>{const prediction=feedback?classify(training,t):null;return <div className="sample-card" key={t.id}><strong>Test {i+1}</strong><span>Features {t.x}, {t.y}</span>{prediction?<><span>Predicted: {prediction==='uncertain'?'uncertain':level.classes[prediction==='A'?0:1]}</span><small>{prediction===t.label?'Matches label':'Does not match label'}</small></>:<span>?</span>}</div>})}</div><small>Simple nearest-example model using two synthetic features, not a general AI.</small></div>;
}
function TreeBoard({level,a,update,feedback}:Props&{level:Extract<Level,{kind:'tree'}>}){
 return <div className="stack-md"><h3>Pick one question</h3><Palette tiles={level.questions} chosen={a.question} onChoose={id=>update({question:id,mapping:{}})}/><div className="decision-root"><GameIcon name="help"/>{level.questions.find(q=>q.id===a.question)?.label??'Your question'}</div><div className="tree-branches">{(['yes','no'] as const).map(key=><div className="tree-side" key={key}><label htmlFor={`tree-${key}`}>{key==='yes'?'Yes':'No'}</label><select id={`tree-${key}`} value={a[key]} onChange={e=>update({[key]:e.target.value,mapping:{}})}><option value="">Choose group</option>{level.leaves.map(l=><option key={l.id} value={l.id}>{l.label}</option>)}</select></div>)}</div><SortBoard level={level} a={a} update={update} feedback={feedback} tiles={level.items.map(t=>({...t,note:t.facts}))} buckets={level.leaves}/></div>;
}
function GameBoard2D(props:Props){
 const {level,a,update,feedback}=props;
 switch(level.kind){
  case 'order':return <OrderBoard level={level} a={a} update={update}/>;
  case 'sort':return <SortBoard {...props} tiles={level.tiles} buckets={level.buckets}/>;
  case 'pattern':return <PatternBoard level={level} a={a} update={update}/>;
  case 'maze':return <MazeBoard level={level} a={a} update={update} feedback={feedback}/>;
  case 'build':case 'branch':return <BuildBoard level={level} a={a} update={update} branch={level.kind==='branch'}/>;
  case 'loop':return <LoopBoard level={level} a={a} update={update}/>;
  case 'traffic':return <TrafficBoard level={level} a={a} update={update} feedback={feedback}/>;
  case 'binary':return <BinaryBoard level={level} a={a} update={update}/>;
  case 'pixels':return <PixelBoard level={level} a={a} update={update}/>;
  case 'chart':return <ChartBoard level={level} a={a} update={update}/>;
  case 'classifier':return <ClassifierBoard level={level} a={a} update={update} feedback={feedback}/>;
  case 'tree':return <TreeBoard {...props} level={level}/>;
 }
}

export function GameBoard(props:Props){const model=arcadeModel(props.level,props.a,props.feedback);const board=<GameBoard2D {...props}/>;return model?<SpatialStage model={model} onAction={id=>{const patch=arcadeAction(props.level,props.a,id);if(patch)props.update(patch);}}>{board}</SpatialStage>:board;}
