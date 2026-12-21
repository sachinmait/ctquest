import {LearningIntro,LearningRecap,LearningRetry} from '@/features/learning/LearningGuide';
import { ArrowLeft, ArrowRight, BookOpen, CheckCircle2, Flag, HelpCircle, Play, Star } from 'lucide-react';
import { useEffect,useState } from 'react';
import { Link } from 'react-router-dom';
import { GRADE_WORLD_META } from '@/features/curriculum/curriculum';
import { useProgress } from '@/features/progress/ProgressContext';
import { CompanionAvatar } from '@/features/companions/CompanionAvatar';
import { GameCoach, GameCelebration, SoundToggle } from '@/features/arcade/delight/GameDelight';
import { gameSound } from '@/features/audio/gameSounds';
import { GameIcon } from '@/features/arcade/GameIcon';
import { ExpansionBoard } from '@/features/arcade/expansion/ExpansionBoard';
import { initial,solved,type ExpansionGame } from '@/features/arcade/expansion/types';
import type { MissionContext } from '@/features/curriculum/types';
import { isActiveMission } from '@/features/arcade/release';
export function ExpansionGamePage({game,context}:{game:ExpansionGame;context:MissionContext}){
 const {envelope,completeGameLevel,setLastVisitedRoute,storageStatus}=useProgress();
 const finished=envelope.arcadeProgress?.[game.id]??[];
 const [index,setIndex]=useState(()=>Math.max(0,[1,2,3].findIndex(n=>!finished.includes(n))));
 const puzzle=game.levels[index]!;
 const [values,setValues]=useState(()=>initial(puzzle));
 const [feedback,setFeedback]=useState<boolean|null>(null);
 const [hint,setHint]=useState(false);
 const art=GRADE_WORLD_META[context.grade.grade];
 useEffect(()=>setLastVisitedRoute(`/play/${game.id}`),[game.id,setLastVisitedRoute]);
 function chooseLevel(n:number){gameSound(envelope.preferences.audioEnabled,'start');setIndex(n);setValues(initial(game.levels[n]!));setFeedback(null);setHint(false);}
 function reset(){setValues(initial(puzzle));setFeedback(null);}
 function update(i:number,n:number){gameSound(envelope.preferences.audioEnabled,'move');setValues(v=>v.map((x,j)=>j===i?n:x));setFeedback(null);}
 function check(){const pass=solved(puzzle,values);setFeedback(pass);gameSound(envelope.preferences.audioEnabled,pass?'success':'retry');if(pass)completeGameLevel(game.id,index+1);}
 function toggleHelp(){if(!hint)gameSound(envelope.preferences.audioEnabled,'hint');setHint(x=>!x);}
 const next=context.nextMissionId&&isActiveMission(context.nextMissionId)?context.nextMissionId:null;
 return <div className="arcade-page xp-page stack-md" data-grade={context.grade.grade}>
 <div className="arcade-top"><Link className="btn btn-secondary" to={`/grade/${context.grade.grade}/unit/${context.unit.id}`}><ArrowLeft size={18}/> Games</Link><Link className="btn btn-secondary" to={`/mission/${game.missionId}`}><BookOpen size={18}/> Learning notebook</Link></div>
 <section className="game-hero" style={{backgroundImage:`linear-gradient(90deg, var(--world-dark) 0%, var(--world-dark) 36%, transparent 100%), url("${art.coverSrc}")`}}>
 <div className="game-hero-icon"><GameIcon name={game.icon} size={50}/></div><div><h1>{game.title}</h1><p>{game.subtitle}</p></div><div className="game-hero-stars" role="img" aria-label={`${finished.length} of 3 levels cleared`}>{[1,2,3].map(n=><Star key={n} fill={finished.includes(n)?'#ffdb75':'none'} color="#ffdb75" size={26} aria-hidden="true"/>)}</div></section>
 <nav className="arcade-levels" aria-label="Game levels">{game.levels.map((l,i)=><button key={i} className={`arcade-level ${index===i?'current':''}`} aria-current={index===i?'step':undefined} type="button" onClick={()=>chooseLevel(i)}><span className="level-number">{finished.includes(i+1)?<CheckCircle2 size={23}/>:i+1}</span><span><strong>{['Discover','Practice','Challenge'][i]}</strong><small>{l.title}</small></span></button>)}</nav>
 <LearningIntro id={game.id}/>
 <section className="game-room" aria-label={puzzle.title}>
 <GameCoach title={puzzle.title} instruction={puzzle.instruction} feedback={feedback} level={index} help={hint} onHelp={toggleHelp}/>
 <div className="game-board" data-result={feedback===null?undefined:feedback?'win':'try'}><ExpansionBoard puzzle={puzzle} values={values} update={update} reset={reset}/></div>
 <div className="game-toolbar"><SoundToggle/><button className="btn btn-secondary" type="button" aria-expanded={hint} onClick={toggleHelp}><HelpCircle size={20}/> Hint</button><button className="btn btn-primary game-check" type="button" onClick={check}><Play size={20} fill="currentColor"/> Run & check</button></div>
 {hint&&<div className="game-hint"><CompanionAvatar companionId="kiko" size={44} decorative/><p><strong>Kiko:</strong> {puzzle.hint}</p></div>}
 {feedback!==null&&<div className={`game-feedback ${feedback?'win':'try-again'}`} role="status" aria-live="polite"><CompanionAvatar companionId={feedback?'nila':'kiko'} size={62} decorative/><div><GameCelebration on={feedback}/><strong>{feedback?'Level cleared!':'Try another way'}</strong><p>{feedback?puzzle.success:puzzle.feedback}</p></div>{feedback&&(index<2?<button type="button" className="btn btn-primary" onClick={()=>chooseLevel(index+1)}>Next level <ArrowRight size={18}/></button>:next?<Link className="btn btn-primary" to={`/play/${next}`}>Next game <ArrowRight size={18}/></Link>:<Link className="btn btn-primary" to={`/grade/${context.grade.grade}`}>Back to world <Flag size={18}/></Link>)}</div>}
 {feedback===false&&<LearningRetry hint={puzzle.hint}/>}{(feedback===true||finished.length>0||envelope.learningAnswers?.[game.id]!==undefined)&&<LearningRecap id={game.id}/>}
 </section>
 <div className="arcade-notebook"><BookOpen size={26}/><div><h2>Keep exploring</h2><p>Try the other game or open your notebook for the full activity.</p></div><Link to={`/play/${game.missionId}`} className="btn btn-secondary">Other game <ArrowRight size={18}/></Link><Link to={`/studio/${context.unit.id}`} className="btn btn-secondary">Make something</Link><Link to={`/mission/${game.missionId}`} className="btn btn-secondary">Open notebook</Link></div>
 <small className="save-note">{storageStatus==='ready'&&!envelope.guestMode?'Game levels saved on this device.':'Game levels kept for this session.'} Game levels do not replace worksheets or teacher review.</small>
 </div>;
}
