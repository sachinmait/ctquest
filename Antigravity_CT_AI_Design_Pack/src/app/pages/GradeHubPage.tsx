import { ArrowRight, CheckCircle2 } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { getGrade, GRADE_WORLD_META, parseGradeParam } from '@/features/curriculum/curriculum';
import { useProgress } from '@/features/progress/ProgressContext';
import { NotFoundPage } from './NotFoundPage';

export function GradeHubPage() {
  const { grade: gradeParam } = useParams();
  const gradeNum = parseGradeParam(gradeParam);
  const { envelope } = useProgress();
  if (!gradeNum) return <NotFoundPage title="Unknown grade world" />;
  const grade = getGrade(gradeNum);
  const meta = GRADE_WORLD_META[gradeNum];
  const completed = (id: string) => ['digital-complete','artifact-pending','reviewed'].includes(envelope.progress[id]?.status ?? '');
  const next = grade.units.flatMap(u => u.missions).find(m => !completed(m.id));
  return <div className="stack-lg">
    <nav className="breadcrumbs" aria-label="Breadcrumb"><Link to="/">All worlds</Link><span>/</span><span>Grade {gradeNum}</span></nav>
    <section className="world-banner">
      <div className="stack-sm"><span className="grade-label">Grade {gradeNum}</span><h1>{grade.world}</h1><p>{meta.tagline.replace('browser-local ', '').replace('toy neural layers','neural networks')}</p>{next && <div><Link className="btn btn-primary" to={`/mission/${next.id}`}>{envelope.progress[next.id]?.status === 'in-progress' ? 'Continue mission' : 'Start next mission'} <ArrowRight size={18} /></Link></div>}</div>
      <img src={meta.coverSrc} alt="" width={720} height={480}/>
    </section>
    <h2>Explore your learning trail</h2>
    <div className="units-grid product-units">{grade.units.map((u,i) => {
      const done = u.missions.filter(m => completed(m.id)).length;
      return <Link className="unit-tile" key={u.id} to={`/grade/${gradeNum}/unit/${u.id}`}>
        <span className="unit-number">{String(i+1).padStart(2,'0')}</span><div className="stack-sm"><h3>{meta.landmarks[i]}</h3><p>{u.title}</p><progress value={done} max={u.missions.length} aria-label={`${u.title} progress`} /><small>{done === u.missions.length ? <><CheckCircle2 size={16}/> Finished</> : `${done} of ${u.missions.length} missions finished`}</small></div><ArrowRight size={22}/>
      </Link>;
    })}</div>
  </div>;
}
