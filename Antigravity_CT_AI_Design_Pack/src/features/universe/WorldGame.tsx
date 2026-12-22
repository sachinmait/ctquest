import {useState,useEffect,useRef} from 'react';
import {X} from 'lucide-react';
import {getMathGame} from '@/features/maths/catalog';
import {MathsPlayer} from '@/app/pages/MathsPage';
import {GameSession} from '@/app/pages/GamePage';
import {getGame} from '@/features/arcade/catalog';
import {getExpansionGame} from '@/features/arcade/expansion/catalog';
import {ExpansionGamePage} from '@/app/pages/ExpansionGamePage';
import {getMissionById} from '@/features/curriculum/curriculum';
import {gameMissionId} from '@/features/arcade/release';
import {getAdventure,recordKey} from '@/features/adventures/catalog';
import {Room} from '@/app/pages/AdventurePage';
import {useProgress} from '@/features/progress/ProgressContext';
import type {PathGame} from '@/features/learningPath/path';
function Embedded({game}:{game:PathGame}){
 const {envelope}=useProgress();const math=getMathGame(game.id),original=getGame(game.id),bonus=getExpansionGame(game.id),adventure=getAdventure(game.id),context=getMissionById(gameMissionId(game.id));
 const [level,setLevel]=useState(()=>Math.max(0,adventure?.levels.findIndex((_,i)=>!envelope.adventureDrafts?.[recordKey(game.id,i)]?.cleared)??0));
 if(math)return <MathsPlayer game={math} embedded/>;
 if(original&&context)return <GameSession game={original} context={context}/>;
 if(bonus&&context)return <ExpansionGamePage game={bonus} context={context}/>;
 if(adventure)return <Room key={level} spec={adventure} index={level} level={adventure.levels[level]!} setIndex={setLevel}/>;
 return <p>This game opens from the trail.</p>;
}
export default function WorldGame({game,onClose}:{game:PathGame;onClose:()=>void}){
 const ref=useRef<HTMLDialogElement>(null);
 useEffect(()=>{const el=ref.current;if(!el)return;el.showModal();return()=>{if(el.open)el.close();};},[]);
 return <dialog ref={ref} className="world-game-dialog" aria-label={game.title} onCancel={e=>{e.preventDefault();onClose();}}><div className="world-game-heading"><strong>{game.title}</strong><button className="btn btn-secondary" onClick={onClose}><X size={19}/> Back to island</button></div><div className="world-game-content"><Embedded game={game}/></div></dialog>;
}
