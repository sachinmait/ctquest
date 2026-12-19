import { ArrowRight, CheckCircle2, PlayCircle } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { getUnit, parseGradeParam, GRADE_WORLD_META, getGrade } from '@/features/curriculum/curriculum';
import { getMissionLessonConfig } from '@/data/missions/registry';
import { useProgress } from '@/features/progress/ProgressContext';
import { NotFoundPage } from './NotFoundPage';

export function UnitHubPage() {
  const { grade: gradeParam, unitId } = useParams();
  const gradeNum = parseGradeParam(gradeParam);
  const unit = gradeNum ? getUnit(gradeNum,unitId) : null;
  const { envelope } = useProgress();
  if (!gradeNum || !unit) return <NotFoundPage title="Unit not found" />;
  const meta = GRADE_WORLD_META[gradeNum];
  const idx = getGrade(gradeNum).units.findIndex(u => u.id === unit.id);
  return <div className="stack-lg unit-adventure" data-grade={gradeNum}>
    <nav className="breadcrumbs" aria-label="Breadcrumb"><Link to="/">All worlds</Link><span>/</span><Link to={`/grade/${gradeNum}`}>Grade {gradeNum}</Link></nav>
    <section className="unit-banner"><div className="unit-banner-copy"><span className="grade-label">{meta.landmarks[idx]}</span><h1>{unit.title}</h1><p>{unit.missions.length} missions to explore</p></div><img src={meta.coverSrc} alt="" width={720} height={480}/></section>
    <ol className="missions-list mission-trail">{unit.missions.map((m,i) => {
      const config = getMissionLessonConfig(m.id);
      const status = envelope.progress[m.id]?.status ?? 'not-started';
      const done = ['digital-complete','artifact-pending','reviewed'].includes(status);
      return <li key={m.id}><Link to={`/mission/${m.id}`} className="mission-tile" data-status={done ? 'finished' : status}><span className="mission-number">{done ? <CheckCircle2 size={24}/> : i+1}</span><div><h3>{config?.title ?? m.title}</h3><p>{config?.scenario ?? m.objective}</p></div><span className="mission-action">{done ? 'Revisit' : status === 'in-progress' ? 'Continue' : 'Start'} <ArrowRight size={20} /></span><PlayCircle className="mission-mobile-icon" size={25}/></Link></li>;
    })}</ol>
  </div>;
}
