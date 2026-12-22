import {SpatialStage} from '@/features/spatial/SpatialStage';
import {expansionModel,expansionAction} from '@/features/spatial/models';
import { ChevronLeft, ChevronRight, Minus, Plus, Check, X, RotateCcw } from 'lucide-react';
import { GameIcon } from '../GameIcon';
import type { Control, Puzzle, Visual, VisualCard } from './types';
const colors=['mint','blue','peach','violet','gold','pink'];
function Tile({item,index,bars=false,scale=1,puzzle,values,update}:{item:VisualCard;index:number;bars?:boolean;scale?:number;puzzle:Puzzle;values:number[];update:(index:number,value:number)=>void}){
 const ctrl=item.control===undefined?undefined:puzzle.controls[item.control];
 const value=item.control===undefined?0:values[item.control]??0;
 const next=ctrl?(value+1)%ctrl.options.length:0;
 const content=<>

  {item.rotation!==undefined?<span className="xp-connector"><i style={{transform:`rotate(${item.rotation}deg)`}}/></span>:item.icon&&<span className="xp-object"><GameIcon name={item.icon} size={32}/></span>}
  <strong>{item.label}</strong>{item.detail&&<span>{item.detail}</span>}
  {bars&&<div className="xp-bar-trough" aria-hidden="true"><div className="xp-bar-fill" style={{width:`${Math.max(0,Math.min(100,(item.value??0)/scale*100))}%`}}/></div>}
  {(item.state==='good'||item.state==='warn')&&<span className="xp-state-label">{item.state==='good'?<><Check size={15}/> Matches</>:<><X size={15}/> Check</>}</span>}
 {ctrl&&<span className="xp-action-label">{ctrl.mode==='dial'?'Turn ↻':ctrl.options[next]}</span>}
 </>;
 if(ctrl&&item.control!==undefined)return <button type="button" className="xp-visual-tile xp-direct" data-colour={colors[index%colors.length]} data-state={item.state} data-control={item.control} data-value={next} data-current={value} aria-label={`${ctrl.label}: ${ctrl.options[value]}. ${item.detail??''} ${ctrl.mode==='dial'?'Turn':ctrl.options[next]}`} aria-pressed={ctrl.mode==='toggle'?value===1:undefined} onClick={()=>update(item.control!,next)}>{content}</button>;
 return <div className="xp-visual-tile" data-colour={colors[index%colors.length]} data-state={item.state}>{content}</div>;
}
function Matrix({matrix,label}:{matrix:number[][];label:string}){
 return <div className="xp-image-grid" role="img" aria-label={`${label}: ${matrix.map(r=>r.join(' ')).join('; ')}`} style={{gridTemplateColumns:`repeat(${matrix[0]?.length??1},1fr)`}}>{matrix.flatMap((r,y)=>r.map((x,i)=><span key={y+':'+i} data-lit={x===1} title={String(x)}/>))}</div>;
}
function Scene({v,puzzle,values,update}:{v:Visual;puzzle:Puzzle;values:number[];update:(i:number,n:number)=>void}) {
 const max=v.scaleMax??Math.max(1,...v.cards.map(c=>c.value??0));
 const imageTarget=v.cards.find(c=>c.label.toLowerCase().includes('target'))?.detail?.split(' / ').map(s=>s.replace(/\s/g,'').split('').map(Number));
 return <section className={`xp-scene xp-scene-${v.type}`} aria-label={v.title}>
  <div className="xp-scene-heading"><h3>{v.title}</h3>{v.note&&<p>{v.note}</p>}</div>
  {v.type==='clock'&&<div className="xp-clock" role="img" aria-label={`Clock shows ${Math.floor((v.clock??0)/60)||12}:${String((v.clock??0)%60).padStart(2,'0')}`}>{Array.from({length:12},(_,i)=><span key={i} style={{left:`${50+39*Math.sin(i*Math.PI/6)}%`,top:`${50-39*Math.cos(i*Math.PI/6)}%`}}>{i||12}</span>)}<i className="xp-hour-hand" style={{transform:`translateX(-50%) rotate(${(v.clock??0)/2}deg)`}}/><i className="xp-minute-hand" style={{transform:`translateX(-50%) rotate(${((v.clock??0)%60)*6}deg)`}}/><b/></div>}
  {v.type==='stage'&&<div className="xp-stage" role="group" aria-label={`Sprite at ${v.marker?.x}, ${v.marker?.y}, target at ${v.points?.[0]?.x}, ${v.points?.[0]?.y}`}>{Array.from({length:36},(_,i)=>{const x=i%6,y=5-Math.floor(i/6);return <button type="button" key={i} className="xp-stage-cell" data-target={v.points?.[0]?.x===x&&v.points?.[0]?.y===y} aria-label={`Move sprite to ${x}, ${y}`} onClick={()=>{update(0,x);update(1,y);}}><small>{x},{y}</small>{v.marker?.x===x&&v.marker.y===y?<GameIcon name="robot" size={20+v.marker.size*10}/>:v.points?.[0]?.x===x&&v.points?.[0]?.y===y?<GameIcon name="flag" size={24}/>:null}</button>})}</div>}
  {v.type==='plot'&&<div className="xp-plot" role="img" aria-label={`Feature chart. ${v.points?.map(p=>`${p.label} at ${p.x},${p.y}`).join('; ')}${v.line===undefined?'':`. Vertical line at ${v.line}`}${v.lineY===undefined?'':`. Horizontal line at ${v.lineY}`}`}>{Array.from({length:11},(_,i)=><span key={i} className="xp-axis-tick" style={{left:`${i*10}%`}}>{i}</span>)}{Array.from({length:11},(_,i)=><span key={i} className="xp-y-axis-tick" style={{bottom:`${i*10}%`}}>{i}</span>)}{v.points?.map((p,i)=><i key={i} data-class={p.className} style={{left:`${p.x*100/10}%`,bottom:`${p.y*100/10}%`}} title={p.label}/>)}{v.line!==undefined&&<div className="xp-plot-line" style={{left:`${v.line*10}%`}}/>}{v.lineY!==undefined&&<div className="xp-plot-line horizontal" style={{bottom:`${v.lineY*10}%`}}/>}</div>}
  {v.type==='image'&&v.matrix&&<div className="xp-matrix-pair"><div><h4>Your image</h4><Matrix matrix={v.matrix} label="Current image"/></div>{imageTarget&&<div><h4>Goal image</h4><Matrix matrix={imageTarget} label="Goal image"/></div>}</div>}
  {v.type==='document'?<div className="xp-paper">{v.cards.map((c,i)=><button key={i} type="button" data-control={c.control} data-current={values[c.control??i]} data-value={1-(values[c.control??i]??0)} aria-label={`${puzzle.controls[c.control??i]?.label}: ${c.detail}. ${values[c.control??i]?'Reveal':'Hide'}`} aria-pressed={values[c.control??i]===1} onClick={()=>update(c.control??i,1-(values[c.control??i]??0))} className={c.state==='off'?'xp-redacted':''}><GameIcon name={c.icon??'mail'} size={19}/><span>{c.label}</span><small>{c.detail}</small></button>)}</div>:
   <div className={`xp-visual-grid xp-${v.type}-items`} style={v.columns?{gridTemplateColumns:`repeat(${v.columns},minmax(0,1fr))`}:undefined}>{v.cards.map((c,i)=><Tile key={i} item={c} index={i} scale={max} puzzle={puzzle} values={values} update={update} bars={v.type==='bars'||v.type==='meter'&&c.value!==undefined}/>)}</div>}
 </section>;
}
function ControlTile({control:c,index,value,onChange}:{control:Control;index:number;value:number;onChange:(n:number)=>void}){
 return <section className={`xp-control xp-control-${c.mode}`} data-colour={colors[index%colors.length]} aria-label={c.label}>
  <div className="xp-control-title"><GameIcon name={c.icon} size={28}/><strong>{c.label}</strong></div>
  {c.mode==='toggle'?<button className="xp-toggle" type="button" data-control={index} data-value={1-value} aria-pressed={value===1} onClick={()=>onChange(1-value)}><span className="xp-toggle-knob"/><span>{c.options[value]}</span></button>:
  c.mode==='step'||c.mode==='dial'?<div className="xp-stepper"><button className="btn btn-secondary xp-adjust" type="button" data-control={index} data-value={value-1} disabled={value<=0} onClick={()=>onChange(value-1)} aria-label={`Decrease ${c.label}`}>{c.mode==='dial'?<ChevronLeft size={23}/>:<Minus size={23}/>}</button><output className="xp-count" aria-live="polite">{c.options[value]}</output><button className="btn btn-secondary xp-adjust" type="button" data-control={index} data-value={value+1} disabled={value>=c.options.length-1} onClick={()=>onChange(value+1)} aria-label={`Increase ${c.label}`}>{c.mode==='dial'?<ChevronRight size={23}/>:<Plus size={23}/>}</button></div>:
  c.options.length>8?<select className="xp-select" aria-label={c.label} data-control={index} value={value} onChange={e=>onChange(Number(e.target.value))}><option value={-1}>Choose a space</option>{c.options.map((option,i)=><option key={i} value={i}>{option}</option>)}</select>:
  <div className="xp-options">{c.options.map((option,i)=><button className="xp-option" data-control={index} data-value={i} type="button" aria-pressed={value===i} onClick={()=>onChange(i)} key={i}>{option}</button>)}</div>}
 </section>;
}
function ExpansionBoard2D({puzzle,values,update,reset}:{puzzle:Puzzle;values:number[];update:(index:number,value:number)=>void;reset:()=>void}){
 const view=puzzle.view(values);
 const direct=new Set(view.cards.flatMap(c=>c.control===undefined?[]:[c.control]));
 const controls=puzzle.controls.map((c,i)=>({c,i})).filter(({i})=>!direct.has(i));
 return <div className="xp-board"><Scene v={view} puzzle={puzzle} values={values} update={update}/><div className="xp-interaction"><div className="xp-control-heading"><h3>{controls.length?'Your moves':'Tap the pieces to play'}</h3><button className="btn btn-secondary" type="button" onClick={reset}><RotateCcw size={18}/> Start over</button></div>{controls.length>0&&<div className="xp-controls">{controls.map(({c,i})=><ControlTile key={i} control={c} index={i} value={values[i]??c.initial} onChange={x=>update(i,x)}/>)}</div>}</div></div>;
}

export function ExpansionBoard(props:{puzzle:Puzzle;values:number[];update:(index:number,value:number)=>void;reset:()=>void}){const model=expansionModel(props.puzzle,props.values),board=<ExpansionBoard2D {...props}/>;return model?<SpatialStage model={model} onAction={id=>expansionAction(props.puzzle,props.values,id).forEach(([i,n])=>props.update(i,n))}>{board}</SpatialStage>:board;}
