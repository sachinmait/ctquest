import {SpatialStage} from '@/features/spatial/SpatialStage';
import {gardenRouteModel,studioPixelModel,gadgetModel} from '@/features/spatial/models';
import { useEffect,useState,type ReactNode } from 'react';
import { ArrowUp,ArrowRight,ArrowDown,ArrowLeft,Check,Play,Pause,RotateCcw,StepForward,Undo2 } from 'lucide-react';
import { GameIcon } from '@/features/arcade/GameIcon';
import { useProgress } from '@/features/progress/ProgressContext';
import { gameSound } from '@/features/audio/gameSounds';
import type { StudioSpec } from './catalog';
import {COMICS,DETECTIVES,EXAMPLES,MOTIFS,MOVES,NEW_EXAMPLES,OUTPUTS,ROCKS,SENSORS,STAGE_MOVES,TARGETS,exampleResult,gadgetResult,pixelRows,routeResult,stageResult} from './engine';

type Props={spec:StudioSpec;values:number[];change:(values:number[])=>void};
const setAt=(v:number[],i:number,n:number)=>v.map((x,j)=>i===j?n:x);
function Choices({label,items,value,onChange}:{label:string;items:{name:string;icon?:string}[];value:number;onChange:(n:number)=>void}){
 return <fieldset className="studio-choices"><legend>{label}</legend><div className="studio-options">{items.map((item,i)=><button type="button" className="studio-option" key={i} aria-pressed={value===i} onClick={()=>onChange(i)}>{item.icon&&<GameIcon name={item.icon} size={25}/>}<span>{item.name}</span>{value===i&&<Check size={17} aria-hidden="true"/>}</button>)}</div></fieldset>;
}
function Select({label,value,items,change}:{label:string;value:number;items:string[];change:(n:number)=>void}){
 return <label className="studio-select">{label}<select aria-label={label} value={value} onChange={e=>change(Number(e.target.value))}>{items.map((x,i)=><option key={i} value={i}>{x}</option>)}</select></label>;
}
function Preview({title,children}:{title:string;children:ReactNode}){return <section className="studio-preview" aria-label={title}><h3>{title}</h3>{children}</section>;}
function usePlayback(key:string,length:number){
 const {envelope}=useProgress();
 const reduced=envelope.preferences.reducedMotion;
 const [step,setStep]=useState(0),[playing,setPlaying]=useState(false),[tested,setTested]=useState(false);
 useEffect(()=>{setPlaying(false);setTested(false);setStep(0);},[key]);
 useEffect(()=>{
  if(!playing)return;
  if(reduced||window.matchMedia?.('(prefers-reduced-motion: reduce)').matches){setStep(Math.max(0,length-1));setPlaying(false);return;}
  const timer=window.setInterval(()=>setStep(s=>Math.min(s+1,length-1)),420);
  return ()=>window.clearInterval(timer);
 },[playing,length,reduced]);
 useEffect(()=>{if(playing&&step>=length-1)setPlaying(false);},[step,playing,length]);
 const start=()=>{
  if(playing){setPlaying(false);return;}
  setTested(true);
  gameSound(envelope.preferences.audioEnabled,'start');
  if(reduced||window.matchMedia?.('(prefers-reduced-motion: reduce)').matches||length<=1){setStep(Math.max(0,length-1));return;}
  if(!tested||step>=length-1)setStep(0);setPlaying(true);
 };
 return {step:Math.min(step,Math.max(0,length-1)),playing,tested,start,next:()=>{setPlaying(false);setTested(true);setStep(s=>Math.min(s+1,Math.max(0,length-1)));},reset:()=>{setStep(0);setPlaying(false);setTested(false);}};
}
function Playback({player,label}:{player:ReturnType<typeof usePlayback>;label:string}){
 return <div className="studio-controls no-print"><button type="button" className="btn btn-primary" onClick={player.start}>{player.playing?<Pause size={19}/>:<Play size={19}/>} {player.playing?'Pause preview':label}</button><button className="btn btn-secondary" onClick={player.next}><StepForward size={18}/> Next step</button><button className="btn btn-secondary" onClick={player.reset} aria-label="Rewind preview"><RotateCcw size={18}/> Rewind</button></div>;
}
function Trail({values:v,change}:Props){
 const result=routeResult(v);
 const program=v.slice(1).filter(n=>n!==4);
 const player=usePlayback(v.join(','),result.trace.length);
 const position=result.trace[player.step]??0;
 const DirectionIcons=[ArrowUp,ArrowRight,ArrowDown,ArrowLeft];
 function append(d:number){const next=[...program,d].slice(0,12);change([v[0]!,...next,...Array(12-next.length).fill(4)]);}
 function remove(i:number){const next=program.filter((_,n)=>n!==i);change([v[0]!,...next,...Array(12-next.length).fill(4)]);}
 return <div className="studio-split">
  <Preview title="Your garden map"><SpatialStage model={gardenRouteModel(v,player.step)} onAction={()=>{}}><div className="studio-garden" role="img" aria-label={`Five by five map. Robot at row ${Math.floor(position/5)+1}, column ${position%5+1}. Goal at row ${Math.floor(result.goal/5)+1}, column ${result.goal%5+1}. Rocks: ${ROCKS.map(n=>`row ${Math.floor(n/5)+1} column ${n%5+1}`).join('; ')}.`}>
   {Array.from({length:25},(_,i)=><div className="studio-garden-cell" data-kind={position===i?'robot':ROCKS.includes(i)?'rock':i===result.goal?'goal':result.trace.slice(0,player.step+1).includes(i)?'trail':'grass'} key={i}>{position===i?<GameIcon name="robot" size={30}/>:ROCKS.includes(i)?<GameIcon name="gem" size={25}/>:i===result.goal?<GameIcon name={TARGETS[v[0]!]!.icon} size={28}/>:result.trace.slice(0,player.step+1).includes(i)?<GameIcon name="foot" size={20}/>:null}</div>)}
  </div></SpatialStage><Playback player={player} label="Run my route"/><p role="status">{player.tested&&!player.playing&&player.step===result.trace.length-1?(result.collision?'The robot met a rock or edge. Change the arrows.':result.reached?'The robot reached your chosen place.': 'The robot stopped before its destination.'):`Move ${player.step} of ${program.length}`}</p></Preview>
  <div className="studio-editor"><Choices label="Where shall we go?" items={TARGETS.map(t=>({name:t.label,icon:t.icon}))} value={v[0]!} onChange={n=>change(setAt(v,0,n))}/><h3>Program the robot</h3><div className="studio-directions">{DirectionIcons.map((Icon,i)=><button className="btn btn-secondary" key={i} disabled={program.length>=12} onClick={()=>append(i)}><Icon size={24}/>{MOVES[i]}</button>)}</div><div className="studio-program" role="group" aria-label="Your route commands">{program.map((d,i)=>{const Icon=DirectionIcons[d]!;return <button className="studio-token" onClick={()=>remove(i)} key={i} aria-label={`Remove arrow ${i+1} ${MOVES[d]}`}><Icon size={22}/></button>})}{program.length===0&&<span>Add your first arrow.</span>}</div><button className="btn btn-secondary" disabled={!program.length} onClick={()=>remove(program.length-1)}><Undo2 size={18}/> Undo arrow</button></div>
 </div>;
}
function Pattern({values:v,change}:Props){
 const count=v[4]!+2,pattern=v.slice(0,4);
 return <div className="studio-split">
  <Preview title="Your textile"><div className="studio-textile" role="img" aria-label={`Pattern ${pattern.map(n=>MOTIFS[n]!.name).join(', ')} repeated ${count} times`}>{Array.from({length:count},(_,row)=><div className="studio-textile-row" key={row}>{pattern.map((n,i)=><span className="studio-motif" key={i} style={{color:MOTIFS[n]!.colour}}><GameIcon name={MOTIFS[n]!.icon} size={38}/></span>)}</div>)}</div><p>{pattern.length} shapes × {count} repeats = <strong>{pattern.length*count} shapes</strong></p></Preview>
  <div className="studio-editor"><h3>Choose a shape for each place</h3><div className="studio-step-grid">{pattern.map((n,i)=><Select key={i} label={`Shape ${i+1}`} items={MOTIFS.map(m=>m.name)} value={n} change={x=>change(setAt(v,i,x))}/>)}</div><Choices label="Repeat the pattern" items={[{name:'2 times'},{name:'3 times'},{name:'4 times'}]} value={v[4]!} onChange={n=>change(setAt(v,4,n))}/></div>
 </div>;
}
function Gadget({values:v,change}:Props){
 const [state,setState]=useState(0);
 const sensor=SENSORS[v[0]!]!,output=OUTPUTS[v[2]!]!,r=gadgetResult(v,state);
 return <div className="studio-split"><Preview title="Test your gadget"><SpatialStage model={gadgetModel(v,state)} onAction={id=>{if(id==='sense')setState(1-state);}}><div className="studio-gadget" data-on={r.active}><div className="studio-gadget-icon"><GameIcon name={output.icon} size={72}/></div><strong>{output.name} {r.active?'ON':'OFF'}</strong><span>{sensor.name}: {sensor.states[state]}</span></div></SpatialStage><Choices label="Pretend sensor reading" items={sensor.states.map(name=>({name}))} value={state} onChange={setState}/><div className="studio-test-results" aria-label="Both rule outcomes">{sensor.states.map((label,i)=><div key={i}>{label}<strong>{gadgetResult(v,i).active?'ON':'OFF'}</strong></div>)}</div><small>Simulated sensor, not a real device.</small></Preview>
 <div className="studio-editor"><Choices label="1. Input" items={SENSORS} value={v[0]!} onChange={n=>change(setAt(v,0,n))}/><Choices label="2. Switch on if…" items={sensor.states.map(name=>({name}))} value={v[1]!} onChange={n=>change(setAt(v,1,n))}/><Choices label="3. Output" items={OUTPUTS} value={v[2]!} onChange={n=>change(setAt(v,2,n))}/><p className="studio-rule">If {sensor.states[v[1]!]!.toLowerCase()}, turn {output.name.toLowerCase()} on. Otherwise, turn it off.</p></div></div>;
}
function Comic({values:v,change}:Props){
 const scene=COMICS[v[0]!]!;
 return <div className="studio-split"><Preview title="Your three-panel comic"><div className="studio-comic">{[{icon:scene.icon,text:scene.scene,label:'The situation'},{icon:'shield',text:scene.responses[v[1]!]!,label:'My response'},{icon:'heart',text:scene.endings[v[2]!]!,label:'What happens next'}].map((p,i)=><article key={i} className="studio-comic-panel"><span>{p.label}</span><GameIcon name={p.icon} size={47}/><p>{p.text}</p></article>)}</div></Preview><div className="studio-editor"><Select label="Choose a story" items={COMICS.map(c=>c.scene)} value={v[0]!} change={n=>change([n,0,0])}/><Choices label="Choose the response" items={scene.responses.map(name=>({name}))} value={v[1]!} onChange={n=>change(setAt(v,1,n))}/><Choices label="Choose the ending" items={scene.endings.map(name=>({name}))} value={v[2]!} onChange={n=>change(setAt(v,2,n))}/></div></div>;
}
function Theatre({values:v,change}:Props){
 const [rain,setRain]=useState(false);
 const sequence=stageResult(v,rain),player=usePlayback(v.join(',')+rain,sequence.length);
 const move=STAGE_MOVES[sequence[player.step]??0]!;
 return <div className="studio-split"><Preview title="Your mini theatre"><div className="studio-theatre" data-rain={rain}><div className="studio-theatre-sky"><GameIcon name={rain?'rain':'sun'} size={37}/></div><div className="studio-stage-character" key={player.step+'-'+move.name} data-move={move.name}>{<GameIcon name={move.icon} size={65}/>}</div><strong>{move.name}</strong><span>{rain?'Rainy':'Dry'} day · Move {player.step+1} of {sequence.length}</span></div><Choices label="Test the weather" items={[{name:'Dry',icon:'sun'},{name:'Raining',icon:'rain'}]} value={rain?1:0} onChange={n=>setRain(Boolean(n))}/><Playback player={player} label="Play my show"/><div className="studio-sequence" aria-label="Action sequence">{sequence.map((n,i)=><div key={i} aria-current={i===player.step?'step':undefined}><GameIcon name={STAGE_MOVES[n]!.icon} size={24}/><small>{STAGE_MOVES[n]!.name}</small></div>)}</div></Preview><div className="studio-editor"><h3>Your four moves</h3><div className="studio-step-grid">{v.slice(0,4).map((n,i)=><Select key={i} label={`Move ${i+1}`} items={STAGE_MOVES.map(m=>m.name)} value={n} change={x=>change(setAt(v,i,x))}/>)}</div><Choices label="Repeat your moves" items={[1,2,3,4].map(n=>({name:`${n} times`}))} value={v[4]!} onChange={n=>change(setAt(v,4,n))}/><Select label="If raining, do this instead" value={v[5]!} items={STAGE_MOVES.map(m=>m.name)} change={n=>change(setAt(v,5,n))}/><p className="studio-rule">If dry, repeat 4 moves {v[4]!+1} times. If raining, {STAGE_MOVES[v[5]!]!.name.toLowerCase()}.</p></div></div>;
}
function Pixel({values:v,change}:Props){
 const [row,setRow]=useState(0),[col,setCol]=useState(0);
 const toggle=(i:number)=>change(setAt(v,i,1-v[i]!));
 return <div className="studio-split"><Preview title="Your postcard"><SpatialStage model={studioPixelModel(v)} onAction={id=>{const i=Number(id.split(':')[1]);if(id.startsWith('pixel:')&&Number.isInteger(i)&&i>=0&&i<64)toggle(i);}}><div className="studio-pixels" role="group" aria-label="Paint the postcard">{v.map((n,i)=><button key={i} data-lit={n===1} aria-label={`Pixel row ${Math.floor(i/8)+1} column ${i%8+1}`} aria-pressed={n===1} onClick={()=>toggle(i)}/>)}</div></SpatialStage><div className="studio-step-grid"><Select label="Row" items={Array.from({length:8},(_,i)=>String(i+1))} value={row} change={setRow}/><Select label="Column" items={Array.from({length:8},(_,i)=>String(i+1))} value={col} change={setCol}/></div><button className="btn btn-secondary" onClick={()=>toggle(row*8+col)}>{v[row*8+col]?'Erase':'Paint'} chosen pixel</button></Preview><div className="studio-editor"><h3>Your binary message</h3><div className="studio-binary" aria-label="Binary row codes">{pixelRows(v).map((r,i)=><div key={i}><span>Row {i+1}</span><code>{r}</code></div>)}</div><p>0 = blank. 1 = coloured. <strong>{v.filter(x=>x===1).length}</strong> coloured pixels.</p><button className="btn btn-secondary" onClick={()=>change(v.map(n=>1-n))}><RotateCcw size={18}/> Reverse colours</button></div></div>;
}
function ExampleLab({values:v,change}:Props){
 const [tested,setTested]=useState(false); const r=exampleResult(v);
 const {envelope}=useProgress();
 const update=(i:number)=>{setTested(false);change(setAt(v,i,1-v[i]!));};
 return <div className="studio-split"><div className="studio-editor"><h3>Choose training cards</h3><p>These two numbers describe pretend plant traits.</p><div className="studio-training">{EXAMPLES.map((t,i)=><button className="studio-sample" aria-pressed={v[i]===1} key={t.id} onClick={()=>update(i)}><GameIcon name={t.icon} size={30}/><strong>Group {t.label}</strong><span>{t.x}, {t.y}</span><small>{v[i]?'Selected':'Add'}</small></button>)}</div><div className="studio-test-results"><div>Group A<strong>{r.training.filter(t=>t.label==='A').length}</strong></div><div>Group B<strong>{r.training.filter(t=>t.label==='B').length}</strong></div></div><button className="btn btn-primary" disabled={!r.training.length} onClick={()=>{setTested(true);gameSound(envelope.preferences.audioEnabled,'start');}}><Play size={18}/> Test my examples</button></div><Preview title="New cards (not used in training)"><div className="studio-training">{NEW_EXAMPLES.map((t,i)=><div className="studio-sample" key={t.id}><GameIcon name="leaf" size={28}/><strong>Test {i+1}</strong><span>{t.x}, {t.y}</span><small>{tested?`Guess: ${r.tests[i]!.prediction}`:'Not tested yet'}</small>{tested&&<small>Label: {t.label}</small>}</div>)}</div>{tested&&<div className="studio-rule" role="status">{r.matched} of 4 labels match. Change your selected cards and test again.</div>}<small>The toy model uses the nearest selected card by number distance. It does not recognise real plants.</small></Preview></div>;
}
function Detective({values:v,change}:Props){
 const s=DETECTIVES[v[0]!]!;
 return <div className="studio-split"><Preview title="Your detective poster"><div className="studio-poster"><div className="studio-poster-head"><GameIcon name="search" size={42}/><h3>Stop, Look, Ask</h3></div><div><strong>STOP</strong><p>{s.claim}</p></div><div><strong>LOOK</strong><p>{s.sources[v[1]!]}</p></div><div><strong>ASK</strong><p>{s.actions[v[2]!]}</p></div><small>Fictional practice claim. Not a real announcement.</small></div></Preview><div className="studio-editor"><Select label="Choose a pretend claim" items={DETECTIVES.map(x=>x.claim)} value={v[0]!} change={n=>change([n,0,0])}/><Choices label="Choose evidence to show" items={s.sources.map(name=>({name,icon:'book'}))} value={v[1]!} onChange={n=>change(setAt(v,1,n))}/><Choices label="Choose a next check" items={s.actions.map(name=>({name}))} value={v[2]!} onChange={n=>change(setAt(v,2,n))}/><small>Does your evidence confirm the claim, contradict it, or leave a question?</small></div></div>;
}
export function StudioBoard(props:Props){
 switch(props.spec.id){case '3.1':return <Trail {...props}/>;case '3.2':return <Pattern {...props}/>;case '3.3':return <Gadget {...props}/>;case '3.4':return <Comic {...props}/>;case '4.1':return <Theatre {...props}/>;case '4.2':return <Pixel {...props}/>;case '4.3':return <ExampleLab {...props}/>;case '4.4':return <Detective {...props}/>;}
}
