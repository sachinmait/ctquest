import {WorldMap} from '@/features/universe/WorldMap';
import type {MathGrade} from '@/features/maths/types';
import {collectionFrom} from '@/features/universe/collection';
import {getPath,pathStats,trackGames,trackFromRoute} from '@/features/learningPath/path';
import {Award,MapPin,Sparkles} from 'lucide-react';
import heroArt from '@/assets/worlds/universe-hero.webp';
import {MathsWorldPicker} from '@/features/maths/MathsWorlds';
import {getMathGame} from '@/features/maths/catalog';
import {TECH_GAMES,levelCount as techLevelCount} from '@/features/adventures/catalog';
import {getAdventure} from '@/features/adventures/catalog';
import { ArrowRight, BookOpen, Compass, CheckCircle2, Palette, Globe, Rocket, Calculator, Bot } from 'lucide-react';
import { useState } from 'react';
import { Link,useNavigate } from 'react-router-dom';
import { CompanionAvatar } from '@/features/companions/CompanionAvatar';
import { COMPANIONS, COMPANION_LIST } from '@/features/companions/companions';
import { GRADE_WORLD_META } from '@/features/curriculum/curriculum';
import { activeGrades, isActiveGame, gameIdsForGrade, countLevels } from '@/features/arcade/release';
import { OnboardingModal } from '@/features/onboarding/OnboardingModal';
import { gradeFromRoute,learningPathHref } from '@/features/learningPath/path';
import { useProgress } from '@/features/progress/ProgressContext';

