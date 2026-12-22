// Actual geometry-based navigation validation: sample each route against decoded GLB mesh.
import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {WALK_NODES,WALK_EDGES,edgeKey,pointBetween,WALK_START,WALK_STATION_IDS,routeBetween} from '../../src/features/universe/walk.ts';
const source=new URL('../../src/assets/atlas/',import.meta.url);
let result={};
for(const grade of [3,4,5]){
 const bytes=await fs.readFile(new URL('world-'+grade+'.glb',source));
 const gltf=await new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength),'');
 gltf.scene.updateMatrixWorld(true);
 let count=0,maxHeight=0,minHeight=Infinity,profile={};
 for(const [first,second] of WALK_EDGES){
  const [a,b]=[first,second].sort(),p=WALK_NODES[a],q=WALK_NODES[b],length=Math.hypot(q.x-p.x,q.z-p.z);
  const n=Math.ceil(length/.08);let heights=[];
  for(let i=0;i<=n;i++){
   const {x,z}=pointBetween(p,q,i/n),r=new THREE.Raycaster(new THREE.Vector3(x,1.3,z),new THREE.Vector3(0,-1,0));
   const hit=r.intersectObject(gltf.scene,true)[0];
   if(!hit||hit.point.y<.10||hit.point.y>.82){console.log('BAD',grade,a,b,i,n,x,z,hit?.point.y);continue;}
   heights.push(Number(hit.point.y.toFixed(4)));count++;minHeight=Math.min(minHeight,hit.point.y);maxHeight=Math.max(maxHeight,hit.point.y);
  }
  if(heights.length!==n+1)throw new Error('Route unwalkable '+grade+' '+a+' '+b);
  profile[edgeKey(a,b)]=heights;
 }
 for(const target of WALK_STATION_IDS)assert(routeBetween(WALK_START,target).length>0);
 result[grade]=profile;
 console.log('PASS grade '+grade+' '+count+' real model ground intersections, height '+minHeight.toFixed(2)+'–'+maxHeight.toFixed(2));
}
if(process.argv.includes('--write'))await fs.writeFile(new URL('../../src/assets/explorer/walk-heights.json',import.meta.url),JSON.stringify(result));
