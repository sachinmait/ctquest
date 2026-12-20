import {useState,useId} from 'react';
import {Link} from 'react-router-dom';
import {ArrowRight} from 'lucide-react';
import {CompanionAvatar} from '@/features/companions/CompanionAvatar';
import {ReadAloudButton} from '@/features/audio/localSpeech';
import {useProgress} from '@/features/progress/ProgressContext';
import {getLesson,SUBJECTS} from './catalog';
import {DEMOS} from './demos';
import {getExperience} from './experiences';
export function LearningIntro({id,compact=false}:{id:string;compact?:boolean}){
 const lesson=getLesson(id);const [demoAnswer,setDemoAnswer]=useState<number|null>(null);const demoLabel=useId();
 if(!lesson)return null;
 const demo=DEMOS[lesson.skill];const item=getExperience(id);
 const tags=<div className="learning-tags">{lesson.subjects.map(s=><Link key={s} to={'/subjects?grade='+lesson.grade+'&subject='+s}>{SUBJECTS[s]}</Link>)}{item?.chapter&&<span>{item.chapter}</span>}</div>;
 const introduction=<div className="learning-conversation"><CompanionAvatar companionId="tara" size={52} decorative/><p>{lesson.discover}</p></div>;
 const example=<div className="learning-demo-content"><p>{lesson.how}</p><ReadAloudButton label="Hear how to play" text={lesson.discover+' '+lesson.how}/><div className="learning-conversation"><CompanionAvatar companionId="binni" expression="demonstrating" size={52} decorative/><div><strong>Try this little example with me.</strong><p id={demoLabel}>{demo.prompt}</p></div></div><div className="learning-choices" role="group" aria-labelledby={demoLabel}>{demo.choices.map((c,i)=><button type="button" className="btn btn-secondary" key={c} aria-pressed={demoAnswer===i} onClick={()=>setDemoAnswer(i)}>{c}</button>)}</div>{demoAnswer!==null&&<p className="learning-note" role="status">{demoAnswer===demo.correct?'You got it! ':'Nice try. Let’s work it out. '}{demo.why}</p>}</div>;
 if(compact)return <details className="learning-demo maths-intro" aria-label="Before you play"><summary>How to play · try an example</summary><div className="maths-intro-content">{tags}{introduction}{example}</div></details>;
 return <section className="learning-intro" aria-label="Before you play">{tags}{introduction}<details className="learning-demo"><summary>How to play · try an example</summary>{example}</details></section>;
}
export function LearningRecap({id}:{id:string}){
 const {envelope,recordLearningAnswer}=useProgress();const lesson=getLesson(id);const questionId=useId();
 if(!lesson)return null;
 const answer=envelope.learningAnswers?.[id];
 const correct=answer===lesson.correct;
 return <section className="learning-recap" aria-label="What I learnt">
  <div className="learning-conversation"><CompanionAvatar companionId="nila" expression="thinking" size={58} decorative/><div><h2>What I learnt</h2><p>{lesson.takeaway}</p></div></div>
  <p className="learning-connect"><strong>Try it in your world:</strong> {lesson.connection}</p>
  <details className="learning-demo" open={answer!==undefined||undefined}><summary>One more thought</summary><div className="learning-demo-content"><p id={questionId}>{lesson.question}</p><ReadAloudButton label="Hear the question" text={lesson.question+' '+lesson.choices.join('. ')}/><div className="learning-choices" role="group" aria-labelledby={questionId}>{lesson.choices.map((c,i)=><button type="button" key={c} className="btn btn-secondary" aria-pressed={answer===i} onClick={()=>recordLearningAnswer(id,i)}>{c}</button>)}</div>{answer!==undefined&&<div className="learning-note" data-correct={correct} role="status"><strong>{correct?'That’s right!':'Good effort. Have another look.'}</strong><p>{correct?lesson.takeaway:'Think about this: '+lesson.takeaway+' Try another answer when you’re ready.'}</p>{correct&&<Link to="/portfolio">See your learning passport <ArrowRight size={16}/></Link>}</div>}</div></details>
 </section>;
}
export function LearningRetry({hint}:{hint:string}){return <div className="learning-retry"><CompanionAvatar companionId="kiko" size={36} decorative/><p><strong>Let’s try together.</strong> {hint}</p></div>;}
