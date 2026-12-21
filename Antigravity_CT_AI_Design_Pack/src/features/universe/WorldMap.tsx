import {lazy,Suspense,useCallback,useState,type CSSProperties,type ReactNode} from 'react';
import {Box,Map,MapPin,Check} from 'lucide-react';
import mapArt from '@/assets/worlds/adventure-island.webp';
import {ISLANDS,PLACES} from './places';
import type {TrackId} from '@/features/learningPath/path';
import type {MathGrade} from '@/features/maths/types';
const Island3D=lazy(()=>import('./Island3D'));
const flatPositions=[[31,25],[73,25],[27,62],[73,62]];
export function WorldMap({grade,selected,onSelect,finished,defaultInteractive=false,gradePicker,entry=false}:{grade:MathGrade;selected:TrackId;onSelect:(id:TrackId)=>void;finished:TrackId[];defaultInteractive?:boolean;gradePicker?:ReactNode;entry?:boolean}){
 const canUse3D=typeof window!=='undefined'&&(typeof window.WebGLRenderingContext!=='undefined'||typeof window.WebGL2RenderingContext!=='undefined');
 const [interactive,setInteractive]=useState(defaultInteractive&&canUse3D),[failed,setFailed]=useState(defaultInteractive&&!canUse3D);
 const fail=useCallback(()=>{setInteractive(false);setFailed(true);},[]);
 return <section className="universe-map" aria-label={ISLANDS[grade].name+' adventure map'}>
  <div className="map-top"><div><h2>{ISLANDS[grade].name}</h2><p>{entry?ISLANDS[grade].tagline:'Tap a place to choose your next adventure.'}</p></div><div className="map-modes" role="group" aria-label="Map view"><button type="button" className="btn btn-secondary" aria-pressed={!interactive} onClick={()=>setInteractive(false)}><Map size={18}/> Map</button><button type="button" className="btn btn-secondary" aria-pressed={interactive} onClick={()=>{setFailed(false);setInteractive(true);}}><Box size={18}/> Explore in 3D</button></div>{gradePicker}</div>
  {interactive?<Suspense fallback={<div className="island-loading" role="status"><img src={mapArt} alt=""/><span>Opening the 3D island…</span></div>}><Island3D grade={grade} selected={selected} onSelect={onSelect} finished={finished} onFailure={fail}/></Suspense>:<div className="island-viewport flat-island"><img src={mapArt} alt="" width={1440} height={810}/>{PLACES.map((p,i)=><button key={p.id} type="button" className="island-pin" onClick={()=>onSelect(p.id)} aria-label={'Visit '+p.name+' · '+p.short} aria-pressed={selected===p.id} style={{left:flatPositions[i]![0]+'%',top:flatPositions[i]![1]+'%','--place':p.colour} as CSSProperties}>{finished.includes(p.id)?<Check size={15}/>:<MapPin size={16}/>}<span>{p.name}</span></button>)}</div>}
  {failed&&<p className="map-fallback" role="status">3D is unavailable on this device. You can still explore every place on the map.</p>}
 </section>;
}
