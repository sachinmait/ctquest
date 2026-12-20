import { ArrowRight, CheckCircle2, PlayCircle, Palette } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { getUnit, parseGradeParam, GRADE_WORLD_META, getGrade } from '@/features/curriculum/curriculum';
import { getExpansionGame } from '@/features/arcade/expansion/catalog';
import { getGame } from '@/features/arcade/catalog';
import { isActiveGrade,countLevels,gameIdsForMission } from '@/features/arcade/release';
import { GameIcon } from '@/features/arcade/GameIcon';
import { useProgress } from '@/features/progress/ProgressContext';
import { NotFoundPage } from './NotFoundPage';

export function UnitHubPage() {
  const { grade: gradeParam, unitId } = useParams();
  const gradeNum = parseGradeParam(gradeParam);
  const unit = gradeNum ? getUnit(gradeNum,unitId) : null;
  const { envelope } = useProgress();
  if (!gradeNum || !isActiveGrade(gradeNum) || !unit) return <NotFoundPage title="Unit not found" />;
  const meta = GRADE_WORLD_META[gradeNum];
  const ids=unit.missions.flatMap(m=>gameIdsForMission(m.id));
  const idx = getGrade(gradeNum).units.findIndex(u => u.id === unit.id);
  return <div className="stack-lg unit-adventure" data-grade={gradeNum}>
    <nav className="breadcrumbs" aria-label="Breadcrumb"><Link to="/">All worlds</Link><span>/</span><Link to={`/grade/${gradeNum}`}>Grade {gradeNum}</Link></nav>
    <section className="unit-banner"><div className="unit-banner-copy"><span className="grade-label">{meta.landmarks[idx]}</span><h1>{unit.title}</h1><p>{ids.length} games to explore</p></div><img src={meta.coverSrc} alt="" width={720} height={480}/></section>
    <div className="arcade-game-grid">{ids.map((id) => {
      const game=getGame(id)??getExpansionGame(id); if(!game)return null;
      const levels=countLevels(envelope.arcadeProgress,id);
      return <Link to={`/play/${id}`} className={`arcade-game-card ${id.endsWith('-B')?'xp-gallery-card':''}`} key={id} data-grade={gradeNum}>
        <div className="arcade-game-art"><GameIcon name={game.icon} size={72}/><span className="game-art-badge">{levels===3?<CheckCircle2 size={24}/>:<PlayCircle size={24}/>}</span></div>
        <div className="arcade-game-copy"><h3>{game.title}</h3><p>{game.subtitle}</p><progress value={levels} max={3} aria-label={`${game.title} progress`}/><small>{levels}/3 levels cleared</small><span className="world-action">{levels===3?'Play again':levels>0?'Continue':'Play'} <ArrowRight size={19}/></span></div>
      </Link>;
    })}</div>
    <Link to={`/studio/${unit.id}`} className="studio-home-banner"><div className="studio-home-icon"><Palette size={38}/></div><div><h2>Make your own design</h2><p>Try the creative project for this unit.</p></div><span className="btn btn-primary">Open Make Lab <ArrowRight size={18}/></span></Link>
  </div>;
}
