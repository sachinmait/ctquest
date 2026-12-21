import {GAMES} from '@/features/arcade/catalog';
import {EXPANSION_GAMES} from '@/features/arcade/expansion/catalog';
import {ALL_EXPLORATIONS} from '@/features/adventures/catalog';
import {STUDIO_SPECS} from '@/features/studio/catalog';
import {getLesson,LESSONS} from './catalog';
import {MATH_GAMES,chapterLabel} from '@/features/maths/catalog';
type Experience={id:string;title:string;url:string;chapter?:string;kind:'Game'|'Adventure'|'Studio'};
export const EXPERIENCES:Experience[]=[
 ...MATH_GAMES.map(g=>({id:g.id,title:g.title,url:"/maths/play/"+g.id,chapter:chapterLabel(g.grade,g.chapter),kind:"Game" as const})),
 ...Object.values(GAMES).map(g=>({id:g.id,title:g.title,url:'/play/'+g.id,kind:'Game' as const})),
 ...Object.values(EXPANSION_GAMES).map(g=>({id:g.id,title:g.title,url:'/play/'+g.id,kind:'Game' as const})),
 ...ALL_EXPLORATIONS.map(a=>({id:a.id,title:a.title,url:'/explore/'+a.id,chapter:a.tech?'Future Tech · '+a.chapterTitle:a.creative||a.challenge?undefined:'TWAU · Ch '+a.chapter+': '+a.chapterTitle,kind:a.tech?'Game' as const:a.creative?'Studio' as const:'Adventure' as const})),
 ...STUDIO_SPECS.map(s=>({id:'studio-'+s.id,title:s.title,url:'/studio/'+s.id,kind:'Studio' as const}))
];
export const getExperience=(id:string)=>EXPERIENCES.find(e=>e.id===id);
export const learningLibrary=LESSONS.flatMap(lesson=>{const experience=getExperience(lesson.id);return experience?[{...lesson,...experience}]:[];});
export const answeredCorrectly=(id:string,answer:number|undefined)=>answer!==undefined&&getLesson(id)?.correct===answer;
