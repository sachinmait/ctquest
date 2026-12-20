import {describe,it,expect} from 'vitest';
import {MATH_GAMES,mathGamesForGrade,sanitizeMathProgress} from '@/features/maths/catalog';
import {createDefaultEnvelope} from '@/features/progress/storage';
import {exportEnvelopeToJson,parseAndValidateImportJson} from '@/features/progress/exportImport';
import {CHAPTERS} from '@/features/maths/types';
import {blank,fixture,solved,pathResult} from '@/features/maths/engine';
describe('CBSE Mathematics Quest',()=>{
 it('covers 43 chapters with exactly two games each and three challenges per game',()=>{
  expect(MATH_GAMES).toHaveLength(86);
  expect(new Set(MATH_GAMES.map(g=>g.id)).size).toBe(86);
  expect(new Set(MATH_GAMES.map(g=>g.title)).size).toBe(86);
  for(const grade of [3,4,5] as const){const games=mathGamesForGrade(grade);expect(games.length).toBe(CHAPTERS[grade].length*2);for(let ch=1;ch<=CHAPTERS[grade].length;ch++)expect(games.filter(g=>g.chapter===ch)).toHaveLength(2);}
  expect(MATH_GAMES.reduce((n,g)=>n+g.levels.length,0)).toBe(258);
 });
 for(const g of MATH_GAMES)for(const [i,c] of g.levels.entries())it(g.id+' L'+(i+1)+' has a valid fixture and rejects an empty attempt',()=>{
  const a=fixture(c);expect(solved(c,a),g.title+' '+c.goal).toBe(true);
  expect(solved(c,blank(c)),g.title+' '+c.goal).toBe(false);
  if(c.kind==='paint'){expect(c.source.length).toBe(c.size*c.size);expect(c.target.length).toBe(c.size*c.size);const change=c.target.findIndex((_,i)=>c.locked[i]===-1);const cells=[...a.cells];cells[change]=1-cells[change]!;expect(solved(c,{...a,cells})).toBe(false);}
  if(c.kind==='slots'){expect(c.fields.length).toBeGreaterThan(0);expect(c.fields.every(f=>f.options.length>1&&new Set(f.options).size===f.options.length)).toBe(true);expect(solved(c,{...a,values:[-1,...a.values.slice(1)]})).toBe(false);}
  if(c.kind==='path')expect(pathResult(c,a.moves).visited).not.toContain(undefined);
  if(c.kind==='pairs')expect(solved(c,{...a,pairs:a.pairs.slice(1)})).toBe(false);
 });
 it('round-trips maths progress without changing original records, and supports earlier backups',()=>{
  const e=createDefaultEnvelope();e.mathProgress={'math-5-15-b':[1,3]};e.arcadeProgress={'G3-U1-M1':[2]};
  const parsed=parseAndValidateImportJson(exportEnvelopeToJson(e));
  expect(parsed.ok).toBe(true);expect(parsed.envelope?.mathProgress).toEqual(e.mathProgress);
  expect(parsed.envelope?.arcadeProgress).toEqual(e.arcadeProgress);expect(parsed.envelope?.progress).toEqual({});
  delete e.mathProgress;expect(parseAndValidateImportJson(exportEnvelopeToJson(e)).envelope?.mathProgress).toEqual({});
 });
 it('keeps only actual maths IDs and level indices',()=>{expect(sanitizeMathProgress({'math-3-1-a':[3,1,1,0,4,'2'],fake:[1],'math-5-15-b':[2]})).toEqual({'math-3-1-a':[1,3],'math-5-15-b':[2]});});
});
