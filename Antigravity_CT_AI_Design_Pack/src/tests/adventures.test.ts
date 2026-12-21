import {describe,it,expect} from 'vitest';
import {ADVENTURES,ALL_EXPLORATIONS,SANDBOXES,defaultRecord,recordKey,sanitizeAdventureDrafts,validValues} from '@/features/adventures/catalog';
import {createDefaultEnvelope} from '@/features/progress/storage';
import {exportEnvelopeToJson,parseAndValidateImportJson} from '@/features/progress/exportImport';
describe('TWAU adventure mechanics',()=>{
 it('covers original chapters once and each Grade 5 chapter twice, with 126 authored fixed-goal levels and four open experiences',()=>{
  expect(ADVENTURES.filter(a=>a.grade===3).map(a=>a.chapter)).toEqual(Array.from({length:12},(_,i)=>i+1));
  expect(ADVENTURES.filter(a=>a.grade===4).map(a=>a.chapter)).toEqual(Array.from({length:10},(_,i)=>i+1));
  expect(ADVENTURES.filter(a=>a.grade===5).map(a=>a.chapter)).toEqual(Array.from({length:10},(_,i)=>[i+1,i+1]).flat());
  expect(ADVENTURES.reduce((n,a)=>n+a.levels.length,0)).toBe(126);
  expect(new Set(ALL_EXPLORATIONS.map(a=>a.id)).size).toBe(71);
  expect(SANDBOXES.length).toBe(4);
 });
 for(const a of ADVENTURES)for(const l of a.levels){
  it(a.id+' '+l.title+' checks a real valid and invalid state',()=>{
   expect(validValues(l,l.example)).toBe(true);expect(validValues(l,l.initial)).toBe(true);
   const valid=l.run(l.example),invalid=l.run(l.initial);
   expect(valid.passed).toBe(true);expect(invalid.passed).toBe(false);
   expect(valid.tiles.length).toBeGreaterThan(1);
   expect(invalid.tiles.length).toBeGreaterThan(1);
   expect(valid.tiles.every(t=>t.value!==undefined&&!t.value.includes('NaN'))).toBe(true);
  });
 }
 for(const a of SANDBOXES)it(a.title+' changes its model without awarding correctness',()=>{
  const l=a.levels[0]!,first=l.run(l.initial),second=l.run(l.example);expect(first.passed).toBe(false);expect(second.passed).toBe(false);expect(first.tiles).not.toEqual(second.tiles);
 });
 it('preserves a genuine cleared result through retesting and refuses bogus imported snapshots',()=>{
  const a=ADVENTURES[0]!,l=a.levels[0]!,key=recordKey(a.id,0);
  const draft={...defaultRecord(l),tested:l.initial,passedTest:l.example,cleared:true};
  expect(sanitizeAdventureDrafts({[key]:draft})[key]?.cleared).toBe(true);
  expect(sanitizeAdventureDrafts({[key]:{...draft,passedTest:l.initial}})[key]?.cleared).toBe(false);
  expect(sanitizeAdventureDrafts({[key]:{...draft,values:[999]},unknown: draft})).toEqual({});
 });
 it('backs up and restores field note snapshots and accepts earlier backups',()=>{
  const a=ADVENTURES[0]!,l=a.levels[0]!,key=recordKey(a.id,0),e=createDefaultEnvelope();
  const notes={values:l.example,tested:l.example,passedTest:l.example,prediction:1,reflection:2,saved:true,cleared:true};
  e.adventureDrafts={[key]:notes};
  expect(parseAndValidateImportJson(exportEnvelopeToJson(e)).envelope?.adventureDrafts?.[key]).toEqual(notes);
  delete e.adventureDrafts;
  expect(parseAndValidateImportJson(exportEnvelopeToJson(e)).envelope?.adventureDrafts).toEqual({});
 });
});
