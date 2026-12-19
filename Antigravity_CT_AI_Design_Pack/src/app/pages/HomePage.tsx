import { ArrowRight, Compass, CheckCircle2 } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { CompanionAvatar } from '@/features/companions/CompanionAvatar';
import { COMPANIONS, COMPANION_LIST } from '@/features/companions/companions';
import { curriculum, GRADE_WORLD_META } from '@/features/curriculum/curriculum';
import { OnboardingModal } from '@/features/onboarding/OnboardingModal';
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
  const mentor = COMPANIONS[envelope.preferences.companionId];
  const resume = envelope.lastVisitedRoute?.startsWith('/mission/') && Object.values(envelope.progress).some(p => p.status !== 'not-started');
  return (
    <div className="product-home stack-lg">
      <OnboardingModal open={tourOpen} onClose={() => setTourOpen(false)} />
      <section className="welcome-banner" aria-labelledby="welcome-heading">
        <div className="stack-sm">
          <h1 id="welcome-heading">What will you discover today?</h1>
          <p>Solve puzzles, explore new worlds and build things with computational thinking and AI.</p>
          <div className="meta-row">
            {resume ? <Link className="btn btn-primary" to={envelope.lastVisitedRoute!}>Continue learning <ArrowRight size={18} /></Link> : <a className="btn btn-primary" href="#worlds-heading" onClick={e => { e.preventDefault(); document.getElementById('worlds-heading')?.scrollIntoView({block:'start'}); }}>Choose your grade <ArrowRight size={18} /></a>}
            <button className="btn btn-secondary" onClick={() => setTourOpen(true)}><Compass size={18} /> Quick tour</button>
          </div>
        </div>
        <div className="welcome-mentor"><div className="hero-portal"><CompanionAvatar companionId={mentor.id} size={186} decorative /></div><p>Hi! I’m {mentor.name}. Choose a world and we’ll explore it together.</p></div>
      </section>
      <section className="stack-md" aria-labelledby="worlds-heading">
        <h2 id="worlds-heading">Choose your world</h2>
        <div className="worlds-grid product-worlds">
          {curriculum.grades.map(grade => {
            const meta = GRADE_WORLD_META[grade.grade];
            const missions = grade.units.flatMap(u => u.missions);
            const done = missions.filter(m => ['digital-complete','artifact-pending','reviewed'].includes(envelope.progress[m.id]?.status ?? '')).length;
            return <Link key={grade.grade} className="world-card product-world" data-grade={grade.grade} to={`/grade/${grade.grade}`}>
              <div className="world-card-art"><img src={meta.coverSrc} alt="" width={720} height={480} /><span className="grade-label">Grade {grade.grade}</span>{done === missions.length && <span className="world-complete-icon" aria-label="All missions finished"><CheckCircle2 size={24}/></span>}</div>
              <div className="world-card-body">
                <h3>{grade.world}</h3><p>{descriptions[grade.grade]}</p>
                <div className="world-progress"><progress value={done} max={missions.length} aria-label={`Grade ${grade.grade} progress`} /><small>{done} of {missions.length} missions finished</small></div>
                <span className="world-action">{done === missions.length ? 'Revisit world' : done > 0 ? 'Continue exploring' : 'Explore world'} <ArrowRight size={20} /></span>
              </div>
            </Link>;
          })}
        </div>
      </section>
      <section className="mentor-strip" aria-labelledby="mentor-heading">
        <div><h2 id="mentor-heading">Meet your guides</h2><p>Choose a friend to explore with you.</p></div>
        <div className="mentor-choices">{COMPANION_LIST.map(c => <button key={c.id} aria-pressed={mentor.id === c.id} onClick={() => setCompanion(c.id)} className="mentor-choice"><CompanionAvatar companionId={c.id} size={54} decorative /><span>{c.name}</span><small>{({tara:'Discover',binni:'Practise',kiko:'Solve',nila:'Reflect'})[c.id]}</small></button>)}</div>
      </section>
    </div>
  );
}
