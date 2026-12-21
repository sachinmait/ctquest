import {describe,it,expect} from 'vitest';
import {collectionFrom} from '@/features/universe/collection';
import {createDefaultEnvelope} from '@/features/progress/storage';
import {getPath,trackGames,PATH_GRADES} from '@/features/learningPath/path';
import {PLACES} from '@/features/universe/places';
describe('Adventure world uses real game and creation records',()=>{
 it('has four places per learner grade and 12 initially unearned trail badges',()=>{
  const c=collectionFrom(createDefaultEnvelope(false));
  expect(PLACES.map(p=>p.id)).toEqual(getPath(3).map(t=>t.id));
  expect(c.badges).toHaveLength(12);expect(c.earned).toBe(0);expect(c.projects).toEqual([]);
  expect(c.badges.reduce((n,b)=>n+b.total,0)).toBe(217);
 });
 it('only awards a trail badge after every authored level is cleared',()=>{
  const games=trackGames(getPath(3)[0]!);
  const e=createDefaultEnvelope(false);e.mathProgress=Object.fromEntries(games.map(g=>[g.id,[1,2,3]]));
  expect(collectionFrom(e).earned).toBe(1);
  e.mathProgress[games[0]!.id]=[1,2];expect(collectionFrom(e).earned).toBe(0);
 });
 it('only collects explicitly saved creative projects and preserves source routes',()=>{
  const e=createDefaultEnvelope(false);
  e.studioDrafts={'3.2':{values:[0,1,2,1,0],saved:true},'3.3':{values:[0,0,0],saved:false}};
  expect(collectionFrom(e).projects.map(p=>p.href)).toEqual(['/studio/3.2']);
  expect(collectionFrom(e).badges.every(b=>PATH_GRADES.includes(b.grade))).toBe(true);
 });
});
