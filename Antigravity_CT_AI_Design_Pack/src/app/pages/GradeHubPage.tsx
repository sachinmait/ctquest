import { ArrowRight, CheckCircle2, Leaf, ListChecks, Radio, HeartHandshake, Route, Grid3x3, Braces, SearchCheck, Droplets, ChartColumn, FlaskConical, Scale, Eye, BookOpenCheck, ShieldCheck, Rocket } from 'lucide-react';
import { Link, Navigate, useParams } from 'react-router-dom';
import { getGrade, GRADE_WORLD_META, parseGradeParam } from '@/features/curriculum/curriculum';
import { useProgress } from '@/features/progress/ProgressContext';
import { isActiveGrade,countLevels,gameIdsForMission } from '@/features/arcade/release';
import { NotFoundPage } from './NotFoundPage';

const LANDMARK_ICONS = {
  3: [Leaf, ListChecks, Radio, HeartHandshake],
  4: [Route, Grid3x3, Braces, SearchCheck],
  5: [Droplets, ChartColumn, FlaskConical, Scale],
  6: [Eye, BookOpenCheck, ShieldCheck, Rocket],
};

export function GradeHubPage() {
  const { grade: gradeParam } = useParams();
  const gradeNum = parseGradeParam(gradeParam);
  const { envelope } = useProgress();
  if(gradeNum===5)return <Navigate replace to="/future-tech/grade/5"/>;
  if (!gradeNum || !isActiveGrade(gradeNum)) return <NotFoundPage title="Unknown grade world" />;
  const grade = getGrade(gradeNum);
  const meta = GRADE_WORLD_META[gradeNum];
  const completed = (id: string) => countLevels(envelope.arcadeProgress,id)===3;
  const missions = grade.units.flatMap(u => u.missions.flatMap(m=>gameIdsForMission(m.id)));
  const next = missions.find(m => !completed(m));
  const doneTotal = missions.filter(m => completed(m)).length;
  return <div className="stack-lg grade-adventure" data-grade={gradeNum}>
    <nav className="breadcrumbs" aria-label="Breadcrumb"><Link to="/">All worlds</Link><span aria-hidden="true">/</span><span>Grade {gradeNum}</span></nav>
    <section className="world-banner">
      <div className="world-banner-copy stack-md"><span className="grade-label">Grade {gradeNum}</span><h1>{grade.world}</h1><p>{meta.tagline.replace('browser-local ', '').replace('toy neural layers','neural networks')}</p>
        <div className="world-banner-progress"><progress value={doneTotal} max={missions.length} aria-label="World progress"/><span>{doneTotal} of {missions.length} games cleared</span></div>
        {next && <div><Link className="btn btn-primary" to={`/play/${next}`}>{countLevels(envelope.arcadeProgress,next)>0 ? 'Continue game' : 'Play next game'} <ArrowRight size={18} /></Link></div>}
      </div>
      <div className="world-banner-art"><img src={meta.coverSrc} alt="" width={720} height={480}/></div>
    </section>
    <Link to={`/maths/grade/${gradeNum}`} className="adventure-home-banner"><div className="adventure-home-icon"><Grid3x3 size={40}/></div><div><h2>Maths Quest</h2><p>Play through your Mathematics chapters.</p></div><span className="btn btn-primary">Open Maths <ArrowRight size={18}/></span></Link>
    <Link to={`/explore/grade/${gradeNum}`} className="adventure-home-banner"><div className="adventure-home-icon"><FlaskConical size={40}/></div><div><h2>Explore TWAU</h2><p>Visit new places and run experiments.</p></div><span className="btn btn-primary">Open adventures <ArrowRight size={18}/></span></Link>
    <section className="trail-section" aria-labelledby="trail-heading">
      <h2 id="trail-heading">Explore your learning trail</h2>
      <ol className="quest-trail">
        {grade.units.map((u,i) => {
          const unitGames=u.missions.flatMap(m=>gameIdsForMission(m.id));
          const done=unitGames.filter(completed).length;
          const Icon = LANDMARK_ICONS[gradeNum][i] ?? Leaf;
          return <li key={u.id} className="trail-stop">
            <Link className="unit-tile trail-card" to={`/grade/${gradeNum}/unit/${u.id}`}>
              <div className="landmark-icon"><Icon size={34} strokeWidth={2} aria-hidden="true"/><span className="trail-marker" aria-hidden="true">{done === unitGames.length ? <CheckCircle2 size={20}/> : i+1}</span></div>
              <div className="trail-card-copy"><h3>{meta.landmarks[i]}</h3><p>{u.title}</p>
                <div className="world-progress"><progress value={done} max={unitGames.length} aria-label={`${u.title} progress`} /><small>{done === unitGames.length ? <><CheckCircle2 size={16}/> Finished</> : `${done} of ${unitGames.length} games cleared`}</small></div>
                <span className="world-action">{done === unitGames.length ? 'Revisit' : 'Explore'} <ArrowRight size={19} aria-hidden="true"/></span>
              </div>
            </Link>
          </li>;
        })}
      </ol>
    </section>
  </div>;
}
