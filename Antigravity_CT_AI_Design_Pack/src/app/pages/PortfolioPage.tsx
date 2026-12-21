import {Collection} from '@/features/universe/CollectionGallery';
import {MathsPassport} from '@/features/maths/MathsWorlds';
import {LearningPassport} from './SubjectsPage';
import { ADVENTURES,CHALLENGES,TECH_GAMES,ALL_EXPLORATIONS,recordKey,levelCount as adventureLevelCount } from '@/features/adventures/catalog';
import { STUDIO_SPECS } from '@/features/studio/catalog';
import { studioSummary, pixelRows } from '@/features/studio/engine';
import { GameIcon } from '@/features/arcade/GameIcon';
import { ArrowRight, Award, CheckCircle2, Printer, Star } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useState } from 'react';
import { recommendNextMission } from '@/features/adaptive/adaptiveEngine';
import { CompanionAvatar } from '@/features/companions/CompanionAvatar';
import { COMPANIONS } from '@/features/companions/companions';
import { curriculum, getMissionById } from '@/features/curriculum/curriculum';
import { activeMissions,isActiveGrade,isActiveMission,countLevels,activeGameIds } from '@/features/arcade/release';
import { useProgress } from '@/features/progress/ProgressContext';
import { evaluateUnitStamps } from '@/features/progress/stamps';
import type { ArtifactAnswer } from '@/features/progress/storage';

function isArtifactAnswer(val: unknown): val is ArtifactAnswer {
  return (
    Boolean(val) &&
    typeof val === 'object' &&
    Array.isArray((val as ArtifactAnswer).steps) &&
    (val as ArtifactAnswer).steps.length > 0
  );
}

