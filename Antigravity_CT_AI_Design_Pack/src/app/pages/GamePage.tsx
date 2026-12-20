import {LearningIntro,LearningRecap,LearningRetry} from '@/features/learning/LearningGuide';
import { ArrowLeft, ArrowRight, BookOpen, CheckCircle2, Flag, HelpCircle, Play, RotateCcw, Star } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { getMissionById, GRADE_WORLD_META } from '@/features/curriculum/curriculum';
import { getMissionLessonConfig } from '@/data/missions/registry';
import { useProgress } from '@/features/progress/ProgressContext';
import { CompanionAvatar } from '@/features/companions/CompanionAvatar';
import { GameCoach, GameCelebration, SoundToggle } from '@/features/arcade/delight/GameDelight';
import { gameSound } from '@/features/audio/gameSounds';
import { GameBoard } from '@/features/arcade/GameBoard';
import { GameIcon } from '@/features/arcade/GameIcon';
import { getExpansionGame } from '@/features/arcade/expansion/catalog';
import { gameMissionId } from '@/features/arcade/release';
import { ExpansionGamePage } from './ExpansionGamePage';
import { getGame } from '@/features/arcade/catalog';
import { evaluate } from '@/features/arcade/engine';
import { freshAttempt, type Attempt, type Game, type Result } from '@/features/arcade/types';
import { NotFoundPage } from './NotFoundPage';
import type { MissionContext } from '@/features/curriculum/types';

