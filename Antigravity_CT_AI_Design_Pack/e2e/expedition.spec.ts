import {test,expect,type Page} from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import {EXPEDITIONS,GRADE5,CHALLENGES} from '../src/features/expedition/content';
import type {Level} from '../src/features/adventures/types';
async function apply(page:Page,l:Level,v:number[]){
 for(const [i,n] of v.entries()){
  if(l.controls[i]!.options.length>6)await page.locator('select[data-control="'+i+'"]').selectOption(String(n));
  else await page.locator('button[data-control="'+i+'"][data-option="'+n+'"]').click();
 }
}
for(const [name,games] of [['Grade 5 TWAU part 1',GRADE5.slice(0,10)],['Grade 5 TWAU part 2',GRADE5.slice(10)],['Challenge World',CHALLENGES]] as const){
 test(name+' all actual boards and levels',async({page},info)=>{
  test.skip(info.project.name==='mobile-chromium','Exhaustive desktop; representative mobile coverage below.');
  test.setTimeout(240000);
  const errors:string[]=[],outside:string[]=[];page.on('pageerror',e=>errors.push(e.message));
  await page.route('**/*',r=>{if(!r.request().url().startsWith('http://127.0.0.1:4173')){outside.push(r.request().url());return r.abort();}return r.continue();});
  for(const g of games){
   await page.goto('/#/explore/'+g.id);
   await expect(page.getByRole('heading',{name:g.title,exact:true,level:1})).toBeVisible();
   for(const [i,l] of g.levels.entries()){
    await page.getByRole('button',{name:'Test my setup'}).click();
    await expect(page.locator('.adventure-test h3')).toHaveText('Try another setup');
    await apply(page,l,l.example);
    await page.getByRole('button',{name:'Test my setup'}).click();
    await expect(page.locator('.adventure-test h3')).toHaveText('Level cleared');
    if(i<2)await page.getByRole('button',{name:'Next level'}).click();
   }
   const saved=await page.evaluate(id=>JSON.parse(localStorage.getItem('ct-quest-state-v1')??'{}').adventureDrafts[id+':2'],g.id);
   expect(saved.cleared).toBe(true);expect(saved.passedTest).toEqual(g.levels[2]!.example);
   if(g.challenge)await expect(page.locator('.expedition-mission-status')).toContainText('3/3 stages cleared');
  }
  expect(outside).toEqual([]);expect(errors).toEqual([]);
 });
}
test('Grade 5 TWAU and cross-subject navigation, saved notes, transfer question',async({page})=>{
 await page.goto('/#/');
 await page.getByRole('link',{name:/Explore our world 42 TWAU/}).click();
 await page.getByRole('button',{name:'Grade 5',exact:true}).click();
 await expect(page.locator('.adventure-card')).toHaveCount(20);
 await page.getByLabel('Find a chapter').selectOption('7');await expect(page.locator('.adventure-card')).toHaveCount(2);
 await page.getByRole('link',{name:/Energy Budget Lab/}).click();
 const g=GRADE5.find(a=>a.title==='Energy Budget Lab')!;
 await page.getByLabel('My prediction').selectOption('1');await apply(page,g.levels[0]!,g.levels[0]!.example);
 await page.getByRole('button',{name:'Test my setup'}).click();
 await expect(page.locator('.adventure-test h3')).toHaveText('Level cleared');
 await page.getByLabel('What I noticed').selectOption('2');await page.getByRole('button',{name:'Save field notes'}).click();await page.reload();
 await expect(page.locator('.adventure-save-status')).toContainText('Field notes saved.');
 await page.getByText('One more thought',{exact:true}).click();
 await page.getByRole('region',{name:'What I learnt'}).getByRole('button',{name:g.lesson.answers[1],exact:true}).click();await expect(page.locator('.learning-note').last()).toHaveAttribute('data-correct','false');
 await page.getByRole('region',{name:'What I learnt'}).getByRole('button',{name:g.lesson.answers[0],exact:true}).click();await expect(page.locator('.learning-note').last()).toHaveAttribute('data-correct','true');
 await page.goto('/#/explore/challenges?grade=5');await expect(page.locator('.adventure-card')).toHaveCount(3);
 await expect(page.getByRole('heading',{name:'Grade 5 missions'})).toBeVisible();
 await page.goto('/#/subjects?grade=5&subject=TWAU');await expect(page.locator('.learning-library-card')).toHaveCount(23);
 await page.goto('/#/portfolio');await expect(page.getByText('Energy Budget Lab',{exact:true}).first()).toBeVisible();await expect(page.getByText('1/126',{exact:true})).toBeVisible();
});
for(const kind of ['budget','map','flow','sort','pattern','data'] as const){
 test('Accessible interactive '+kind+' model',async({page},info)=>{
  const g=EXPEDITIONS.find(x=>x.levels.some(l=>l.model.kind===kind))!;
  const index=g.levels.findIndex(l=>l.model.kind===kind),l=g.levels[index]!;
  if(info.project.name==='mobile-chromium')await page.setViewportSize({width:320,height:780});
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.goto('/#/explore/'+g.id+'?level='+(index+1));
  await expect(page.locator('.adventure-live-scene .exp-model')).toBeVisible();
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
  const audit=await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21aa','wcag22aa']).analyze();
  expect(audit.violations.map(v=>({id:v.id,nodes:v.nodes.map(n=>n.target)}))).toEqual([]);
  if(kind==='pattern'){
   const b=page.getByRole('button',{name:/Cycle tile 1:/});const previous=await b.getAttribute('aria-label');await b.focus();await page.keyboard.press('Enter');expect(await b.getAttribute('aria-label')).not.toBe(previous);
  }
  await apply(page,l,l.example);await page.getByRole('button',{name:'Test my setup'}).click();await expect(page.locator('.adventure-test h3')).toHaveText('Level cleared');
 });
}
test('offline cached Grade 5 challenge works, two solutions accepted and saved',async({page,context})=>{
 await page.goto('/#/settings');await page.getByRole('button',{name:/Prepare.*offline/i}).click();await expect(page.getByText(/Offline status: ready/i)).toBeVisible({timeout:45000});await context.setOffline(true);
 const g=CHALLENGES.find(x=>x.id==='challenge-5-river')!;
 try{
  await page.goto('/#/explore/'+g.id+'?level=2');await page.reload();
  await apply(page,g.levels[1]!,[2,1]);await page.getByRole('button',{name:'Test my setup'}).click();await expect(page.locator('.adventure-test h3')).toHaveText('Level cleared');await page.reload();await expect(page.locator('.adventure-test h3')).toHaveText('Level cleared');
 }finally{await context.setOffline(false);}
});
test('storage denied allows challenge play without false persistence',async({page})=>{
 await page.addInitScript(()=>Object.defineProperty(window,'localStorage',{get(){throw new Error('blocked');}}));
 const g=CHALLENGES[0]!;await page.goto('/#/explore/'+g.id);await apply(page,g.levels[0]!,g.levels[0]!.example);await page.getByRole('button',{name:'Test my setup'}).click();
 await expect(page.locator('.adventure-test h3')).toHaveText('Level cleared');await expect(page.locator('.adventure-save-status')).toContainText('This session only.');await page.reload();await expect(page.locator('.expedition-mission-status')).toContainText('0/3 stages cleared');
});
test('teacher chapter guide and printable tested field-notes artifact',async({page})=>{
 await page.goto('/#/explore/teacher');await expect(page.getByRole('heading',{name:'TWAU and interdisciplinary challenge guide'})).toBeVisible();
 await expect(page.locator('article.card')).toHaveCount(23);
 await page.getByLabel('Teacher guide grade').selectOption('4');await expect(page.locator('article.card')).toHaveCount(3);await expect(page.getByText('Maths connections:',{exact:true}).first()).toBeVisible();
 const g=GRADE5[0]!,l=g.levels[0]!;
 await page.goto('/#/explore/'+g.id);await page.getByLabel('My prediction').selectOption('1');await apply(page,l,l.example);await page.getByRole('button',{name:'Test my setup'}).click();await page.getByLabel('What I noticed').selectOption('2');await page.getByRole('button',{name:'Save field notes'}).click();
 await page.emulateMedia({media:'print'});await expect(page.locator('.adventure-note-record')).toBeVisible();await expect(page.locator('.adventure-note-record')).toContainText('Used');
 await expect(page.locator('.adventure-controls')).not.toBeVisible();await expect(page.locator('.adventure-print-only .exp-budget')).toBeVisible();
});
