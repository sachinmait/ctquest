import { describe,it,expect } from 'vitest';
import { EXPANSION_GAMES } from '@/features/arcade/expansion/catalog';
import { initial,solved } from '@/features/arcade/expansion/types';
import { GAMES } from '@/features/arcade/catalog';
import { activeGameIds,activeMissions,sanitizeArcadeProgress,gameMissionId } from '@/features/arcade/release';
import { createDefaultEnvelope } from '@/features/progress/storage';
import { exportEnvelopeToJson,parseAndValidateImportJson } from '@/features/progress/exportImport';

describe('second wave: 32 different mini-games, 96 new playable levels',()=>{
 it('keeps the 32 original games and 32 paired new games on their own IDs',()=>{
  const newGames=Object.values(EXPANSION_GAMES);
  expect(newGames.length).toBe(32);
  expect(new Set(newGames.map(g=>g.mechanic)).size).toBe(32);
  expect(new Set([...Object.values(GAMES),...newGames].map(g=>g.title)).size).toBe(64);
  expect(newGames.map(g=>g.missionId).sort()).toEqual(activeMissions().map(m=>m.mission.id).sort());
  expect(activeGameIds()).toHaveLength(64);
  expect(new Set(activeGameIds()).size).toBe(64);
  expect(newGames.every(g=>gameMissionId(g.id)===g.missionId)).toBe(true);
 });
 it('runs real state logic on every board, rejects initial and impossible states, accepts a valid solution',()=>{
  let levels=0;
  for(const g of Object.values(EXPANSION_GAMES)){
   expect(g.levels).toHaveLength(3);
   expect(new Set(g.levels.map(l=>l.title)).size).toBe(3);
   for(const p of g.levels){
    const desc=g.title+' / '+p.title;levels++;
    expect(solved(p,initial(p)),desc+' initial').toBe(false);
    expect(solved(p,p.solution),desc+' solution').toBe(true);
    expect(solved(p,[-1]),desc+' malformed').toBe(false);
    expect(solved(p,p.controls.map(c=>c.options.length)),desc+' bounds').toBe(false);
    expect(p.view(initial(p)).title).toBeTruthy();
    expect(p.view(p.solution).cards.length).toBeGreaterThan(0);
    expect(p.controls.some((c,i)=>c.initial!==p.solution[i]),desc+' interactions').toBe(true);
   }
  }
  expect(levels).toBe(96);
 });
 it('retains previously saved arcade and notebook progress and independently stores expansion levels',()=>{
  const progress=sanitizeArcadeProgress({'G3-U1-M1':[1,3],'G3-U1-M1-B':[1,2,2,4],'G5-U1-M1-B':[2],'G3-U1-M1-C':[3]});
  expect(progress).toEqual({'G3-U1-M1':[1,3],'G3-U1-M1-B':[1,2]});
  const data={...createDefaultEnvelope(),arcadeProgress:progress};
  const restored=parseAndValidateImportJson(exportEnvelopeToJson(data));
  expect(restored.ok).toBe(true);
  expect(restored.envelope?.arcadeProgress).toEqual(progress);
  expect(restored.envelope?.progress).toEqual({});
 });
 it('allows different valid task schedules and bridge networks where constraints allow',()=>{
  const schedule=EXPANSION_GAMES['G3-U1-M1-B']!.levels[1]!;
  expect(solved(schedule,[0,1,3])).toBe(true);
  expect(solved(schedule,[0,0,2])).toBe(false);
  const bridge=EXPANSION_GAMES['G3-U1-M3-B']!.levels[0]!;
  expect(solved(bridge,[1,1,0,0,0])).toBe(true);
  expect(solved(bridge,[1,0,1,0,0])).toBe(false);
 });
});
