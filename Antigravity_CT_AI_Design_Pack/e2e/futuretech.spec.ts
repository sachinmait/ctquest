import {test,expect,type Page} from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import {TECH_GAMES,STATIONS} from '../src/features/futuretech/content';
import type {Level} from '../src/features/adventures/types';
const testButton=(page:Page,l:Level)=>page.getByRole('button',{name:l.model?.kind==='train'?'Train & test':'Test my setup',exact:true});
async function apply(page:Page,l:Level){
 for(const [i,n] of l.example.entries()){
  if(l.model?.kind==='train'){
   const card=page.getByRole('button',{name:'Teach card '+l.model.pool[i]!.id,exact:true});if((await card.getAttribute('aria-pressed'))!==(n===1?'true':'false'))await card.click();
  }else if(l.controls[i]!.options.length>6)await page.locator('select[data-control="'+i+'"]').selectOption(String(n));
  else await page.locator('button[data-control="'+i+'"][data-option="'+n+'"]').click();
 }
}
for(const [i,station] of STATIONS.entries())test(station+' all real games and levels',async({page},info)=>{
 test.skip(info.project.name==='mobile-chromium','All levels on desktop; representative mobile tests below.');
 test.setTimeout(150000);
 const external:string[]=[],errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));
 await page.route('**/*',r=>{if(!r.request().url().startsWith('http://127.0.0.1:4173')){external.push(r.request().url());return r.abort();}return r.continue();});
 for(const g of TECH_GAMES.filter(g=>g.chapter===i+1)){
  await page.goto('/#/explore/'+g.id);await expect(page.getByRole('heading',{name:g.title,level:1})).toBeVisible();
  for(const [j,l] of g.levels.entries()){
   await testButton(page,l).click();await expect(page.locator('.adventure-test h3')).toHaveText('Try another setup');
   await apply(page,l);await testButton(page,l).click();await expect(page.locator('.adventure-test h3')).toHaveText('Level cleared');
   if(j<2)await page.getByRole('button',{name:'Next level'}).click();
  }
  const saved=await page.evaluate(id=>JSON.parse(localStorage.getItem('ct-quest-state-v1')??'{}').adventureDrafts[id+':2'],g.id);expect(saved.cleared).toBe(true);expect(saved.passedTest).toEqual(g.levels[2]!.example);
 }
 expect(errors).toEqual([]);expect(external).toEqual([]);
});
test('Grade 5 world navigation, station filters, teacher guide, and local progress',async({page})=>{
 await page.goto('/#/');await expect(page.locator('.tech-worlds .world-card')).toHaveCount(3);
 await page.locator('.tech-worlds .world-card[data-grade="5"]').click();
 await expect(page.getByRole('heading',{name:'Grade 5 Future Tech Lab'})).toBeVisible();await expect(page.locator('.tech-grid .adventure-card')).toHaveCount(16);
 await page.getByRole('button',{name:'Pattern & Prediction Lab'}).click();await expect(page.locator('.tech-grid .adventure-card')).toHaveCount(4);
 await page.getByRole('link',{name:/Teach the Robot/}).click();const g=TECH_GAMES.find(g=>g.id==='tech-5-train-robot')!,l=g.levels[0]!;
 await page.getByLabel('My prediction').selectOption('1');await apply(page,l);await testButton(page,l).click();
 await expect(page.locator('.adventure-test')).toContainText('2/2');await page.getByLabel('What I noticed').selectOption('1');await page.getByRole('button',{name:'Save field notes'}).click();await page.reload();
 await expect(page.locator('.adventure-save-status')).toContainText('Field notes saved.');await page.getByText('One more thought',{exact:true}).click();
 await page.getByRole('region',{name:'What I learnt'}).getByRole('button',{name:g.lesson.answers[1]}).click();await expect(page.locator('.learning-note').last()).toHaveAttribute('data-correct','false');
 await page.getByRole('region',{name:'What I learnt'}).getByRole('button',{name:g.lesson.answers[0]}).click();await expect(page.locator('.learning-note').last()).toHaveAttribute('data-correct','true');
 await page.goto('/#/portfolio');await expect(page.getByText('Grade 5 Future Tech levels')).toBeVisible();await expect(page.getByText('1/48',{exact:true})).toBeVisible();await expect(page.getByText('Teach the Robot',{exact:true}).first()).toBeVisible();
 await page.goto('/#/subjects?grade=5&subject=CT');await expect(page.getByRole('link',{name:/Teach the Robot/})).toBeVisible();
 await page.goto('/#/future-tech/teacher');await expect(page.locator('article.card')).toHaveCount(16);
});
test('training board is keyboard-accessible, responsive, and saved notes print',async({page},info)=>{
 if(info.project.name==='mobile-chromium')await page.setViewportSize({width:320,height:780});
 await page.emulateMedia({reducedMotion:'reduce'});await page.goto('/#/explore/tech-5-train-robot');
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
 const b=page.getByRole('button',{name:'Teach card A1',exact:true});await b.focus();await page.keyboard.press('Enter');await expect(b).toHaveAttribute('aria-pressed','true');
 const audit=await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21aa','wcag22aa']).analyze();
 expect(audit.violations.map(v=>({id:v.id,nodes:v.nodes.map(n=>n.target)}))).toEqual([]);
 const l=TECH_GAMES.find(g=>g.id==='tech-5-train-robot')!.levels[0]!;
 await page.getByLabel('My prediction').selectOption('1');await apply(page,l);await testButton(page,l).click();await page.getByLabel('What I noticed').selectOption('2');await page.getByRole('button',{name:'Save field notes'}).click();await page.emulateMedia({media:'print'});await expect(page.locator('.adventure-note-record')).toContainText('Test matches: 2/2');await expect(page.locator('.adventure-print-only .tech-train')).toBeVisible();
});
test('Grade 5 Future Tech runs after offline preparation, no external model service',async({page,context})=>{
 await page.goto('/#/settings');await page.getByRole('button',{name:/Prepare.*offline/i}).click();await expect(page.getByText(/Offline status: ready/i)).toBeVisible({timeout:45000});await context.setOffline(true);
 try{await page.goto('/#/explore/tech-5-train-robot');await page.reload();const l=TECH_GAMES.find(g=>g.id==='tech-5-train-robot')!.levels[0]!;await apply(page,l);await testButton(page,l).click();await expect(page.locator('.adventure-test h3')).toHaveText('Level cleared');await page.reload();await expect(page.locator('.adventure-test h3')).toHaveText('Level cleared');}finally{await context.setOffline(false);}
});
