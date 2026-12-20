import { RotateCcw, RotateCw } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';

export interface Selective3DProps {
  kind: 'irrigation' | 'neural' | 'pixels';
  moisture?: number;
  threshold?: number;
  pumpOn?: boolean;
  weightedTerms?: { label: string; x: number; w: number; product: number }[];
  scoreWithBias?: number;
  activated?: boolean;
  pixelGrid?: number[][];
  pixelMax?: number;
}

export function pixelHeight(brightness: number, maximum=9): number {
  return Math.min(maximum, Math.max(0, brightness)) / maximum * 2.4;
}

function block(scene: THREE.Scene, x: number, y: number, z: number, w: number, h: number, d: number, colour: number) {
  if (h <= 0) return;
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w,h,d), new THREE.MeshStandardMaterial({color:colour, roughness:.78}));
  mesh.position.set(x,y+h/2,z);
  scene.add(mesh);
}

function line(scene: THREE.Scene, from: THREE.Vector3, to: THREE.Vector3, color: number) {
  const geometry = new THREE.BufferGeometry().setFromPoints([from,to]);
  scene.add(new THREE.Line(geometry,new THREE.LineBasicMaterial({color})));
}

function makeScene(props: Selective3DProps) {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#f5f4ff');
  scene.add(new THREE.HemisphereLight(0xffffff,0x777294,2.4));
  const light = new THREE.DirectionalLight(0xffffff,2.3);
  light.position.set(-5,9,6);
  scene.add(light);

  const { kind, moisture=0, threshold=0, pumpOn=false, pixelGrid=[], weightedTerms=[], scoreWithBias=0, activated=false } = props;
  if (kind === 'pixels') {
    const rows = pixelGrid.length;
    const cols = Math.max(1,...pixelGrid.map(row=>row.length));
    block(scene,0,-.18,0,cols+.25,.18,rows+.25,0x7765a8);
    pixelGrid.forEach((row,r)=>row.forEach((value,c)=>{
      const h = pixelHeight(value, props.pixelMax??9);
      const x = c-(cols-1)/2;
      const z = r-(rows-1)/2;
      // Dark pixels are genuinely zero height above the platform; thin base tiles preserve position.
      block(scene,x,0,z,.88,.035,.88,0x38456a);
      block(scene,x,.035,z,.88,h,.88,0xffc75e);
    }));
  } else if (kind === 'irrigation') {
    // Conceptual level model (not a claim that soil water forms a separate physical layer).
    block(scene,0,-.24,0,5.6,.24,2.7,0x8e623e);
    block(scene,-1.7,0,0,1.5,2.6*moisture/100,1.65,0x2589ed);
    block(scene,.3,0,0,1.5,2.6*threshold/100,1.65,0xf4b945);
    block(scene,2.05,0,0,1.0,.55,1.1,pumpOn?0x219653:0x8791a6);
    // Both quantitative columns share the same scale and visible top limit.
    for (const x of [-1.7,.3]) {
      line(scene,new THREE.Vector3(x-.9,0,.84),new THREE.Vector3(x-.9,2.6,.84),0x46516b);
      for (const fraction of [0,.25,.5,.75,1]) line(scene,new THREE.Vector3(x-.98,2.6*fraction,.84),new THREE.Vector3(x-.78,2.6*fraction,.84),0x46516b);
    }
  } else {
    // Heights encode magnitude, sign is separate: positive bars rise; negative bars extend down.
    // A single shared factor ensures products and the score are visually comparable.
    const scale=2.2/Math.max(1,Math.abs(scoreWithBias),...weightedTerms.map(t=>Math.abs(t.product)));
    // A wire baseline keeps negative values visible from above rather than hiding them inside a solid platform.
    const extent=Math.max(1.5,weightedTerms.length*.45+.35);
    for (const z of [-extent,extent]) line(scene,new THREE.Vector3(-3.3,0,z),new THREE.Vector3(3.3,0,z),0x8b9bbb);
    for (const x of [-3.3,3.3]) line(scene,new THREE.Vector3(x,0,-extent),new THREE.Vector3(x,0,extent),0x8b9bbb);
    weightedTerms.forEach((t,i)=>{
      const z=(i-(weightedTerms.length-1)/2)*.9;
      const h=Math.abs(t.product)*scale;
      if(h===0) block(scene,-2,-.025,z,.8,.05,.72,0x596982);
      else block(scene,-2,t.product<0?-h:0,z,.8,h,.72,t.product<0?0xd75468:0x3178d5);
      line(scene,new THREE.Vector3(-1.55,.1,z),new THREE.Vector3(0,.1,0),0x6d7898);
    });
    const scoreHeight=Math.abs(scoreWithBias)*scale;
    if(scoreHeight===0) block(scene,0,-.025,0,.95,.05,.95,0x596982);
    else block(scene,0,scoreWithBias<0?-scoreHeight:0,0,.95,scoreHeight,.95,scoreWithBias<0?0xd75468:0x7952c5);
    line(scene,new THREE.Vector3(.48,.1,0),new THREE.Vector3(2,.1,0),0x6d7898);
    block(scene,2,0,0,1.25,.65,1.25,activated?0x219653:0x8791a6);
  }
  return scene;
}

