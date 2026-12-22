import {describe,it,expect} from 'vitest';
import {mathModel,mathAction,arcadeModel,arcadeAction,expansionModel,expansionAction} from '@/features/spatial/models';
import {MATH_GAMES} from '@/features/maths/catalog';
import {GAMES} from '@/features/arcade/catalog';
import {EXPANSION_GAMES} from '@/features/arcade/expansion/catalog';
import {blank,solved,moveTo,pathResult,pourState} from '@/features/maths/engine';
import {freshAttempt} from '@/features/arcade/types';
import {evaluate} from '@/features/arcade/engine';
import {initial,solved as expansionSolved} from '@/features/arcade/expansion/types';
describe('CT Quest 2.0 spatial game models',()=>{
 it('builds real scenes for all supported levels and reports coverage',()=>{
  const maths=MATH_GAMES.map(g=>({id:g.id,coverage:g.levels.filter(c=>mathModel(c,blank(c))).length}));
  const games=Object.values(GAMES).map(g=>({id:g.id,coverage:g.levels.filter(l=>arcadeModel(l,freshAttempt(),null)).length}));
  const xp=Object.values(EXPANSION_GAMES).map(g=>({id:g.id,coverage:g.levels.filter(l=>expansionModel(l,initial(l))).length}));
  const all=[...maths,...games,...xp];
  const summary=(set:typeof all)=>({games:set.filter(g=>g.coverage>0).length,full:set.filter(g=>g.coverage===3).length,levels:set.reduce((n,g)=>n+g.coverage,0),totalGames:set.length});
  console.log('Spatial coverage',JSON.stringify({maths:summary(maths),arcade:summary(games),expansion:summary(xp),total:summary(all)}));
  expect(all.filter(g=>g.coverage>0).length).toBeGreaterThan(10);
 });
 for(const g of MATH_GAMES)for(const [index,c] of g.levels.entries()){const a=blank(c),model=mathModel(c,a);if(!model)continue;
  it(g.id+' level '+(index+1)+' uses legal actions only',()=>{
   expect(model.objects.length+(model.net?.length??0)).toBeGreaterThan(0);expect(model.objects.every(o=>[o.x,o.y,o.z,o.w,o.h,o.d].every(Number.isFinite))).toBe(true);
   for(const action of [...new Set(model.objects.map(o=>o.action).filter(Boolean))]){
    const patch=mathAction(c,a,action!);expect(patch).not.toBeNull();
    if(c.kind==='path'&&patch?.moves){expect(moveTo(c.start,patch.moves[0]!,c.size,c.blocked)).not.toBeNull();expect(pathResult(c,patch.moves).visited.length).toBe(2);}
    if(c.kind==='paint'&&patch?.cells)expect(patch.cells.every((n,i)=>c.locked[i]===-1||n===a.cells[i])).toBe(true);
    if(c.kind==='pour'&&patch?.pours)expect(pourState(c,patch.pours).every((n,i)=>n>=0&&n<=c.capacity[i]!)).toBe(true);
   }
   if(c.kind==='path')expect(mathAction(c,a,'tile:-99')).toBeNull();
   if(c.kind==='paint')expect(mathAction(c,a,'cell:-1')).toBeNull();
   if(c.kind==='pour')expect(mathAction(c,a,'pour:hack')).toBeNull();
  });
 }
 it('does not reveal secret pixel code visually',()=>{const l=Object.values(GAMES).flatMap(g=>g.levels).find(l=>l.kind==='pixels'&&l.mode==='code')!;const a=freshAttempt(),m=arcadeModel(l,a,null)!;expect(m.labels.map(l=>l.text)).not.toContain('Target');expect(m.objects.filter(o=>o.action?.startsWith('pixel:'))).toHaveLength(64);});
 it('binary switch taps clear a level only with the actual target number',()=>{const l=Object.values(GAMES).flatMap(g=>g.levels).find(l=>l.kind==='binary')!;if(l.kind!=='binary')throw Error('fixture');let a=freshAttempt();for(let i=0;i<5;i++)if(l.target&(2**(4-i)))a={...a,...arcadeAction(l,a,'bit:'+i)};expect(evaluate(l,a).passed).toBe(true);expect(arcadeAction(l,a,'bit:9')).toBeNull();});
 it('coordinates and switch taps operate the actual expanded puzzle',()=>{const stage=Object.values(EXPANSION_GAMES).flatMap(g=>g.levels).find(p=>p.view(initial(p)).type==='stage')!;const values=initial(stage);for(const [i,n] of expansionAction(stage,values,'stage:'+stage.solution[0]+':'+stage.solution[1]))values[i]=n;values[2]=stage.solution[2]!;expect(expansionSolved(stage,values)).toBe(true);expect(expansionAction(stage,values,'stage:99:99')).toEqual([]);});
 it('paint actions can reach the authored target without changing fixed cells',()=>{const c=MATH_GAMES.flatMap(g=>g.levels).find(c=>c.kind==='paint')!;if(c.kind!=='paint')throw Error('fixture');let a=blank(c);for(let i=0;i<c.target.length;i++)if(a.cells[i]!==c.target[i])a={...a,...mathAction(c,a,'cell:'+i)};expect(solved(c,a)).toBe(true);});
});
