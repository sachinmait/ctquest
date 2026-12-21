import {describe,it,expect} from 'vitest';
import {EXPEDITIONS,GRADE5,CHALLENGES,TWAU_CHAPTERS} from '@/features/expedition/content';
import {evaluate} from '@/features/expedition/models';
import {getAdventure,defaultRecord,recordKey,sanitizeAdventureDrafts,validValues} from '@/features/adventures/catalog';
import {createDefaultEnvelope} from '@/features/progress/storage';
import {exportEnvelopeToJson,parseAndValidateImportJson} from '@/features/progress/exportImport';
describe('New TWAU and interdisciplinary missions',()=>{
 it('covers all ten chapter pairs and three missions per grade',()=>{
  expect(GRADE5).toHaveLength(20);expect(TWAU_CHAPTERS).toHaveLength(10);expect(CHALLENGES).toHaveLength(9);
  expect(new Set(EXPEDITIONS.map(g=>g.title)).size).toBe(29);
  expect(EXPEDITIONS.reduce((n,g)=>n+g.levels.length,0)).toBe(87);
  for(const g of [3,4,5])expect(CHALLENGES.filter(x=>x.grade===g)).toHaveLength(3);
  for(const g of EXPEDITIONS){expect(getAdventure(g.id)).toBe(g);expect(g.levels.length).toBe(3);expect(g.lesson.answers).toHaveLength(3);}
 });
 for(const g of EXPEDITIONS)for(const [i,l] of g.levels.entries())it(g.id+' stage '+(i+1)+' checks actual model',()=>{
  expect(validValues(l,l.example)).toBe(true);expect(validValues(l,l.initial)).toBe(true);
  expect(l.run(l.example).passed).toBe(true);expect(l.run(l.initial).passed).toBe(false);
  expect(l.run(l.example).tiles).not.toEqual(l.run(l.initial).tiles);
  expect(evaluate(l.model,[]).passed).toBe(false);expect(evaluate(l.model,l.example.map(()=>-1)).passed).toBe(false);
  expect(l.controls.every(c=>new Set(c.options).size===c.options.length)).toBe(true);
 });
 it('accepts different valid routes, task orders, and resource allocations',()=>{
  const river=CHALLENGES.find(g=>g.id==='challenge-5-river')!;
  expect(river.levels[1]!.run([1,2]).passed).toBe(true);expect(river.levels[1]!.run([2,1]).passed).toBe(true);
  expect(river.levels[2]!.run([4,4,5]).passed).toBe(true);expect(river.levels[2]!.run([5,4,4]).passed).toBe(true);
  const school=GRADE5.find(g=>g.id==='5-4-b')!.levels[0]!;
  expect(school.run([0,1,2,3]).passed).toBe(true);expect(school.run([1,0,2,3]).passed).toBe(true);expect(school.run([0,0,2,3]).passed).toBe(false);
 });
 it('round-trips genuine stage field notes and preserves earlier records, rejecting false or unsafe imports',()=>{
  const g=CHALLENGES[0]!,l=g.levels[0]!,id=recordKey(g.id,0);
  const old=getAdventure('3-1')!.levels[0]!;
  const notes={values:l.example,tested:l.example,passedTest:l.example,cleared:true,prediction:1,reflection:2,saved:true};
  const e=createDefaultEnvelope();e.adventureDrafts={[id]:notes,'3-1:0':defaultRecord(old)};e.mathProgress={'math-5-1-a':[1]};
  const parsed=parseAndValidateImportJson(exportEnvelopeToJson(e));
  expect(parsed.ok).toBe(true);expect(parsed.envelope?.adventureDrafts).toEqual(e.adventureDrafts);expect(parsed.envelope?.mathProgress).toEqual(e.mathProgress);
  expect(sanitizeAdventureDrafts({[id]:{...notes,passedTest:l.initial}})[id]?.cleared).toBe(false);
  expect(sanitizeAdventureDrafts({[id]:{...notes,values:[9999]}})).toEqual({});
 });
});
