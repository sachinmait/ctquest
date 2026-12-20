import {useEffect,useRef,useState} from 'react';
import * as THREE from 'three';
export default function Adventure3D({scene,values}:{scene:string;values:number[]}){
 const canvas=useRef<HTMLCanvasElement>(null);
 const [angle,setAngle]=useState(0);
 const [failed,setFailed]=useState(false);
 const key=values.join(',');
 useEffect(()=>{
  const el=canvas.current;if(!el||failed)return;
  let renderer:THREE.WebGLRenderer;
  try{renderer=new THREE.WebGLRenderer({canvas:el,antialias:true});}catch{setFailed(true);return;}
  const world=new THREE.Scene();world.background=new THREE.Color('#f4efe5');
  const camera=new THREE.PerspectiveCamera(38,2,0.1,100);
  camera.position.set(8*Math.sin(angle),4.8,8*Math.cos(angle));camera.lookAt(0,1,0);
  world.add(new THREE.HemisphereLight(0xffffff,0x7c7a72,2.8));
  const light=new THREE.DirectionalLight(0xffffff,3);light.position.set(-5,5,4);world.add(light);
  const mesh=(geometry:THREE.BufferGeometry,colour:number,x=0,y=0,z=0,emissive=false)=>{
   const m=new THREE.Mesh(geometry,emissive?new THREE.MeshBasicMaterial({color:colour}):new THREE.MeshStandardMaterial({color:colour,roughness:.8,side:THREE.DoubleSide}));m.position.set(x,y,z);world.add(m);return m;
  };
  if(scene==='pottery'){
   const h=(values[0]!+1)*.6+.35,w=(values[1]!+1)*.33+.4,m=(values[2]!+1)*.19+.14;
   const profile=[new THREE.Vector2(0,0),new THREE.Vector2(w*.54,0),new THREE.Vector2(w*.78,h*.14),new THREE.Vector2(w,h*.43),new THREE.Vector2(w*.86,h*.7),new THREE.Vector2(m,h),new THREE.Vector2(m*.82,h),new THREE.Vector2(w*.65,h*.2),new THREE.Vector2(0,.12)];
   mesh(new THREE.LatheGeometry(profile,64),0xc8794d);
   mesh(new THREE.CylinderGeometry(2,2,.14,64),0xa48978,0,-.09,0);
   if(values[3]!==3){const ring=mesh(new THREE.TorusGeometry(w*.98,.045,10,64),0xf4d69a,0,h*.43,0);ring.rotation.x=Math.PI/2;}
  }else{
   mesh(new THREE.SphereGeometry(.75,32,20),0x225b98,0,.8,0);
   const theta=values[0]!*Math.PI/4;
   mesh(new THREE.SphereGeometry(.27,24,16),0xbebeb1,-2.5*Math.cos(theta),.8,2.5*Math.sin(theta));
   mesh(new THREE.SphereGeometry(.45,24,16),0xffcb45,-3.5,.8,0,true);
   world.children.filter(o=>o instanceof THREE.DirectionalLight).forEach(o=>o.position.set(-8,2,0));
   const mark=values[1]!*Math.PI/2;
   mesh(new THREE.SphereGeometry(.075,12,8),0xffdd64,-.75*Math.cos(mark),.8,.75*Math.sin(mark),true);
   const orbit=new THREE.TorusGeometry(2.5,.018,6,80);const ring=mesh(orbit,0x6e8a9a,0,.8,0);ring.rotation.x=Math.PI/2;
  }
  const render=()=>{const width=Math.max(1,el.clientWidth),height=Math.max(1,el.clientHeight);renderer.setSize(width,height,false);camera.aspect=width/height;camera.updateProjectionMatrix();renderer.render(world,camera);};
  const lost=(event:Event)=>{event.preventDefault();setFailed(true);};
  el.addEventListener('webglcontextlost',lost);const resize=new ResizeObserver(render);resize.observe(el);render();
  return()=>{resize.disconnect();el.removeEventListener('webglcontextlost',lost);world.traverse(o=>{if(o instanceof THREE.Mesh){o.geometry.dispose();const mats=Array.isArray(o.material)?o.material:[o.material];mats.forEach(m=>m.dispose());}});renderer.dispose();};
 // The numeric key changes whenever a control changes.
 // eslint-disable-next-line react-hooks/exhaustive-deps
 },[scene,key,angle,failed]);
 if(failed)return <p role="status">3D is not available on this device. Keep using the complete 2D model above.</p>;
 return <div className="adventure-3d"><canvas ref={canvas} aria-label="Optional spatial model. The 2D diagram and controls give all task information." role="img"/><div className="meta-row"><button className="btn btn-secondary" onClick={()=>setAngle(a=>a-Math.PI/6)}>Turn left</button><button className="btn btn-secondary" onClick={()=>setAngle(a=>a+Math.PI/6)}>Turn right</button></div><small>Shape / position model only. Dimensions and distances are not to scale.</small></div>;
}