export function PortfolioPage() {
  const { envelope } = useProgress();
  const companion = COMPANIONS[envelope.preferences.companionId];
  const [gradeFilter,setGradeFilter] = useState('all');
  const totalMissions = activeMissions().length;
  const stamps = evaluateUnitStamps(envelope.progress).filter(s=>isActiveGrade(s.spec.grade));
  const earnedStamps = stamps.filter((s) => s.earned);

  const progressEntries = Object.entries(envelope.progress).filter(([id])=>isActiveMission(id)).map(([,value])=>value);
  const completedCount = progressEntries.filter(
    (entry) =>
      entry.status === 'digital-complete' ||
      entry.status === 'artifact-pending' ||
      entry.status === 'reviewed',
  ).length;
  const independentMasteryCount = progressEntries.filter(
    (entry) =>
      (entry.status === 'digital-complete' ||
        entry.status === 'artifact-pending' ||
        entry.status === 'reviewed') &&
      !entry.assisted,
  ).length;
  const assistedCount = completedCount - independentMasteryCount;
  const totalStars = progressEntries.reduce((sum, entry) => sum + entry.stars, 0);
  const suggested = recommendNextMission(envelope.progress);
  const recommendation = suggested&&isActiveMission(suggested.missionId)?suggested:null;
  const gameIds=activeGameIds();
  const explorationCount=ADVENTURES.reduce((n,a)=>n+adventureLevelCount(envelope.adventureDrafts,a.id),0);
  const levelCount=gameIds.reduce((n,id)=>n+countLevels(envelope.arcadeProgress,id),0);

  // Collect ALL saved artifacts across any task ID (q4, q5, etc.)
  const savedArtifacts = Object.entries(envelope.drafts)
    .filter(([id])=>isActiveMission(id))
    .map(([missionId, draft]) => {
      const found = Object.values(draft.answers).find(isArtifactAnswer);
      if (!found) return null;
      return {
        missionId,
        missionTitle: getMissionById(missionId)?.mission.title ?? missionId,
        artifact: found,
        reviewed: draft.teacherReviewed,
      };
    })
    .filter((item): item is NonNullable<typeof item> => item !== null);

  return (
    <div className="stack-lg">
      <section className="card stack-md" aria-labelledby="portfolio-heading">
        <div className="mission-heading-row">
          <div className="meta-row"><CompanionAvatar companionId={companion.id} expression="recognising" size={72}/><div><h1 id="portfolio-heading">My learning passport</h1><p>See your progress and everything you have made.</p></div></div>
          <button type="button" className="btn btn-secondary no-print" onClick={() => window.print()}><Printer size={18}/> Print</button>
        </div>
        <div className="metric-strip">
          <div className="metric-tile"><span className="metric-label">Game levels cleared</span><strong className="metric-value">{levelCount}/{gameIds.length*3}</strong></div>
          <div className="metric-tile"><span className="metric-label">Adventure levels cleared</span><strong className="metric-value">{explorationCount}/{ADVENTURES.length*3}</strong></div>
          <div className="metric-tile"><span className="metric-label">Grade 5 Future Tech levels</span><strong className="metric-value">{TECH_GAMES.reduce((n,a)=>n+adventureLevelCount(envelope.adventureDrafts,a.id),0)}/{TECH_GAMES.length*3}</strong></div>
          <div className="metric-tile"><span className="metric-label">Challenge stages cleared</span><strong className="metric-value">{CHALLENGES.reduce((n,a)=>n+adventureLevelCount(envelope.adventureDrafts,a.id),0)}/{CHALLENGES.length*3}</strong></div>
          <div className="metric-tile"><span className="metric-label">Missions finished</span><strong className="metric-value">{completedCount}/{totalMissions}</strong></div>
          <div className="metric-tile"><span className="metric-label">Solved on your own</span><strong className="metric-value">{independentMasteryCount}</strong></div>
          <div className="metric-tile"><span className="metric-label">Stars earned</span><strong className="metric-value"><Star size={17}/> {totalStars}</strong></div>
          <div className="metric-tile"><span className="metric-label">Stamps earned</span><strong className="metric-value">{earnedStamps.length}/8</strong></div>
        </div>
        {recommendation && (
          <div className="adaptive-mentor-strip no-print">
            <CompanionAvatar companionId="nila" expression="explaining" size={50} />
            <div style={{ flex: 1 }}>
              <strong>Nila · Try this next</strong>
              <p style={{ marginBottom: 0, fontSize: 'var(--text-sm)' }}>
                {recommendation.title}.
              </p>
            </div>
            <div className="meta-row">
              {envelope.lastVisitedRoute && isActiveMission(envelope.lastVisitedRoute.split('/').at(-1)??'') && (
                <Link to={envelope.lastVisitedRoute} className="btn btn-secondary">
                  Continue Learning
                </Link>
              )}
              <Link to={`/play/${recommendation.missionId}`} className="btn btn-primary">
                <span>Open mission</span>
                <ArrowRight size={16} aria-hidden="true" />
              </Link>
            </div>
          </div>
        )}

        {/* Missions Recommended for Independent Revision (Solved With Assistance) */}
        {assistedCount > 0 && (
          <div className="sim-control-card stack-sm no-print">
            <strong>Recommended for Independent Revision ({assistedCount})</strong>
            <p style={{ marginBottom: 0, fontSize: 'var(--text-sm)', color: 'var(--ink-secondary)' }}>
              These missions were completed with hints. Revisit them whenever ready to practice
              independently without losing any earned stamps.
            </p>
            <div className="meta-row">
              {Object.entries(envelope.progress)
                .filter(
                  ([id, entry]) =>
                    isActiveMission(id) && entry.assisted &&
                    (entry.status === 'digital-complete' ||
                      entry.status === 'artifact-pending' ||
                      entry.status === 'reviewed'),
                )
                .map(([mId]) => (
                  <Link key={mId} to={`/mission/${mId}`} className="btn btn-secondary">
                    Practice {getMissionById(mId)?.mission.title ?? 'mission'}
                  </Link>
                ))}
            </div>
          </div>
        )}

      </section>

      <Collection/>

      {/* Saved Artifacts */}
      {savedArtifacts.length > 0 && (
        <section className="stack-md" aria-labelledby="artifacts-heading">
          <h2 id="artifacts-heading">Things I made ({savedArtifacts.length})</h2>
          <div className="stack-md">
            {savedArtifacts.map(({ missionId, missionTitle, artifact, reviewed }) => (
              <article key={missionId} className="card stack-sm">
                <div className="meta-row">
                  <span className="pill pill-world">{missionTitle}</span>
                  <span className={`pill ${reviewed ? 'pill-ok' : 'pill-warn'}`}>
                    {reviewed ? 'Teacher Reviewed Locally' : 'Saved · Teacher Review Pending'}
                  </span>
                </div>
                <h3 style={{ marginBottom: 0 }}>
                  {artifact.title || `${missionTitle} Artifact`}
                </h3>
                <ol className="flowchart-nodes">
                  {artifact.steps.map((step, idx) => (
                    <li key={step.id} className="flowchart-node-wrap">
                      <div className="flowchart-node">
                        <span className="step-badge">{idx + 1}</span>
                        <p style={{ margin: '6px 0 0', fontWeight: 700, fontSize: 'var(--text-sm)' }}>
                          {step.label}
                        </p>
                      </div>
                    </li>
                  ))}
                </ol>
                <div className="no-print">
                  <Link to={`/mission/${missionId}`} className="btn btn-secondary">
                    Edit my work
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </section>
      )}

      <MathsPassport/>
      <LearningPassport/>
      <section className="card stack-md" aria-labelledby="field-notes-heading">
        <div className="mission-heading-row"><div><h2 id="field-notes-heading">My field notes</h2><p>Saved TWAU experiments, challenge plans and open-studio designs.</p></div><Link to="/explore" className="btn btn-primary no-print">Explore more <ArrowRight size={18}/></Link></div>
        <div className="studio-portfolio-grid">{ALL_EXPLORATIONS.flatMap(a=>a.levels.flatMap((l,i)=>{const d=envelope.adventureDrafts?.[recordKey(a.id,i)];if(!d)return [];const data=d.tested?l.run(d.tested):null;return [<article className="studio-portfolio-card" key={recordKey(a.id,i)}><span className="studio-portfolio-icon"><GameIcon name={a.icon} size={29}/></span><div><h3>{a.title}</h3><p>{l.title} · {d.saved?'Notes saved':'Draft'}{d.cleared?' · Level cleared':''}</p>{data&&<small>{data.tiles.map(t=>t.label+': '+t.value).join(' · ')}</small>}</div><Link to={`/explore/${a.id}?level=${i+1}`} className="btn btn-secondary no-print">Open notes</Link></article>];}))}</div>
        {!Object.keys(envelope.adventureDrafts??{}).length&&<p>No notes yet. Try an adventure or open studio.</p>}
      </section>
      {/* Skill Passport Stamps */}
      <section aria-labelledby="passport-units-heading" className="stack-md">
        <h2 id="passport-units-heading">Collect your skill stamps</h2>
        <label className="no-print">Show stamps for <select className="select-input" value={gradeFilter} onChange={e=>setGradeFilter(e.target.value)}><option value="all">All grades</option>{[3,4].map(g=><option key={g} value={String(g)}>Grade {g}</option>)}</select></label>
        <div className="units-grid">
          {stamps.filter(s=>gradeFilter==='all'||String(s.spec.grade)===gradeFilter).map(({ spec, completedMissions, totalMissions: unitTotal, earned }) => {
            const gradeSpec = curriculum.grades.find((g) => g.grade === spec.grade);
            const unitSpec = gradeSpec?.units.find((u) => u.id === spec.unitId);
            return (
              <article
                key={spec.unitId}
                className="card stack-sm"
                data-grade={spec.grade}
              >
                <div className="meta-row" style={{ justifyContent: 'space-between' }}>
                  <span className="pill pill-world">
                    Grade {spec.grade}
                  </span>
                  <span className={`pill ${earned ? 'pill-ok' : ''}`}>
                    {earned ? (
                      <CheckCircle2 size={14} aria-hidden="true" />
                    ) : (
                      <Award size={14} aria-hidden="true" />
                    )}
                    <span>
                      {earned
                        ? `Earned: ${spec.stampTitle}`
                        : `${completedMissions}/${unitTotal} missions`}
                    </span>
                  </span>
                </div>
                <h3 style={{ marginBottom: 0 }}>
                  {spec.stampTitle}
                </h3>
                <p>{unitSpec?.title}</p>
                <progress max={unitTotal} value={completedMissions} aria-label={`${unitSpec?.title} progress`}/>
                <div className="no-print">
                  <Link
                    to={`/grade/${spec.grade}/unit/${spec.unitId}`}
                    className="btn btn-secondary"
                  >
                    Explore unit
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      </section>
      <section className="card stack-md" aria-labelledby="creations-heading">
        <div className="mission-heading-row"><div><h2 id="creations-heading">My creations</h2><p>Designs from Make Lab, separate from game and worksheet results.</p></div><Link className="btn btn-primary no-print" to="/studio">Make something <ArrowRight size={18}/></Link></div>
        {STUDIO_SPECS.some(s=>envelope.studioDrafts?.[s.id])?<div className="studio-portfolio-grid">{STUDIO_SPECS.flatMap(s=>{const d=envelope.studioDrafts?.[s.id];return d?[<article className="studio-portfolio-card" key={s.id}><span className="studio-portfolio-icon"><GameIcon name={s.icon} size={32}/></span><div><h3>{s.title}</h3><p>{studioSummary(s,d.values)}</p><small>{d.saved?'Saved creation':'Draft'}</small>{s.id==='4.2'&&<div className="studio-portfolio-pixels" role="img" aria-label={`Pixel postcard: ${pixelRows(d.values).join(', ')}`}>{d.values.map((n,i)=><span key={i} data-lit={n===1}/>)}</div>}</div><Link className="btn btn-secondary no-print" to={`/studio/${s.id}`}>Open design</Link></article>]:[];})}</div>:<p>No designs yet. Choose a project in Make Lab.</p>}
      </section>
    </div>
  );
}
