import {GameIcon} from '@/features/arcade/GameIcon';
import {getGame} from '@/features/arcade/catalog';
import {getExpansionGame} from '@/features/arcade/expansion/catalog';
import {getMathGame} from '@/features/maths/catalog';
import {getAdventure} from '@/features/adventures/catalog';
import type {CSSProperties} from 'react';
const palettes=[['#dfe8ff','#2d61b2','#f6bd63'],['#e4f4e8','#23774d','#f3bc6c'],['#f0e4fe','#7545ac','#a8def1'],['#fff0d8','#b86524','#78bfc8'],['#dff4f2','#226e78','#f7aa8a'],['#fbe4e6','#b14e70','#f8d16b']];
const mathIcons:Record<string,string>={code:'key',sequence:'repeat',cubes:'cube',net:'box',fraction:'circle',measure:'ruler',chart:'grid',clock:'clock',compass:'route',table:'number',tokens:'number',shape:'triangle'};
const arcadeIcons:Record<string,string>={order:'arrow',sort:'box',pattern:'star',maze:'route',build:'wrench',loop:'repeat',branch:'arrow',traffic:'traffic',binary:'number',pixels:'grid',chart:'database',classifier:'brain',tree:'search'};
function artSpec(id:string){
 const math=getMathGame(id),game=getGame(id)??getExpansionGame(id),adventure=getAdventure(id);
 if(math){const level=math.levels[0]!;const motif=level.kind==='paint'?'grid':level.kind==='path'?'route':level.kind==='pour'?'cup':level.kind==='pairs'?'square':mathIcons[level.visual.kind]??'number';return [motif,math.chapter%2?'triangle':'star','number'];}
 if(game){const lvl=game.levels[0]!;return [game.icon,'kind' in lvl?(arcadeIcons[lvl.kind]??'gear'):(lvl.controls[0]?.icon??'gear'),'star'];}
 if(adventure){return [adventure.icon,adventure.tech?'robot':adventure.challenge?'flag':'leaf',adventure.tech?'database':'flask'];}
 return ['star','route','sparkles'];
}
export function GameArtwork({id,compact=false}:{id:string;compact?:boolean}){
 const hash=Array.from(id).reduce((n,c)=>(n*31+c.charCodeAt(0))>>>0,7),palette=palettes[hash%palettes.length]!,motifs=artSpec(id);
 return <div className={'game-artwork'+(compact?' game-artwork-compact':'')} style={{'--art-bg':palette[0],'--art-main':palette[1],'--art-accent':palette[2],'--art-tilt':(hash%15-7)+'deg'} as CSSProperties} aria-hidden="true"><div className="art-orbit"/><span className="art-token art-small art-left"><GameIcon name={motifs[1]!} size={compact?17:30}/></span><span className="art-token art-main"><GameIcon name={motifs[0]!} size={compact?26:58}/></span><span className="art-token art-small art-right"><GameIcon name={motifs[2]!} size={compact?16:27}/></span><i/><i/><i/></div>;
}