function disposeScene(scene: THREE.Scene) {
  scene.traverse(obj=>{
    if (obj instanceof THREE.Mesh || obj instanceof THREE.Line) {
      obj.geometry.dispose();
      const materials=Array.isArray(obj.material)?obj.material:[obj.material];
      materials.forEach(m=>m.dispose());
    }
  });
}

/** Optional WebGL scene. Only renders on changes; no animation loop or pointer-only controls. */
export default function Selective3DView(props: Selective3DProps) {
  const {kind, moisture=0, threshold=0, pumpOn=false, weightedTerms=[], scoreWithBias=0, activated=false, pixelGrid=[]}=props;
  const canvasRef=useRef<HTMLCanvasElement>(null);
  const rendererRef=useRef<THREE.WebGLRenderer|null>(null);
  const [available,setAvailable]=useState(true);
  const [angle,setAngle]=useState(30);

  useEffect(()=>{
    const canvas=canvasRef.current;
    if(!canvas) return;
    let renderer: THREE.WebGLRenderer|undefined;
    const lost=(event:Event)=>{event.preventDefault();setAvailable(false);};
    try {
      // Three.js uses WebGL2. Never create a context when the option is closed.
      const context=canvas.getContext('webgl2',{alpha:false,antialias:true});
      if(!context) {setAvailable(false);return;}
      renderer=new THREE.WebGLRenderer({canvas,context,antialias:true,alpha:false});
      renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.5));
      renderer.setSize(800,480,false);
      rendererRef.current=renderer;
      canvas.addEventListener('webglcontextlost',lost);
    } catch {
      renderer?.dispose();
      setAvailable(false);
    }
    return ()=>{
      canvas.removeEventListener('webglcontextlost',lost);
      renderer?.dispose();
      rendererRef.current=null;
    };
  },[]);

  useEffect(()=>{
    const renderer=rendererRef.current;
    if(!renderer || !available) return;
    const scene=makeScene({kind,moisture,threshold,pumpOn,weightedTerms,scoreWithBias,activated,pixelGrid,pixelMax:props.pixelMax});
    try {
      const scale=kind==='pixels'?Math.max(1,pixelGrid.length/5):1;
      const camera=new THREE.OrthographicCamera(-6*scale,6*scale,3.6*scale,-3.6*scale,.1,60);
      const radians=angle*Math.PI/180;
      camera.position.set(10*Math.sin(radians),7.4,10*Math.cos(radians));
      camera.lookAt(0,kind==='pixels'?.55:kind==='irrigation'?.8:0,0);
      renderer.render(scene,camera);
    } catch {
      setAvailable(false);
    } finally {
      disposeScene(scene);
    }
  },[available,angle,kind,moisture,threshold,pumpOn,weightedTerms,scoreWithBias,activated,pixelGrid,props.pixelMax]);

  const title=kind==='irrigation'?'Soil moisture in 3D':kind==='neural'?'Neural layer in 3D':'Pixel brightness in 3D';
  const description=kind==='irrigation'? `Moisture ${moisture}%, threshold ${threshold}%, pump ${pumpOn?'on':'off'}.`
    :kind==='neural'?`Products: ${weightedTerms.map(t=>`${t.label}: ${t.product}`).join(', ')}. Score including bias: ${scoreWithBias}. Output ${activated?'activated':'not activated'}.`
    : `The ${pixelGrid.length} by ${pixelGrid[0]?.length??0} matrix is represented as columns. Zero is flat and ${props.pixelMax??9} is tallest.`;
  return <section className="viz3d-shell stack-sm" aria-label={title}>
    <h4>{title}</h4>
    <p>{description}</p>
    {available ? <>
      <div className="viz3d-stage">
        <canvas ref={canvasRef} width={800} height={480} className="viz3d-canvas" role="img" aria-label={description}/>
        <div className="viz3d-stage-legend">
          {kind==='irrigation' ? <><span><strong>Blue:</strong> moisture {moisture}%</span><span><strong>Yellow:</strong> threshold {threshold}%</span><span><strong>Pump:</strong> {pumpOn?'on (green)':'off (grey)'}</span></> : kind==='neural' ? <><span><strong>Blue / red:</strong> positive / negative products</span><span><strong>Score:</strong> {scoreWithBias}</span><span><strong>Output:</strong> {activated?'activated':'not activated'}</span></> : <><span><strong>0:</strong> flat tile</span><span><strong>{props.pixelMax??9}:</strong> tallest column</span><span>Edit a pixel above to see its height change.</span></>}
        </div>
      </div>
      <div className="meta-row">
        <button type="button" className="btn btn-secondary" onClick={()=>setAngle(a=>(a+345)%360)}><RotateCcw size={18} aria-hidden="true"/>Rotate left</button>
        <button type="button" className="btn btn-secondary" onClick={()=>setAngle(a=>(a+15)%360)}><RotateCw size={18} aria-hidden="true"/>Rotate right</button>
        <button type="button" className="btn btn-secondary" onClick={()=>setAngle(30)}>Reset angle ({angle}°)</button>
      </div>
      <p className="sr-only" aria-live="polite">Viewing angle {angle} degrees.</p>
    </> : <div className="banner banner-info" role="status"><strong>2D Fallback Active (WebGL unavailable)</strong><p>WebGL 3D is unavailable or disabled in this browser. Continue using the original 2D activity and exact values above. Nothing is lost.</p></div>}
  </section>;
}
