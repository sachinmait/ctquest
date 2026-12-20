import {Link,useSearchParams} from 'react-router-dom';
import {ArrowRight,BookOpen,CheckCircle2} from 'lucide-react';
import {SUBJECTS,SKILLS,type Subject} from '@/features/learning/catalog';
import {learningLibrary,answeredCorrectly} from '@/features/learning/experiences';
import {CompanionAvatar} from '@/features/companions/CompanionAvatar';
import {useProgress} from '@/features/progress/ProgressContext';
export function SubjectsPage(){
 const [params,setParams]=useSearchParams();const {envelope}=useProgress();
 const grade=params.get('grade')==='5'?5:params.get('grade')==='4'?4:3;
 const rawSubject=params.get('subject');const subject=rawSubject&&Object.hasOwn(SUBJECTS,rawSubject)?rawSubject as Subject:'all';
 const rawSkill=params.get('skill');const skill=SKILLS.find(s=>s===rawSkill)??'all';
 const results=learningLibrary.filter(l=>l.grade===grade&&(subject==='all'||l.subjects.includes(subject))&&(skill==='all'||l.skill===skill));
 const select=(key:string,value:string)=>{const next=new URLSearchParams(params);next.set(key,value);setParams(next);};
 return <div className="stack-lg learning-library" data-grade={grade}>
 <section className="studio-welcome"><div><h1>Play by subject</h1><p>What are you curious about today? Pick a subject or a thinking skill.</p></div><CompanionAvatar companionId="tara" size={94} decorative/></section>
 <div className="learning-filters card"><label>Grade<select aria-label="Grade" className="select-input" value={grade} onChange={e=>select('grade',e.target.value)}><option value={3}>Grade 3</option><option value={4}>Grade 4</option><option value={5}>Grade 5</option></select></label><label>Subject<select aria-label="Subject" className="select-input" value={subject} onChange={e=>select('subject',e.target.value)}><option value="all">All subjects</option>{Object.entries(SUBJECTS).map(([k,v])=><option key={k} value={k}>{v}</option>)}</select></label><label>Thinking skill<select aria-label="Thinking skill" className="select-input" value={skill} onChange={e=>select('skill',e.target.value)}><option value="all">All skills</option>{SKILLS.map(s=><option key={s}>{s}</option>)}</select></label></div>
 <p role="status">{results.length} things to try</p>
 <div className="learning-library-grid">{results.map(l=><Link className="learning-library-card" to={l.url} key={l.id}><div className="meta-row"><span>{l.kind} · {l.skill}</span>{answeredCorrectly(l.id,envelope.learningAnswers?.[l.id])&&<CheckCircle2 size={20} aria-label="Learning check correct"/>}</div><h2>{l.title}</h2><p>{l.discover}</p>{l.chapter&&<small>{l.chapter}</small>}<div className="learning-tags">{l.subjects.map(s=><span key={s}>{SUBJECTS[s]}</span>)}</div><strong>Let's go <ArrowRight size={17}/></strong></Link>)}</div>
 {!results.length&&<div className="card"><BookOpen size={28}/><p>No activities match both filters. Try another subject or skill.</p><button className="btn btn-secondary" onClick={()=>setParams({grade:String(grade)})}>Show all</button></div>}</div>;
}
export function LearningPassport(){
 const {envelope}=useProgress();const attempted=learningLibrary.filter(l=>envelope.learningAnswers?.[l.id]!==undefined);
 const correct=attempted.filter(l=>answeredCorrectly(l.id,envelope.learningAnswers?.[l.id]));
 return <section className="card stack-md" aria-labelledby="ideas-heading"><div className="mission-heading-row"><div><h2 id="ideas-heading">Ideas I've explored</h2><p>{attempted.length} of {learningLibrary.length} learning checks tried · {correct.length} correct on your latest try</p><small>These are practice answers, not a mastery score or teacher review.</small></div><Link to="/subjects" className="btn btn-secondary">Find an idea <ArrowRight size={18}/></Link></div>
 {attempted.length===0?<p>After playing, try Nila's “One more thought” to collect an idea here.</p>:<><div className="learning-skill-summary">{SKILLS.map(skill=>{const n=correct.filter(l=>l.skill===skill).length;return n>0?<span key={skill}>{skill}: {n}</span>:null;})}</div><div className="learning-passport-grid">{attempted.map(l=><Link className="learning-passport-item" key={l.id} to={l.url}><strong>{l.title}</strong><p>{l.takeaway}</p><small>{answeredCorrectly(l.id,envelope.learningAnswers?.[l.id])?'Correct on latest try':'Ready to revisit'} · {l.skill}</small></Link>)}</div></>}
 </section>;
}
