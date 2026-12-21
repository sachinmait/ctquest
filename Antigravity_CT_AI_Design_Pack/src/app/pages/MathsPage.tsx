import {GameArtwork} from '@/features/universe/GameArtwork';
import {useState,useEffect} from 'react';
import {Link,useParams,useSearchParams} from 'react-router-dom';
import {ArrowLeft,ArrowRight,Calculator,CheckCircle2,Grid3x3,Shapes,Route,Layers,ChartColumn,Compass,RotateCcw,Lightbulb,Hash,Scale,Clock,Flag,BookOpen} from 'lucide-react';
import {useProgress} from '@/features/progress/ProgressContext';
import {GameCoach,GameCelebration,SoundToggle} from '@/features/arcade/delight/GameDelight';
import {gameSound} from '@/features/audio/gameSounds';
import {LearningIntro,LearningRecap,LearningRetry} from '@/features/learning/LearningGuide';
import {CompanionAvatar} from '@/features/companions/CompanionAvatar';
import {MathBoard} from '@/features/maths/MathBoard';
import {MathsWorldPicker} from '@/features/maths/MathsWorlds';
import {getMathGame,mathGamesForGrade,isMathGrade,chapterLabel,howTo} from '@/features/maths/catalog';
import {CHAPTERS,type MathGame,type MathGrade} from '@/features/maths/types';
import {blank,solved,type Attempt,type Challenge} from '@/features/maths/engine';
import {NotFoundPage} from './NotFoundPage';
function ChallengeIcon({c}:{c:Challenge}){
 const Icon=c.kind==='paint'?Grid3x3:c.kind==='path'?Route:c.kind==='pour'?Scale:c.kind==='pairs'?Shapes:({code:Hash,sequence:Layers,cubes:Shapes,net:Shapes,fraction:Calculator,measure:Scale,chart:ChartColumn,clock:Clock,compass:Compass,table:ChartColumn,tokens:Hash,shape:Shapes}[c.visual.kind]??Calculator);
 return <Icon size={32} aria-hidden="true"/>;
}
export function MathsPage(){
 const {grade,gameId}=useParams();
 if(gameId){const game=getMathGame(gameId);return game?<MathsPlayer key={game.id} game={game}/>:<NotFoundPage title="Quest not found"/>;}
 if(grade){const n=Number(grade);return isMathGrade(n)?<MathsGallery key={grade} grade={n}/>:<NotFoundPage title="Maths world not found"/>;}
 return <div className="stack-lg"><section className="maths-header"><div><h1>Maths Quest</h1><p>Play with numbers, shapes and clever rules.</p></div><CompanionAvatar companionId="tara" size={82} decorative/></section><MathsWorldPicker/><Link to="/" className="btn btn-secondary"><ArrowLeft size={18}/> All worlds</Link></div>;
}
function MathsGallery({grade}:{grade:MathGrade}){
 const {envelope}=useProgress();const [chapter,setChapter]=useState(0);const games=mathGamesForGrade(grade);const done=games.filter(g=>envelope.mathProgress?.[g.id]?.length===3).length;
 const next=games.find(g=>(envelope.mathProgress?.[g.id]?.length??0)<3);
 return <div className="stack-lg" data-grade={grade}><nav className="breadcrumbs" aria-label="Breadcrumb"><Link to="/">All worlds</Link> / <Link to="/maths">Maths Quest</Link> / Grade {grade}</nav><section className="maths-header"><div className="stack-sm"><h1>Grade {grade} Maths Quest</h1><p>{done} of {games.length} games cleared</p>{next&&<Link className="btn btn-primary" to={'/maths/play/'+next.id}>Play next quest <ArrowRight size={18}/></Link>}</div><CompanionAvatar companionId="binni" size={84} decorative/></section>
 <div className="meta-row"><Link className="btn btn-secondary" to={"/explore/grade/"+grade}>Explore TWAU <ArrowRight size={18}/></Link><Link className="btn btn-secondary" to="/explore/challenges">Challenge World <ArrowRight size={18}/></Link></div>
 <label>Find a chapter <select className="select-input" value={chapter} onChange={e=>setChapter(Number(e.target.value))}><option value={0}>All chapters</option>{CHAPTERS[grade].map((name,i)=><option value={i+1} key={name}>{i+1}. {name}</option>)}</select></label>
 {CHAPTERS[grade].map((name,i)=>(chapter===0||chapter===i+1)&&<section className="maths-chapter" key={name}><div className="maths-chapter-heading"><span className="chapter-number">{i+1}</span><h2>{name}</h2></div><div className="maths-chapter-grid">{games.filter(g=>g.chapter===i+1).map(g=>{
 const cleared=envelope.mathProgress?.[g.id]?.length??0;
 return <Link className="maths-game-card" key={g.id} to={'/maths/play/'+g.id}><GameArtwork id={g.id}/><div><h3>{g.title}</h3><p>{g.discover}</p><span className="maths-card-meta">{cleared}/3 levels {cleared===3?<CheckCircle2 size={20}/>:<ArrowRight size={20}/>}</span></div></Link>;
 })}</div></section>)}</div>;
}
function MathsPlayer({game}:{game:MathGame}){
 const {envelope,setLastVisitedRoute}=useProgress();const [params,setParams]=useSearchParams();
 const completed=envelope.mathProgress?.[game.id]??[];const requested=Number(params.get('level'));const [initial]=useState(()=>Math.max(0,[1,2,3].findIndex(x=>!completed.includes(x))));const index=Number.isInteger(requested)&&requested>=1&&requested<=3?requested-1:initial;
 useEffect(()=>{setLastVisitedRoute('/maths/play/'+game.id+'?level='+(index+1));},[game.id,index,setLastVisitedRoute]);
 return <div className="stack-lg maths-player" data-grade={game.grade}><div className="arcade-top"><Link className="btn btn-secondary" to={'/maths/grade/'+game.grade}><ArrowLeft size={18}/> Grade {game.grade} Maths</Link><SoundToggle/></div><section className="maths-header"><div><h1>{game.title}</h1><p>{chapterLabel(game.grade,game.chapter)} · {completed.length}/3 levels cleared</p></div><ChallengeIcon c={game.levels[index]!}/></section>
 <LearningIntro id={game.id} compact/><div className="meta-row" role="group" aria-label="Choose level">{game.levels.map((_,i)=><button key={i} type="button" className="btn btn-secondary" aria-pressed={i===index} onClick={()=>setParams({level:String(i+1)})}>{completed.includes(i+1)?<CheckCircle2 size={18}/>:<Flag size={18}/>} Level {i+1}</button>)}</div>
 <MathsRound key={game.id+'-'+index} game={game} index={index} onNext={()=>setParams({level:String(index+2)})}/>
 </div>;
}
function MathsRound({game,index,onNext}:{game:MathGame;index:number;onNext:()=>void}){
 const c=game.levels[index]!;const {completeMathLevel,envelope}=useProgress();
 const [a,setA]=useState<Attempt>(()=>blank(c)),[feedback,setFeedback]=useState<boolean|null>(null),[help,setHelp]=useState(false),[reset,setReset]=useState(0);
 const audio=envelope.preferences.audioEnabled;const change=(p:Partial<Attempt>)=>{setA(prev=>({...prev,...p}));setFeedback(null);gameSound(audio,'move');};
 const ask=()=>{setHelp(v=>!v);gameSound(audio,'hint');};
 const check=()=>{const ok=solved(c,a);setFeedback(ok);gameSound(audio,ok?'success':'retry');if(ok)completeMathLevel(game.id,index+1);};
 return <><section className="maths-workbench"><GameCoach title={'Challenge '+(index+1)} instruction={c.goal} feedback={feedback} level={index} help={help} onHelp={ask}/><MathBoard key={reset} c={c} a={a} change={change}/>
 <div className="game-toolbar"><button type="button" className="btn btn-secondary" onClick={ask} aria-expanded={help}><Lightbulb size={19}/> Hint</button><button type="button" className="btn btn-secondary" onClick={()=>{setA(blank(c));setFeedback(null);setHelp(false);setReset(v=>v+1);}}><RotateCcw size={19}/> Reset level</button><button className="btn btn-primary game-check" type="button" onClick={check}>Check my work <CheckCircle2 size={20}/></button></div>
 {help&&<LearningRetry hint={c.hint}/>}
 {feedback!==null&&<div className="math-feedback" data-passed={feedback} role="status"><GameCelebration on={feedback}/><div><strong>{feedback?'Level cleared!':'Not quite yet. Let’s try another way.'}</strong><p>{feedback?c.why:c.hint}</p></div>{feedback&&(index<2?<button className="btn btn-primary" onClick={onNext}>Next level <ArrowRight size={18}/></button>:<Link className="btn btn-primary" to={'/maths/grade/'+game.grade}>More quests <ArrowRight size={18}/></Link>)}</div>}
 </section>{(feedback===true||(envelope.mathProgress?.[game.id]?.length??0)>0)&&<LearningRecap id={game.id}/>}</>;
}
export function MathsTeacherPage(){
 const [grade,setGrade]=useState<MathGrade>(3);
 return <div className="stack-lg" data-grade={grade}><Link to="/teacher" className="btn btn-secondary"><ArrowLeft size={18}/> Teacher guide</Link><h1>Mathematics and computational thinking</h1><p>Original activities mapped to the chapter sequence of the CBSE 2026–27 primary CT &amp; AI handbooks. These are supplementary practice, not CBSE-approved materials or a complete measure of curriculum mastery. Integrate short play sessions with classroom and hands-on work.</p><div className="maths-teacher-links"><BookOpen size={20}/> <a href="https://cbseacademic.nic.in/ct-ai.html" target="_blank" rel="noreferrer">Official CBSE framework and handbooks</a><p>Grade 5 TWAU mapping and interdisciplinary challenges are available in the <Link to="/explore/teacher">Explore teacher guide</Link>.</p></div><label>Choose grade <select className="select-input" value={grade} onChange={e=>setGrade(Number(e.target.value) as MathGrade)}>{[3,4,5].map(n=><option value={n} key={n}>Grade {n}</option>)}</select></label>{mathGamesForGrade(grade).map(g=><article key={g.id} className="card stack-sm"><small>{chapterLabel(grade,g.chapter)}</small><h2><Link to={'/maths/play/'+g.id}>{g.title}</Link></h2><p><strong>CT competency:</strong> {g.competency}</p><p><strong>Learning outcome:</strong> {g.takeaway}</p><p><strong>Hands-on connection:</strong> {g.connection}</p><details><summary>Challenge guidance and evidence</summary>{g.levels.map((c,i)=><p key={i}><strong>Level {i+1}:</strong> {c.goal} {howTo(c)} Evidence: {c.why}</p>)}<p>Ask the learner to explain their approach or demonstrate it using objects. Game checks are not human review.</p></details></article>)}</div>;
}
