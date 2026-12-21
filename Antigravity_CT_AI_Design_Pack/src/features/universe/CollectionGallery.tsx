import {Award,ArrowRight,Check,Compass,Palette} from 'lucide-react';
import {Link} from 'react-router-dom';
import {useProgress} from '@/features/progress/ProgressContext';
import {GameIcon} from '@/features/arcade/GameIcon';
import {collectionFrom} from './collection';
import {useState,type CSSProperties} from 'react';
export function Collection({standalone=false}:{standalone?:boolean}){
 const {envelope}=useProgress(),{badges,projects,earned}=collectionFrom(envelope);
 const Heading=standalone?'h1':'h2';
 const [filter,setFilter]=useState<'all'|'3'|'4'|'5'>('all');
 return <section className="collection-gallery stack-md" aria-labelledby="collection-title"><div className="collection-heading"><div><Heading id="collection-title">My collection</Heading><p>Keep the badges and creations you earn through play.</p></div><span className="collection-medal"><Award size={24}/>{earned}/12 badges</span></div><div className="collection-filter" role="group" aria-label="Collection grade">{(['all','3','4','5'] as const).map(g=><button type="button" className="btn btn-secondary" key={g} aria-pressed={filter===g} onClick={()=>setFilter(g)}>{g==='all'?'All grades':'Grade '+g}</button>)}</div>
 <div className="collection-shelf">{badges.filter(b=>filter==='all'||String(b.grade)===filter).map(b=><Link to={b.href} key={b.id} className="collection-badge" data-earned={b.earned} style={{'--badge-colour':b.colour} as CSSProperties}><span className="badge-medallion">{b.earned?<Award size={42}/>:<Compass size={38}/>}</span><strong>{b.title}</strong><span>Grade {b.grade} · {b.subject}</span><small>{b.earned?<><Check size={15}/> Earned</>:b.completed+'/'+b.total+' games cleared'}</small><progress value={b.completed} max={b.total} aria-label={b.title+' grade '+b.grade+' progress'}/></Link>)}</div>
 <p className="collection-note">Earn a trail badge by clearing all its game levels. These are learning achievements, not school marks.</p>
 <h3>My inventions and designs</h3>{projects.length>0?<div className="collection-projects">{projects.map(p=><Link key={p.id} to={p.href} className="collection-project"><GameIcon name={p.icon} size={34}/><span><strong>{p.title}</strong><small>Saved {p.kind}</small></span><ArrowRight size={18}/></Link>)}</div>:<div className="collection-empty"><Palette size={34}/><p>Make and save something in a studio to put it on this shelf.</p><Link to="/studio" className="btn btn-primary">Create something <ArrowRight size={18}/></Link></div>}</section>;
}
