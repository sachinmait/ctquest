import { describe,expect,it } from 'vitest';
import { GAMES } from '@/features/arcade/catalog';
import { evaluate, traceTraffic } from '@/features/arcade/engine';
import { freshAttempt, type Level } from '@/features/arcade/types';
import { activeMissions,sanitizeArcadeProgress } from '@/features/arcade/release';
import { createDefaultEnvelope } from '@/features/progress/storage';
import { exportEnvelopeToJson,parseAndValidateImportJson } from '@/features/progress/exportImport';

function solution(l:Level){
 const a=freshAttempt();
 switch(l.kind){
 case 'order':a.order=[...l.expected];break;
 case 'sort':a.mapping={...l.expected};break;
 case 'pattern':{let j=0;l.cells.forEach((x,i)=>{if(x===null)a.fills[i]=l.expected[j++]!;});break;}
 case 'maze':a.directions=l.solution;break;
 case 'build':a.mapping=Object.fromEntries(l.slots.map(s=>[s.id,l.accepted[s.id]![0]!]));break;
 case 'loop':a.repeat=l.repeat;a.body=l.target.slice(0,l.bodyLength);break;
 case 'branch':a.mapping={...l.expected};a.tested=l.cases.map(c=>c.id);break;
 case 'traffic':a.traffic=l.requests.flatMap((r,i)=>i>0?['stop',r]:[r]);break;
 case 'binary':a.bits=[16,8,4,2,1].map(v=>Boolean(l.target&v));break;
 case 'pixels':a.pixels=l.rows.join('').split('').map(x=>x==='1');break;
 case 'chart':a.counts=Object.fromEntries(l.buckets.map(b=>[b.id,l.observations.filter(x=>x===b.id).length]));break;
 case 'classifier':a.training=l.pool.map(t=>t.id);break;
 case 'tree':a.question=l.correctQuestion;a.yes=l.yesLeaf;a.no=l.noLeaf;a.mapping=Object.fromEntries(l.items.map(t=>[t.id,t.answer?a.yes:a.no]));break;
 }
 return a;
}
describe('Grade 3 and 4 mini-game catalog and exact rules',()=>{
 it('covers every active mission with 3 distinct, solvable levels',()=>{
  expect(Object.keys(GAMES).sort()).toEqual(activeMissions().map(x=>x.mission.id).sort());
  expect(Object.keys(GAMES)).toHaveLength(32);
  let n=0;const kinds=new Set<string>();
  for(const game of Object.values(GAMES)){
   expect(game.levels).toHaveLength(3);
   expect(new Set(game.levels.map(l=>l.title)).size).toBe(3);
   for(const l of game.levels){
    n++;kinds.add(l.kind);
    expect(evaluate(l,freshAttempt()).passed,`${game.id} ${l.title}: blank must not pass`).toBe(false);
    expect(evaluate(l,solution(l)).passed,`${game.id} ${l.title}: a valid solution must pass`).toBe(true);
   }
  }
  expect(n).toBe(96);expect(kinds.size).toBe(13);
 });
 it('accepts alternative legitimate lemonade sequences but rejects stirring before adding ingredients',()=>{
  const l=GAMES['G3-U1-M1']!.levels[0]!;
  expect(evaluate(l,{...freshAttempt(),order:['t0','t2','t1','t3','t4']}).passed).toBe(true);
  expect(evaluate(l,{...freshAttempt(),order:['t0','t3','t2','t1','t4']}).passed).toBe(false);
 });
 it('rejects hazardous transitions and accepts only trained model results',()=>{
  const l=GAMES['G4-U1-M4']!.levels[0]!;
  if(l.kind!=='traffic')throw new Error('wrong fixture');
  expect(traceTraffic(l,['car','walk']).safe).toBe(false);
  expect(traceTraffic(l,['both']).safe).toBe(false);
  expect(traceTraffic(l,['car','stop','walk']).served).toBe(2);
  const model=GAMES['G4-U3-M2']!.levels[0]!;
  if(model.kind!=='classifier')throw new Error('wrong fixture');
  expect(evaluate(model,{...freshAttempt(),training:model.pool.filter(s=>s.label==='A').map(s=>s.id)}).passed).toBe(false);
  expect(model.tests.every(t=>!model.pool.some(s=>s.id===t.id||(s.x===t.x&&s.y===t.y)))).toBe(true);
 });
 it('separates and sanitises achievements across backup import',()=>{
  const progress=sanitizeArcadeProgress({'G3-U1-M1':[1,1,3,4,'2'],'G5-U1-M1':[1],'bad':[1]});
  expect(progress).toEqual({'G3-U1-M1':[1,3]});
  const envelope={...createDefaultEnvelope(),arcadeProgress:progress};
  const restored=parseAndValidateImportJson(exportEnvelopeToJson(envelope));
  expect(restored.ok).toBe(true);
  expect(restored.envelope?.arcadeProgress).toEqual(progress);
  expect(restored.envelope?.progress).toEqual({});
 });
});
