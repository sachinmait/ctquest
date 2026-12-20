import {describe,it,expect} from 'vitest';
import {STUDIO_SPECS,sanitizeStudioDrafts,validStudioValues} from '@/features/studio/catalog';
import {routeResult,gadgetResult,stageResult,pixelRows,exampleResult,studioSummary} from '@/features/studio/engine';
import {createDefaultEnvelope,loadLocalEnvelope,saveLocalEnvelope,STORAGE_KEY} from '@/features/progress/storage';
import {exportEnvelopeToJson,parseAndValidateImportJson} from '@/features/progress/exportImport';

describe('Make Lab',()=>{
 it('has one bounded design per current unit, all starters render summaries',()=>{
  expect(STUDIO_SPECS.map(s=>s.id)).toEqual(['3.1','3.2','3.3','3.4','4.1','4.2','4.3','4.4']);
  for(const s of STUDIO_SPECS){expect(validStudioValues(s,s.initial)).toBe(true);expect(studioSummary(s,s.initial)).not.toContain('undefined');}
 });
 it('validates imported creation fields and ignores forged ids and malformed drafts',()=>{
  expect(sanitizeStudioDrafts({'3.1':{values:[999],saved:true},'9.1':{values:[],saved:true},'3.3':{values:[1,0,2],saved:'yes',name:'ignored'}})).toEqual({'3.3':{values:[1,0,2],saved:false}});
  expect(sanitizeStudioDrafts({'4.2':{values:Array(64).fill(2),saved:true}})).toEqual({});
  expect(sanitizeStudioDrafts({'3.1':{values:[2,4,1,...Array(10).fill(4)],saved:true}})).toEqual({});
 });
 it('traces legal arrows, collision and off-board movement',()=>{
  expect(routeResult([0,1,1,1,1,...Array(8).fill(4)]).reached).toBe(true);
  expect(routeResult([1,2,2,2,2,...Array(8).fill(4)]).reached).toBe(true);
  expect(routeResult([2,0,...Array(11).fill(4)]).collision).toBe(true);
  expect(routeResult([2,1,2,...Array(10).fill(4)]).collision).toBe(true);
 });
 it('gadget changes output only from the chosen rule',()=>{
  for(let sensor=0;sensor<3;sensor++)for(let rule=0;rule<2;rule++)for(let out=0;out<3;out++){
   expect(gadgetResult([sensor,rule,out],rule).active).toBe(true);
   expect(gadgetResult([sensor,rule,out],1-rule).active).toBe(false);
  }
 });
 it('loop repeats the authored moves and branches on rainy weather',()=>{
  expect(stageResult([1,2,3,4,2,5],false)).toEqual([1,2,3,4,1,2,3,4,1,2,3,4]);
  expect(stageResult([1,2,3,4,2,5],true)).toEqual([5]);
 });
 it('binary rows encode the actual picture',()=>{
  const v=Array(64).fill(0);v[7]=1;v[8]=1;v[63]=1;
  expect(pixelRows(v)).toEqual(['00000001','10000000','00000000','00000000','00000000','00000000','00000000','00000001']);
 });
 it('learning examples use independent test points and actual nearest-example predictions',()=>{
  expect(exampleResult(Array(8).fill(0)).tests.every(t=>t.prediction==='uncertain')).toBe(true);
  expect(exampleResult([1,1,1,1,0,0,0,0]).matched).toBe(2);
  expect(exampleResult(Array(8).fill(1)).matched).toBe(4);
 });
 it('loads old progress, round-trips designs and never changes game or mission completion',()=>{
  const envelope=createDefaultEnvelope();
  envelope.arcadeProgress={'G3-U1-M1':[1,2]};
  envelope.studioDrafts={'4.2':{values:Array(64).fill(1),saved:true}};
  const imported=parseAndValidateImportJson(exportEnvelopeToJson(envelope));
  expect(imported.ok).toBe(true);
  expect(imported.envelope?.studioDrafts).toEqual(envelope.studioDrafts);
  expect(imported.envelope?.arcadeProgress).toEqual(envelope.arcadeProgress);
  expect(imported.envelope?.progress).toEqual({});
  saveLocalEnvelope(envelope);
  expect(loadLocalEnvelope().envelope.studioDrafts).toEqual(envelope.studioDrafts);
  const old={...envelope};delete old.studioDrafts;
  localStorage.setItem(STORAGE_KEY,JSON.stringify(old));
  expect(loadLocalEnvelope().envelope.studioDrafts).toEqual({});
  expect(loadLocalEnvelope().envelope.arcadeProgress).toEqual(envelope.arcadeProgress);
  localStorage.removeItem(STORAGE_KEY);
 });
});
