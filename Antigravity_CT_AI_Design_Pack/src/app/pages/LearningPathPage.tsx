import {TRACK_ART} from '@/features/universe/explorerArt';
import {JourneyMode} from '@/features/learning/JourneyMode';
import {WorldMap} from '@/features/universe/WorldMap';
import {GameArtwork} from '@/features/universe/GameArtwork';
import {ArrowRight,Check,ChevronDown,Compass,Globe,MapPin,Palette,Rocket,Route,Calculator,Bot,Flag} from 'lucide-react';
import {Link,useSearchParams} from 'react-router-dom';
import {useProgress} from '@/features/progress/ProgressContext';
import {CompanionAvatar} from '@/features/companions/CompanionAvatar';
import {GRADE_WORLD_META} from '@/features/curriculum/curriculum';
import {getPath,clearedLevels,gradeFromRoute,nextGame,PATH_GRADES,pathStats,pathGameHref,trackFromRoute,TRACKS,trackGames,type TrackId} from '@/features/learningPath/path';
import type {MathGrade} from '@/features/maths/types';
const icons={maths:Calculator,tech:Bot,twau:Globe,challenges:Rocket};
export function LearningPathPage(){
 const [params,setParams]=useSearchParams();
 const {envelope}=useProgress();
 const gradeParam=params.get('grade');
 const grade:MathGrade=gradeParam==='3'||gradeParam==='4'||gradeParam==='5'?Number(gradeParam) as MathGrade:gradeFromRoute(envelope.lastVisitedRoute)??3;
 const selected=TRACKS.find(t=>t.id===params.get('world'))?.id??(gradeFromRoute(envelope.lastVisitedRoute)===grade?trackFromRoute(envelope.lastVisitedRoute):undefined)??'maths';
 const tracks=getPath(grade),track=tracks.find(t=>t.id===selected)!;
 const all=tracks.flatMap(trackGames),games=trackGames(track),stats=pathStats(all,envelope),next=nextGame(games,envelope),currentStats=pathStats(games,envelope);
 const recommendGroup=track.groups.find(g=>g.games.some(a=>a.id===next?.id))?.id;
 const change=(g:MathGrade,world:TrackId)=>setParams({grade:String(g),world});
 const mentor=envelope.preferences.companionId,mode=envelope.preferences.journeyMode??'guided';
 return <div className="stack-lg learning-path" data-grade={grade}>
  <section className="path-hero" aria-labelledby="path-title">
   <div className="path-hero-copy">
    <h1 id="path-title">My learning path</h1><p>Pick a grade and follow your journey, one game at a time.</p>
    <div className="path-grade-switch" role="group" aria-label="Learning path grade">{PATH_GRADES.map(g=><button type="button" key={g} className="btn" onClick={()=>change(g,selected)} aria-pressed={g===grade}>Grade {g}</button>)}</div>
    <JourneyMode/><div className="path-hero-guide"><CompanionAvatar companionId={mentor} size={44} expression={stats.completed===stats.total?'recognising':'explaining'} animated decorative/><span>{stats.completed===stats.total?'You explored every trail! Revisit a favourite.':stats.cleared>0?'Great discoveries so far! Pick any place to keep exploring.':'Choose your own pace. You can visit any stop!'}</span></div>
   </div>
   <div className="path-hero-image"><img src={GRADE_WORLD_META[grade].coverSrc} alt="" width={720} height={480}/></div>
  </section>
  <section className="path-summary" aria-label={`Grade ${grade} progress`}>
   <div className="path-summary-icon"><Flag size={28} aria-hidden="true"/></div>
   <div className="path-summary-info"><h2>Grade {grade} journey</h2><p>{stats.completed} of {stats.total} games cleared · {stats.cleared} of {stats.levels} levels cleared</p><progress value={stats.cleared} max={stats.levels} aria-label="Grade journey level progress"/></div>
   <Link className="btn btn-secondary" to="/portfolio">My work <ArrowRight size={18}/></Link>
  </section>
  {mode==='guided'&&(<section className="path-next" aria-labelledby="path-next-title">
   <div className="path-next-icon">{next?<Compass size={32} aria-hidden="true"/>:<Check size={32} aria-hidden="true"/>}</div>
   <div><h2 id="path-next-title">{next?'Your next stop':'Trail complete!'}</h2><p>{next?next.title:'You cleared every game on this trail. Revisit a favourite or pick another trail.'}</p>{next&&<small>{clearedLevels(next,envelope)} of {next.levels} levels cleared</small>}</div>
   {next&&<Link className="btn btn-primary" to={pathGameHref(next,envelope)}>{clearedLevels(next,envelope)>0?'Continue game':'Start next game'} <ArrowRight size={18}/></Link>}
  </section>)}
  <section aria-labelledby="path-tracks-title" className="stack-md">
   <h2 id="path-tracks-title">Choose a trail</h2>
   <WorldMap key={mode} defaultInteractive={mode==='free'} defaultWalking={mode==='free'} grade={grade} selected={selected} onSelect={id=>change(grade,id)} finished={tracks.filter(t=>{const s=pathStats(trackGames(t),envelope);return s.total>0&&s.completed===s.total;}).map(t=>t.id)}/>
   <div className="path-track-grid" role="group" aria-label="Learning trails">{TRACKS.map(t=>{const s=pathStats(trackGames(tracks.find(x=>x.id===t.id)!),envelope);const Icon=icons[t.id];return <button type="button" key={t.id} className={'path-track-card path-track-'+t.id} aria-pressed={selected===t.id} onClick={()=>change(grade,t.id)}><span className="path-track-photo"><img src={TRACK_ART[grade][t.id]} alt="" width={768} height={512}/><span className="path-track-icon"><Icon size={28} aria-hidden="true"/></span></span><strong>{t.title}</strong><span className="path-track-description">{t.description}</span><small>{s.completed}/{s.total} games cleared</small><progress max={s.total} value={s.completed} aria-label={t.title+' progress'}/></button>;})}</div>
  </section>
  <section aria-labelledby="path-stops-title" className="stack-md">
   <div className="path-stops-heading"><div><h2 id="path-stops-title">{TRACKS.find(t=>t.id===selected)!.title} trail</h2><p>{currentStats.completed} of {currentStats.total} games cleared</p></div><span className="path-open-note"><Route size={18} aria-hidden="true"/> All stops open</span></div>
   <ol className="path-stop-list" key={grade+'-'+selected}>{track.groups.map((group,index)=>{const s=pathStats(group.games,envelope);const finished=s.completed===s.total&&s.total>0;return <li key={group.id} className="path-stop"><div className={'path-stop-marker'+(finished?' path-marker-done':'')}>{finished?<Check size={21} aria-hidden="true"/>:<MapPin size={21} aria-hidden="true"/>}<span className="sr-only">Stop {index+1}</span></div><details className="path-stop-card" open={mode==='free'||group.id===recommendGroup||(!next&&index===0)?true:undefined}><summary><div className="path-stop-title"><h3>{group.title}</h3><small>{s.completed} of {s.total} games cleared</small></div><progress max={s.total} value={s.completed} aria-label={group.title+' progress'}/><ChevronDown className="path-chevron" size={22} aria-hidden="true"/></summary><ul className="path-game-list">{group.games.map(g=>{const p=clearedLevels(g,envelope),done=p===g.levels;return <li key={g.id}><Link className={'path-game-link'+(mode==='guided'&&g.id===next?.id?' path-game-next':'')} to={pathGameHref(g,envelope)}><span className="path-game-icon">{done?<Check size={20} aria-hidden="true"/>:<GameArtwork id={g.id} compact/>}</span><div><strong>{g.title}</strong><small>{done?'Cleared':p>0?'In progress':'Ready to play'} · {p}/{g.levels} levels</small></div><ArrowRight size={18} aria-hidden="true"/></Link></li>;})}</ul></details></li>;})}</ol>
  </section>
  <section className="path-create"><Palette size={30} aria-hidden="true"/><div><h2>Make something of your own</h2><p>Free creative projects are separate from your game progress.</p></div><Link to="/studio" className="btn btn-secondary">Open Make Lab <ArrowRight size={18}/></Link>{grade!==5&&<Link to={'/explore/grade/'+grade} className="btn btn-secondary">Open studios <ArrowRight size={18}/></Link>}</section>
 </div>;
}
