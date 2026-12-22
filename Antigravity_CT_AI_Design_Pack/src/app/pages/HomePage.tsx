import {useState} from 'react';
import {Link,useNavigate} from 'react-router-dom';
import {ArrowRight,Compass,Play} from 'lucide-react';
import {WorldMap} from '@/features/universe/WorldMap';
import {JourneyMode} from '@/features/learning/JourneyMode';
import {getPath,gradeFromRoute,nextGame,pathGameHref,pathStats,trackGames,trackFromRoute,type TrackId} from '@/features/learningPath/path';
import type {MathGrade} from '@/features/maths/types';
import {useProgress} from '@/features/progress/ProgressContext';
import {OnboardingModal} from '@/features/onboarding/OnboardingModal';
import {CompanionAvatar} from '@/features/companions/CompanionAvatar';
export function HomePage(){
 const {envelope}=useProgress();
 const [grade,setGrade]=useState<MathGrade>(gradeFromRoute(envelope.lastVisitedRoute)??3);
 const [tour,setTour]=useState(false);
 const mode=envelope.preferences.journeyMode??'guided';
 const navigate=useNavigate(),tracks=getPath(grade),games=tracks.flatMap(trackGames),next=nextGame(games,envelope),stats=pathStats(games,envelope);
 const selected:TrackId=gradeFromRoute(envelope.lastVisitedRoute)===grade?trackFromRoute(envelope.lastVisitedRoute)??'maths':'maths';
 const finished=tracks.filter(t=>{const s=pathStats(trackGames(t),envelope);return s.total>0&&s.completed===s.total;}).map(t=>t.id);
 const path='/learning-path?grade='+grade+'&world='+selected;
 return <div className="quest-landing stack-lg">
  <OnboardingModal open={tour} onClose={()=>setTour(false)}/>
  <section className="landing-intro"><div className="landing-title"><CompanionAvatar companionId={envelope.preferences.companionId} size={66} decorative/><div><h1>What will you discover today?</h1><p>Pick your grade and set off on an adventure.</p></div></div>
   <div className="landing-controls"><div className="landing-grades" role="group" aria-label="Adventure world grade">{([3,4,5] as const).map(g=><button type="button" key={g} aria-pressed={g===grade} onClick={()=>setGrade(g)}>Grade {g}</button>)}</div><JourneyMode/></div>
   <div className="landing-actions">{mode==='guided'&&next?<Link className="btn btn-primary" to={pathGameHref(next,envelope)}><Play size={19} fill="currentColor"/>{stats.cleared?'Continue journey':'Start my journey'} <ArrowRight size={20}/></Link>:<Link className="btn btn-primary" to={path}><Compass size={20}/> Enter my world <ArrowRight size={20}/></Link>}{mode==='guided'&&<Link className="btn btn-secondary" to={path}>Browse all games <ArrowRight size={18}/></Link>}</div>
  </section>
  <section className="landing-world" aria-label="Explore your world"><WorldMap key={mode} grade={grade} entry defaultInteractive selected={selected} onSelect={track=>navigate('/learning-path?grade='+grade+'&world='+track)} finished={finished}/></section>
  <div className="landing-footer"><span>{stats.completed} of {stats.total} games cleared</span><button className="btn btn-secondary" onClick={()=>setTour(true)}><Compass size={18}/> Quick tour</button></div>
 </div>;
}
