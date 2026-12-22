import {useProgress} from '@/features/progress/ProgressContext';
import {CompanionAvatar} from '@/features/companions/CompanionAvatar';
import {getLesson,SUBJECTS} from './catalog';
import {CONCEPT_INTROS} from './concepts';
import {ConceptExample} from './ConceptExample';
export function LearningIntro({id,instruction,compact:_compact=false}:{id:string;instruction?:string;compact?:boolean}){
 const lesson=getLesson(id);
 const {envelope}=useProgress();
 if(!lesson)return null;
 const how=instruction??lesson.how;
 return <section className="mission-intro teaching-panel" aria-label="Before you play">
  <div className="teaching-concept">
   <div className="teaching-mentor"><CompanionAvatar companionId={envelope.preferences.companionId} size={72} decorative/></div>
   <div className="mission-intro-copy"><h2>Before you play</h2><p className="concept-explanation">{CONCEPT_INTROS[id]}</p></div>
   <ConceptExample id={id}/>
  </div>
  <div className="teaching-how"><h2>How to play</h2><p>{how}</p></div>
 </section>;
}
export function LearningRecap({id}:{id:string}){
 const lesson=getLesson(id);
 if(!lesson)return null;
 return <section className="mission-takeaway" aria-label="What I learnt"><CompanionAvatar companionId="nila" size={44} expression="recognising" decorative/><div><p>{lesson.takeaway}</p><small className="takeaway-subjects">{lesson.subjects.map(s=>SUBJECTS[s]).join(" · ")}</small></div></section>;
}
export function LearningRetry({hint}:{hint:string}){return <div className="learning-retry"><CompanionAvatar companionId="kiko" size={36} decorative/><p><strong>Let’s try together.</strong> {hint}</p></div>;}