function GameSession({game,context}:{game:Game;context:MissionContext}){
 const {envelope,completeGameLevel,setLastVisitedRoute,storageStatus}=useProgress();
 const finished=envelope.arcadeProgress?.[game.id]??[];
 const [index,setIndex]=useState(()=>Math.max(0,[1,2,3].findIndex(n=>!finished.includes(n))));
 const [attempt,setAttempt]=useState(freshAttempt);
 const [feedback,setFeedback]=useState<Result|null>(null);
 const [help,setHelp]=useState(false);
 const [resetKey,setResetKey]=useState(0);
 const level=game.levels[index]!;
 const cfg=getMissionLessonConfig(game.id)!;
 const art=GRADE_WORLD_META[context.grade.grade];
 useEffect(()=>setLastVisitedRoute(`/play/${game.id}`),[game.id,setLastVisitedRoute]);
 function chooseLevel(i:number){gameSound(envelope.preferences.audioEnabled,'start');setIndex(i);setAttempt(freshAttempt());setFeedback(null);setHelp(false);}
 function update(patch:Partial<Attempt>){gameSound(envelope.preferences.audioEnabled,'move');setAttempt(a=>({...a,...patch}));setFeedback(null);}
 function check(){const r=evaluate(level,attempt);setFeedback(r);gameSound(envelope.preferences.audioEnabled,r.passed?'success':'retry');if(r.passed)completeGameLevel(game.id,index+1);}
 function toggleHelp(){if(!help)gameSound(envelope.preferences.audioEnabled,'hint');setHelp(h=>!h);}
 const next=getExpansionGame(game.id+'-B')??(context.nextMissionId&&getGame(context.nextMissionId));
 return <div className="arcade-page stack-md" data-grade={context.grade.grade}>
 <div className="arcade-top"><Link className="btn btn-secondary" to={`/grade/${context.grade.grade}/unit/${context.unit.id}`}><ArrowLeft size={18}/> Games</Link><Link className="btn btn-secondary" to={`/mission/${game.id}`}><BookOpen size={18}/> Learning notebook</Link></div>
 <section className="game-hero" style={{backgroundImage:`linear-gradient(90deg, var(--world-dark) 0%, var(--world-dark) 36%, transparent 100%), url("${art.coverSrc}")`}}>
  <div className="game-hero-icon"><GameIcon name={game.icon} size={50}/></div><div><h1>{game.title}</h1><p>{game.subtitle}</p></div><div className="game-hero-stars" role="img" aria-label={`${finished.length} of 3 levels cleared`}>{[1,2,3].map(n=><Star key={n} fill={finished.includes(n)?'#ffdb75':'none'} color="#ffdb75" size={26} aria-hidden="true"/>)}</div>
 </section>
 <nav className="arcade-levels" aria-label="Game levels">{game.levels.map((l,i)=><button key={i} className={`arcade-level ${index===i?'current':''}`} aria-current={index===i?'step':undefined} type="button" onClick={()=>chooseLevel(i)}><span className="level-number">{finished.includes(i+1)?<CheckCircle2 size={23}/>:i+1}</span><span><strong>{['Discover','Practise','Challenge'][i]}</strong><small>{l.title}</small></span></button>)}</nav>
 <LearningIntro id={game.id}/>
 <section className="game-room" aria-label={level.title}>
  <GameCoach title={level.title} instruction={level.instruction} feedback={feedback?.passed??null} level={index} help={help} onHelp={toggleHelp}/>
  <div className="game-board" data-result={feedback?(feedback.passed?'win':'try'):undefined} key={`${game.id}-${index}-${resetKey}`}><GameBoard level={level} a={attempt} update={update} feedback={feedback}/></div>
  <div className="game-toolbar"><SoundToggle/><button className="btn btn-secondary" type="button" aria-expanded={help} onClick={toggleHelp}><HelpCircle size={20}/> Hint</button><button className="btn btn-secondary" type="button" onClick={()=>{setAttempt(freshAttempt());setFeedback(null);setResetKey(k=>k+1);}}><RotateCcw size={20}/> Reset level</button><button className="btn btn-primary game-check" type="button" onClick={check}><Play size={20} fill="currentColor"/>{['maze','traffic','loop','classifier','tree','branch'].includes(level.kind)?'Run & check':'Check my work'}</button></div>
  {help&&<div className="game-hint"><CompanionAvatar companionId="kiko" size={44} decorative/><p><strong>Kiko:</strong> {level.hint}</p></div>}
  {feedback&&<div className={`game-feedback ${feedback.passed?'win':'try-again'}`} role="status" aria-live="polite"><CompanionAvatar companionId={feedback.passed?'nila':'kiko'} size={62} decorative/><div><GameCelebration on={feedback.passed}/><strong>{feedback.passed?'Level cleared!':'Try another way'}</strong><p>{feedback.text}</p></div>{feedback.passed&&(index<2?<button type="button" className="btn btn-primary" onClick={()=>chooseLevel(index+1)}>Next level <ArrowRight size={18}/></button>:next?<Link className="btn btn-primary" to={`/play/${next.id}`}>Next game <ArrowRight size={18}/></Link>:<Link className="btn btn-primary" to={`/grade/${context.grade.grade}`}>Back to world <Flag size={18}/></Link>)}</div>}
 {feedback&&!feedback.passed&&<LearningRetry hint={level.hint}/>}{(feedback?.passed||finished.length>0||envelope.learningAnswers?.[game.id]!==undefined)&&<LearningRecap id={game.id}/>}
 </section>
 <section className="arcade-notebook"><BookOpen size={26} aria-hidden="true"/><div><h2>Take it further</h2><p>Try the hands-on activity, save your creation and explore the original lesson in your learning notebook.</p></div><Link className="btn btn-secondary" to={`/studio/${context.unit.id}`}>Make something <ArrowRight size={18}/></Link><Link className="btn btn-secondary" to={`/mission/${game.id}`}>Open notebook <ArrowRight size={18}/></Link></section>
 <details className="card"><summary>Learn more about this idea</summary><h3>{cfg.understand?.conceptTitle??cfg.title}</h3><p>{cfg.understand?.explanation??cfg.connect.story}</p><p>{cfg.understand?.keyRule??cfg.objective}</p><Link to={`/mission/${game.id}`}>Full lesson, activities and worksheet</Link></details>
 <small className="save-note">{storageStatus==='ready'&&!envelope.guestMode?'Game levels saved on this device.':'Game levels kept for this session; export a backup if needed.'} Game levels do not replace worksheet checks or teacher review.</small>
 </div>;
}
export function GamePage(){const {missionId}=useParams();const context=getMissionById(missionId?gameMissionId(missionId):undefined);const bonus=missionId?getExpansionGame(missionId):undefined;const game=missionId?getGame(missionId):undefined;if(context&&bonus)return <ExpansionGamePage key={bonus.id} game={bonus} context={context}/>;if(!context||!game)return <NotFoundPage title="Game not available" message="Choose a Grade 3 or Grade 4 game."/>;return <GameSession key={game.id} game={game} context={context}/>;}
