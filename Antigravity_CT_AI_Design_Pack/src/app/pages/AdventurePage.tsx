import {SpatialStage} from '@/features/spatial/SpatialStage';
import {environmentModel,environmentAction} from '@/features/spatial/environment';
import {TECH_GAMES,STATIONS} from '@/features/futuretech/content';
import {TWAU_CHAPTERS} from '@/features/expedition/content';
import {LearningIntro,LearningRecap,LearningRetry} from '@/features/learning/LearningGuide';
import {lazy,Suspense,useState,type CSSProperties} from 'react';
import {Link,useParams,useSearchParams,useLocation} from 'react-router-dom';
import {ArrowLeft,ArrowRight,CheckCircle2,FlaskConical,Lightbulb,RotateCcw,BookOpen} from 'lucide-react';
import {ADVENTURES,CHALLENGES,SANDBOXES,defaultRecord,getAdventure,levelCount,recordKey,type FieldRecord} from '@/features/adventures/catalog';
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
const TECH_ART:Record<string,[string,string,string]>={
 'tech-5-ai-or-automatic':['clock','robot','brain'],'tech-5-human-robot':['person','heart','robot'],
 'tech-5-smart-helpers':['camera','eye','speech'],'tech-5-teach-a-helper':['camera','lightbulb','check'],
 'tech-5-data-snap':['number','database','book'],'tech-5-chart-corner':['square','grid','number'],
 'tech-5-tidy-data':['book','search','check'],'tech-5-survey-studio':['speech','pencil','grid'],
 'tech-5-pattern-robot':['triangle','grid','circle'],'tech-5-train-robot':['circle','robot','repeat'],
 'tech-5-word-counter':['book','speech','pencil'],'tech-5-fair-examples':['circle','scale','triangle'],
 'tech-5-private-by-design':['key','lock','shield'],'tech-5-trail-tracker':['mail','share','copy'],
 'tech-5-check-the-claim':['book','search','check'],'tech-5-kind-ai':['heart','shield','person']
};
function TechPreview({spec}:{spec:Adventure}){
 const icons=TECH_ART[spec.id]??['circle',spec.icon,'star'];
 return <div className="tech-cover" aria-hidden="true"><div className="tech-orbit"/>{icons.map((icon,i)=><div key={i} className={'tech-cover-token tech-token-'+i}><GameIcon name={icon} size={i===1?48:30}/></div>)}</div>;
}
function Card({spec}:{spec:Adventure}){
 const {envelope}=useProgress(),drafts=envelope.adventureDrafts;
 const done=levelCount(drafts,spec.id),saved=drafts?.[recordKey(spec.id,0)]?.saved;
 const previews:Record<string,number>={'challenge-3-garden':2,'challenge-3-library':1,'challenge-3-fair':1,'challenge-4-water':1,'challenge-4-market':1,'challenge-4-habitat':1,'challenge-5-river':1,'challenge-5-energy':2,'challenge-5-weave':1};
 const preview=spec.levels[previews[spec.id]??0]!;
 return <Link to={'/explore/'+spec.id} className="adventure-card" style={{'--adventure-accent':spec.colour} as CSSProperties} data-adventure={spec.id}>
  <div className="adventure-card-art">{spec.tech?<TechPreview spec={spec}/>:<div className="adventure-card-preview" aria-hidden="true"><AdventureScene spec={spec} level={preview} values={spec.creative?preview.example:preview.initial} compact/></div>}<div className="adventure-card-icon"><GameIcon name={spec.icon} size={30}/></div><span className="adventure-card-label">{spec.creative?'Sandbox':spec.challenge?'3-stage mission':spec.tech?'3 levels':'Chapter '+spec.chapter}</span>{(done===3||saved)&&<CheckCircle2 className="adventure-card-check" size={28}/>}</div>
  <div className="adventure-card-body"><h3>{spec.title}</h3><p>{spec.description}</p><small>{spec.creative?saved?'Design saved':'Build freely':done+' of 3 levels cleared'}</small>{!spec.creative&&<progress max={3} value={done} aria-label={spec.title+' progress'}/>}<strong>{spec.creative?'Create':spec.tech?'Play':'Explore'} <ArrowRight size={18}/></strong></div>
 </Link>;
}
function Gallery({grade,challenge=false}:{grade?:string;challenge?:boolean}){
 const [params,setParams]=useSearchParams();const initial=grade??params.get('grade');const [filter,setFilter]=useState(initial==='3'||initial==='4'||initial==='5'?initial:'3');const [chapter,setChapter]=useState('all');
 const {envelope}=useProgress(),ideas=(challenge?CHALLENGES:ADVENTURES).filter(a=>String(a.grade)===filter);
 const done=ideas.filter(a=>levelCount(envelope.adventureDrafts,a.id)===3).length;
 return <div className="adventure-gallery stack-lg">
  <section className="adventure-welcome" style={{backgroundImage:`linear-gradient(90deg,#123e42 0%,#123e42 40%,#123e4270 75%,transparent),url("${GRADE_WORLD_META[filter==='5'?5:filter==='3'?3:4].coverSrc}")`}}><div><h1>{challenge?"Challenge World":"Explore our world"}</h1><p>{challenge?"Three-stage real-world missions. Use Maths, TWAU and CT together.":"Visit a village, try an experiment or design something new."}</p><div className="adventure-tabs" role="group" aria-label="Choose grade">{['3','4','5'].map(g=><button className="btn" key={g} aria-pressed={g===filter} onClick={()=>{setFilter(g);setChapter('all');if(challenge)setParams({grade:g});}}>Grade {g}</button>)}</div></div><CompanionAvatar companionId="tara" size={118} expression="explaining" decorative/></section>
  <section className="stack-md"><div className="mission-heading-row"><div><h2>Grade {filter} {challenge?"missions":"adventures"}</h2><p>{done} of {ideas.length} {challenge?"missions":"adventures"} cleared</p></div><Link to="/portfolio" className="btn btn-secondary">My discoveries <BookOpen size={18}/></Link></div>{!challenge&&filter==='5'&&<label className="exp-chapter-filter">Find a chapter <select className="select-input" value={chapter} onChange={e=>setChapter(e.target.value)}><option value="all">All chapters</option>{TWAU_CHAPTERS.map((name,i)=><option key={i} value={i+1}>{i+1}. {name}</option>)}</select></label>}<div className="adventure-grid">{ideas.filter(a=>challenge||filter!=='5'||chapter==='all'||String(a.chapter)===chapter).map(a=><Card spec={a} key={a.id}/>)}</div></section>
  {(!challenge&&filter!=='5')&&<section className="stack-md"><h2>Open studios</h2><p>Build, test, compare and save your own design.</p><div className="adventure-grid">{SANDBOXES.filter(s=>String(s.grade)===filter).map(a=><Card spec={a} key={a.id}/>)}</div></section>}
  <Link className="btn btn-secondary" to={challenge?"/explore":"/explore/challenges"}>{challenge?"Back to Explore":"Try Challenge World"} <ArrowRight size={18}/></Link>
 </div>;
}
function ControlPanel({level,values,onChange}:{level:Level;values:number[];onChange:(i:number,n:number)=>void}){
 return <div className="adventure-controls">{level.controls.map((c,i)=><fieldset className="adventure-control" key={i}><legend><GameIcon name={c.icon} size={23}/>{c.label}</legend>{c.options.length>6?<select className="select-input adventure-select" aria-label={c.label} data-control={i} value={values[i]} onChange={e=>onChange(i,Number(e.target.value))}>{c.options.map((s,j)=><option key={j} value={j}>{s}</option>)}</select>:<div className="adventure-options">{c.options.map((s,j)=><button className="adventure-option" key={j} data-control={i} data-option={j} aria-pressed={values[i]===j} onClick={()=>onChange(i,j)}>{s}</button>)}</div>}</fieldset>)}</div>;
}
function Metrics({data}:{data:Result}){
 return <div className="adventure-results">{data.tiles.map((t,i)=><article key={i} className="adventure-result"><GameIcon name={t.icon} size={30}/><div><small>{t.label}</small><strong>{t.value}</strong>{t.amount!==undefined&&t.max!==undefined&&t.max>0&&<progress value={Math.max(0,Math.min(t.amount,t.max))} max={t.max} aria-label={t.label}/>}</div>{t.good!==undefined&&<span className={t.good?'adventure-good':'adventure-retry'}>{t.good?'✓':'·'}</span>}</article>)}</div>;
}
export function Room({spec,index,level,setIndex}:{spec:Adventure;index:number;level:Level;setIndex:(x:number)=>void}){
 const {envelope,storageStatus,saveAdventure,setLastVisitedRoute}=useProgress();
 const key=recordKey(spec.id,index),draft=envelope.adventureDrafts?.[key]??defaultRecord(level);
 const [hint,setHint]=useState(0),[reset,setReset]=useState(false),[spatial,setSpatial]=useState(true);
 const environment=environmentModel(level,draft.values,index);
 const data=draft.tested?level.run(draft.tested):null;
 const current=Boolean(draft.tested?.every((n,i)=>n===draft.values[i]));
 const feedback=data&&current&&!spec.creative?data.passed:null;
 const change=(i:number,n:number)=>{const values=[...draft.values];values[i]=n;saveAdventure(key,{...draft,values,saved:false});gameSound(envelope.preferences.audioEnabled,'move');};
 const set=(patch:Partial<FieldRecord>)=>{saveAdventure(key,{...draft,...patch});};
 const run=()=>{const outcome=level.run(draft.values),passed=!spec.creative&&outcome.passed;set({tested:[...draft.values],cleared:draft.cleared||passed,passedTest:passed?[...draft.values]:draft.passedTest,saved:spec.creative||Boolean(draft.saved&&current)});setLastVisitedRoute('/explore/'+spec.id+'?level='+(index+1));gameSound(envelope.preferences.audioEnabled,passed?'success':spec.creative?'save':'retry');};
 const ask=()=>{setHint(h=>h===0?1:0);gameSound(envelope.preferences.audioEnabled,'hint');};
 const local=storageStatus==='ready'&&!envelope.guestMode;
 return <div className={"adventure-room stack-md"+(level.model?" expedition-room":"")} data-grade={spec.grade} style={{'--adventure-accent':spec.colour} as CSSProperties}>
  <div className="arcade-top no-print"><Link className="btn btn-secondary" to={'/learning-path?grade='+spec.grade+'&world='+(spec.tech?'tech':spec.challenge?'challenges':'twau')}><ArrowLeft size={18}/> {spec.tech?"Future Tech Lab":spec.challenge?"Challenge World":"Adventures"}</Link><SoundToggle/></div>
  <section className="adventure-game-hero"><span className="adventure-hero-icon"><GameIcon name={spec.icon} size={48}/></span><div><h1>{spec.title}</h1><p>{spec.description}</p></div><div className="adventure-hero-grade">Grade {spec.grade}</div></section>
  {!spec.creative&&<div className="adventure-levels no-print" role="group" aria-label="Select level">{spec.levels.map((_,i)=><button className="btn" aria-pressed={index===i} onClick={()=>setIndex(i)} key={i}>{envelope.adventureDrafts?.[recordKey(spec.id,i)]?.cleared&&<CheckCircle2 size={18}/>} {spec.challenge?["Survey","Plan","Create & test"][i]:variants[i]}</button>)}</div>}
 {spec.challenge&&<div className="expedition-mission-status"><strong>{levelCount(envelope.adventureDrafts,spec.id)}/3 stages cleared</strong><progress max={3} value={levelCount(envelope.adventureDrafts,spec.id)} aria-label="Mission progress"/>{levelCount(envelope.adventureDrafts,spec.id)===3&&<span>Mission complete! Compare your three plans in My work.</span>}</div>}
 <LearningIntro id={spec.id}/>
  <section className="adventure-workbench">
   <GameCoach title={level.title} instruction={level.goal} feedback={feedback} level={index} help={hint>0} onHelp={ask}/>
   {hint>0&&<div className="game-hint"><Lightbulb size={20}/><div><strong>Hint {hint} of 5</strong><p>{hint===1?level.hint:hint===2?level.run(draft.values).detail:hint===3?`Start by checking “${level.controls[0]!.label}”. Compare the next control with the goal.`:hint===4?`One possible starting choice is ${level.controls[0]!.options[level.example[0]!]}. Test it and compare the result.`:spec.creative?'Try changing just one choice. Compare your old and new outcomes.':`One possible working setup: ${level.controls.map((c,i)=>c.label+': '+c.options[level.example[i]!]).join('; ')}. Try a fresh level afterwards.`}</p></div><button className="btn btn-secondary" disabled={hint===3&&!draft.tested&&!spec.creative} onClick={()=>setHint(h=>h===5?1:h+1)}>{hint===5?'Back to first hint':hint===3&&!draft.tested&&!spec.creative?'Test a setup first':'More help'}</button></div>}
   {level.context&&level.scene==='playground'&&<p className="adventure-context">{level.context}</p>}
   <div className={"adventure-board"+(level.model?.kind==='train'?' tech-train-board':'')}>
    <div className="adventure-view"><div className="adventure-live-scene">{(level.scene==='pottery'||level.scene==='sky')&&typeof window!=='undefined'&&'WebGLRenderingContext' in window&&<><button className="btn btn-secondary" onClick={()=>setSpatial(v=>!v)}>{spatial?'Hide 3D model':'Show 3D model'}</button>{spatial&&<Suspense fallback={<p>Opening the 3D model…</p>}><Adventure3D scene={level.scene} values={draft.values}/></Suspense>}</>}{environment?<SpatialStage model={environment} onAction={id=>{const next=environmentAction(level,draft.values,id);if(next)change(...next);}}><AdventureScene spec={spec} level={level} values={draft.values} index={index} onChange={change}/></SpatialStage>:<AdventureScene spec={spec} level={level} values={draft.values} index={index} onChange={change}/>}</div><div className="adventure-print-only"><p>{draft.tested?'Last tested setup':'Current untested setup'}</p><AdventureScene spec={spec} level={level} values={draft.tested??draft.values} index={index}/></div></div>
    {level.model?.kind!=='train'&&<ControlPanel level={level} values={draft.values} onChange={change}/>}
   </div>
   <div className="adventure-actions no-print"><button className="btn btn-secondary" onClick={()=>setReset(!reset)} aria-expanded={reset}><RotateCcw size={18}/> Reset setup</button><button className="btn btn-primary adventure-run" onClick={run}><FlaskConical size={21}/> {spec.creative?'Test my design':level.model?.kind==='train'?'Train & test':'Test my setup'}<GameCelebration on={feedback===true}/></button></div>
   {reset&&<div className="studio-reset"><p>Reset this setup? Your cleared level stays in your passport.</p><button className="btn btn-secondary" onClick={()=>setReset(false)}>Keep working</button><button className="btn btn-primary" onClick={()=>{set({...defaultRecord(level),cleared:draft.cleared,passedTest:draft.passedTest});setReset(false);}}>Reset this setup</button></div>}
   {data&&<div className="adventure-test stack-sm" data-passed={feedback===true} role="status"><h3>{current?spec.creative?'Your test':data.passed?'Level cleared':'Try another setup':'Last test · setup changed'}</h3><p>{data.message}</p><Metrics data={data}/><small>{data.detail}</small>{current&&data.passed&&!spec.creative&&index<2&&<button className="btn btn-primary no-print" onClick={()=>setIndex(index+1)}>Next level <ArrowRight size={18}/></button>}</div>}
  </section>
  {feedback===false&&<LearningRetry hint={level.hint}/>}{(data&&current&&(spec.creative||data.passed))&&<LearningRecap id={spec.id}/>}
  {data&&<p className="save-note" role="status">{spec.creative?'Design tested and kept.':'Your test is kept.'} {local?'On this device.':'This session only.'} <Link to="/portfolio">My discoveries</Link></p>}

 </div>;
}
function Player({spec}:{spec:Adventure}){const [params,setParams]=useSearchParams();const query=Number(params.get("level")??1);const index=Number.isInteger(query)&&query>=1&&query<=spec.levels.length?query-1:0;const setIndex=(i:number)=>setParams({level:String(i+1)});return <Room key={spec.id+':'+index} spec={spec} level={spec.levels[index]!} index={index} setIndex={setIndex}/>;}
export function AdventurePage(){const {adventureId,grade}=useParams();const {pathname}=useLocation();if(pathname==='/future-tech/grade/5')return <TechGallery/>;if(!adventureId)return <Gallery key={pathname} grade={grade} challenge={pathname==='/explore/challenges'}/>;const spec=getAdventure(adventureId);return spec?<Player key={spec.id} spec={spec}/>:<NotFoundPage title="Adventure not found"/>;}