const descriptions = {
  3: 'Find patterns, give instructions and discover how smart devices work.',
  4: 'Write clever rules, create pixel pictures and become a digital detective.',
  5: 'Explore data, run experiments and teach a computer with examples.',
  6: 'Discover how AI works and design a solution for your community.',
};
export function HomePage() {
  const { envelope, setCompanion } = useProgress();
  const [tourOpen, setTourOpen] = useState(false);
  const techDone=TECH_GAMES.filter(g=>techLevelCount(envelope.adventureDrafts,g.id)===3).length;
  const resumeGrade=gradeFromRoute(envelope.lastVisitedRoute)??3;
  const [grade,setGrade]=useState<MathGrade>(resumeGrade);
  const navigate=useNavigate();
  const tracks=getPath(grade);
  const finished=tracks.filter(t=>{const s=pathStats(trackGames(t),envelope);return s.total>0&&s.completed===s.total;}).map(t=>t.id);
  const collected=collectionFrom(envelope);
  const journey=pathStats(getPath(grade).flatMap(trackGames),envelope);
  const mentor = COMPANIONS[envelope.preferences.companionId];
  const resumeId=envelope.lastVisitedRoute?.split('?')[0]?.split('/').at(-1)??'';
  const resume = Boolean(envelope.lastVisitedRoute)&&(isActiveGame(resumeId)||Boolean(getMathGame(resumeId))||Boolean(envelope.lastVisitedRoute?.startsWith('/explore/')&&getAdventure(resumeId)));
  return (
    <div className="product-home stack-lg">
      <OnboardingModal open={tourOpen} onClose={() => setTourOpen(false)} />
      <div className="universe-bento universe-home-live"><section className="welcome-banner" aria-labelledby="welcome-heading">
        <div className="quest-hero-copy stack-sm">
          <h1 id="welcome-heading">What will you discover today?</h1>
          <p>Play games, solve puzzles and build things.</p>
          {resume&&<div className="meta-row"><Link className="btn btn-primary" to={envelope.lastVisitedRoute!}>Continue playing <ArrowRight size={18} /></Link></div>}
          <div className="quest-hero-guide"><CompanionAvatar companionId={mentor.id} size={46} expression={journey.cleared>0?'recognising':'explaining'} animated decorative /><p>{journey.cleared>0?'Welcome back! I’m '+mentor.name+'. Ready for another adventure?':'Hi! I’m '+mentor.name+'. Let’s explore together!'}</p></div>
        </div>
        <div className="quest-hero-art"><img src={heroArt} alt="" width={1440} height={960} fetchPriority="high"/></div>
      </section>
      <section className="home-world-showcase" aria-labelledby="home-island-heading">
        <div className="home-island-banner"><h2 id="home-island-heading" tabIndex={-1}><MapPin size={22} aria-hidden="true"/> Explore your world</h2><span>{journey.completed} of {journey.total} games cleared</span></div>
        <WorldMap grade={grade} entry defaultInteractive selected={grade===resumeGrade?trackFromRoute(envelope.lastVisitedRoute)??'maths':'maths'} onSelect={track=>navigate('/learning-path?grade='+grade+'&world='+track)} finished={finished} gradePicker={<div className="home-island-grades" role="group" aria-label="Adventure world grade">{([3,4,5] as const).map(g=><button type="button" key={g} aria-pressed={g===grade} onClick={()=>setGrade(g)}>Grade {g}</button>)}</div>}/>
        <div className="home-island-footer"><p>Choose a place on the map to start exploring.</p><Link to={learningPathHref(grade,grade===resumeGrade?envelope.lastVisitedRoute:null)} className="universe-map-card-link btn btn-primary">Open my learning path <ArrowRight size={18}/></Link></div><div className="home-world-actions"><Link className="btn btn-secondary" to="/subjects"><BookOpen size={18}/> Play by subject</Link><button type="button" className="btn btn-secondary" onClick={()=>setTourOpen(true)}><Compass size={18}/> Quick tour</button></div>
      </section>
      <Link to="/collection" className="universe-small-card collection-home"><span className="bento-orb"><Award size={38}/></span><div><h2>My collection</h2><p>{collected.earned} badges · {collected.projects.length} saved creations</p></div><ArrowRight size={20}/></Link>
      <Link to="/studio" className="universe-small-card make-home"><span className="bento-orb"><Sparkles size={36}/></span><div><h2>Make something</h2><p>Invent, design and create.</p></div><ArrowRight size={20}/></Link></div>
      <section className="stack-md" aria-labelledby="worlds-heading">
        <h2 id="worlds-heading" tabIndex={-1}>Choose your world</h2>
        <h3 className="quest-section-title"><Calculator size={24} aria-hidden="true"/> Maths Quest</h3><MathsWorldPicker/>
        <h3 className="quest-section-title"><Bot size={24} aria-hidden="true"/> Future Tech Lab</h3>
        <div className="worlds-grid product-worlds tech-worlds">
          {activeGrades.map(grade => {
            const meta = GRADE_WORLD_META[grade.grade];
            const missions = gameIdsForGrade(grade.grade);
            const done = missions.filter(m => countLevels(envelope.arcadeProgress,m)===3).length;
            return <Link key={grade.grade} className="world-card product-world" data-grade={grade.grade} to={`/grade/${grade.grade}`}>
              <div className="world-card-art"><img src={meta.coverSrc} alt="" width={720} height={480} /><span className="grade-label">Grade {grade.grade}</span>{done === missions.length && <span className="world-complete-icon" aria-label="All games cleared"><CheckCircle2 size={24}/></span>}</div>
              <div className="world-card-body">
                <h3>{grade.world}</h3><p>{descriptions[grade.grade]}</p>
                <div className="world-progress"><progress value={done} max={missions.length} aria-label={`Grade ${grade.grade} progress`} /><small>{done} of {missions.length} games cleared</small></div>
                <span className="world-action">{done === missions.length ? 'Revisit world' : done > 0 ? 'Continue exploring' : 'Play in this world'} <ArrowRight size={20} /></span>
              </div>
            </Link>;
          })}
          <Link className="world-card product-world" data-grade={5} to="/grade/5">
            <div className="world-card-art"><img src={GRADE_WORLD_META[5].coverSrc} alt="" width={720} height={480}/><span className="grade-label">Grade 5</span>{techDone===TECH_GAMES.length&&<span className="world-complete-icon" aria-label="All games cleared"><CheckCircle2 size={24}/></span>}</div>
            <div className="world-card-body"><h3>AI Discovery Lab</h3><p>Meet AI, find patterns, teach a robot and make safe choices.</p><div className="world-progress"><progress value={techDone} max={TECH_GAMES.length} aria-label="Grade 5 Future Tech progress"/><small>{techDone} of {TECH_GAMES.length} games cleared</small></div><span className="world-action">{techDone?'Continue exploring':'Play in this world'} <ArrowRight size={20}/></span></div>
          </Link>
        </div>
      </section>
      <section className="stack-md" aria-labelledby="more-worlds-heading">
        <h2 id="more-worlds-heading">More ways to play</h2>
        <div className="home-discovery-grid">
      <Link to="/explore" className="adventure-home-banner"><div className="adventure-home-icon"><Globe size={44}/></div><div><h2>Explore our world</h2><p>42 TWAU adventures across Grades 3–5 and four open studios. Try real-world puzzles and experiments.</p></div><span className="btn btn-primary">Start exploring <ArrowRight size={18}/></span></Link>
      <Link to="/explore/challenges" className="adventure-home-banner expedition-home"><div className="adventure-home-icon"><Rocket size={44}/></div><div><h2>Challenge World</h2><p>Real-world missions. Use Maths, TWAU and clever thinking together.</p></div><span className="btn btn-primary">Choose a mission <ArrowRight size={18}/></span></Link>
      <Link to="/studio" className="studio-home-banner"><div className="studio-home-icon"><Palette size={44}/></div><div><h2>Make Lab</h2><p>Draw, invent, build and test your own designs.</p></div><span className="btn btn-primary">Explore 8 projects <ArrowRight size={18}/></span></Link>
        </div>
      </section>
      <section className="mentor-strip" aria-labelledby="mentor-heading">
        <div><h2 id="mentor-heading">Meet your guides</h2><p>Choose a friend to explore with you.</p></div>
        <div className="mentor-choices">{COMPANION_LIST.map(c => <button key={c.id} aria-pressed={mentor.id === c.id} onClick={() => setCompanion(c.id)} className="mentor-choice"><CompanionAvatar companionId={c.id} size={54} decorative /><span>{c.name}</span><small>{({tara:'Discover',binni:'Practice',kiko:'Solve',nila:'Reflect'})[c.id]}</small></button>)}</div>
      </section>
    </div>
  );
}
