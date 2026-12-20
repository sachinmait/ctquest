import {LearningIntro,LearningRecap} from '@/features/learning/LearningGuide';
import { ArrowLeft,ArrowRight,CheckCircle2,Palette,RotateCcw,Save,Lightbulb,Printer } from 'lucide-react';
import { useState } from 'react';
import { Link,useParams } from 'react-router-dom';
import { GameIcon } from '@/features/arcade/GameIcon';
import { SoundToggle } from '@/features/arcade/delight/GameDelight';
import { gameSound } from '@/features/audio/gameSounds';
import { CompanionAvatar } from '@/features/companions/CompanionAvatar';
import { GRADE_WORLD_META } from '@/features/curriculum/curriculum';
import { useProgress } from '@/features/progress/ProgressContext';
import { getStudio,STUDIO_SPECS,type StudioSpec } from '@/features/studio/catalog';
import { StudioBoard } from '@/features/studio/StudioBoard';
import { StudioThumbnail } from '@/features/studio/StudioThumbnail';
import { studioSummary, pixelRows, MOVES, exampleResult } from '@/features/studio/engine';
import { NotFoundPage } from './NotFoundPage';

export function StudioCard({spec}:{spec:StudioSpec}){
 const {envelope}=useProgress();const saved=envelope.studioDrafts?.[spec.id];
 return <Link className="studio-card" to={`/studio/${spec.id}`} data-grade={spec.grade} data-studio={spec.id}>
  <div className="studio-card-visual"><StudioThumbnail id={spec.id}/>{saved&&<span className="studio-card-state">{saved.saved?<CheckCircle2 size={18}/>:<Palette size={18}/>} {saved.saved?'Saved':'Draft'}</span>}</div>
  <div className="studio-card-body"><h3>{spec.title}</h3><p>{spec.description}</p><span className="world-action">{saved?'Open design':'Create'} <ArrowRight size={19}/></span></div>
 </Link>;
}
export function StudioGallery(){
 return <div className="stack-lg studio-gallery">
  <section className="studio-welcome"><div><h1>Make Lab</h1><p>Build your own ideas. Test them. Keep your creations.</p><Link to="/portfolio" className="btn btn-secondary">My creations <ArrowRight size={18}/></Link></div><CompanionAvatar companionId="binni" expression="demonstrating" size={108} decorative/></section>
  {[3,4].map(grade=><section className="stack-md" key={grade} aria-label={`Grade ${grade} projects`}><h2>Grade {grade} projects</h2><div className="studio-gallery-grid">{STUDIO_SPECS.filter(s=>s.grade===grade).map(s=><StudioCard spec={s} key={s.id}/>)}</div></section>)}
 </div>;
}
function StudioEditor({spec}:{spec:StudioSpec}){
 const {envelope,storageStatus,saveStudio}=useProgress();
 const draft=envelope.studioDrafts?.[spec.id];
 const values=draft?.values??spec.initial;
 const [help,setHelp]=useState(false);
 const [resetOpen,setResetOpen]=useState(false);
 const [resetKey,setResetKey]=useState(0);
 const [notice,setNotice]=useState('');
 const change=(next:number[])=>{if(next.every((n,i)=>n===values[i]))return;saveStudio(spec.id,next,false);setNotice('');gameSound(envelope.preferences.audioEnabled,'move');};
 const save=()=>{saveStudio(spec.id,values,true);gameSound(envelope.preferences.audioEnabled,'save');setNotice('Your design is ready to revisit or show to a teacher.');};
 const local=storageStatus==='ready'&&!envelope.guestMode;
 return <div className="studio-page stack-md" data-grade={spec.grade}>
  <div className="arcade-top no-print"><Link className="btn btn-secondary" to="/studio"><ArrowLeft size={18}/> Make Lab</Link><Link className="btn btn-secondary" to={`/grade/${spec.grade}/unit/${spec.id}`}>Unit games</Link><SoundToggle/></div>
  <section className="studio-project-hero" style={{backgroundImage:`linear-gradient(90deg,var(--world-dark) 0%,var(--world-dark) 42%,transparent 100%),url("${GRADE_WORLD_META[spec.grade].coverSrc}")`}}><div className="game-hero-icon"><GameIcon name={spec.icon} size={46}/></div><div><h1>{spec.title}</h1><p>{spec.description}</p></div></section>
 <LearningIntro id={"studio-"+spec.id}/>
  <section className="studio-workbench">
   <div className="game-coach delight-coach"><button type="button" className="coach-friend" aria-expanded={help} aria-label="Ask Binni for an idea" onClick={()=>{setHelp(!help);if(!help)gameSound(envelope.preferences.audioEnabled,'hint');}}><CompanionAvatar companionId="binni" expression={help?'hint':'demonstrating'} size={76} decorative/><span>Binni</span></button><div className="coach-bubble"><h2>Make it your way</h2><p>{spec.prompt}</p>{help&&<p className="studio-mentor-tip"><Lightbulb size={18}/>{spec.mentor}</p>}</div></div>
   <div className="studio-board-shell"><StudioBoard key={resetKey} spec={spec} values={values} change={change}/></div>
   <section className="studio-print-evidence" aria-label="Printed design details"><h3>Design details</h3><p>{studioSummary(spec,values)}</p>{spec.id==='3.1'&&<p>Commands: {values.slice(1).filter(n=>n!==4).map(n=>MOVES[n]).join(', ')||'No arrows yet'}</p>}{spec.id==='4.2'&&<pre>{pixelRows(values).join('\n')}</pre>}{spec.id==='4.3'&&<p>Selected examples: {exampleResult(values).training.map(t=>`Group ${t.label} (${t.x}, ${t.y})`).join('; ')||'None'}</p>}<p>For exploration and human review.</p></section>
   <div className="studio-save-bar no-print"><button className="btn btn-secondary" type="button" onClick={()=>setResetOpen(x=>!x)} aria-expanded={resetOpen}><RotateCcw size={18}/> Start over</button><button className="btn btn-secondary" onClick={()=>window.print()}><Printer size={18}/> Print design</button><button className="btn btn-primary" onClick={save}><Save size={20}/> {draft?.saved?'Save again':'Save creation'}</button></div>
   {resetOpen&&<div className="studio-reset" role="group" aria-label="Confirm reset"><p>Replace this design with the starter design? Other work stays saved.</p><button className="btn btn-secondary" onClick={()=>setResetOpen(false)}>Keep my design</button><button className="btn btn-primary" onClick={()=>{saveStudio(spec.id,[...spec.initial],false);setNotice('');setResetKey(k=>k+1);setResetOpen(false);}}>Reset this design</button></div>}
   <div className="studio-save-status" role="status">{notice|| (draft?.saved?'Creation saved.':draft?'Draft kept.':'Make changes to begin.')} {local?'On this device.':'This session only.'}</div>
  </section>
  {(draft?.saved||envelope.learningAnswers?.["studio-"+spec.id]!==undefined)&&<LearningRecap id={"studio-"+spec.id}/>}
  <section className="studio-reflection"><CompanionAvatar companionId="nila" expression="thinking" size={66} decorative/><div><h2>Try it away from the screen</h2><p>{spec.offline}</p><small>Creative designs are for exploration and human review. They do not earn game stars or complete worksheets.</small></div><Link className="btn btn-secondary no-print" to="/portfolio">My creations <ArrowRight size={18}/></Link></section>
 </div>;
}
export function StudioPage(){const {unitId}=useParams();const spec=getStudio(unitId);if(!unitId)return <StudioGallery/>;return spec?<StudioEditor key={spec.id} spec={spec}/>:<NotFoundPage title="Project not found"/>;}
