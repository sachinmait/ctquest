import {describe,it,expect} from 'vitest';
import {TECH_GAMES,STATIONS} from '@/features/futuretech/content';
import {getAdventure,recordKey,defaultRecord,sanitizeAdventureDrafts,validValues} from '@/features/adventures/catalog';
import {nearestCard,type LearnCard,evaluate} from '@/features/expedition/models';
import {getLesson} from '@/features/learning/catalog';
import {createDefaultEnvelope} from '@/features/progress/storage';
import {exportEnvelopeToJson,parseAndValidateImportJson} from '@/features/progress/exportImport';
describe('Grade 5 introductory AI lab',()=>{
 it('offers four stations, each with 4 games and three stages, separate from the canonical notebooks',()=>{
  expect(STATIONS).toHaveLength(4);expect(TECH_GAMES).toHaveLength(16);expect(new Set(TECH_GAMES.map(x=>x.id)).size).toBe(16);
  for(let i=1;i<=4;i++)expect(TECH_GAMES.filter(g=>g.chapter===i)).toHaveLength(4);
  for(const g of TECH_GAMES){expect(getAdventure(g.id)).toBe(g);expect(g.levels).toHaveLength(3);expect(getLesson(g.id)?.grade).toBe(5);expect(getLesson(g.id)?.subjects).toContain('CT');}
 });
 for(const g of TECH_GAMES)for(const l of g.levels)it(g.id+' · '+l.title+' tests the real setup',()=>{
  expect(validValues(l,l.example)).toBe(true);expect(l.run(l.example).passed).toBe(true);expect(l.run(l.initial).passed).toBe(false);
  expect(evaluate(l.model,[]).passed).toBe(false);expect(evaluate(l.model,l.example.map(()=>-1)).passed).toBe(false);
  expect(l.controls.every(c=>new Set(c.options).size===c.options.length)).toBe(true);
 });
 it('trains on selected labelled cards, not test labels; handles no cards and mixed nearest ties',()=>{
  const a:LearnCard={id:'a',dots:0,lines:0,label:0},b:LearnCard={id:'b',dots:2,lines:0,label:1},item:LearnCard={id:'test',dots:1,lines:0,label:0};
  expect(nearestCard([],item)).toBe('unsure');expect(nearestCard([a,b],item)).toBe('unsure');expect(nearestCard([a],item)).toBe(0);expect(nearestCard([b],item)).toBe(1);
  expect(nearestCard([a],{...item,label:1})).toBe(0);
  const stages=TECH_GAMES.flatMap(g=>g.levels).filter(l=>l.model.kind==='train');
  expect(stages).toHaveLength(4);
  for(const l of stages){if(l.model.kind!=='train')throw Error();const m=l.model;expect(m.pool.every(p=>m.tests.every(t=>t.id!==p.id))).toBe(true);expect(l.run(m.pool.map(p=>Number(p.label===0))).passed).toBe(false);expect(l.run(l.example).tiles.some(t=>t.label==='Test matches'&&t.value===m.tests.length+'/'+m.tests.length)).toBe(true);}
 });
 it('keeps old fields and authentic model results through export/import; rejects fake clears',()=>{
  const g=TECH_GAMES.find(g=>g.id==='tech-5-train-robot')!,l=g.levels[0]!,key=recordKey(g.id,0);
  const e=createDefaultEnvelope(),notes={...defaultRecord(l),values:l.example,tested:l.example,passedTest:l.example,cleared:true,saved:true,prediction:1,reflection:2};
  e.adventureDrafts={[key]:notes};e.mathProgress={'math-5-1-a':[1]};e.arcadeProgress={'G3-U1-M1':[1]};e.learningAnswers={[g.id]:getLesson(g.id)!.correct};
  const imported=parseAndValidateImportJson(exportEnvelopeToJson(e)).envelope!;
  expect(imported.adventureDrafts?.[key]).toEqual(notes);expect(imported.mathProgress).toEqual(e.mathProgress);expect(imported.arcadeProgress).toEqual(e.arcadeProgress);expect(imported.learningAnswers).toEqual(e.learningAnswers);
  expect(sanitizeAdventureDrafts({[key]:{...notes,passedTest:l.initial}})[key]?.cleared).toBe(false);
 });
});
