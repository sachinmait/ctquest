import {useEffect,useRef,useState,type CSSProperties} from 'react';
import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {RotateCcw,RotateCw,Check,ZoomIn,ZoomOut,Pause,Play,MapPin} from 'lucide-react';
import {PLACES} from './places';
import {ATLAS_ANCHORS,ATLAS_MODELS,ATLAS_WATER,ATLAS_POSTERS} from './atlas';
import type {TrackId} from '@/features/learningPath/path';
import type {MathGrade} from '@/features/maths/types';

type Marker={id:TrackId;left:number;top:number};
type Props={grade:MathGrade;selected:TrackId;onSelect:(id:TrackId)=>void;finished:TrackId[];onFailure:()=>void};
type View={angle:number;zoom:number};
const DEFAULT_VIEW:View={angle:.12,zoom:1};
const limit=(n:number,min:number,max:number)=>Math.max(min,Math.min(max,n));
const releaseObject=(obj:THREE.Object3D)=>{
 const geometry=new Set<THREE.BufferGeometry>(),materials=new Set<THREE.Material>();
 obj.traverse(o=>{if(o instanceof THREE.Mesh){geometry.add(o.geometry);for(const m of Array.isArray(o.material)?o.material:[o.material])materials.add(m);}});
 geometry.forEach(g=>g.dispose());materials.forEach(m=>m.dispose());
};
function waterMaterial(grade:MathGrade){
 return new THREE.ShaderMaterial({
  uniforms:{clock:{value:0},deep:{value:new THREE.Color(ATLAS_WATER[grade].deep)},shallow:{value:new THREE.Color(ATLAS_WATER[grade].shallow)}},
  vertexShader:`varying vec2 p;
   void main(){vec4 world=modelMatrix*vec4(position,1.0);p=world.xz;gl_Position=projectionMatrix*viewMatrix*world;}`,
  fragmentShader:`varying vec2 p;uniform float clock;uniform vec3 deep;uniform vec3 shallow;
   float isle(vec2 center,vec2 radii){return length((p-center)/radii);}
   void main(){
    float d=min(min(isle(vec2(-5.7,-4.1),vec2(3.65,3.07)),isle(vec2(5.7,-4.1),vec2(3.65,3.07))),min(isle(vec2(-5.7,4.1),vec2(3.65,3.07)),isle(vec2(5.7,4.1),vec2(3.65,3.07))));
    d=min(d,isle(vec2(0.),vec2(2.2,1.83)));
    float shallows=1.-smoothstep(.90,1.55,d);
    vec3 c=mix(deep,shallow,shallows*.7);
    float wave=sin(p.x*2.15+p.y*.93+clock*.38+sin(p.y*.8)*.9);
    float crosswave=sin(p.y*2.35-p.x*.54-clock*.32+sin(p.x*.85));
    float sparkle=smoothstep(.80,.995,wave)*smoothstep(.46,.95,crosswave);
    c+=sparkle*.12; c+=wave*.016+crosswave*.013;
    float foam=(1.-smoothstep(.012,.095,abs(d-1.056-.017*sin(clock*.68+p.x*2.+p.y))))*smoothstep(.16,.72,abs(sin(p.x*2.4+p.y*1.75)));
    c=mix(c,vec3(.83,.97,.96),foam*.63);
    c*=1.-.14*exp(-pow((d-.90)*4.,2.));
    c=mix(c,deep*.88,smoothstep(8.,25.,length(p))*.55);
    gl_FragColor=vec4(c,1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
   }`
 });
}
export default function Island3D({grade,selected,onSelect,finished,onFailure}:Props){
 const canvas=useRef<HTMLCanvasElement>(null);
 const drag=useRef<{x:number;y:number;angle:number;id:number;moved:boolean}|null>(null);
 const hitTest=useRef<(x:number,y:number)=>TrackId|null>(()=>null);
 const view=useRef<View>({...DEFAULT_VIEW});
 const refresh=useRef<()=>void>(()=>{});
 const paused=useRef(false);
 const [motionPaused,setMotionPaused]=useState(false);
 const [systemReduced,setSystemReduced]=useState(()=>window.matchMedia('(prefers-reduced-motion: reduce)').matches||document.documentElement.dataset.reducedMotion==='true');
 const [readyGrade,setReadyGrade]=useState<MathGrade|null>(null);
 const [markers,setMarkers]=useState<Marker[]>([]);
 const [zoom,setZoom]=useState(1);
 const changeView=(next:View)=>{view.current=next;setZoom(next.zoom);refresh.current();};
 useEffect(()=>{
  const el=canvas.current;if(!el)return;
  let renderer:THREE.WebGLRenderer;
  try{renderer=new THREE.WebGLRenderer({canvas:el,antialias:true,alpha:false,powerPreference:'low-power'});}catch{onFailure();return;}
  renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.5));
  renderer.outputColorSpace=THREE.SRGBColorSpace;
  renderer.toneMapping=THREE.NeutralToneMapping;renderer.toneMappingExposure=1.13;
  renderer.debug.onShaderError=()=>onFailure();
  renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=true;
  const scene=new THREE.Scene();scene.background=new THREE.Color(ATLAS_WATER[grade].deep);
  const camera=new THREE.OrthographicCamera(-12,12,10,-10,.1,110);
  scene.add(new THREE.HemisphereLight(0xfff7e8,0x73a4bd,2.2));
  const key=new THREE.DirectionalLight(0xffefd5,3.2);key.position.set(-11,26,11);key.castShadow=true;
  key.shadow.mapSize.set(1024,1024);Object.assign(key.shadow.camera,{left:-18,right:18,top:18,bottom:-18,near:1,far:65});key.shadow.camera.updateProjectionMatrix();key.shadow.bias=-.00025;key.shadow.normalBias=.035;scene.add(key);
  const fill=new THREE.DirectionalLight(0xd1edff,.6);fill.position.set(13,9,-7);scene.add(fill);
  const water=new THREE.Mesh(new THREE.PlaneGeometry(160,160),waterMaterial(grade));water.rotation.x=-Math.PI/2;water.position.y=-1.22;scene.add(water);
  let stopped=false,visible=true,loaded=false,raf=0,last=0,time=0,model:THREE.Group|undefined;
  let radar:THREE.Object3D|undefined,wind:THREE.Object3D|undefined,skiff:THREE.Object3D|undefined,beacon:THREE.Object3D|undefined,balloon:THREE.Object3D|undefined,gear:THREE.Object3D|undefined,smallGear:THREE.Object3D|undefined;
  let skiffY=0,skiffX=0,balloonY=0,width=0,height=0;
  const media=window.matchMedia('(prefers-reduced-motion: reduce)');
  const reduced=()=>media.matches||document.documentElement.dataset.reducedMotion==='true';
  const live=()=>!stopped&&visible&&!document.hidden&&!paused.current&&!reduced()&&loaded;
  const updateCamera=()=>{
   const w=Math.max(1,el.clientWidth),h=Math.max(1,el.clientHeight),ratio=w/h;
   const vertical=Math.max(8.2,11.7/ratio)/view.current.zoom;
   camera.left=-vertical*ratio;camera.right=vertical*ratio;camera.top=vertical;camera.bottom=-vertical;
   camera.position.set(Math.sin(view.current.angle)*27,27,Math.cos(view.current.angle)*27);camera.lookAt(0,.55,0);camera.updateProjectionMatrix();camera.updateMatrixWorld();
   if(w!==width||h!==height){renderer.setSize(w,h,false);width=w;height=h;}
   const projected=PLACES.map((p,i)=>{
    const v=new THREE.Vector3(...ATLAS_ANCHORS[i]!).project(camera);
    return {id:p.id,left:limit((v.x+1)*50,w<500?22:13,w<500?78:87),top:limit((1-v.y)*50,11,82)};
   });
   // When orbiting, projected landmarks can align. Space the tap targets vertically.
   const minX=w<500?39:20,minY=100*50/h;
   for(let n=0;n<4;n++)for(let i=0;i<projected.length;i++)for(let j=i+1;j<projected.length;j++){
    const a=projected[i]!,b=projected[j]!;
    if(Math.abs(a.left-b.left)<minX&&Math.abs(a.top-b.top)<minY){
     const mid=(a.top+b.top)/2;const higher=a.top<=b.top?a:b,lower=higher===a?b:a;
     higher.top=limit(mid-minY/2,9,84-minY);lower.top=higher.top+minY;
    }
   }
   setMarkers(projected);
  };
  const draw=()=>{if(!stopped){try{renderer.render(scene,camera);}catch{onFailure();}}};
  const tick=(now:number)=>{
   raf=0;if(!live())return;
   if(last===0)last=now;
   if(now-last>=40){
    time+=Math.min(.1,(now-last)/1000);last=now;
    water.material.uniforms.clock!.value=time;
    if(radar)radar.rotation.y=time*.28;
    if(wind)wind.rotation.z=time*.65;
    if(beacon)beacon.rotation.y=time*.38;
    if(balloon){balloon.position.y=balloonY+Math.sin(time*.78)*.19;balloon.rotation.y=Math.sin(time*.41)*.23;}
    if(gear)gear.rotation.z=time*.24;
    if(smallGear)smallGear.rotation.z=-time*.40;
    if(skiff){skiff.position.y=skiffY+Math.sin(time*1.4)*.09;skiff.position.x=skiffX+Math.sin(time*.23)*.65;skiff.rotation.z=Math.sin(time*1.1)*.07;}
    draw();
   }
   raf=requestAnimationFrame(tick);
  };
  const schedule=()=>{if(stopped)return;if(live()){if(!raf){last=0;raf=requestAnimationFrame(tick);}}else if(raf){cancelAnimationFrame(raf);raf=0;}};
  const update=()=>{if(stopped)return;updateCamera();if(loaded)draw();schedule();};
  refresh.current=update;
  const pref=()=>{setSystemReduced(reduced());schedule();};
  const mutation=new MutationObserver(pref);mutation.observe(document.documentElement,{attributes:true,attributeFilter:['data-reduced-motion']});
  media.addEventListener('change',pref);document.addEventListener('visibilitychange',schedule);
  const intersection=new IntersectionObserver(entries=>{visible=entries[0]?.isIntersecting??false;schedule();},{rootMargin:'0px',threshold:.02});intersection.observe(el);
  const resize=new ResizeObserver(update);resize.observe(el);
  const lost=(event:Event)=>{event.preventDefault();onFailure();};el.addEventListener('webglcontextlost',lost);
  // Original grade-specific glTF assets. No decoder, CDN, network API or remote renderer.
  const controller=new AbortController();
  void (async()=>{
   try{
    const response=await fetch(ATLAS_MODELS[grade],{signal:controller.signal});if(!response.ok)throw new Error('World unavailable');
    const buffer=await response.arrayBuffer();if(stopped)return;
    const gltf=await new GLTFLoader().parseAsync(buffer,'');
    if(stopped){releaseObject(gltf.scene);return;}
    model=gltf.scene;model.traverse(o=>{if(o instanceof THREE.Mesh){o.castShadow=true;o.receiveShadow=true;}});
    scene.add(model);
    radar=model.getObjectByName('Radar');wind=model.getObjectByName('Windmill');skiff=model.getObjectByName('Skiff');beacon=model.getObjectByName('Beacon');balloon=model.getObjectByName('Balloon');gear=model.getObjectByName('Gear');smallGear=model.getObjectByName('GearSmall');
    if(balloon)balloonY=balloon.position.y;
    if(skiff){skiffY=skiff.position.y;skiffX=skiff.position.x;}
    // The moving small props do not contribute stale static shadow silhouettes.
    for(const item of [radar,wind,skiff,beacon,balloon,gear,smallGear])item?.traverse(o=>{if(o instanceof THREE.Mesh)o.castShadow=false;});
    const ray=new THREE.Raycaster();
    hitTest.current=(x,y)=>{if(!model||stopped)return null;const rect=el.getBoundingClientRect();ray.setFromCamera(new THREE.Vector2((x-rect.left)/rect.width*2-1,1-(y-rect.top)/rect.height*2),camera);const hit=ray.intersectObject(model,true)[0];if(!hit)return null;const i=ATLAS_ANCHORS.findIndex(a=>Math.hypot((hit.point.x-a[0])/3.65,(hit.point.z-a[2])/3.07)<1.0);return i<0?null:PLACES[i]!.id;};
    loaded=true;renderer.shadowMap.needsUpdate=true;update();setReadyGrade(grade);
   }catch{if(!stopped)onFailure();}
  })();
  update();
  return()=>{stopped=true;controller.abort();refresh.current=()=>{};hitTest.current=()=>null;if(raf)cancelAnimationFrame(raf);intersection.disconnect();resize.disconnect();mutation.disconnect();media.removeEventListener('change',pref);document.removeEventListener('visibilitychange',schedule);el.removeEventListener('webglcontextlost',lost);if(model)releaseObject(model);water.geometry.dispose();water.material.dispose();key.shadow.map?.dispose();renderer.dispose();};
 },[grade,onFailure]);
 const toggleMotion=()=>{paused.current=!paused.current;setMotionPaused(paused.current);refresh.current();};
 const turn=(direction:number)=>changeView({...view.current,angle:view.current.angle+direction*Math.PI/6});
 const ready=readyGrade===grade;
 return <div className="universe-3d atlas-world"><div className="island-viewport atlas-viewport" data-grade={grade}>
   <canvas ref={canvas} aria-hidden="true" data-testid="island-canvas" data-ready={ready} onPointerDown={e=>{if(e.isPrimary&&e.button===0){drag.current={x:e.clientX,y:e.clientY,angle:view.current.angle,id:e.pointerId,moved:false};e.currentTarget.setPointerCapture?.(e.pointerId);}}} onPointerMove={e=>{if(drag.current?.id===e.pointerId){if(Math.hypot(e.clientX-drag.current.x,e.clientY-drag.current.y)>9)drag.current.moved=true;if(drag.current.moved){view.current={...view.current,angle:drag.current.angle-(e.clientX-drag.current.x)*.008};refresh.current();}}}} onPointerUp={e=>{const start=drag.current;drag.current=null;if(start&&!start.moved&&Math.hypot(e.clientX-start.x,e.clientY-start.y)<=9){const place=hitTest.current(e.clientX,e.clientY);if(place)onSelect(place);}}} onPointerCancel={()=>{drag.current=null;}}/>
   {!ready&&<div className="atlas-loading" role="status"><img src={ATLAS_POSTERS[grade]} alt="" width={1152} height={648}/><span>Opening your world…</span></div>}
   {ready&&markers.map(m=>{const place=PLACES.find(p=>p.id===m.id)!;return <button type="button" className="island-pin atlas-pin" key={m.id} style={{left:m.left+'%',top:m.top+'%','--place':place.colour} as CSSProperties} onClick={()=>onSelect(m.id)} aria-label={'Visit '+place.name+' · '+place.short+(finished.includes(m.id)?' · Trail complete':'')} aria-pressed={selected===m.id}>{finished.includes(m.id)?<Check size={17}/>:<MapPin size={16}/>}<span>{place.name}</span></button>;})}
  </div>
  <div className="island-camera atlas-controls">
   <span className="island-drag-hint">Drag to turn. Tap an island to visit.</span>
   <button className="btn btn-secondary" onClick={()=>turn(-1)}><RotateCcw size={17}/> Turn left</button>
   <button className="btn btn-secondary" onClick={()=>turn(1)}><RotateCw size={17}/> Turn right</button>
   <button className="btn btn-secondary atlas-icon" aria-label="Zoom in" disabled={zoom>=1.25} onClick={()=>changeView({...view.current,zoom:limit(view.current.zoom+.125,1,1.25)})}><ZoomIn size={20}/></button>
   <button className="btn btn-secondary atlas-icon" aria-label="Zoom out" disabled={zoom<=1} onClick={()=>changeView({...view.current,zoom:limit(view.current.zoom-.125,1,1.25)})}><ZoomOut size={20}/></button>
   <button className="btn btn-secondary" onClick={()=>changeView({...DEFAULT_VIEW})}>Reset view</button>
   <button className="btn btn-secondary" aria-pressed={motionPaused||systemReduced} disabled={systemReduced} onClick={toggleMotion}>{motionPaused||systemReduced?<Play size={17}/>:<Pause size={17}/>} {systemReduced?'Motion reduced':motionPaused?'Play motion':'Pause motion'}</button>
  </div>
 </div>;
}
