import {getPath,PATH_GRADES,pathStats,trackGames,TRACKS} from '@/features/learningPath/path';
import {STUDIO_SPECS} from '@/features/studio/catalog';
import {SANDBOXES,recordKey} from '@/features/adventures/catalog';
import type {ProgressEnvelope} from '@/features/progress/storage';
import {PLACES} from './places';
export function collectionFrom(envelope:ProgressEnvelope){
 const badges=PATH_GRADES.flatMap(grade=>getPath(grade).map(track=>{
  const s=pathStats(trackGames(track),envelope),place=PLACES.find(p=>p.id===track.id)!;
  return {id:grade+'-'+track.id,grade,track:track.id,title:place.name,subject:TRACKS.find(t=>t.id===track.id)!.title,colour:place.colour,earned:s.total>0&&s.completed===s.total,completed:s.completed,total:s.total,href:'/learning-path?grade='+grade+'&world='+track.id};
 }));
 const projects=[
  ...STUDIO_SPECS.filter(s=>envelope.studioDrafts?.[s.id]?.saved).map(s=>({id:s.id,title:s.title,icon:s.icon,href:'/studio/'+s.id,kind:'design' as const})),
  ...SANDBOXES.filter(s=>envelope.adventureDrafts?.[recordKey(s.id,0)]?.saved).map(s=>({id:s.id,title:s.title,icon:s.icon,href:'/explore/'+s.id,kind:'experiment' as const}))
 ];
 return {badges,projects,earned:badges.filter(b=>b.earned).length};
}
