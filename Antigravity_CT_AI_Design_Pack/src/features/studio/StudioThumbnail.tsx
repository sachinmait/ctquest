import { GameIcon } from '@/features/arcade/GameIcon';
import type { StudioId } from './catalog';
import { MOTIFS } from './engine';
// Miniature editor previews, original CSS shapes and locally bundled icons.
export function StudioThumbnail({id}:{id:StudioId}){
 switch(id){
 case '3.1':return <div className="studio-thumbnail mini-garden" aria-hidden="true">{Array.from({length:16},(_,i)=><span key={i} data-piece={i===0?'robot':i===15?'goal':[5,6,9].includes(i)?'rock':[1,2,3,7,11].includes(i)?'trail':'grass'}>{i===0?<GameIcon name="robot" size={20}/>:i===15?<GameIcon name="flag" size={20}/>:[5,6,9].includes(i)?<GameIcon name="gem" size={14}/>:null}</span>)}</div>;
 case '3.2':return <div className="studio-thumbnail mini-pattern" aria-hidden="true">{[0,1,2,1,0,1,2,1].map((n,i)=><span key={i} style={{color:MOTIFS[n]!.colour}}><GameIcon name={MOTIFS[n]!.icon} size={24}/></span>)}</div>;
 case '3.3':return <div className="studio-thumbnail mini-gadget" aria-hidden="true"><GameIcon name="sun" size={30}/><GameIcon name="arrow" size={21}/><span><GameIcon name="lightbulb" size={37}/></span></div>;
 case '3.4':return <div className="studio-thumbnail mini-comic" aria-hidden="true">{['robot','shield','heart'].map(icon=><span key={icon}><GameIcon name={icon} size={27}/><i/></span>)}</div>;
 case '4.1':return <div className="studio-thumbnail mini-stage" aria-hidden="true"><span><GameIcon name="music" size={36}/></span><div><GameIcon name="repeat" size={22}/><GameIcon name="hand" size={20}/><GameIcon name="star" size={20}/></div></div>;
 case '4.2':return <div className="studio-thumbnail mini-pixels" aria-hidden="true">{['01100110','11111111','11111111','01111110','00111100','00011000','00000000','00000000'].join('').split('').map((n,i)=><span key={i} data-lit={n==='1'}/>)}</div>;
 case '4.3':return <div className="studio-thumbnail mini-samples" aria-hidden="true">{['leaf','leaf','flower','flower'].map((icon,i)=><span key={i} data-group={i<2?'A':'B'}><GameIcon name={icon} size={28}/></span>)}</div>;
 case '4.4':return <div className="studio-thumbnail mini-poster" aria-hidden="true"><GameIcon name="search" size={29}/><span><GameIcon name="check" size={16}/><i/></span><span><GameIcon name="check" size={16}/><i/></span><span><GameIcon name="help" size={16}/><i/></span></div>;
 }
}
