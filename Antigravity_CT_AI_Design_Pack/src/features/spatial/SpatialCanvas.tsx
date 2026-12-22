import {useEffect,useRef,useState} from 'react';
import * as THREE from 'three';
import {foldNet} from './fold';
import type {Model,Thing} from './models';

function geometry(t:Thing){
 switch(t.kind){
  case 'sphere':return new THREE.SphereGeometry(.5,24,16);
  case 'cylinder':return new THREE.CylinderGeometry(.5,.5,1,32);
  case 'cone':return new THREE.ConeGeometry(.5,1,32);
  case 'wedge':{const shape=new THREE.Shape();shape.moveTo(-.5,-.5);shape.lineTo(-.5,.5);shape.lineTo(.5,-.5);shape.closePath();const g=new THREE.ExtrudeGeometry(shape,{depth:1,bevelEnabled:false});g.translate(0,0,-.5);return g;}
  default:return new THREE.BoxGeometry(1,1,1);
 }
}
function labelTexture(text:string){const el=document.createElement('canvas');el.width=512;el.height=128;const ctx=el.getContext('2d');if(!ctx)return null;ctx.fillStyle='#17364a';ctx.beginPath();ctx.roundRect(3,7,506,114,27);ctx.fill();ctx.fillStyle='#fff';ctx.font='bold 43px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(text,256,64,480);const tex=new THREE.CanvasTexture(el);tex.colorSpace=THREE.SRGBColorSpace;return tex;}
const faceColours=['#73d0a2','#f3b957','#89bdf1','#e4a8da','#83d4d4','#c3a3ef'];
const exactColours:Record<string,string>={Red:'#f18e84',Green:'#7bd4a1',Blue:'#80baf3',Gold:'#f8ce6f',Pink:'#efa5ca',Teal:'#7ed7d0'};
function faceTexture(name:string,i:number){
 const canvas=document.createElement('canvas');canvas.width=256;canvas.height=256;const ctx=canvas.getContext('2d');
 if(!ctx)return null;
 ctx.fillStyle='#304353';ctx.fillRect(0,0,256,256);ctx.fillStyle=exactColours[name]??faceColours[i%6]!;ctx.beginPath();ctx.roundRect(6,6,244,244,15);ctx.fill();
 ctx.strokeStyle='#ffffffb0';ctx.lineWidth=3;ctx.strokeRect(16,16,224,224);
 ctx.font='bold '+(name.length>5?43:56)+'px system-ui';ctx.fillStyle='#153044';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(name,128,128,216);
 const map=new THREE.CanvasTexture(canvas);map.colorSpace=THREE.SRGBColorSpace;return map;
}
function dispose(group:THREE.Object3D){
 const materials=new Set<THREE.Material>(),geometries=new Set<THREE.BufferGeometry>(),textures=new Set<THREE.Texture>();
 group.traverse(obj=>{if(obj instanceof THREE.Mesh||obj instanceof THREE.Sprite){if(obj instanceof THREE.Mesh)geometries.add(obj.geometry);for(const m of (Array.isArray(obj.material)?obj.material:[obj.material])){materials.add(m);if('map' in m&&m.map instanceof THREE.Texture)textures.add(m.map);}}});
 textures.forEach(x=>x.dispose());materials.forEach(x=>x.dispose());geometries.forEach(x=>x.dispose());
}
type Runtime={renderer:THREE.WebGLRenderer;world:THREE.Scene;camera:THREE.PerspectiveCamera;group:THREE.Group;render:()=>void;faces:Map<string,THREE.Mesh>};
export default function SpatialCanvas({model,onAction,onFailure,fold=0}:{model:Model;onAction:(id:string)=>void;onFailure:()=>void;fold?:number}){
 const ref=useRef<HTMLCanvasElement>(null),cb=useRef(onAction),failure=useRef(onFailure);cb.current=onAction;failure.current=onFailure;
 const runtime=useRef<Runtime|null>(null);
 const [angle,setAngle]=useState(0),[top,setTop]=useState(model.flat??false),[zoom,setZoom]=useState(1);
 useEffect(()=>{
  const canvas=ref.current;if(!canvas)return;
  let renderer:THREE.WebGLRenderer;try{renderer=new THREE.WebGLRenderer({canvas,antialias:true,alpha:false});}catch{failure.current();return;}
  renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.6));renderer.outputColorSpace=THREE.SRGBColorSpace;
  renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.3;
  const world=new THREE.Scene();world.background=new THREE.Color('#dbeef5');
  const camera=new THREE.PerspectiveCamera(39,1,.1,200);
  world.add(new THREE.HemisphereLight(0xffffff,0xa0b5ab,2.3));
  const key=new THREE.DirectionalLight(0xffedd4,3);key.position.set(-6,10,7);world.add(key);
  const rim=new THREE.DirectionalLight(0xc6e7ff,1.4);rim.position.set(6,4,-6);world.add(rim);
  const group=new THREE.Group();world.add(group);
  let lastWidth=0,lastHeight=0;
  const render=()=>{const width=Math.max(1,canvas.clientWidth),height=Math.max(1,canvas.clientHeight);if(width!==lastWidth||height!==lastHeight){lastWidth=width;lastHeight=height;renderer.setSize(width,height,false);camera.aspect=width/height;camera.updateProjectionMatrix();}renderer.render(world,camera);};
  runtime.current={renderer,world,camera,group,render,faces:new Map()};
  const resize=new ResizeObserver(render);resize.observe(canvas);
  const lost=(event:Event)=>{event.preventDefault();failure.current();};canvas.addEventListener('webglcontextlost',lost);
  const ray=new THREE.Raycaster();let drag:{x:number;y:number;id:number;moved:boolean}|null=null;
  const down=(e:PointerEvent)=>{if(e.button!==0)return;drag={x:e.clientX,y:e.clientY,id:e.pointerId,moved:false};canvas.setPointerCapture?.(e.pointerId);};
  const move=(e:PointerEvent)=>{if(!drag||drag.id!==e.pointerId)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;if(!drag.moved&&Math.abs(dx)+Math.abs(dy)<8)return;drag.moved=true;drag.x=e.clientX;drag.y=e.clientY;setAngle(a=>a-dx*.012);};
  const up=(e:PointerEvent)=>{if(!drag||drag.id!==e.pointerId)return;const moved=drag.moved;drag=null;if(moved)return;const r=canvas.getBoundingClientRect();ray.setFromCamera(new THREE.Vector2((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1),camera);const hit=ray.intersectObjects(group.children,true).find(h=>typeof h.object.userData.action==='string');if(hit)cb.current(hit.object.userData.action);};
  const cancel=()=>{drag=null;};
  canvas.addEventListener('pointerdown',down);canvas.addEventListener('pointermove',move);canvas.addEventListener('pointerup',up);canvas.addEventListener('pointercancel',cancel);
  return()=>{resize.disconnect();canvas.removeEventListener('webglcontextlost',lost);canvas.removeEventListener('pointerdown',down);canvas.removeEventListener('pointermove',move);canvas.removeEventListener('pointerup',up);canvas.removeEventListener('pointercancel',cancel);dispose(group);renderer.dispose();runtime.current=null;};
 },[]);
 useEffect(()=>{
  const r=runtime.current;if(!r)return;const {group,faces,world,render}=r;
  dispose(group);group.clear();faces.clear();
  const bg=model.theme==='water'?'#d4eef9':model.theme==='workshop'?'#e7eefd':'#dfefed';world.background=new THREE.Color(bg);
  const baseColour=model.theme==='water'?'#80cddd':model.theme==='garden'?'#8bc6a0':'#9fc6c1';
  const base=new THREE.Mesh(new THREE.BoxGeometry(model.width,.26,model.depth),new THREE.MeshStandardMaterial({color:baseColour,roughness:.87}));base.position.y=-.14;group.add(base);
  const rim=new THREE.Mesh(new THREE.BoxGeometry(model.width+.16,.13,model.depth+.16),new THREE.MeshStandardMaterial({color:'#426c79',roughness:.85}));rim.position.y=-.34;group.add(rim);
  // Shared soft contact shadows are local transparent meshes, not expensive shadow maps.
  for(const t of model.objects){
   const obj=new THREE.Mesh(geometry(t),new THREE.MeshStandardMaterial({color:t.color,roughness:.72,transparent:t.opacity!==undefined,opacity:t.opacity??1,depthWrite:t.opacity===undefined}));
   obj.position.set(t.x,t.y,t.z);obj.scale.set(t.w,t.h,t.d);if(t.rotation)obj.rotation.set(...t.rotation);obj.userData.action=t.action;group.add(obj);
  }
  for(const l of model.labels){const map=labelTexture(l.text);if(!map)continue;const sprite=new THREE.Sprite(new THREE.SpriteMaterial({map,depthTest:false}));sprite.position.set(l.x,l.y,l.z);sprite.scale.set(l.w,l.w/4,1);sprite.userData.action=l.action;group.add(sprite);}
  model.net?.forEach((f,i)=>{
   const tex=faceTexture(f.name,i),side=new THREE.MeshStandardMaterial({color:'#314b60',roughness:.75}),face=new THREE.MeshStandardMaterial({map:tex,roughness:.8,color:0xffffff});
   const mesh=new THREE.Mesh(new THREE.BoxGeometry(.982,.035,.982),[side,side,face,face,side,side]);mesh.matrixAutoUpdate=false;faces.set(f.name,mesh);group.add(mesh);
  });
  render();
 },[model]);
 useEffect(()=>{
  const r=runtime.current;if(!r||!model.net)return;
  for(const {face,matrix} of foldNet(model.net,fold)){const mesh=r.faces.get(face.name);if(mesh){mesh.matrix.copy(matrix);mesh.matrixWorldNeedsUpdate=true;}}
  r.render();
 },[model,fold]);
 useEffect(()=>{
  const r=runtime.current;if(!r)return;const {camera,render}=r;const aspect=Math.max(.55,(ref.current?.clientWidth??800)/(ref.current?.clientHeight??420));
  const width=model.net?model.width*(1-.53*fold):model.width,depth=model.net?model.depth*(1-.48*fold):model.depth;
  const size=Math.max(width/aspect,depth,model.net?4.5-2.0*fold:4.5),distance=size*1.48/zoom;const tilt=top?Math.PI*.43:Math.PI*.24;
  camera.position.set(Math.sin(angle)*distance*Math.cos(tilt),Math.sin(tilt)*distance,Math.cos(angle)*distance*Math.cos(tilt));camera.lookAt(model.net?(.42*(1-fold)):0,model.net?(.12+.52*fold):.5,0);render();
 },[model,angle,top,zoom,fold]);
 return <div className="spatial-canvas-wrap"><canvas ref={ref} aria-hidden="true" className="spatial-canvas"/><div className="spatial-camera" role="group" aria-label="Camera controls">
  <button type="button" className="btn btn-secondary" onClick={()=>setAngle(a=>a-Math.PI/4)}>Turn left</button>
  <button type="button" className="btn btn-secondary" onClick={()=>setAngle(a=>a+Math.PI/4)}>Turn right</button>
  <button type="button" className="btn btn-secondary" aria-pressed={top} onClick={()=>setTop(v=>!v)}>{top?'Angled view':'From above'}</button>
  <button type="button" className="btn btn-secondary" disabled={zoom<=.8} onClick={()=>setZoom(z=>Math.max(.8,z-.2))}>Zoom out</button>
  <button type="button" className="btn btn-secondary" disabled={zoom>=1.8} onClick={()=>setZoom(z=>Math.min(1.8,z+.2))}>Zoom in</button>
  <button type="button" className="btn btn-secondary" onClick={()=>{setAngle(0);setTop(model.flat??false);setZoom(1);}}>Reset view</button>
 </div></div>;
}
