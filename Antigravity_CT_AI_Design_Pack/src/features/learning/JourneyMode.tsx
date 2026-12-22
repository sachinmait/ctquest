import {Compass,Route} from 'lucide-react';
import {useProgress} from '@/features/progress/ProgressContext';
export function JourneyMode(){
 const {envelope,setJourneyMode}=useProgress();
 const mode=envelope.preferences.journeyMode??'guided';
 return <div className="journey-choice" role="group" aria-label="How do you want to play?">
  <button type="button" aria-pressed={mode==='guided'} onClick={()=>setJourneyMode('guided')}><Route aria-hidden="true" size={23}/><span><strong>Guided journey</strong><small>Follow the next adventure</small></span></button>
  <button type="button" aria-pressed={mode==='free'} onClick={()=>setJourneyMode('free')}><Compass aria-hidden="true" size={23}/><span><strong>Free explore</strong><small>Go wherever curiosity takes you</small></span></button>
 </div>;
}
