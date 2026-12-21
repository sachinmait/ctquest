import {useEffect,useRef,useState,type CSSProperties} from 'react';
import * as THREE from 'three';
import {RotateCcw,RotateCw,Check} from 'lucide-react';
import {ISLANDS,PLACES} from './places';
import type {TrackId} from '@/features/learningPath/path';
import type {MathGrade} from '@/features/maths/types';
type Marker={id:TrackId;left:number;top:number};
export default function Island3D({grade,selected,onSelect,finished,onFailure}:{grade:MathGrade;selected:TrackId;onSelect:(id:TrackId)=>void;finished:TrackId[];onFailure:()=>void}){
 const canvas=useRef<HTMLCanvasElement>(null);
 const dragStart=useRef<number|null>(null);
 const [angle,setAngle]=useState(0);
 const [markers,setMarkers]=useState<Marker[]>([]);
 const completion=finished.join(',');
 useEffect(()=>{
  const el=canvas.current;if(!el)return;
  let renderer:THREE.WebGLRenderer;
  try{renderer=new THREE.WebGLRenderer({canvas:el,antialias:true,alpha:false});}catch{onFailure();return;}
  renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.5));renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
  const scene=new THREE.Scene();scene.background=new THREE.Color(ISLANDS[grade].sea);
  const camera=new THREE.OrthographicCamera(-9,9,6,-6,.1,100);
  const rotation=angle*Math.PI/6+.15;
  camera.position.set(Math.sin(rotation)*15,17,Math.cos(rotation)*15);camera.lookAt(0,.3,0);
  scene.add(new THREE.HemisphereLight(0xffffff,0x7b99aa,2.0));const sun=new THREE.DirectionalLight(0xfff1d8,2.7);sun.position.set(-8,14,8);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);sun.shadow.camera.left=-10;sun.shadow.camera.right=10;sun.shadow.camera.top=10;sun.shadow.camera.bottom=-10;sun.shadow.normalBias=.025;sun.shadow.bias=-.0001;scene.add(sun);
  const materials=new Map<number,THREE.MeshStandardMaterial>();
  const material=(colour:number)=>{if(!materials.has(colour))materials.set(colour,new THREE.MeshStandardMaterial({color:colour,roughness:.82}));return materials.get(colour)!;};
  function mesh(g:THREE.BufferGeometry,c:number,x:number,y:number,z:number){const m=new THREE.Mesh(g,material(c));m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;scene.add(m);return m;}
  const box=(w:number,h:number,d:number,c:number,x:number,y:number,z:number)=>mesh(new THREE.BoxGeometry(w,h,d),c,x,y,z);
  const cyl=(r:number,r2:number,h:number,c:number,x:number,y:number,z:number,n=24)=>mesh(new THREE.CylinderGeometry(r,r2,h,n),c,x,y,z);
  const ball=(r:number,c:number,x:number,y:number,z:number)=>mesh(new THREE.SphereGeometry(r,16,12),c,x,y,z);
  const cone=(r:number,h:number,c:number,x:number,y:number,z:number,n=4)=>mesh(new THREE.ConeGeometry(r,h,n),c,x,y,z);
  // A single grounded island with connected paths, not borrowed game geometry.
  const water=mesh(new THREE.PlaneGeometry(100,100),ISLANDS[grade].sea,0,-1.45,0);water.rotation.x=-Math.PI/2;water.castShadow=false;
  const rock=cyl(7,5.8,1.6,0xaf8d68,0,-1.15,0,32);rock.scale.z=.86;
  const shore=cyl(7.12,6.9,.28,0xf7dca6,0,-.27,0,40);shore.scale.z=.87;
  const lawn=cyl(6.78,6.98,.35,ISLANDS[grade].grass,0,-.08,0,40);lawn.scale.z=.86;
  cyl(1.4,1.45,.15,0xf6ca6d,0,.18,0);
  const compass=cone(.48,.7,0xfffbdf,0,.62,0,4);compass.rotation.y=Math.PI/4;
  const compassRing=mesh(new THREE.TorusGeometry(.92,.06,8,36),0xf5e7b3,0,.27,0);compassRing.rotation.x=Math.PI/2;
  for(let j=0;j<8;j++){const t=j*Math.PI/4;const point=box(.12,.03,.38,0xbd8a42,Math.sin(t)*1.05,.28,Math.cos(t)*1.05);point.rotation.y=t;}
  // Small original terrain details make the space feel inhabited without an animation loop.
  for(let j=0;j<18;j++){const t=j*Math.PI/9;const x=Math.cos(t)*6.2,z=Math.sin(t)*5.15;const stone=mesh(new THREE.DodecahedronGeometry(.28+(j%3)*.12),j%2?0x9ab4a5:0xb8c7b3,x,.17,z);stone.rotation.y=j*1.7;stone.scale.y=.55;}
  for(let j=0;j<17;j++){const t=j*2.399;const r=2.05+(j%3)*.37;const x=Math.cos(t)*r,z=Math.sin(t)*r;ball(.13,0x3d986a,x,.24,z);ball(.085,j%2?0xfab66e:0xf6e8ab,x,.37,z);}

  const tree=(x:number,z:number,s=.8)=>{cyl(.1*s,.12*s,.65*s,0x977253,x,.42*s,z,8);ball(.46*s,0x2c9868,x,1*s,z);ball(.3*s,0x60b977,x+.2*s,1.35*s,z+.03);};
  const points=PLACES.map(p=>{
   const {x,z}=p;const color=new THREE.Color(p.colour).getHex();
   const path=box(.68,.05,Math.hypot(x,z),0xf8e1b0,x/2,.14,z/2);path.rotation.y=Math.atan2(x,z);
   cyl(1.94,2.05,.23,0xdce9ba,x,.23,z);
   cyl(1.76,1.8,.19,color,x,.43,z);
   if(selected===p.id){const ring=mesh(new THREE.TorusGeometry(2.02,.075,8,48),0xfff0a0,x,.39,z);ring.rotation.x=Math.PI/2;}
   if(p.id==='maths'){
    for(let j=0;j<3;j++)box(2.45-j*.48,.35,2.15-j*.4,0xf5bb72,x,.67+j*.35,z);
    for(const dx of [-.65,.65])for(const dz of [-.55,.55])cyl(.17,.22,1.08,0xffecc7,x+dx,1.6,z+dz,8);
    box(1.85,.22,1.7,0xe06e36,x,2.22,z);cone(1.35,.74,0xbc4e26,x,2.7,z,4).rotation.y=Math.PI/4;
   }else if(p.id==='tech'){
    cyl(1.05,1.28,1.25,0xe5dcfc,x,1.18,z);ball(1.03,0x725ac1,x,1.86,z);
    box(.9,.6,.13,0x263f70,x,1.3,z+1.01);cyl(.1,.12,.72,0xe8fbff,x,2.91,z,8);ball(.22,0x53d9d6,x,3.35,z);
    for(const dx of [-1.45,1.45]){cyl(.3,.4,.44,0x536cc3,x+dx,.78,z,8);ball(.3,0x9ef1ed,x+dx,1.15,z);}
   }else if(p.id==='twau'){
    const pond=cyl(.85,.93,.06,0x3cbdcd,x+.37,.57,z+.3);pond.scale.z=.76;
    for(const [dx,dz] of [[-.95,-.65],[.75,-.9],[-.8,.8]])tree(x+dx!,z+dz!,.95);
    box(.77,.68,.76,0xb5ead3,x-.32,.91,z-.7);cone(.65,.48,0x329366,x-.32,1.5,z-.7,4).rotation.y=Math.PI/4;
   }else{
    box(1.95,1.3,1.65,0xf8bd75,x,1.2,z);const roof=cone(1.55,.84,0xbd5144,x,2.29,z,4);roof.rotation.y=Math.PI/4;
    box(.72,.85,.12,0x63485b,x,1.03,z+.88);box(.42,.44,.13,0x86d8ed,x+.65,1.43,z+.88);
    cyl(.19,.27,.91,0xe6d6be,x+.73,2.1,z-.58,8);ball(.15,0xf7dfb8,x+.73,2.63,z-.58);
   }
   if(completion.split(',').includes(p.id)){cyl(.08,.08,1.2,0x765d3c,x+1.38,1.15,z-.65,8);box(.58,.38,.08,0xffce59,x+1.68,1.63,z-.65);}
   return {id:p.id,position:new THREE.Vector3(x,3.65,z)};
  });
  for(const [x,z] of [[-5.6,0],[5.6,0],[0,-4.9],[0,4.8],[-2,-4.9],[2,4.9],[-5,2],[5,-2]])tree(x!,z!,.65);
  // Hand-built grade landmarks make each island recognisable beyond its palette.
  if(grade===3){
   for(const [x,z] of [[-2.7,0.5],[2.6,0.7],[0.2,4.4]]){for(let i=0;i<4;i++){const a=i*Math.PI/2;ball(.115,0xffb7a0,x!+Math.cos(a)*.17,.29,z!+Math.sin(a)*.17);}ball(.13,0xf7de75,x!,.32,z!);}
  }else if(grade===4){
   for(const [x,z,c] of [[-2.3,.3,0x7fa8cf],[2.15,.55,0xefb66e],[.3,4.2,0xe6a4bd]]){const toy=box(.55,.55,.55,c!,x!,.4,z!);toy.rotation.y=.35;}
   const sculpture=mesh(new THREE.TorusGeometry(.45,.10,8,20),0xffd47d,0,.85,4.2);sculpture.rotation.y=.4;
  }else{
   for(const [x,z] of [[-2.65,.65],[2.5,.7]]){cyl(.28,.35,.24,0x607fab,x!,.3,z!);ball(.29,0x81e5d4,x!,.61,z!);}
   const solar=box(1.05,.09,.72,0x485da9,0,.75,4.1);solar.rotation.x=-.35;cyl(.07,.1,.45,0xece8e1,0,.42,4.1,8);
  }
  for(let j=0;j<11;j++){const t=j*Math.PI*2/11;const x=Math.cos(t)*8.15,z=Math.sin(t)*7.1;const foam=mesh(new THREE.TorusGeometry(.48,.025,5,22,Math.PI*1.15),0xe5f9ff,x,-1.32,z);foam.rotation.x=-Math.PI/2;foam.rotation.z=t;foam.scale.y=.35;foam.castShadow=false;}
  for(const [x,z] of [[-7,-5],[6,6],[7,-6]]){const isle=cyl(.72,.46,.32,0xdcc598,x!,-1.27,z!,12);isle.castShadow=false;ball(.28,0xaabdb0,x!,-1.05,z!);}

  const render=()=>{const w=Math.max(1,el.clientWidth),h=Math.max(1,el.clientHeight),ratio=w/h;const vertical=Math.max(6.9,9.1/ratio);camera.left=-vertical*ratio;camera.right=vertical*ratio;camera.top=vertical;camera.bottom=-vertical;camera.updateProjectionMatrix();renderer.setSize(w,h,false);renderer.render(scene,camera);setMarkers(points.map(p=>{const pos=p.position.clone().project(camera);return {id:p.id,left:Math.max(15,Math.min(85,(pos.x+1)*50)),top:Math.max(10,Math.min(89,(1-pos.y)*50))};}));};
  const lost=(event:Event)=>{event.preventDefault();onFailure();};
  el.addEventListener('webglcontextlost',lost);const resize=new ResizeObserver(render);resize.observe(el);render();
  return()=>{resize.disconnect();el.removeEventListener('webglcontextlost',lost);scene.traverse(o=>{if(o instanceof THREE.Mesh)o.geometry.dispose();});materials.forEach(m=>m.dispose());renderer.dispose();};
 },[grade,selected,angle,completion,onFailure]);
 return <div className="universe-3d"><div className="island-viewport"><canvas ref={canvas} aria-hidden="true" data-testid="island-canvas" onPointerDown={event=>{if(event.isPrimary&&event.button===0){dragStart.current=event.clientX;event.currentTarget.setPointerCapture?.(event.pointerId);}}} onPointerUp={event=>{if(dragStart.current===null)return;const dx=event.clientX-dragStart.current;dragStart.current=null;if(Math.abs(dx)>28)setAngle(a=>(a+(dx>0?11:1))%12);}} onPointerCancel={()=>{dragStart.current=null;}}/>{markers.map(m=>{const place=PLACES.find(p=>p.id===m.id)!;return <button type="button" className="island-pin" key={m.id} style={{left:m.left+'%',top:m.top+'%','--place':place.colour} as CSSProperties} onClick={()=>onSelect(m.id)} aria-label={'Visit '+place.name+' · '+place.short} aria-pressed={selected===m.id}>{finished.includes(m.id)&&<Check size={15}/>}<span>{place.name}</span></button>;})}</div><div className="island-camera"><span className="island-drag-hint">Drag or use the arrows to turn.</span><button className="btn btn-secondary" onClick={()=>setAngle(a=>(a+11)%12)}><RotateCcw size={17}/> Turn left</button><button className="btn btn-secondary" onClick={()=>setAngle(a=>(a+1)%12)}><RotateCw size={17}/> Turn right</button><button className="btn btn-secondary" onClick={()=>setAngle(0)}>Reset view</button></div></div>;
}
