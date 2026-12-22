import {describe,it,expect} from 'vitest';
import {getLesson,LESSONS,sanitizeLearningAnswers,SUBJECTS,SKILLS} from '@/features/learning/catalog';
import {EXPERIENCES,learningLibrary,answeredCorrectly} from '@/features/learning/experiences';
import {CONCEPT_EXAMPLES} from '@/features/learning/examples';
import {CONCEPT_INTROS} from '@/features/learning/concepts';
import {DEMOS} from '@/features/learning/demos';
import {createDefaultEnvelope} from '@/features/progress/storage';
import {exportEnvelopeToJson,parseAndValidateImportJson} from '@/features/progress/exportImport';
describe('Learning enrichment',()=>{
 it('covers every existing experience exactly once, with unique learning copy and questions',()=>{
  expect(EXPERIENCES).toHaveLength(229);
  expect(LESSONS).toHaveLength(229);
  expect(learningLibrary).toHaveLength(229);
  expect([...LESSONS.map(l=>l.id)].sort()).toEqual(EXPERIENCES.map(e=>e.id).sort());
  for(const key of ['id','discover','takeaway','connection','question'] as const)expect(new Set(LESSONS.map(l=>l[key])).size,key+': '+LESSONS.filter((l,i)=>LESSONS.findIndex(x=>x[key]===l[key])!==i).map(l=>l.id+' '+l[key]).join('; ')).toBe(229);
  expect(new Set(LESSONS.filter(l=>!l.id.startsWith('math-')).map(l=>l.how)).size).toBe(143);
  for(const l of LESSONS){expect(l.subjects.length).toBeGreaterThan(0);expect(l.subjects.every(s=>Object.hasOwn(SUBJECTS,s))).toBe(true);expect(SKILLS).toContain(l.skill);expect(DEMOS[l.skill].choices).toHaveLength(2);expect(l.choices).toHaveLength(3);expect(new Set(l.choices).size).toBe(3);expect(l.correct).toBeGreaterThanOrEqual(0);expect(l.correct).toBeLessThan(3);}
  for(const i of [0,1,2])expect(LESSONS.filter(l=>l.correct===i).length).toBeGreaterThan(10);
  expect(learningLibrary.filter(l=>l.kind==='Adventure'&&l.chapter)).toHaveLength(42);
 });
 it('has a distinct concise concept introduction for every playable experience',()=>{
  expect(Object.keys(CONCEPT_INTROS).sort()).toEqual(EXPERIENCES.map(e=>e.id).sort());
  expect(new Set(Object.values(CONCEPT_INTROS)).size).toBe(229);
  for(const intro of Object.values(CONCEPT_INTROS)){expect(intro.split(/\s+/).length).toBeGreaterThan(10);expect(intro.split(/\s+/).length).toBeLessThan(65);}
  expect(CONCEPT_INTROS['math-3-1-a']).toContain('A becomes B');
 });
 it('covers every experience with a valid, readable worked illustration',()=>{
  expect(Object.keys(CONCEPT_EXAMPLES).sort()).toEqual(EXPERIENCES.map(e=>e.id).sort());
  for(const [id,groups] of Object.entries(CONCEPT_EXAMPLES)){
   expect(groups.length,id).toBeGreaterThan(0);
   expect(groups.flat().every(t=>t.trim().length>0),id).toBe(true);
   for(const token of groups.flat().filter(t=>t.startsWith('@'))){
    const [kind,...parts]=token.slice(1).split(':');
    const data=parts.join(':');
    expect(data,id).not.toBe('');
    if(kind==='frac'){const [n,d]=data.split('/').map(Number);expect(Number.isInteger(n)&&Number.isInteger(d)&&n!>=0&&d!>0&&n!<=d!&&d!<=12,id).toBe(true);}
    if(kind==='bar'){const [,v,max]=parts;expect(Number(v)>=0&&Number(v)<=Number(max)&&Number(max)>0,id).toBe(true);}
    if(kind==='pixels'){const rows=data.split('/');expect(rows.every(r=>/^[01]+$/.test(r)&&r.length===rows[0]!.length),id).toBe(true);}
    if(kind==='binary')expect(data,id).toMatch(/^[01]+$/);
    if(kind==='beads')expect(data,id).toMatch(/^[RBYG]+$/);
    if(kind==='mirror')expect(data,id).toBe([...data].reverse().join(''));
    if(kind==='array'){const [r,c]=data.split('x').map(Number);expect(r!>0&&r!<10&&c!>0&&c!<10,id).toBe(true);}
   }
  }
  expect(CONCEPT_EXAMPLES['math-3-1-a']).toEqual([['A','→','B'],['B','→','C'],['C','→','D']]);
 });
 it('does not mistake a wrong or absent answer for a correct check',()=>{
  for(const l of LESSONS){expect(answeredCorrectly(l.id,undefined)).toBe(false);for(let i=0;i<3;i++)expect(answeredCorrectly(l.id,i)).toBe(i===l.correct);}
 });
 it('sanitizes untrusted backup data and reads prior versions without changing original progress',()=>{
  const id='G3-U1-M1';const answer=getLesson(id)!.correct;
  expect(sanitizeLearningAnswers({[id]:answer,unknown:1,'G4-U1-M1':4,'3-1':'1','lab-town':null})).toEqual({[id]:answer});
  const e=createDefaultEnvelope();e.arcadeProgress={[id]:[1]};e.learningAnswers={[id]:answer};
  const imported=parseAndValidateImportJson(exportEnvelopeToJson(e)).envelope!;
  expect(imported.learningAnswers).toEqual(e.learningAnswers);expect(imported.arcadeProgress).toEqual(e.arcadeProgress);expect(imported.progress).toEqual({});
  delete e.learningAnswers;expect(parseAndValidateImportJson(exportEnvelopeToJson(e)).envelope?.learningAnswers).toEqual({});
 });
});
