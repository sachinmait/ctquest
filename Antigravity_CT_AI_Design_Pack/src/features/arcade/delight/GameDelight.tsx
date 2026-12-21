import { Volume2, VolumeX, Star, Sparkles, ChevronDown } from 'lucide-react';
import { useEffect } from 'react';
import { CompanionAvatar } from '@/features/companions/CompanionAvatar';
import { COMPANIONS, type CompanionId, type MentorExpression } from '@/features/companions/companions';
import { useProgress } from '@/features/progress/ProgressContext';
import { ReadAloudButton } from '@/features/audio/localSpeech';
import { gameSound, silenceGameSounds } from '@/features/audio/gameSounds';

export function SoundToggle(){
 const {envelope,setAudioEnabled}=useProgress();
 const on=envelope.preferences.audioEnabled;
 useEffect(()=>{if(!on)silenceGameSounds();},[on]);
 useEffect(()=>()=>silenceGameSounds(),[]);
 return <button className="btn btn-secondary game-sound" type="button" aria-label={on?'Sound effects on':'Sound effects off'} aria-pressed={on} onClick={()=>{if(on)silenceGameSounds();else gameSound(true,'start');setAudioEnabled(!on);}}>
 {on?<Volume2 size={19}/>:<VolumeX size={19}/>}<span>Sound effects {on?'on':'off'}</span></button>;
}
export function GameCoach({title,instruction,feedback,level,help,onHelp}:{title:string;instruction:string;feedback:boolean|null;level:number;help:boolean;onHelp:()=>void}){
 const {envelope}=useProgress();
 const id:CompanionId=feedback===true?'nila':feedback===false||help?'kiko':level===0?envelope.preferences.companionId:'binni';
 const expression:MentorExpression=feedback===true?'recognising':feedback===false?'encouraging':help?'hint':'explaining';
 return <div className="game-coach delight-coach" data-mood={expression}>
  <button type="button" className="coach-friend" onClick={onHelp} aria-label={`Ask ${COMPANIONS[id].name} for a hint`} aria-expanded={help}>
   <CompanionAvatar companionId={id} expression={expression} size={76} animated={feedback!==null||help} decorative/>
   <span>{COMPANIONS[id].name} <ChevronDown size={13} aria-hidden="true"/></span>
  </button>
  <div className="coach-bubble"><h2>{title}</h2><p>{instruction}</p></div>
  <ReadAloudButton label="Listen" text={instruction}/>
 </div>;
}
export function GameCelebration({on}:{on:boolean}){
 if(!on)return null;
 return <span className="delight-celebration" aria-hidden="true"><Star size={19}/><Sparkles size={24}/><Star size={15}/></span>;
}
