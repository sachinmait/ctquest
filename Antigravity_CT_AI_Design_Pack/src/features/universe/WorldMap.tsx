import {Component,lazy,Suspense,useCallback,useState,type CSSProperties,type ReactNode} from 'react';
import {Box,Map,MapPin,Check,Footprints} from 'lucide-react';
import {ATLAS_POSTERS,ATLAS_POSTER_MARKERS} from './atlas';
import {ISLANDS,PLACES} from './places';
import type {TrackId} from '@/features/learningPath/path';
import type {MathGrade} from '@/features/maths/types';
const Island3D=lazy(()=>import('./Island3D'));
const WalkWorld=lazy(()=>import('./WalkWorld'));
class AtlasBoundary extends Component<{onFailure:()=>void;children:ReactNode},{failed:boolean}>{
 state={failed:false};
 static getDerivedStateFromError(){return {failed:true};}
 componentDidCatch(){this.props.onFailure();}
 render(){return this.state.failed?null:this.props.children;}
}

export function WorldMap({grade,selected,onSelect,finished,defaultInteractive=false,defaultWalking=false,gradePicker,entry=false,inlineGames=!entry}:{grade:MathGrade;selected:TrackId;onSelect:(id:TrackId)=>void;finished:TrackId[];defaultInteractive?:boolean;defaultWalking?:boolean;gradePicker?:ReactNode;entry?:boolean;inlineGames?:boolean}){
 const canUse3D=typeof window!=='undefined'&&(typeof window.WebGLRenderingContext!=='undefined'||typeof window.WebGL2RenderingContext!=='undefined');
 const [interactive,setInteractive]=useState((defaultInteractive||defaultWalking)&&canUse3D),[failed,setFailed]=useState(false);
 const [walking,setWalking]=useState(defaultWalking&&canUse3D);
 const fail=useCallback(()=>{setWalking(false);setInteractive(false);setFailed(true);},[]);
 return <section className="universe-map" aria-label={ISLANDS[grade].name+' adventure map'}>
  <div className="map-top"><div><h2>{ISLANDS[grade].name}</h2><p>{entry?ISLANDS[grade].tagline:'Tap a place to choose your next adventure.'}</p></div><div className="map-modes" role="group" aria-label="Map view"><button type="button" className="btn btn-secondary" aria-pressed={!interactive} onClick={()=>{setWalking(false);setInteractive(false);}}><Map size={18}/> Map</button><button type="button" className="btn btn-secondary" aria-pressed={interactive&&!walking} onClick={()=>{setWalking(false);setFailed(false);setInteractive(true);}}><Box size={18}/> Explore in 3D</button>{!entry&&<button type="button" className="btn btn-primary walk-mode-button" aria-pressed={walking} onClick={()=>{setWalking(true);setFailed(false);setInteractive(true);}}><Footprints size={18}/> Walk with explorer</button>}</div>{gradePicker}</div>
  {interactive?<AtlasBoundary key={walking?"walk":"map"} onFailure={fail}><Suspense fallback={<div className="island-loading" role="status"><img src={ATLAS_POSTERS[grade]} alt=""/><span>Opening the 3D island…</span></div>}>{walking?<WalkWorld key={grade} grade={grade} onSelect={onSelect} finished={finished} onFailure={fail} inlineGames={inlineGames}/>:<Island3D key={grade} grade={grade} selected={selected} onSelect={onSelect} finished={finished} onFailure={fail}/>}</Suspense></AtlasBoundary>:<div className="island-viewport flat-island atlas-poster"><img src={ATLAS_POSTERS[grade]} alt="" width={1152} height={648}/>{PLACES.map((p,i)=><button key={p.id} type="button" className="island-pin atlas-pin" onClick={()=>onSelect(p.id)} aria-label={'Visit '+p.name+' · '+p.short+(finished.includes(p.id)?' · Trail complete':'')} aria-pressed={selected===p.id} style={{left:ATLAS_POSTER_MARKERS[grade][i]![0]+'%',top:ATLAS_POSTER_MARKERS[grade][i]![1]+'%','--place':p.colour} as CSSProperties}>{finished.includes(p.id)?<Check size={15}/>:<MapPin size={16}/>}<span>{p.name}</span></button>)}</div>}
  {failed&&<p className="map-fallback" role="status">3D is unavailable on this device. You can still explore every place on the map.</p>}
 </section>;
}
