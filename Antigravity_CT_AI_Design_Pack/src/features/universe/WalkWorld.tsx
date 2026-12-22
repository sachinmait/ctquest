import {lazy,Suspense,useEffect,useRef,useState,type KeyboardEvent} from 'react';
import {ArrowUp,ArrowDown,ArrowLeft,ArrowRight,MapPin,Compass,RotateCcw,RotateCw,Footprints,Lightbulb,Square} from 'lucide-react';
import {Link} from 'react-router-dom';
import {createExplorerScene,MENTORS,OUTFITS,type WalkSnapshot,type WalkControls} from './explorerScene';
import {ATLAS_POSTERS} from './atlas';
import {PLACES} from './places';
import {TRACK_ART} from './explorerArt';
import {CompanionAvatar} from '@/features/companions/CompanionAvatar';
import {COMPANIONS} from '@/features/companions/companions';
import {getPath,trackGames,nextGame,pathGameHref,type TrackId,type PathGame} from '@/features/learningPath/path';
import {useProgress} from '@/features/progress/ProgressContext';
import type {MathGrade} from '@/features/maths/types';
const WorldGame=lazy(()=>import('./WorldGame'));
const tips:Record<TrackId,Record<MathGrade,string>>={
 maths:{3:'Try drawing the shapes or counting small groups first. Can you spot something that repeats?',4:'Break the puzzle into two smaller problems. Solve the first one, then use it to help with the second.',5:'Try a simpler number first. Does your method still work with a bigger number?'},
 tech:{3:'Think of the steps you use to get ready for school. What would happen if you swapped two steps?',4:'Try your rule with two different examples. Does it work both times?',5:'An AI can learn from examples, but it can still get things wrong. Try a new example and check what happens.'},
 twau:{3:'Look for things that are alike and things that are different. What do you notice?',4:'Make a prediction, then change just one thing in your experiment. What happens?',5:'Look at your observations. Can you find a pattern and explain why it might happen?'},
 challenges:{3:'What is the first little thing you can do to solve the problem? Try it!',4:'Try two ways to solve the puzzle. Which one helps you more?',5:'Think about the people who will use your solution. How could you test whether it helps them?'},
};
const welcome:Record<TrackId,string>={maths:'Come solve a puzzle with me! Numbers and shapes are hiding everywhere.',tech:'Let’s see how clever instructions and examples help machines work.',twau:'Look around! There are so many discoveries waiting in nature.',challenges:'We have a real problem to solve. Let’s try an idea and see what works.'};
function MentorEncounter({grade,place,onSelect,onPlay}:{grade:MathGrade;place:TrackId;onSelect:(id:TrackId)=>void;onPlay?:(game:PathGame)=>void}){
 const {envelope}=useProgress();
 const [hint,setHint]=useState(false);
 const mentor=COMPANIONS[MENTORS[place]],games=trackGames(getPath(grade).find(t=>t.id===place)!),next=nextGame(games,envelope);
 return <div className="walk-mentor" aria-label={'Talk with '+mentor.name}>
  <CompanionAvatar companionId={mentor.id} size={76} expression={hint?'hint':'explaining'}/>
  <div className="walk-mentor-copy"><h3>{mentor.name} · {PLACES.find(p=>p.id===place)!.name}</h3><p>{hint?tips[place][grade]:welcome[place]}</p>{next?<p className="walk-next-label">Next game: <strong>{next.title}</strong></p>:<p className="walk-next-label">You’ve cleared this trail! Choose a favourite to play again.</p>}
   <div className="walk-mentor-actions"><button className="btn btn-secondary" onClick={()=>setHint(v=>!v)} aria-pressed={hint}><Lightbulb size={18}/> {hint?'Back to welcome':'Ask for a tip'}</button>{next&&(onPlay?<button className="btn btn-primary" onClick={()=>onPlay(next)}>Play here <ArrowRight size={18}/></button>:<Link className="btn btn-primary" to={pathGameHref(next,envelope)}>Play game <ArrowRight size={18}/></Link>)}<button className="btn btn-secondary" onClick={()=>onSelect(place)}>Open trail <ArrowRight size={18}/></button></div>
  </div>
 </div>;
}
type Props={grade:MathGrade;onSelect:(id:TrackId)=>void;finished:TrackId[];onFailure:()=>void;inlineGames?:boolean};
export default function WalkWorld({grade,onSelect,finished,onFailure,inlineGames=false}:Props){
 const canvas=useRef<HTMLCanvasElement>(null),controls=useRef<WalkControls|null>(null);
 const [state,setState]=useState<WalkSnapshot>({ready:false,moving:false,place:null,destination:null,node:'bend-challenges'});
 const [game,setGame]=useState<PathGame|null>(null);
 const {envelope}=useProgress();const discover=useRef<(track:TrackId)=>void>(()=>{});discover.current=track=>{const list=trackGames(getPath(grade).find(t=>t.id===track)!);const challenge=nextGame(list,envelope)??list[0];if(challenge)setGame(challenge);};
 const [follow,setFollow]=useState(true),[outfit,setOutfit]=useState(0);
 useEffect(()=>{if(!canvas.current)return;try{const world=createExplorerScene(canvas.current,grade,setState,onFailure,inlineGames?track=>discover.current(track):undefined);controls.current=world.controls;return()=>{controls.current=null;world.dispose();};}catch{onFailure();}},[grade,onFailure,inlineGames]);
 const step=(x:number,z:number)=>controls.current?.step(x,z);
 const keys=(e:KeyboardEvent<HTMLButtonElement>)=>{const points:Record<string,[number,number]>={arrowup:[0,-1],w:[0,-1],arrowdown:[0,1],s:[0,1],arrowleft:[-1,0],a:[-1,0],arrowright:[1,0],d:[1,0]};const p=points[e.key.toLowerCase()];if(p){e.preventDefault();if(!e.repeat)step(...p);}};
 const at=PLACES.find(p=>p.id===state.place),going=PLACES.find(p=>p.id===state.destination);
 return <div className="walk-world" data-testid="walk-world">
  <div className="island-viewport atlas-viewport walk-viewport">
   <canvas ref={canvas} data-testid="walk-canvas" data-ready={state.ready} aria-hidden="true"/>
   {!state.ready&&<div className="atlas-loading" role="status"><img src={ATLAS_POSTERS[grade]} alt=""/><span>Getting your explorer ready…</span></div>}
   {state.ready&&<div className="walk-hud"><span><Footprints size={18}/> {state.moving?going?'Walking to '+going.name:'Walking…':at?at.name:'Exploring the paths'}</span><button type="button" className="btn btn-secondary" onClick={()=>{const next=!follow;setFollow(next);controls.current?.view(next);}} aria-pressed={!follow}><Compass size={18}/> {follow?'See whole island':'Follow explorer'}</button></div>}
  </div>
  <div className="walk-controls">
   <div className="walk-control-panel"><div className="walk-dpad" role="group" aria-label="Move explorer">
    <button type="button" disabled={!state.ready} className="walk-up" aria-label="Walk up" onClick={()=>step(0,-1)} onKeyDown={keys}><ArrowUp/></button>
    <button type="button" disabled={!state.ready} className="walk-left" aria-label="Walk left" onClick={()=>step(-1,0)} onKeyDown={keys}><ArrowLeft/></button>
    <button type="button" disabled={!state.ready} className="walk-down" aria-label="Walk down" onClick={()=>step(0,1)} onKeyDown={keys}><ArrowDown/></button>
    <button type="button" disabled={!state.ready} className="walk-right" aria-label="Walk right" onClick={()=>step(1,0)} onKeyDown={keys}><ArrowRight/></button>
   </div><div className="walk-instructions"><strong>Where to, explorer?</strong><p>{inlineGames?'Tap a glowing crystal to discover a game, or walk to a mentor.':'Tap a place below, or use the arrows.'} On a keyboard, focus an arrow button and use WASD or arrow keys.</p><div className="walk-mini-actions"><button type="button" className="btn btn-secondary" disabled={!state.ready} aria-label="Turn camera left" onClick={()=>controls.current?.turn(-1)}><RotateCcw size={18}/></button><button type="button" className="btn btn-secondary" disabled={!state.ready} aria-label="Turn camera right" onClick={()=>controls.current?.turn(1)}><RotateCw size={18}/></button><button type="button" className="btn btn-secondary" disabled={!state.ready||!state.moving} onClick={()=>controls.current?.stop()}><Square size={16}/> Stop</button><button type="button" className="btn btn-secondary" disabled={!state.ready} onClick={()=>controls.current?.reset()}>Back to hub</button></div></div></div>
   <div className="walk-outfits" role="group" aria-label="Explorer outfit"><strong>Your outfit</strong>{OUTFITS.map((o,i)=><button key={o.name} aria-pressed={i===outfit} disabled={!state.ready} onClick={()=>{setOutfit(i);controls.current?.outfit(i);}} type="button"><span style={{background:o.coat,borderColor:o.cap}} aria-hidden="true"/>{o.name}</button>)}</div>
   <div className="walk-destinations" role="group" aria-label="Walk to a learning place">{PLACES.map(p=><button type="button" key={p.id} disabled={!state.ready} aria-pressed={state.place===p.id||state.destination===p.id} onClick={()=>controls.current?.go(p.id)} aria-label={'Walk to '+p.name}><img src={TRACK_ART[grade][p.id]} alt="" width={150} height={100}/><span><MapPin size={16}/>{p.name}</span><small>{finished.includes(p.id)?'Trail cleared':COMPANIONS[MENTORS[p.id]].name+' is here'}</small></button>)}</div>
   <div className="sr-only" role="status" aria-live="polite">{state.ready?(state.moving?(going?'Walking to '+going.name:'Walking'):(at?'Arrived at '+at.name+'. Meet '+COMPANIONS[MENTORS[at.id]].name: 'Ready to explore')):'Loading explorer'}</div>
   {state.place&&!state.moving&&<MentorEncounter grade={grade} key={grade+'-'+state.place} place={state.place} onSelect={onSelect} onPlay={inlineGames?g=>{controls.current?.stop();setGame(g);}:undefined}/>}
  </div>
  {game&&<Suspense fallback={<p role="status">Opening your game…</p>}><WorldGame game={game} onClose={()=>setGame(null)}/></Suspense>}
 </div>;
}
