import {GAMES} from '@/features/arcade/catalog';
import {EXPANSION_GAMES} from '@/features/arcade/expansion/catalog';
import {countLevels,gameIdsForMission} from '@/features/arcade/release';
import {ADVENTURES,CHALLENGES,TECH_GAMES,levelCount,recordKey} from '@/features/adventures/catalog';
import {getGrade} from '@/features/curriculum/curriculum';
import {mathGamesForGrade} from '@/features/maths/catalog';
import {CHAPTERS,type MathGrade} from '@/features/maths/types';
import type {ProgressEnvelope} from '@/features/progress/storage';

export const PATH_GRADES=[3,4,5] as const;
export const TRACKS=[
 {id:'maths',title:'Maths Quest',description:'Numbers, shapes, patterns and problem solving.'},
 {id:'tech',title:'Future Tech',description:'Think logically, test ideas and discover AI.'},
 {id:'twau',title:'Explore TWAU',description:'Investigate the world around you.'},
 {id:'challenges',title:'Challenge World',description:'Bring your skills together in real-world missions.'},
] as const;
export type TrackId=typeof TRACKS[number]['id'];
export type PathGame={id:string;title:string;url:string;track:TrackId;levels:number};
export type PathGroup={id:string;title:string;games:PathGame[]};
export type PathTrack={id:TrackId;groups:PathGroup[]};
const adventureGame=(a:(typeof ADVENTURES)[number],track:TrackId):PathGame=>({id:a.id,title:a.title,url:'/explore/'+a.id,track,levels:a.levels.length});
function groupAdventures(items:typeof ADVENTURES,track:TrackId):PathGroup[]{
 const groups=new Map<number,PathGroup>();
 for(const a of [...items].sort((a,b)=>a.chapter-b.chapter)){
  const group=groups.get(a.chapter)??{id:track+'-'+a.chapter,title:a.chapterTitle,games:[]};
  group.games.push(adventureGame(a,track));groups.set(a.chapter,group);
 }
 return [...groups.values()];
}
export function buildPath(grade:MathGrade):PathTrack[]{
 const maths=mathGamesForGrade(grade);
 const tech=grade===5?groupAdventures(TECH_GAMES,'tech'):getGrade(grade).units.map(u=>({id:u.id,title:u.title,games:u.missions.flatMap(m=>gameIdsForMission(m.id).map(id=>{const g=GAMES[id]??EXPANSION_GAMES[id];if(!g)throw Error('Missing game '+id);return {id,title:g.title,url:'/play/'+id,track:'tech' as const,levels:g.levels.length};}))}));
 return [
  {id:'maths',groups:CHAPTERS[grade].map((title,i)=>({id:'maths-'+(i+1),title,games:maths.filter(g=>g.chapter===i+1).map(g=>({id:g.id,title:g.title,url:'/maths/play/'+g.id,track:'maths',levels:g.levels.length}))}))},
  {id:'tech',groups:tech},
  {id:'twau',groups:groupAdventures(ADVENTURES.filter(a=>a.grade===grade),'twau')},
  {id:'challenges',groups:[{id:'challenge-missions',title:'Real-world missions',games:CHALLENGES.filter(a=>a.grade===grade).map(a=>adventureGame(a,'challenges'))}]},
 ];
}
const CATALOG=Object.fromEntries(PATH_GRADES.map(g=>[g,buildPath(g)])) as Record<MathGrade,PathTrack[]>;
export const getPath=(grade:MathGrade)=>CATALOG[grade];
export type PathProgress=Pick<ProgressEnvelope,'mathProgress'|'arcadeProgress'|'adventureDrafts'>;
export function clearedLevels(game:PathGame,progress:PathProgress):number{
 const count=game.track==='maths'?countLevels(progress.mathProgress,game.id):game.url.startsWith('/play/')?countLevels(progress.arcadeProgress,game.id):levelCount(progress.adventureDrafts,game.id);
 return Math.min(game.levels,count);
}
export function pathStats(games:PathGame[],progress:PathProgress){
 return {completed:games.filter(g=>clearedLevels(g,progress)===g.levels).length,total:games.length,levels:games.reduce((n,g)=>n+g.levels,0),cleared:games.reduce((n,g)=>n+clearedLevels(g,progress),0)};
}
export const trackGames=(track:PathTrack)=>track.groups.flatMap(g=>g.games);
export function nextGame(games:PathGame[],progress:PathProgress){
 return games.find(g=>{const n=clearedLevels(g,progress);return n>0&&n<g.levels;})??games.find(g=>clearedLevels(g,progress)<g.levels);
}
export function gradeFromRoute(route:string|null|undefined):MathGrade|undefined{
 if(!route)return undefined;
 const [path,query]=route.split('?');
 const params=new URLSearchParams(query);
 const fromQuery=params.get('grade');
 if(path==='/learning-path'||path==='/subjects'||path==='/explore/challenges')return fromQuery==='3'||fromQuery==='4'||fromQuery==='5'?Number(fromQuery) as MathGrade:undefined;
 const match=path?.match(/^\/(?:grade\/|maths\/grade\/|future-tech\/grade\/|explore\/grade\/)([345])(?:\/|$)/);
 if(match)return Number(match[1]) as MathGrade;
 return PATH_GRADES.find(g=>getPath(g).some(t=>trackGames(t).some(a=>a.url===path)));
}

export function pathGameHref(game:PathGame,progress:PathProgress):string{
 if(!game.url.startsWith('/explore/'))return game.url;
 const firstUncleared=Array.from({length:game.levels},(_,i)=>i).find(i=>!progress.adventureDrafts?.[recordKey(game.id,i)]?.cleared);
 return game.url+'?level='+((firstUncleared??0)+1);
}

export function trackFromRoute(route:string|null|undefined):TrackId|undefined{
 if(!route)return undefined;
 const [path,query]=route.split('?');
 if(path==='/learning-path')return TRACKS.find(t=>t.id===new URLSearchParams(query).get('world'))?.id;
 if(path?.startsWith('/maths'))return 'maths';
 if(path?.startsWith('/future-tech/')||path?.startsWith('/grade/')||path?.startsWith('/play/')||path?.startsWith('/mission/')||path?.startsWith('/explore/tech-'))return 'tech';
 if(path?.startsWith('/explore/challenge'))return 'challenges';
 if(path?.startsWith('/explore'))return 'twau';
 return undefined;
}
export function learningPathHref(grade:MathGrade,route?:string|null):string{
 const track=trackFromRoute(route);
 return '/learning-path?grade='+grade+(track?'&world='+track:'');
}
