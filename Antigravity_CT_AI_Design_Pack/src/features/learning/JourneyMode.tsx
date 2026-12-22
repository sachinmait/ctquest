import {Compass,Route} from 'lucide-react';
import {useProgress} from '@/features/progress/ProgressContext';
export function JourneyMode({compact=false,onChange}:{compact?:boolean;onChange?:()=>void}={}){
 const {envelope,setJourneyMode}=useProgress();
 const mode=envelope.preferences.journeyMode??'guided';
 return <div className={compact?"journey-choice journey-compact":"journey-choice"} role="group" aria-label="How do you want to play?">
  <button type="button" aria-pressed={mode==='guided'} onClick={()=>{if(mode!=='guided')onChange?.();setJourneyMode('guided');}}><Route aria-hidden="true" size={23}/><span><strong>Guided journey</strong>{!compact&&<small>Follow the next adventure</small>}</span></button>
  <button type="button" aria-pressed={mode==='free'} onClick={()=>{if(mode!=='free')onChange?.();setJourneyMode('free');}}><Compass aria-hidden="true" size={23}/><span><strong>Free explore</strong>{!compact&&<small>Go wherever curiosity takes you</small>}</span></button>
 </div>;
}
