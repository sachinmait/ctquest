import {useState} from 'react';
import {JourneyMode} from '@/features/learning/JourneyMode';
import {WorldMap} from '@/features/universe/WorldMap';
import {GameArtwork} from '@/features/universe/GameArtwork';
import {ArrowRight,Check,ChevronDown,MapPin,Map} from 'lucide-react';
import {Link,useSearchParams} from 'react-router-dom';
import {useProgress} from '@/features/progress/ProgressContext';
import {getPath,clearedLevels,gradeFromRoute,nextGame,PATH_GRADES,pathStats,pathGameHref,trackFromRoute,TRACKS,trackGames,type TrackId} from '@/features/learningPath/path';
import type {MathGrade} from '@/features/maths/types';
export function LearningPathPage(){
 const [params,setParams]=useSearchParams();
 const {envelope}=useProgress();
 const gradeParam=params.get('grade');
 const grade:MathGrade=gradeParam==='3'||gradeParam==='4'||gradeParam==='5'?Number(gradeParam) as MathGrade:gradeFromRoute(envelope.lastVisitedRoute)??3;
 const selected=TRACKS.find(t=>t.id===params.get('world'))?.id??(gradeFromRoute(envelope.lastVisitedRoute)===grade?trackFromRoute(envelope.lastVisitedRoute):undefined)??'maths';
 const tracks=getPath(grade),track=tracks.find(t=>t.id===selected)!;
 const games=trackGames(track),next=nextGame(games,envelope),stats=pathStats(games,envelope);
 const mode=envelope.preferences.journeyMode??'guided';
 const [showMap,setShowMap]=useState(false),[showGames,setShowGames]=useState(false);
 const recommendGroup=track.groups.find(g=>g.games.some(a=>a.id===next?.id))?.id;
 const change=(g:MathGrade,world:TrackId)=>setParams({grade:String(g),world});
 return <div className="learning-path path-simplified" data-grade={grade}>
  <section className="path-compact-header" aria-labelledby="path-title">
   <div><h1 id="path-title">My learning path</h1><p>Grade {grade} · {stats.completed} of {stats.total} games cleared</p></div>
   <div className="path-compact-controls"><label>Grade<select className="select-input" aria-label="Learning path grade" value={grade} onChange={e=>change(Number(e.target.value) as MathGrade,selected)}>{PATH_GRADES.map(g=><option key={g} value={g}>Grade {g}</option>)}</select></label><label>Learning world<select className="select-input" aria-label="Learning world" value={selected} onChange={e=>{change(grade,e.target.value as TrackId);setShowGames(true);}}>{TRACKS.map(t=><option key={t.id} value={t.id}>{t.title}</option>)}</select></label><JourneyMode compact onChange={()=>{setShowGames(false);setShowMap(false);}}/></div>
   {mode==='guided'&&<div className="path-compact-action"><div><strong>{next?next.title:'Trail complete!'}</strong>{next&&<small>{clearedLevels(next,envelope)} of {next.levels} levels cleared</small>}</div>{next&&<Link className="btn btn-primary" to={pathGameHref(next,envelope)}>{clearedLevels(next,envelope)>0?'Continue game':'Start next game'} <ArrowRight size={18}/></Link>}<button type="button" className="btn btn-secondary" aria-expanded={showMap} onClick={()=>setShowMap(v=>!v)}><Map size={18}/> {showMap?'Hide world map':'Explore world map'}</button></div>}
  </section>
  {(mode==='free'||showMap)&&<WorldMap key={grade+'-'+mode} defaultInteractive defaultWalking={mode==='free'} grade={grade} selected={selected} onSelect={id=>{change(grade,id);setShowGames(true);}} finished={tracks.filter(t=>{const s=pathStats(trackGames(t),envelope);return s.total>0&&s.completed===s.total;}).map(t=>t.id)}/>}
  {mode==='free'&&<button type="button" className="btn btn-secondary path-browse" aria-expanded={showGames} onClick={()=>setShowGames(v=>!v)}>{showGames?'Hide games':'Browse '+TRACKS.find(t=>t.id===selected)!.title+' games'} <ChevronDown size={18}/></button>}
  {(mode==='guided'||showGames)&&<section aria-labelledby="path-stops-title" className="stack-md">
   <div className="path-stops-heading"><h2 id="path-stops-title">{TRACKS.find(t=>t.id===selected)!.title}</h2><span>{stats.cleared}/{stats.levels} levels cleared</span></div>
   <ol className="path-stop-list" key={grade+'-'+selected}>{track.groups.map((group,index)=>{const s=pathStats(group.games,envelope);const finished=s.completed===s.total&&s.total>0;return <li key={group.id} className="path-stop"><div className={'path-stop-marker'+(finished?' path-marker-done':'')}>{finished?<Check size={21} aria-hidden="true"/>:<MapPin size={21} aria-hidden="true"/>}<span className="sr-only">Stop {index+1}</span></div><details className="path-stop-card" open={group.id===recommendGroup||(!next&&index===0)?true:undefined}><summary><div className="path-stop-title"><h3>{group.title}</h3><small>{s.completed} of {s.total} games cleared</small></div><progress max={s.total} value={s.completed} aria-label={group.title+' progress'}/><ChevronDown className="path-chevron" size={22} aria-hidden="true"/></summary><ul className="path-game-list">{group.games.map(g=>{const p=clearedLevels(g,envelope),done=p===g.levels;return <li key={g.id}><Link className={'path-game-link'+(mode==='guided'&&g.id===next?.id?' path-game-next':'')} to={pathGameHref(g,envelope)}><span className="path-game-icon">{done?<Check size={20} aria-hidden="true"/>:<GameArtwork id={g.id} compact/>}</span><div><strong>{g.title}</strong><small>{done?'Cleared':p>0?'In progress':'Ready to play'} · {p}/{g.levels} levels</small></div><ArrowRight size={18} aria-hidden="true"/></Link></li>;})}</ul></details></li>;})}</ol>
  </section>}
 </div>;
}
