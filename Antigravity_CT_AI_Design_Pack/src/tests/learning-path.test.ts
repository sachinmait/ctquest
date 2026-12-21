import {describe,expect,it} from 'vitest';
import {getPath,PATH_GRADES,trackGames,pathStats,nextGame,gradeFromRoute,pathGameHref} from '@/features/learningPath/path';
import {activeGameIds} from '@/features/arcade/release';
import {MATH_GAMES} from '@/features/maths/catalog';
import {ADVENTURES,CHALLENGES,TECH_GAMES,defaultRecord,recordKey} from '@/features/adventures/catalog';
describe('Learning path uses the released game catalog',()=>{
 const games=PATH_GRADES.flatMap(g=>getPath(g).flatMap(trackGames));
 it('covers every fixed-goal game exactly once, no archived or free-design activities',()=>{
  const ids=[...activeGameIds(),...MATH_GAMES.map(g=>g.id),...ADVENTURES.map(a=>a.id),...CHALLENGES.map(a=>a.id),...TECH_GAMES.map(a=>a.id)];
  expect(games).toHaveLength(217);
  expect(new Set(games.map(g=>g.id)).size).toBe(217);
  expect(games.map(g=>g.id).sort()).toEqual(ids.sort());
  expect(games.reduce((n,g)=>n+g.levels,0)).toBe(651);
  expect(PATH_GRADES.map(g=>getPath(g).map(t=>trackGames(t).length))).toEqual([[28,32,12,3],[28,32,10,3],[30,16,20,3]]);
 });
 it('reflects actual game levels and prioritises a partially cleared game',()=>{
  const track=trackGames(getPath(3)[0]!);
  const game=track[1]!;
  expect(nextGame(track,{})).toBe(track[0]);
  const progress={mathProgress:{[game.id]:[1]}};
  expect(nextGame(track,progress)).toBe(game);
  expect(pathStats(track,progress)).toEqual({completed:0,total:28,levels:84,cleared:1});
  const complete={mathProgress:{[game.id]:[1,2,3]}};
  expect(pathStats(track,complete).completed).toBe(1);
  expect(nextGame(track,complete)).toBe(track[0]);
  expect(nextGame(track,{mathProgress:Object.fromEntries(track.map(g=>[g.id,[1,2,3]]))})).toBeUndefined();
 });
 it('resumes adventure at first uncleared level',()=>{
  const game=trackGames(getPath(5)[1]!)[0]!,spec=TECH_GAMES.find(a=>a.id===game.id)!;
  const progress={adventureDrafts:{[recordKey(game.id,0)]:{...defaultRecord(spec.levels[0]!),cleared:true}}};
  expect(pathGameHref(game,progress)).toBe(game.url+'?level=2');
  expect(pathStats([game],progress).cleared).toBe(1);
 });
 it('finds the appropriate grade from paths and resume routes',()=>{
  expect(gradeFromRoute('/learning-path?grade=5&world=tech')).toBe(5);
  expect(gradeFromRoute('/maths/play/math-4-1-a?level=2')).toBe(4);
  expect(gradeFromRoute('/play/G3-U1-M1')).toBe(3);
  expect(gradeFromRoute('/explore/challenge-5-river?level=3')).toBe(5);
  expect(gradeFromRoute('/learning-path?grade=6')).toBeUndefined();
 });
});
