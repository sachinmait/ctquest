import {LearningIntro,LearningRecap,LearningRetry} from '@/features/learning/LearningGuide';
import {lazy,Suspense,useState,type CSSProperties} from 'react';
import {Link,useParams,useSearchParams} from 'react-router-dom';
import {ArrowLeft,ArrowRight,CheckCircle2,FlaskConical,Lightbulb,Printer,RotateCcw,Save,BookOpen,Box} from 'lucide-react';
import {ADVENTURES,SANDBOXES,defaultRecord,getAdventure,levelCount,recordKey,type FieldRecord} from '@/features/adventures/catalog';
import {variants,type Adventure,type Level,type Result} from '@/features/adventures/types';
import {AdventureScene} from '@/features/adventures/AdventureScene';
import {GameIcon} from '@/features/arcade/GameIcon';
import {GameCoach,GameCelebration,SoundToggle} from '@/features/arcade/delight/GameDelight';
import {gameSound} from '@/features/audio/gameSounds';
import {CompanionAvatar} from '@/features/companions/CompanionAvatar';
import {GRADE_WORLD_META} from '@/features/curriculum/curriculum';
import {useProgress} from '@/features/progress/ProgressContext';
import {NotFoundPage} from './NotFoundPage';
const Adventure3D=lazy(()=>import('@/features/adventures/Adventure3D'));
const predictions=['Choose a prediction','I think my setup will work.','I think it needs changes.','I am not sure yet.'];
const reflections=['Choose something you noticed','My result matched my prediction.','I changed my design after a test.','I want to compare another setup.'];
function Card({spec}:{spec:Adventure}){
 const {envelope}=useProgress(),drafts=envelope.adventureDrafts;
 const done=levelCount(drafts,spec.id),saved=drafts?.[recordKey(spec.id,0)]?.saved;
 return <Link to={'/explore/'+spec.id} className="adventure-card" style={{'--adventure-accent':spec.colour} as CSSProperties} data-adventure={spec.id}>
  <div className="adventure-card-art"><div className="adventure-card-preview" aria-hidden="true"><AdventureScene spec={spec} level={spec.levels[0]!} values={spec.creative?spec.levels[0]!.example:spec.levels[0]!.initial}/></div><div className="adventure-card-icon"><GameIcon name={spec.icon} size={30}/></div><span className="adventure-card-label">{spec.creative?'Sandbox':'Chapter '+spec.chapter}</span>{(done===3||saved)&&<CheckCircle2 className="adventure-card-check" size={28}/>}</div>
  <div className="adventure-card-body"><h3>{spec.title}</h3><p>{spec.description}</p><small>{spec.creative?saved?'Design saved':'Build freely':done+' of 3 levels cleared'}</small>{!spec.creative&&<progress max={3} value={done} aria-label={spec.title+' progress'}/>}<strong>{spec.creative?'Create':'Explore'} <ArrowRight size={18}/></strong></div>
 </Link>;
}
function Gallery({grade}:{grade?:string}){
 const [filter,setFilter]=useState(grade==='3'||grade==='4'?grade:'3');
 const {envelope}=useProgress(),ideas=ADVENTURES.filter(a=>String(a.grade)===filter);
 const done=ideas.filter(a=>levelCount(envelope.adventureDrafts,a.id)===3).length;
 return <div className="adventure-gallery stack-lg">
  <section className="adventure-welcome" style={{backgroundImage:`linear-gradient(90deg,#123e42 0%,#123e42 40%,#123e4270 75%,transparent),url("${GRADE_WORLD_META[filter==='3'?3:4].coverSrc}")`}}><div><h1>Explore our world</h1><p>Visit a village, try an experiment or design something new.</p><div className="adventure-tabs" role="group" aria-label="Choose grade">{['3','4'].map(g=><button className="btn" key={g} aria-pressed={g===filter} onClick={()=>setFilter(g)}>Grade {g}</button>)}</div></div><CompanionAvatar companionId="tara" size={118} expression="explaining" decorative/></section>
  <section className="stack-md"><div className="mission-heading-row"><div><h2>Grade {filter} adventures</h2><p>{done} of {ideas.length} adventures cleared</p></div><Link to="/portfolio" className="btn btn-secondary">My field notes <BookOpen size={18}/></Link></div><div className="adventure-grid">{ideas.map(a=><Card spec={a} key={a.id}/>)}</div></section>
  <section className="stack-md"><h2>Open studios</h2><p>Build, test, compare and save your own design.</p><div className="adventure-grid">{SANDBOXES.filter(s=>String(s.grade)===filter).map(a=><Card spec={a} key={a.id}/>)}</div></section>
 </div>;
}
function ControlPanel({level,values,onChange}:{level:Level;values:number[];onChange:(i:number,n:number)=>void}){
 return <div className="adventure-controls">{level.controls.map((c,i)=><fieldset className="adventure-control" key={i}><legend><GameIcon name={c.icon} size={23}/>{c.label}</legend>{c.options.length>6?<select className="select-input adventure-select" aria-label={c.label} data-control={i} value={values[i]} onChange={e=>onChange(i,Number(e.target.value))}>{c.options.map((s,j)=><option key={j} value={j}>{s}</option>)}</select>:<div className="adventure-options">{c.options.map((s,j)=><button className="adventure-option" key={j} data-control={i} data-option={j} aria-pressed={values[i]===j} onClick={()=>onChange(i,j)}>{s}</button>)}</div>}</fieldset>)}</div>;
}
function Metrics({data}:{data:Result}){
 return <div className="adventure-results">{data.tiles.map((t,i)=><article key={i} className="adventure-result"><GameIcon name={t.icon} size={30}/><div><small>{t.label}</small><strong>{t.value}</strong>{t.amount!==undefined&&t.max!==undefined&&t.max>0&&<progress value={Math.max(0,Math.min(t.amount,t.max))} max={t.max} aria-label={t.label}/>}</div>{t.good!==undefined&&<span className={t.good?'adventure-good':'adventure-retry'}>{t.good?'✓':'·'}</span>}</article>)}</div>;
}
function Room({spec,index,level,setIndex}:{spec:Adventure;index:number;level:Level;setIndex:(x:number)=>void}){
 const {envelope,storageStatus,saveAdventure,setLastVisitedRoute}=useProgress();
 const key=recordKey(spec.id,index),draft=envelope.adventureDrafts?.[key]??defaultRecord(level);
 const [hint,setHint]=useState(0),[reset,setReset]=useState(false),[show3D,setShow3D]=useState(false),[notice,setNotice]=useState('');
 const data=draft.tested?level.run(draft.tested):null;
 const current=Boolean(draft.tested?.every((n,i)=>n===draft.values[i]));
 const feedback=data&&current&&!spec.creative?data.passed:null;
 const change=(i:number,n:number)=>{const values=[...draft.values];values[i]=n;saveAdventure(key,{...draft,values,saved:false});setNotice('');gameSound(envelope.preferences.audioEnabled,'move');};
 const set=(patch:Partial<FieldRecord>)=>{saveAdventure(key,{...draft,...patch});setNotice('');};
 const run=()=>{const outcome=level.run(draft.values),passed=!spec.creative&&outcome.passed;set({tested:[...draft.values],cleared:draft.cleared||passed,passedTest:passed?[...draft.values]:draft.passedTest,saved:false});setLastVisitedRoute('/explore/'+spec.id+'?level='+(index+1));gameSound(envelope.preferences.audioEnabled,passed?'success':spec.creative?'save':'retry');};
 const ask=()=>{setHint(h=>h===0?1:0);gameSound(envelope.preferences.audioEnabled,'hint');};
 const local=storageStatus==='ready'&&!envelope.guestMode;
 return <div className="adventure-room stack-md" data-grade={spec.grade} style={{'--adventure-accent':spec.colour} as CSSProperties}>
  <div className="arcade-top no-print"><Link className="btn btn-secondary" to={'/explore/grade/'+spec.grade}><ArrowLeft size={18}/> Adventures</Link><SoundToggle/></div>
  <section className="adventure-game-hero"><span className="adventure-hero-icon"><GameIcon name={spec.icon} size={48}/></span><div><h1>{spec.title}</h1><p>{spec.description}</p></div><div className="adventure-hero-grade">Grade {spec.grade}</div></section>
  {!spec.creative&&<div className="adventure-levels no-print" role="group" aria-label="Select level">{spec.levels.map((_,i)=><button className="btn" aria-pressed={index===i} onClick={()=>setIndex(i)} key={i}>{envelope.adventureDrafts?.[recordKey(spec.id,i)]?.cleared&&<CheckCircle2 size={18}/>} {variants[i]}</button>)}</div>}
 <LearningIntro id={spec.id}/>
  <section className="adventure-workbench">
   <GameCoach title={level.title} instruction={level.goal} feedback={feedback} level={index} help={hint>0} onHelp={ask}/>
   {hint>0&&<div className="game-hint"><Lightbulb size={20}/><div><strong>Hint {hint} of 5</strong><p>{hint===1?level.hint:hint===2?level.run(draft.values).detail:hint===3?`Start by checking “${level.controls[0]!.label}”. Compare the next control with the goal.`:hint===4?`One possible starting choice is ${level.controls[0]!.options[level.example[0]!]}. Test it and compare the result.`:spec.creative?'Try changing just one choice. Compare your old and new outcomes.':`One possible working setup: ${level.controls.map((c,i)=>c.label+': '+c.options[level.example[i]!]).join('; ')}. Try a fresh level afterwards.`}</p></div><button className="btn btn-secondary" disabled={hint===3&&!draft.tested&&!spec.creative} onClick={()=>setHint(h=>h===5?1:h+1)}>{hint===5?'Back to first hint':hint===3&&!draft.tested&&!spec.creative?'Test a setup first':'More help'}</button></div>}
   {level.context&&level.scene==='playground'&&<p className="adventure-context">{level.context}</p>}
   <label className="adventure-predict no-print">Predict before you test<select aria-label="My prediction" className="select-input" value={draft.prediction} onChange={e=>set({prediction:Number(e.target.value),saved:false})}>{predictions.map((s,i)=><option value={i} key={i}>{s}</option>)}</select></label>
   <div className="adventure-board">
    <div className="adventure-view"><div className="adventure-live-scene"><AdventureScene spec={spec} level={level} values={draft.values} index={index}/></div><div className="adventure-print-only"><p>{draft.tested?'Last tested setup':'Current untested setup'}</p><AdventureScene spec={spec} level={level} values={draft.tested??draft.values} index={index}/></div>{['pottery','sky'].includes(level.scene)&&<><button type="button" className="btn btn-secondary no-print" aria-expanded={show3D} onClick={()=>setShow3D(x=>!x)}><Box size={20}/>{show3D?'Close 3D view':'Explore in 3D'}</button>{show3D&&<Suspense fallback={<p role="status">Opening model…</p>}><Adventure3D scene={level.scene} values={draft.values}/></Suspense>}</>}</div>
    <ControlPanel level={level} values={draft.values} onChange={change}/>
   </div>
   <div className="adventure-actions no-print"><button className="btn btn-secondary" onClick={()=>setReset(!reset)} aria-expanded={reset}><RotateCcw size={18}/> Reset setup</button><button className="btn btn-primary adventure-run" onClick={run}><FlaskConical size={21}/> {spec.creative?'Test my design':'Test my setup'}<GameCelebration on={feedback===true}/></button></div>
   {reset&&<div className="studio-reset"><p>Reset this setup? Your cleared level stays in your passport.</p><button className="btn btn-secondary" onClick={()=>setReset(false)}>Keep working</button><button className="btn btn-primary" onClick={()=>{set({...defaultRecord(level),cleared:draft.cleared,passedTest:draft.passedTest});setReset(false);}}>Reset this setup</button></div>}
   {data&&<div className="adventure-test stack-sm" data-passed={feedback===true} role="status"><h3>{current?spec.creative?'Your test':data.passed?'Level cleared':'Try another setup':'Last test · setup changed'}</h3><p>{data.message}</p><Metrics data={data}/><small>{data.detail}</small>{current&&data.passed&&!spec.creative&&index<2&&<button className="btn btn-primary no-print" onClick={()=>setIndex(index+1)}>Next level <ArrowRight size={18}/></button>}</div>}
  </section>
  {feedback===false&&<LearningRetry hint={level.hint}/>}{((data&&current)||envelope.learningAnswers?.[spec.id]!==undefined)&&<LearningRecap id={spec.id}/>}
  <section className="adventure-notes card stack-md"><div className="meta-row"><CompanionAvatar companionId="nila" expression="thinking" size={58} decorative/><div><h2>My field notes</h2><p>Predict, test, observe and improve.</p></div></div>
   <div className="adventure-notes-grid"><div><strong>My prediction</strong><p>{predictions[draft.prediction]}</p></div><div><label className="no-print">What I noticed<select aria-label="What I noticed" className="select-input" value={draft.reflection} onChange={e=>set({reflection:Number(e.target.value),saved:false})}>{reflections.map((s,i)=><option value={i} key={i}>{s}</option>)}</select></label><div className="adventure-print-only"><strong>What I noticed</strong><p>{reflections[draft.reflection]}</p></div></div></div>
   {data&&<div className="adventure-note-record"><h3>Last experiment record</h3><dl>{level.controls.map((c,i)=><div key={i}><dt>{c.label}</dt><dd>{c.options[draft.tested![i]!]}</dd></div>)}</dl><p>{data.tiles.map(t=>t.label+': '+t.value).join(' · ')}</p></div>}
   <div className="meta-row no-print"><button className="btn btn-secondary" onClick={()=>window.print()}><Printer size={18}/> Print notes</button><button className="btn btn-primary" disabled={!current||draft.prediction===0||draft.reflection===0} onClick={()=>{set({saved:true});setNotice('Field notes saved.');gameSound(envelope.preferences.audioEnabled,'save');}}><Save size={19}/> Save field notes</button></div>
   <p role="status" className="adventure-save-status">{notice|| (draft.saved?'Field notes saved.':current?'Choose a prediction and observation to save your notes.':'Run your current setup before saving notes.')} {local?'On this device.':'This session only.'}</p>
  </section>
  <section className="studio-reflection"><CompanionAvatar companionId="binni" size={60} decorative/><div><h2>Explore away from the screen</h2><p>{spec.offline}</p><small>Teacher review of field notes and offline exploration is separate from game progress.</small></div><Link className="btn btn-secondary no-print" to="/portfolio">My work</Link></section>
 </div>;
}
function Player({spec}:{spec:Adventure}){const [params,setParams]=useSearchParams();const query=Number(params.get("level")??1);const index=Number.isInteger(query)&&query>=1&&query<=spec.levels.length?query-1:0;const setIndex=(i:number)=>setParams({level:String(i+1)});return <Room key={spec.id+':'+index} spec={spec} level={spec.levels[index]!} index={index} setIndex={setIndex}/>;}
export function AdventurePage(){const {adventureId,grade}=useParams();if(!adventureId)return <Gallery key={grade??'all'} grade={grade}/>;const spec=getAdventure(adventureId);return spec?<Player key={spec.id} spec={spec}/>:<NotFoundPage title="Adventure not found"/>;}
