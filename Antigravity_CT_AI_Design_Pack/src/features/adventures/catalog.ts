import {GRADE3} from './grade3';
import {GRADE4} from './grade4';
import {GRADE5,CHALLENGES} from '@/features/expedition/content';
export {CHALLENGES};
import {TECH_GAMES} from '@/features/futuretech/content';
export {TECH_GAMES};
import {SANDBOXES} from './sandboxes';
import type {Level} from './types';
export const ADVENTURES=[...GRADE3,...GRADE4,...GRADE5];
export const ALL_EXPLORATIONS=[...ADVENTURES,...SANDBOXES,...CHALLENGES,...TECH_GAMES];
export {SANDBOXES};
export const getAdventure=(id:string|undefined)=>ALL_EXPLORATIONS.find(a=>a.id===id);
export type FieldRecord={values:number[];tested?:number[];passedTest?:number[];cleared:boolean;prediction:number;reflection:number;saved:boolean};
export type AdventureDrafts=Record<string,FieldRecord>;
export const recordKey=(id:string,index:number)=>id+':'+index;
export function validValues(level:Level,raw:unknown):raw is number[]{return Array.isArray(raw)&&raw.length===level.controls.length&&raw.every((a,i)=>Number.isInteger(a)&&a>=0&&a<level.controls[i]!.options.length);}
export function defaultRecord(level:Level):FieldRecord{return {values:[...level.initial],cleared:false,prediction:0,reflection:0,saved:false};}
export function sanitizeAdventureDrafts(raw:unknown):AdventureDrafts{
 const out:AdventureDrafts={};if(!raw||typeof raw!=='object'||Array.isArray(raw))return out;
 for(const s of ALL_EXPLORATIONS) for(const [i,level] of s.levels.entries()){
  const key=recordKey(s.id,i),item=Object.prototype.hasOwnProperty.call(raw,key)?(raw as Record<string,unknown>)[key]:undefined;
  if(!item||typeof item!=='object'||Array.isArray(item))continue;
  const d=item as Record<string,unknown>;
  if(!validValues(level,d.values))continue;
  const values=d.values;
  const tested=validValues(level,d.tested)?[...d.tested]:undefined;
  const pick=(x:unknown)=>typeof x==='number'&&Number.isInteger(x)&&x>=0&&x<=3?x:0;
  // A cleared level requires a known passing test snapshot. No open design is automatically marked correct.
  const passedTest=validValues(level,d.passedTest)&&level.run(d.passedTest).passed?[...d.passedTest]:undefined;
  const cleared=!s.creative&&d.cleared===true&&Boolean(passedTest);
  out[key]={values:[...values],tested,passedTest,cleared,prediction:pick(d.prediction),reflection:pick(d.reflection),saved:d.saved===true&&Boolean(tested?.every((n,i)=>n===values[i]))&&(s.creative||(pick(d.prediction)>0&&pick(d.reflection)>0))};
 }
 return out;
}
export const levelCount=(drafts:AdventureDrafts|undefined,id:string)=>[0,1,2].filter(i=>drafts?.[recordKey(id,i)]?.cleared).length;
