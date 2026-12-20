import { curriculum, getAllMissions } from '@/features/curriculum/curriculum';
export const ACTIVE_GRADES = [3,4] as const;
export function isActiveGrade(grade:number):grade is 3|4 { return grade===3||grade===4; }
export function isActiveMission(id:string):boolean { return /^G[34]-U[1-4]-M[1-4]$/.test(id); }
export function isActiveGame(id:string):boolean { return /^G[34]-U[1-4]-M[1-4](?:-B)?$/.test(id); }
export function gameMissionId(id:string):string { return id.endsWith('-B')?id.slice(0,-2):id; }
export const gameIdsForMission=(id:string)=>isActiveMission(id)?[id,id+'-B']:[];
export const activeGameIds=()=>activeMissions().flatMap(x=>gameIdsForMission(x.mission.id));
export const gameIdsForGrade=(grade:number)=>activeMissions().filter(x=>x.grade.grade===grade).flatMap(x=>gameIdsForMission(x.mission.id));
export const activeGrades=curriculum.grades.filter(g=>isActiveGrade(g.grade));
export const activeMissions=()=>getAllMissions().filter(g=>isActiveGrade(g.grade.grade));
export const countLevels=(p:Record<string,number[]>|undefined,id:string)=>p?.[id]?.length??0;
export function sanitizeArcadeProgress(raw:unknown):Record<string,number[]> {
 if(!raw||typeof raw!=='object'||Array.isArray(raw))return {};
 const out:Record<string,number[]>={};
 for(const [id,levels] of Object.entries(raw)) if(isActiveGame(id)&&Array.isArray(levels)){
  const clean=[...new Set(levels.filter((n):n is number=>typeof n==='number'&&Number.isInteger(n)&&n>=1&&n<=3))].sort((a,b)=>a-b);
  if(clean.length)out[id]=clean;
 }
 return out;
}
