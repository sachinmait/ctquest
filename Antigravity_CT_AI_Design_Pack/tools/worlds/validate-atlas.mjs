/** Validate original local assets with the actual Three.js glTF decoder, not a mock. */
import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import * as THREE from 'three';
const positions=[[-5.7,3.8,-4.1],[5.7,3.9,-4.1],[-5.7,2.25,4.1],[5.7,3.45,4.1]];
const source=new URL('../../src/assets/atlas/',import.meta.url);
const markers=JSON.parse(await fs.readFile(new URL('poster-markers.json',source),'utf8'));
for(const grade of [3,4,5]){
 const bytes=await fs.readFile(new URL('world-'+grade+'.glb',source));
 assert(bytes.length<3_500_000,'grade model size budget');
 assert.equal(bytes.toString('utf8',0,4),'glTF');
 const doc=JSON.parse(bytes.toString('utf8',20,20+bytes.readUInt32LE(12)));
 assert(doc.buffers.every(b=>!b.uri),'no external resources');
 assert(!doc.images?.some(i=>i.uri),'no external textures');
 const gltf=await new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength),'');
 let triangleCount=0,meshCount=0;
 gltf.scene.traverse(o=>{if(o.isMesh){meshCount++;triangleCount+=(o.geometry.index?.count??o.geometry.attributes.position.count)/3;}});
 assert(meshCount<60,'model draw-call budget');assert(triangleCount<170_000,'geometry budget');
 for(const name of ['Radar','Windmill','Skiff','Beacon',...(grade===4?['Gear','GearSmall']:['Balloon'])])assert(gltf.scene.getObjectByName(name),name+' animation node');
 const box=new THREE.Box3().setFromObject(gltf.scene);
 assert(box.min.x<-10&&box.max.x>10&&box.min.z<-6&&box.max.z>6,'whole archipelago bounds');
 const camera=new THREE.OrthographicCamera(-8.2*16/9,8.2*16/9,8.2,-8.2,.1,110);
 camera.position.set(Math.sin(.12)*27,27,Math.cos(.12)*27);camera.lookAt(0,.55,0);camera.updateProjectionMatrix();camera.updateMatrixWorld();
 gltf.scene.updateMatrixWorld(true);
 for(const [i,a] of positions.entries()){
  const p=new THREE.Vector3(...a).project(camera);
  assert(Math.abs((p.x+1)*50-markers[grade][i][0])<.1,'poster marker horizontal alignment');
  assert(Math.abs((1-p.y)*50-markers[grade][i][1])<.1,'poster marker vertical alignment');
  // Project a location in that island's terrain footprint, then raycast against the real model.
  const target=new THREE.Vector3(a[0],.22,a[2]).project(camera);
  const ray=new THREE.Raycaster();ray.setFromCamera(new THREE.Vector2(target.x,target.y),camera);
  const hit=ray.intersectObject(gltf.scene,true)[0];
  assert(hit,'raycast on destination '+i);
  assert(Math.hypot((hit.point.x-a[0])/3.65,(hit.point.z-a[2])/3.07)<1,'raycast matches destination '+i);
 }
 const poster=await fs.readFile(new URL('poster-'+grade+'.jpg',source));
 assert(poster[0]===0xff&&poster[1]===0xd8&&poster.length>10000,'valid local poster');
 console.log('PASS Grade '+grade+': '+meshCount+' meshes, '+triangleCount+' triangles, '+bytes.length+' B, all four destination raycasts and poster alignment, animation nodes');
}
