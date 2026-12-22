import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {ATLAS_MODELS,ATLAS_WATER} from './atlas';
import {createWalker,advanceWalk,walkTo,chooseStep,haltWalk,walkingPlace,walkingMoving,walkingPoint,WALK_NODES,WALK_EDGES,edgeKey,nearestWalkNode,type WalkingState} from './walk';
import {PLACES} from './places';
import profiles from '@/assets/explorer/walk-heights.json';
import explorerModel from '@/assets/explorer/explorer.glb?url';
import binni from '@/assets/explorer/binni.glb?url';
import tara from '@/assets/explorer/tara.glb?url';
import nila from '@/assets/explorer/nila.glb?url';
import kiko from '@/assets/explorer/kiko.glb?url';
import type {MathGrade} from '@/features/maths/types';
import type {TrackId} from '@/features/learningPath/path';
export const MENTORS={maths:'binni',tech:'tara',twau:'nila',challenges:'kiko'} as const;
export const OUTFITS=[{name:'Ocean',coat:'#37a9a1',cap:'#ffc653',pack:'#f98850',pants:'#355578'},{name:'Sunset',coat:'#e87852',cap:'#5ec6b4',pack:'#ffce58',pants:'#514a80'},{name:'Cosmic',coat:'#8267d7',cap:'#f8bd64',pack:'#45b4cc',pants:'#3d4c80'}] as const;
const models={maths:binni,tech:tara,twau:nila,challenges:kiko};
const heights:Record<MathGrade,Record<string,number[]>>=profiles;
export function groundHeight(grade:MathGrade,s:WalkingState){
 const [from,to]=s.edge?[s.edge.from,s.edge.to]:WALK_EDGES.find(e=>e.includes(s.node))!;
 const samples=heights[grade][edgeKey(from,to)]!;
 const t=s.edge?(from<to?s.edge.t:1-s.edge.t):(s.node===(from<to?from:to)?0:1);
 const index=t*(samples.length-1),i=Math.floor(index);
 return THREE.MathUtils.lerp(samples[i]!,samples[Math.min(i+1,samples.length-1)]!,index-i);
}
function release(o:THREE.Object3D){
 const geos=new Set<THREE.BufferGeometry>(),mats=new Set<THREE.Material>();
 o.traverse(n=>{if(n instanceof THREE.Mesh){geos.add(n.geometry);for(const m of Array.isArray(n.material)?n.material:[n.material])mats.add(m);}});
 geos.forEach(g=>g.dispose());mats.forEach(m=>m.dispose());
}
export type WalkSnapshot={ready:boolean;moving:boolean;place:TrackId|null;destination:TrackId|null;node:string};
export type WalkControls={go:(track:TrackId)=>void;step:(x:number,z:number)=>void;stop:()=>void;reset:()=>void;view:(follow:boolean)=>void;turn:(direction:number)=>void;outfit:(index:number)=>void};
export function createExplorerScene(el:HTMLCanvasElement,grade:MathGrade,report:(s:WalkSnapshot)=>void,fail:()=>void,discover?:(track:TrackId)=>void){
 const renderer=new THREE.WebGLRenderer({canvas:el,antialias:true,powerPreference:'low-power'});
 renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.5));renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.NeutralToneMapping;renderer.toneMappingExposure=1.1;renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.shadowMap.autoUpdate=false;
 const scene=new THREE.Scene();scene.background=new THREE.Color(ATLAS_WATER[grade].deep);
 const camera=new THREE.OrthographicCamera(-6,6,5,-5,.1,100);
 scene.add(new THREE.HemisphereLight(0xfff7e8,0x90a9c0,2.35));
 const key=new THREE.DirectionalLight(0xffecd4,3.1);key.position.set(-10,25,11);key.castShadow=true;key.shadow.mapSize.set(1024,1024);Object.assign(key.shadow.camera,{left:-17,right:17,top:17,bottom:-17,near:1,far:65});key.shadow.camera.updateProjectionMatrix();key.shadow.bias=-.00025;key.shadow.normalBias=.035;scene.add(key);
 const fill=new THREE.DirectionalLight(0xd2eeff,.65);fill.position.set(12,8,-6);scene.add(fill);
 const ocean=new THREE.Mesh(new THREE.PlaneGeometry(160,160),new THREE.MeshStandardMaterial({color:ATLAS_WATER[grade].deep,roughness:.84}));ocean.rotation.x=-Math.PI/2;ocean.position.y=-1.22;scene.add(ocean);
 const root=new THREE.Group();scene.add(root);
 const ring=new THREE.Mesh(new THREE.RingGeometry(.37,.44,36),new THREE.MeshBasicMaterial({color:0xffe06b,side:THREE.DoubleSide,transparent:true,opacity:.94}));ring.rotation.x=-Math.PI/2;root.add(ring);
 const shadow=new THREE.Mesh(new THREE.CircleGeometry(.33,24),new THREE.MeshBasicMaterial({color:0x183e38,transparent:true,opacity:.22,depthWrite:false}));shadow.rotation.x=-Math.PI/2;root.add(shadow);shadow.position.y=.011;ring.position.y=.018;
 let state=createWalker(),player:THREE.Group|undefined,atlas:THREE.Group|undefined,ready=false,stopped=false,visible=true,follow=true,angle=.13,raf=0,last=0,time=0,width=0,height=0,signature='',outfit=0;
 const actors:THREE.Group[]=[],loaded:THREE.Group[]=[],beacons:THREE.Group[]=[];let pending:TrackId|null=null;
 const media=window.matchMedia('(prefers-reduced-motion: reduce)');
 const reduced=()=>media.matches||document.documentElement.dataset.reducedMotion==='true';
 const controller=new AbortController();
 const emit=()=>{const next:WalkSnapshot={ready,moving:walkingMoving(state),place:walkingPlace(state),destination:state.destination,node:state.node};const k=JSON.stringify(next);if(k!==signature){signature=k;report(next);}if(pending&&next.place===pending&&!next.moving){const place=pending;pending=null;discover?.(place);}};
 const cameraUpdate=()=>{const w=Math.max(1,el.clientWidth),h=Math.max(1,el.clientHeight),r=w/h;const v=follow?Math.max(3.0,3.9/r):Math.max(8.2,11.7/r);
  const p=follow?walkingPoint(state):{x:0,z:0};camera.left=-v*r;camera.right=v*r;camera.top=v;camera.bottom=-v;camera.position.set(p.x+Math.sin(angle)*23,23,p.z+Math.cos(angle)*23);camera.lookAt(p.x,.7,p.z);camera.updateProjectionMatrix();camera.updateMatrixWorld();
  if(w!==width||h!==height){renderer.setSize(w,h,false);width=w;height=h;}
 };
 const updateActors=()=>{const p=walkingPoint(state),y=groundHeight(grade,state);root.position.set(p.x,y+.029,p.z);
  if(player){const place=walkingPlace(state),guide=place?actors[PLACES.findIndex(a=>a.id===place)]:undefined;player.rotation.y=guide?Math.atan2(guide.position.x-p.x,guide.position.z-p.z):state.facing;const moving=walkingMoving(state)&&!reduced();const stride=moving?Math.sin(time*13)*.55:0;
   for(const [name,sign] of [['LeftLeg',1],['RightLeg',-1],['LeftArm',-1],['RightArm',1]] as const){const joint=player.getObjectByName(name);if(joint){joint.rotation.x=stride*sign;joint.rotation.z=name==='RightArm'&&guide ? .7 : 0;}}
   player.position.y=moving?Math.abs(Math.sin(time*13))*.045:0;
  }
  actors.forEach((actor,i)=>{const d=Math.hypot(p.x-actor.position.x,p.z-actor.position.z);if(d<2.5)actor.rotation.y=Math.atan2(p.x-actor.position.x,p.z-actor.position.z);actor.scale.setScalar(.89+(reduced()?0:Math.sin(time*2+i)*.012));});
 };
 const draw=()=>{if(stopped)return;try{cameraUpdate();updateActors();renderer.render(scene,camera);}catch{fail();}};
 const live=()=>!stopped&&ready&&!document.hidden&&!reduced()&&walkingMoving(state);
 const tick=(now:number)=>{raf=0;if(!live())return;if(!last)last=now;
  if(now-last>=30){const dt=Math.min(.1,(now-last)/1000);last=now;time+=dt;state=advanceWalk(state,dt*2.15);if(visible)draw();emit();}
  if(live())raf=requestAnimationFrame(tick);
 };
 const schedule=()=>{if(stopped)return;if(reduced()&&walkingMoving(state)){state=advanceWalk(state,Infinity);draw();emit();}
  if(live()){if(!raf){last=0;raf=requestAnimationFrame(tick);}}else if(raf){cancelAnimationFrame(raf);raf=0;}
 };
 const command=(next:WalkingState)=>{if(!ready||stopped)return;state=next;draw();emit();schedule();};
 const colour=()=>{if(!player)return;const palette=OUTFITS[outfit]!;player.traverse(o=>{if(o instanceof THREE.Mesh){for(const m of Array.isArray(o.material)?o.material:[o.material])if(m instanceof THREE.MeshStandardMaterial&&m.name in palette){const value=palette[m.name as keyof typeof palette];if(value.startsWith('#'))m.color.set(value);}}});draw();};
 const controls:WalkControls={go:id=>{pending=null;command(walkTo(state,'visit-'+id));},step:(x,z)=>{pending=null;command(chooseStep(state,{x:x*Math.cos(angle)+z*Math.sin(angle),z:-x*Math.sin(angle)+z*Math.cos(angle)}));},stop:()=>{pending=null;command(haltWalk(state));},reset:()=>{pending=null;command(createWalker());},view:f=>{follow=f;draw();},turn:d=>{angle+=d*Math.PI/4;draw();},outfit:i=>{outfit=i;colour();}};
 const resize=new ResizeObserver(draw);resize.observe(el);
 const intersection=new IntersectionObserver(entries=>{visible=entries[0]?.isIntersecting??false;if(visible)draw();schedule();});intersection.observe(el);
 const motion=new MutationObserver(schedule);motion.observe(document.documentElement,{attributes:true,attributeFilter:['data-reduced-motion']});
 media.addEventListener('change',schedule);document.addEventListener('visibilitychange',schedule);
 const lost=(event:Event)=>{event.preventDefault();fail();};el.addEventListener('webglcontextlost',lost);
 const click=(event:MouseEvent)=>{if(!ready||!atlas)return;const rect=el.getBoundingClientRect(),ray=new THREE.Raycaster();ray.setFromCamera(new THREE.Vector2((event.clientX-rect.left)/rect.width*2-1,1-(event.clientY-rect.top)/rect.height*2),camera);
  const beacon=ray.intersectObjects(beacons,true)[0];if(beacon&&discover){let obj:THREE.Object3D|null=beacon.object;while(obj&&!obj.userData.track)obj=obj.parent;const track=obj?.userData.track as TrackId|undefined;if(track){pending=track;command(walkTo(state,'visit-'+track));return;}}
  pending=null;const hit=ray.intersectObject(atlas,true)[0];if(!hit)return;
  const n=nearestWalkNode(hit.point,1.0);if(n){command(walkTo(state,n));return;}
  const place=PLACES.find(p=>{const target=WALK_NODES['visit-'+p.id]!;return Math.hypot(target.x-hit.point.x,target.z-hit.point.z)<3;});if(place)controls.go(place.id);
 };
 el.addEventListener('click',click);
 async function load(url:string){const res=await fetch(url,{signal:controller.signal});if(!res.ok)throw Error('Asset unavailable');const gltf=await new GLTFLoader().parseAsync(await res.arrayBuffer(),'');if(stopped){release(gltf.scene);throw Error('Closed');}loaded.push(gltf.scene);return gltf.scene;}
 void (async()=>{try{
  atlas=await load(ATLAS_MODELS[grade]);atlas.traverse(o=>{if(o instanceof THREE.Mesh){o.castShadow=true;o.receiveShadow=true;}});scene.add(atlas);renderer.shadowMap.needsUpdate=true;
  player=await load(explorerModel);player.scale.setScalar(.82);root.add(player);
  const ray=new THREE.Raycaster();atlas.updateMatrixWorld(true);
  for(const place of PLACES){const model=await load(models[place.id]);const p=WALK_NODES['visit-'+place.id]!,r=Math.hypot(p.x,p.z);const x=p.x-p.z/r*.56,z=p.z+p.x/r*.56;
   ray.set(new THREE.Vector3(x,1.25,z),new THREE.Vector3(0,-1,0));const y=ray.intersectObject(atlas,true)[0]?.point.y;
   model.position.set(x,y!==undefined&&y<.86&&y>.1?y:groundHeight(grade,{...createWalker(),node:p.id}),z);model.rotation.y=Math.atan2(-p.x,-p.z);model.scale.setScalar(.89);scene.add(model);actors.push(model);
   if(discover){const beacon=new THREE.Group();beacon.userData.track=place.id;beacon.position.set(p.x+p.z/r*.7,groundHeight(grade,{...createWalker(),node:p.id})+.03,p.z-p.x/r*.7);
    const base=new THREE.Mesh(new THREE.CylinderGeometry(.27,.34,.22,12),new THREE.MeshStandardMaterial({color:0xffd888,roughness:.55}));base.position.y=.11;beacon.add(base);
    const gem=new THREE.Mesh(new THREE.OctahedronGeometry(.31),new THREE.MeshStandardMaterial({color:place.colour,emissive:place.colour,emissiveIntensity:.45,roughness:.25}));gem.position.y=.53;gem.rotation.y=.35;beacon.add(gem);
    const halo=new THREE.Mesh(new THREE.TorusGeometry(.37,.032,8,32),new THREE.MeshBasicMaterial({color:0xffe57a}));halo.rotation.x=Math.PI/2;halo.position.y=.24;beacon.add(halo);scene.add(beacon);beacons.push(beacon);
   }
  }
  if(stopped)return;ready=true;colour();draw();emit();schedule();
 }catch{if(!stopped)fail();}})();
 return {controls,dispose:()=>{stopped=true;controller.abort();if(raf)cancelAnimationFrame(raf);resize.disconnect();intersection.disconnect();motion.disconnect();media.removeEventListener('change',schedule);document.removeEventListener('visibilitychange',schedule);el.removeEventListener('webglcontextlost',lost);el.removeEventListener('click',click);loaded.forEach(release);beacons.forEach(release);release(ocean);release(ring);release(shadow);key.shadow.map?.dispose();renderer.dispose();}};
}