function TechGallery(){
 const {envelope}=useProgress();
 const [params,setParams]=useSearchParams();
 const station=params.get('station')??'all';
 const done=TECH_GAMES.filter(g=>levelCount(envelope.adventureDrafts,g.id)===3).length;
 const next=TECH_GAMES.find(g=>levelCount(envelope.adventureDrafts,g.id)<3);
 return <div className="adventure-gallery future-tech-gallery stack-lg" data-grade={5}>
  <section className="adventure-welcome tech-welcome" style={{backgroundImage:`linear-gradient(90deg,#3e2869 0%,#3e2869 45%,#3e286970 80%,transparent),url("${GRADE_WORLD_META[5].coverSrc}")`}}>
   <div><h1>Grade 5 Future Tech Lab</h1><p>Can a computer learn? Let's find out together.</p><div className="meta-row"><span>{done} of {TECH_GAMES.length} games cleared</span>{next&&<Link className="btn btn-primary" to={'/explore/'+next.id}> {done?'Next game':'Start exploring'} <ArrowRight size={18}/></Link>}</div></div><CompanionAvatar companionId="tara" expression="explaining" size={112} decorative/>
  </section>
  <nav className="tech-station-nav" aria-label="Future Tech stations"><button className="btn btn-secondary" aria-pressed={station==='all'} onClick={()=>setParams({})}>All games</button>{STATIONS.map((name,i)=><button className="btn btn-secondary" aria-pressed={station===String(i+1)} key={name} onClick={()=>setParams({station:String(i+1)})}><GameIcon name={['robot','database','grid','shield'][i]!} size={23}/>{name}</button>)}</nav>
  {STATIONS.map((name,i)=>((station==='all'||station===String(i+1)||!['1','2','3','4'].includes(station))&&<section key={name} className="stack-md"><div className="mission-heading-row"><div><h2>{name}</h2><p>{['Get to know clever tools and how they work.','Collect, sort and compare small sets of data.','Spot clues, teach a model and test your ideas.','Protect information, check facts and use AI kindly.'][i]}</p></div><span className="pill pill-world">{TECH_GAMES.filter(g=>g.chapter===i+1&&levelCount(envelope.adventureDrafts,g.id)===3).length}/4 cleared</span></div><div className="adventure-grid tech-grid">{TECH_GAMES.filter(g=>g.chapter===i+1).map(g=><Card spec={g} key={g.id}/>)}</div></section>))}
  <div className="meta-row"><Link className="btn btn-secondary" to="/maths/grade/5">Maths Quest</Link><Link className="btn btn-secondary" to="/explore/grade/5">Explore TWAU</Link><Link className="btn btn-secondary" to="/explore/challenges?grade=5">Challenge World</Link><Link className="btn btn-secondary" to="/portfolio"><BookOpen size={18}/> My discoveries</Link></div>
 </div>;
}
