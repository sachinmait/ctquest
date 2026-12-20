import { GRADE3_EXPANSION } from './grade3';
import { GRADE4_EXPANSION } from './grade4';
export const EXPANSION_GAMES=Object.fromEntries([...GRADE3_EXPANSION,...GRADE4_EXPANSION].map(g=>[g.id,g]));
export const getExpansionGame=(id:string)=>EXPANSION_GAMES[id];
