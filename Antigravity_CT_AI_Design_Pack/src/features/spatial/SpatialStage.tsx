import {Component,lazy,Suspense,useState,type ReactNode} from 'react';
import type {Model} from './models';
const Canvas=lazy(()=>import('./SpatialCanvas'));
class StageBoundary extends Component<{children:ReactNode;onFailure:()=>void},{failed:boolean}>{state={failed:false};static getDerivedStateFromError(){return {failed:true};}componentDidCatch(){this.props.onFailure();}render(){return this.state.failed?null:this.props.children;}}
export function SpatialStage({model,onAction,children}:{model:Model;onAction:(id:string)=>void;children:ReactNode}){
 const [mode,setMode]=useState<'3d'|'2d'>('3d'),[failed,setFailed]=useState(false);
 const supported=typeof window!=='undefined'&&'WebGLRenderingContext' in window&&!failed;
 const active=supported&&mode==='3d';
 return <div className="spatial-workshop">{supported&&<div className="spatial-mode" role="group" aria-label="Game view"><button type="button" aria-pressed={active} onClick={()=>setMode('3d')}>3D playground</button><button type="button" aria-pressed={!active} onClick={()=>setMode('2d')}>2D board</button></div>}
 {active&&<div className="spatial-stage"><StageBoundary onFailure={()=>setFailed(true)}><Suspense fallback={<p role="status">Opening the playground…</p>}><Canvas model={model} onAction={onAction} onFailure={()=>setFailed(true)}/></Suspense></StageBoundary><p className="spatial-status" aria-live="polite">{model.status}</p></div>}
 {failed&&<p role="status">3D is unavailable. Keep playing on the 2D board.</p>}
 <div className={active?'spatial-original spatial-original-3d':'spatial-original'}>{children}</div></div>;
}
