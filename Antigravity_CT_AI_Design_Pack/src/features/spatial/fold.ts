import {Matrix4,Vector3} from 'three';

export type NetFace={x:number;y:number;name:string};
export type FoldedFace={face:NetFace;matrix:Matrix4};
/** Traverse the net from its most connected face; rotate each child about the shared edge.
 * The authored coordinates, not the answer key, determine all six faces. */
export function foldNet(faces:NetFace[],fraction:number):FoldedFace[]{
 if(faces.length!==6)return [];
 const neighbours=(a:NetFace,b:NetFace)=>Math.abs(a.x-b.x)+Math.abs(a.y-b.y)===1;
 const root=faces.reduce((best,f)=>faces.filter(g=>neighbours(f,g)).length>faces.filter(g=>neighbours(best,g)).length?f:best);
 const theta=Math.min(1,Math.max(0,fraction))*Math.PI/2;
 const visited=new Set<NetFace>();
 const out:FoldedFace[]=[];
 const walk=(face:NetFace,matrix:Matrix4)=>{
  visited.add(face);out.push({face,matrix});
  for(const next of faces.filter(f=>neighbours(face,f)&&!visited.has(f))){
   const dx=next.x-face.x,dz=next.y-face.y;
   const rotation=dx?new Matrix4().makeRotationZ(dx*theta):new Matrix4().makeRotationX(-dz*theta);
   const hinge=new Matrix4().makeTranslation(dx/2,0,dz/2);
   walk(next,matrix.clone().multiply(hinge).multiply(rotation).multiply(hinge));
  }
 };
 walk(root,new Matrix4().makeTranslation(0,.08,0));
 return out;
}
export function netGeometry(faces:NetFace[],fraction:number){
 return foldNet(faces,fraction).map(({face,matrix})=>({name:face.name,centre:new Vector3().setFromMatrixPosition(matrix),normal:new Vector3(0,1,0).transformDirection(matrix)}));
}
