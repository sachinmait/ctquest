import {Component,lazy,Suspense,useEffect,useRef,useState,type ReactNode} from 'react';
import {useProgress} from '@/features/progress/ProgressContext';
import type {Model} from './models';
const Canvas=lazy(()=>import('./SpatialCanvas'));
class StageBoundary extends Component<{children:ReactNode;onFailure:()=>void},{failed:boolean}>{state={failed:false};static getDerivedStateFromError(){return {failed:true};}componentDidCatch(){this.props.onFailure();}render(){return this.state.failed?null:this.props.children;}}
export function SpatialStage({model,onAction,children}:{model:Model;onAction:(id:string)=>void;children:ReactNode}){
 const [mode,setMode]=useState<'3d'|'2d'>('3d'),[failed,setFailed]=useState(false),[fold,setFold]=useState(0);
 const frame=useRef<number|undefined>(undefined);const {envelope}=useProgress();const reduced=envelope.preferences.reducedMotion;
 useEffect(()=>()=>{if(frame.current!==undefined)cancelAnimationFrame(frame.current);},[]);
 const stop=()=>{if(frame.current!==undefined)cancelAnimationFrame(frame.current);frame.current=undefined;};
 const animateFold=()=>{stop();const target=fold>.5?0:1;if(reduced||window.matchMedia('(prefers-reduced-motion: reduce)').matches){setFold(target);return;}
  const start=performance.now(),from=fold;const tick=(now:number)=>{const k=Math.min(1,(now-start)/1050),e=k*k*(3-2*k);setFold(from+(target-from)*e);if(k<1)frame.current=requestAnimationFrame(tick);else frame.current=undefined;};frame.current=requestAnimationFrame(tick);
 };
 const supported=typeof window!=='undefined'&&'WebGLRenderingContext' in window&&!failed;
 const active=supported&&mode==='3d';
 return <div className="spatial-workshop">{supported&&<div className="spatial-mode" role="group" aria-label="Game view"><button type="button" aria-pressed={active} onClick={()=>setMode('3d')}>3D playground</button><button type="button" aria-pressed={!active} onClick={()=>{stop();setMode('2d');}}>2D board</button></div>}
 {active&&<div className="spatial-stage"><StageBoundary onFailure={()=>setFailed(true)}><Suspense fallback={<p role="status">Opening the playground…</p>}><Canvas model={model} onAction={onAction} onFailure={()=>setFailed(true)} fold={fold}/></Suspense></StageBoundary>
 {model.net&&<div className="net-fold-controls"><button className="btn btn-primary" type="button" onClick={animateFold}>{fold>.5?'Unfold cube':'Fold into cube'}</button><label>Fold the net <input type="range" min={0} max={100} value={Math.round(fold*100)} onChange={e=>{stop();setFold(Number(e.target.value)/100);}}/><output>{Math.round(fold*100)}%</output></label></div>}
 <p className="spatial-status">{model.status}</p></div>}
 {failed&&<p role="status">3D is unavailable. Keep playing on the 2D board.</p>}
 <div className={active?'spatial-original spatial-original-3d':'spatial-original'}>{children}</div></div>;
}
