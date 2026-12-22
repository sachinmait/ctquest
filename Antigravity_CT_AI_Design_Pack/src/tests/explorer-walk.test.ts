import {describe,it,expect} from 'vitest';
import {createWalker,walkTo,advanceWalk,walkingPoint,walkingMoving,walkingPlace,chooseStep,haltWalk,routeBetween,neighborIds,WALK_START,WALK_STATION_IDS,WALK_NODES,WALK_EDGES,edgeKey} from '@/features/universe/walk';
import {groundHeight,MENTORS} from '@/features/universe/explorerScene';
import {getPath,trackGames} from '@/features/learningPath/path';
import profiles from '@/assets/explorer/walk-heights.json';
describe('Explorer navigation graph',()=>{
 for(const grade of [3,4,5] as const){
  it('grade '+grade+' has terrain coverage and existing games at all stations',()=>{
   for(const [a,b] of WALK_EDGES){const profile=(profiles[grade] as Record<string,number[]>)[edgeKey(a,b)]!;expect(profile.length).toBeGreaterThan(1);expect(profile.every(h=>h>=.1&&h<=.82)).toBe(true);}
   for(const track of getPath(grade)){const node='visit-'+track.id;expect(MENTORS[track.id]).toBeTruthy();expect(trackGames(track).length).toBeGreaterThan(0);
    const start=createWalker();let s=walkTo(start,node),steps=0;
    while(walkingMoving(s)&&steps++<250){const p=walkingPoint(s);s=advanceWalk(s,.06);const q=walkingPoint(s);expect(Math.hypot(p.x-q.x,p.z-q.z)).toBeLessThanOrEqual(.061);expect(groundHeight(grade,s)).toBeGreaterThan(.1);}
    expect(walkingPlace(s)).toBe(track.id);expect(s.node).toBe(node);
   }
  });
 }
 it('all station pairs have safe graph paths',()=>{for(const from of [WALK_START,...WALK_STATION_IDS])for(const to of WALK_STATION_IDS){let node=from;for(const next of routeBetween(from,to)){expect(neighborIds(node)).toContain(next);node=next;}expect(node).toBe(to);}});
 it('stops at a safe waypoint and can resume a new route',()=>{let s=advanceWalk(walkTo(createWalker(),'visit-maths'),.3);expect(s.edge).not.toBeNull();const target=s.edge!.to;s=advanceWalk(haltWalk(s),Infinity);expect(s.node).toBe(target);expect(walkingMoving(s)).toBe(false);s=advanceWalk(walkTo(s,'visit-challenges'),Infinity);expect(walkingPlace(s)).toBe('challenges');});
 it('directional control stays on the graph and reduced motion reaches the destination',()=>{const initial=createWalker();const s=advanceWalk(chooseStep(initial,{x:1,z:0}),Infinity);expect(neighborIds(initial.node)).toContain(s.node);const arrived=advanceWalk(walkTo(s,'visit-tech'),Infinity);expect(walkingPoint(arrived)).toEqual(WALK_NODES['visit-tech']);expect(walkingPlace(arrived)).toBe('tech');});
});
