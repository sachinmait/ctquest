import {G3_MATHS} from './grade3';
import {G4_MATHS} from './grade4';
import {G5_MATHS} from './grade5';
import {CHAPTERS,type MathGrade} from './types';
import type {Challenge} from './engine';
export const MATH_GAMES=[...G3_MATHS,...G4_MATHS,...G5_MATHS];
export const getMathGame=(id:string|undefined)=>MATH_GAMES.find(g=>g.id===id);
export const mathGamesForGrade=(g:number)=>MATH_GAMES.filter(x=>x.grade===g);
export const isMathGrade=(g:number):g is MathGrade=>g===3||g===4||g===5;
export const chapterLabel=(g:MathGrade,ch:number)=>'Mathematics · Ch '+ch+': '+CHAPTERS[g][ch-1];
export type MathProgress=Record<string,number[]>;
export function sanitizeMathProgress(raw:unknown):MathProgress{
 if(!raw||typeof raw!=='object'||Array.isArray(raw))return {};
 const out:MathProgress={};for(const g of MATH_GAMES){const a=Object.prototype.hasOwnProperty.call(raw,g.id)?(raw as Record<string,unknown>)[g.id]:undefined;if(!Array.isArray(a))continue;const clean=[...new Set(a.filter((v):v is number=>typeof v==='number'&&Number.isInteger(v)&&v>=1&&v<=g.levels.length))].sort((a,b)=>a-b);if(clean.length)out[g.id]=clean;}return out;
}
export function howTo(c:Challenge):string{
 switch(c.kind){
 case'path':return 'Use the arrow buttons to guide the explorer. Undo a move if needed, visit the marked stops, then check your route.';
 case'paint':return 'Study the source design. Tap squares on your own grid to fill or clear them. Check your transformed design.';
 case'pour':return 'Fill, empty or pour between the jugs. Watch the amounts change. Undo a move if needed, then check the target.';
 case'pairs':return 'Tap every cell that matches both row and column clues. Tap again to remove it, and check all your choices.';
 case'slots':{
  const hints:Record<string,string>={
   code:'Turn the alphabet wheel until the letters line up with the shift in the challenge. Look up each letter and choose its matching letter. Check your message.',
   sequence:'Look at the numbers or shapes in order. Work out the rule and choose the missing parts.',
   cubes:'Look at the stacks from different directions. Use the 3D view or the top plan to count the cubes, then choose your answer.',
   net:'Move the fold slider or tap Fold into cube. Turn the cube to inspect its six faces. Choose the face opposite the named face. You can also use the flat net.',
   fraction:'Look at the equal parts of each whole. Fill the strips or compare their shaded lengths, then choose your answer.',
   measure:'Choose how many of each item you need. Watch the total change and compare it with the target.',
   chart:'Read the labels and the scale or key. Count or compare the groups, then choose your answer.',
   clock:'Read the starting time on the clock. Work out how much time passes and select the matching time.',
   compass:'Look at the starting arrow. Follow the turns in the question, then choose the final direction.',
   table:'Read the row names and column names. Find the numbers you need and choose the answer.',
   tokens:'Use the given digits to build a number that follows the clues. Choose a digit for each position.',
   shape:'Count or compare the shapes using their sides, names and quantities. Choose the answer that matches.'
  };return (hints[c.visual.kind]??'Read the challenge, choose your answer and check your work.')+' You can change your choices and try again.';
 }
 }
}
