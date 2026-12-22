import {ArrowRight, Calculator, CheckCircle2} from 'lucide-react';
import {TRACK_ART} from '@/features/universe/explorerArt';
import {Link} from 'react-router-dom';
import {useProgress} from '@/features/progress/ProgressContext';
import {mathGamesForGrade} from './catalog';
import type {MathGrade} from './types';
const grades:MathGrade[]=[3,4,5];
const descriptions={3:'Shape puzzles, number trails and clever patterns.',4:'Build, measure, share and crack challenging codes.',5:'Explore fractions, angles, maps and number mysteries.'};
export function MathsWorldPicker(){
 const {envelope}=useProgress();
 return <div className="maths-world-picker">{grades.map(grade=>{
  const games=mathGamesForGrade(grade),done=games.filter(g=>envelope.mathProgress?.[g.id]?.length===3).length;
  return <Link className="maths-world-card" data-grade={grade} to={'/maths/grade/'+grade} key={grade}><div className="maths-world-art"><img className="maths-world-cover" src={TRACK_ART[grade].maths} alt="" width={768} height={512}/><span className="maths-grade-icon"><Calculator size={24}/> Grade {grade}</span></div><div className="maths-world-copy"><h3>Maths Quest</h3><p>{descriptions[grade]}</p><small>{done} of {games.length} games cleared</small><progress aria-label={'Grade '+grade+' Maths progress'} value={done} max={games.length}/><strong className="world-action">Start playing <ArrowRight size={19}/></strong></div></Link>;
 })}</div>;
}
export function MathsPassport(){
 const {envelope}=useProgress();
 return <section className="card stack-md"><h2>My Maths Quests</h2><p>Levels you have solved. These are game achievements, not teacher-reviewed marks.</p><div className="maths-world-picker">{grades.map(grade=>{
  const games=mathGamesForGrade(grade),cleared=games.reduce((n,g)=>n+(envelope.mathProgress?.[g.id]?.length??0),0);
  return <div className="stack-sm" key={grade}><h3>Grade {grade}</h3><progress aria-label={'Grade '+grade+' solved levels'} value={cleared} max={games.length*3}/><small>{cleared} of {games.length*3} levels cleared</small><Link to={'/maths/grade/'+grade} className="btn btn-secondary">{cleared===games.length*3?<CheckCircle2 size={18}/>:<ArrowRight size={18}/>} Open Maths</Link></div>;
 })}</div></section>;
}
