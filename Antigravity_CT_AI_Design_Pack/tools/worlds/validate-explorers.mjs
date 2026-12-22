import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {WALK_NODES,WALK_STATION_IDS} from '../../src/features/universe/walk.ts';
const base=new URL('../../src/assets/',import.meta.url);
async function parse(path){const bytes=await fs.readFile(new URL(path,base));const gltf=await new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength),'');gltf.scene.updateMatrixWorld(true);return gltf.scene;}
for(const name of ['explorer','binni','tara','kiko','nila']){
 const model=await parse('explorer/'+name+'.glb');
 const size=new THREE.Box3().setFromObject(model).getSize(new THREE.Vector3());
 assert(size.y>.5&&size.y<1.2&&size.x<1.1&&size.z<1.1);
 if(name==='explorer'){for(const n of ['LeftArm','RightArm','LeftLeg','RightLeg'])assert(model.getObjectByName(n));const mats=new Set();model.traverse(o=>{if(o instanceof THREE.Mesh)mats.add(o.material.name);});for(const n of ['coat','cap','pack','pants'])assert(mats.has(n));}
 console.log('PASS actor '+name+' '+size.toArray().map(v=>v.toFixed(2)).join(' × '));
}
for(const grade of [3,4,5]){
 const model=await parse('atlas/world-'+grade+'.glb');
 for(const id of WALK_STATION_IDS){const p=WALK_NODES[id],r=Math.hypot(p.x,p.z),x=p.x-p.z/r*.56,z=p.z+p.x/r*.56;const hit=new THREE.Raycaster(new THREE.Vector3(x,1.25,z),new THREE.Vector3(0,-1,0)).intersectObject(model,true)[0];assert(hit&&hit.point.y>.1&&hit.point.y<.86,'Mentor position invalid: '+grade+' '+id+' '+hit?.point.y);console.log('PASS mentor '+grade+' '+id+' ground '+hit.point.y.toFixed(2));}
}
