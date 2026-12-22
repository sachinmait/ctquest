import {describe,it,expect} from 'vitest';
import {writeFileSync} from 'node:fs';
import {netGeometry} from '@/features/spatial/fold';
import {mathModel,mathAction,arcadeModel,expansionModel,expansionAction,gardenRouteModel,studioPixelModel,gadgetModel} from '@/features/spatial/models';
import {environmentModel,environmentAction} from '@/features/spatial/environment';
import {MATH_GAMES} from '@/features/maths/catalog';
import {blank,solved} from '@/features/maths/engine';
import {GAMES} from '@/features/arcade/catalog';
import {freshAttempt} from '@/features/arcade/types';
import {EXPANSION_GAMES} from '@/features/arcade/expansion/catalog';
import {initial,solved as solvedExpansion} from '@/features/arcade/expansion/types';
import {ALL_EXPLORATIONS} from '@/features/adventures/catalog';
import {STUDIO_SPECS} from '@/features/studio/catalog';
import {EXPERIENCES} from '@/features/learning/experiences';
import type {Model} from '@/features/spatial/models';
const finite=(m:Model)=>m.objects.every(o=>[o.x,o.y,o.z,o.w,o.h,o.d,...(o.rotation??[])].every(Number.isFinite))&&m.labels.every(l=>[l.x,l.y,l.z,l.w].every(Number.isFinite));
type Review={id:string;title:string;kind:string;levels:number;spatial:number;direct:number;notes:string};
const review:Review[]=[];
function record(id:string,title:string,kind:string,models:(Model|null)[],notes:string){
 review.push({id,title,kind,levels:models.length,spatial:models.filter(Boolean).length,direct:models.filter(m=>Boolean(m?.net||m?.objects.some(o=>o.action)||m?.labels.some(l=>l.action))).length,notes:models.some(Boolean)&&!models.every(Boolean)?models.map((m,i)=>'Level '+(i+1)+': '+(m?'3D '+m.status:'2D (precise labels, data, sequence or comparison)')).join(' | '):notes});
}
describe('Spatial learning activity audit',()=>{
 it('each cube net closes and has the authored opposite faces, independent of answer rendering',()=>{
  const levels=MATH_GAMES.flatMap(g=>g.levels).filter(c=>c.kind==='slots'&&c.visual.kind==='net');
  expect(levels).toHaveLength(3);
  for(const c of levels){if(c.kind!=='slots'||c.visual.kind!=='net')throw Error('fixture');
   const unfolded=netGeometry(c.visual.faces,0),closed=netGeometry(c.visual.faces,1),middle=netGeometry(c.visual.faces,.5);
   expect(unfolded).toHaveLength(6);expect(closed).toHaveLength(6);expect(middle).toHaveLength(6);
   expect(unfolded.every(f=>Math.abs(f.centre.y-.08)<1e-6)).toBe(true);
   expect(new Set(closed.map(f=>f.centre.toArray().map(n=>n.toFixed(5)).join(','))).size).toBe(6);
   const pairs=closed.flatMap((a,i)=>closed.slice(i+1).filter(b=>a.normal.dot(b.normal)<-.999).map(b=>[a.name,b.name]));
   expect(pairs).toHaveLength(3);
   expect(pairs.some(p=>p.includes(c.fields[0]!.options[c.example[0]!]!)&&p.some(x=>x!==c.fields[0]!.options[c.example[0]!]!&&c.goal.includes('opposite '+x+'?')))).toBe(true);
   for(const a of closed){expect(closed.filter(b=>a!==b&&Math.abs(a.normal.dot(b.normal))<1e-6)).toHaveLength(4);}
  }
 });
 it('reviews every active experience with concrete representation and checks scenes for valid geometry',()=>{
  for(const g of MATH_GAMES){const models=g.levels.map(c=>mathModel(c,blank(c)));for(const m of models)if(m)expect(finite(m)).toBe(true);
   const notes=[...new Set(g.levels.map(c=>c.kind==='slots'?c.visual.kind:c.kind))].join('/');
   record(g.id,g.title,'Maths',models,models.every(Boolean)?'Spatial model: '+notes:'Retain readable 2D for '+notes+' where depth adds no learning information.');
   for(const c of g.levels)if(c.kind==='slots'&&c.visual.kind==='measure'){const a=blank(c),model=mathModel(c,a)!;for(const id of new Set(model.objects.flatMap(o=>o.action?[o.action]:[])))expect(mathAction(c,a,id)).not.toBeNull();expect(solved(c,a)).toBe(false);}
  }
  for(const g of Object.values(GAMES)){const models=g.levels.map(l=>arcadeModel(l,freshAttempt(),null));for(const m of models)if(m)expect(finite(m)).toBe(true);
   record(g.id,g.title,'Future Tech arcade',models,models.every(Boolean)?'Live '+g.levels[0].kind+' workbench.':'2D '+g.levels[0].kind+' supports exact labels, ordering, comparative reasoning or evidence.');
  }
  for(const g of Object.values(EXPANSION_GAMES)){const models=g.levels.map(l=>expansionModel(l,initial(l)));for(const m of models)if(m)expect(finite(m)).toBe(true);
   record(g.id,g.title,'Future Tech expansion',models,models.every(Boolean)?'Spatial '+g.levels[0].view(initial(g.levels[0])).title:'Keep '+g.levels[0].view(initial(g.levels[0])).type+' in 2D for legibility and precision.');
   for(const p of g.levels){const m=expansionModel(p,initial(p));if(!m)continue;for(const id of new Set(m.objects.flatMap(o=>o.action?[o.action]:[]))){const updates=expansionAction(p,initial(p),id);expect(updates.length).toBeGreaterThan(0);for(const [i,n] of updates)expect(n>=0&&n<p.controls[i]!.options.length).toBe(true);}expect(solvedExpansion(p,p.solution)).toBe(true);}
  }
  for(const g of ALL_EXPLORATIONS){const models=g.levels.map((l,i)=>environmentModel(l,l.initial,i));for(const [i,m] of models.entries()){if(!m)continue;expect(finite(m)).toBe(true);const l=g.levels[i]!;for(const id of new Set(m.objects.flatMap(o=>o.action?[o.action]:[]))){const update=environmentAction(l,l.initial,id);expect(update).not.toBeNull();if(update)expect(update[1]>=0&&update[1]<l.controls[update[0]]!.options.length).toBe(true);}}
   const previous=g.levels.every(l=>l.scene==='pottery'||l.scene==='sky');
   record(g.id,g.title,g.creative?'Sandbox':g.challenge?'Challenge':g.tech?'Grade 5 Future Tech':'TWAU',models,previous?'Existing dedicated 3D model retained (pottery/orbit).':models.every(Boolean)?'Live '+(g.levels[0]!.model?.kind??g.levels[0]!.scene)+' environment.':'2D '+(g.levels[0]!.model?.kind??g.levels[0]!.scene)+': clear comparison, evidence, sequence or reading.');
   if(previous)review.at(-1)!.spatial=g.levels.length;
  }
  for(const s of STUDIO_SPECS){const m=s.id==='3.1'?gardenRouteModel(s.initial,0):s.id==='3.3'?gadgetModel(s.initial,0):s.id==='4.2'?studioPixelModel(s.initial):null;if(m)expect(finite(m)).toBe(true);
   record('studio-'+s.id,s.title,'Make Lab',[m],m?'3D view tied to the saved creative state.':'Keep 2D creative editor for legible choices and artifacts.');
  }
  expect(review).toHaveLength(229);
  expect(new Set(review.map(r=>r.id)).size).toBe(229);expect(new Set(review.map(r=>r.id))).toEqual(new Set(EXPERIENCES.map(r=>r.id)));
  const summary=Object.values(review.reduce((a,r)=>{const o=a[r.kind]??={kind:r.kind,games:0,fullySpatial:0,partial:0,levels:0,spatial:0,direct:0};o.games++;o.levels+=r.levels;o.spatial+=r.spatial;o.direct+=r.direct;if(r.spatial===r.levels)o.fullySpatial++;else if(r.spatial)o.partial++;return a;},{} as Record<string,{kind:string;games:number;fullySpatial:number;partial:number;levels:number;spatial:number;direct:number}>));
  console.log('Spatial activity audit',JSON.stringify(summary));
  if(process.env.WRITE_SPATIAL_AUDIT==='1'){
   const csv=(v:unknown)=>'"'+String(v).replaceAll('"','""')+'"';
   writeFileSync('docs/SPATIAL-ACTIVITY-AUDIT.csv',['ID,Activity,World,Levels,3D levels,Direct 3D action levels,Decision',...review.map(r=>[r.id,r.title,r.kind,r.levels,r.spatial,r.direct,r.notes].map(csv).join(','))].join('\n')+'\n');
  }
 });
 it('rejects invalid control indices in environment and expansion models',()=>{
  const l=ALL_EXPLORATIONS.flatMap(x=>x.levels).find(x=>x.scene==='water')!;
  expect(environmentAction(l,l.initial,'control:-1')).toBeNull();expect(environmentAction(l,l.initial,'control:999')).toBeNull();
  const xp=Object.values(EXPANSION_GAMES).flatMap(x=>x.levels).find(x=>x.view(initial(x)).title==='Island links')!;
  expect(expansionAction(xp,initial(xp),'cycle:999')).toEqual([]);
 });
});
