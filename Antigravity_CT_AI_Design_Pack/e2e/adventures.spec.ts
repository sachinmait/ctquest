import {test,expect,type Page} from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import {ADVENTURES,SANDBOXES,recordKey} from '../src/features/adventures/catalog';
import type {Level} from '../src/features/adventures/types';

async function apply(page:Page,level:Level,values:number[]){
 for(let i=0;i<values.length;i++){
  const val=values[i]!;
  if(level.controls[i]!.options.length>6)await page.locator(`select[data-control="${i}"]`).selectOption(String(val));
  else await page.locator(`button[data-control="${i}"][data-option="${val}"]`).click();
 }
}
for(const grade of [3,4])test(`Grade ${grade} every adventure has failing and successful test setups`,async({page},testInfo)=>{
 test.setTimeout(240000);
 await page.emulateMedia({reducedMotion:'reduce'});
 const errors:string[]=[],outside:string[]=[];page.on('pageerror',e=>errors.push(e.message));
 await page.route('**/*',route=>{if(!route.request().url().startsWith('http://127.0.0.1:4173')){outside.push(route.request().url());return route.abort();}return route.continue();});
 await page.goto('/#/explore/grade/'+grade);
 await expect(page.locator('.adventure-card')).toHaveCount(grade===3?14:12);
 if(grade===3)await page.screenshot({path:`test-results/twau-gallery-${testInfo.project.name}.png`,fullPage:true,animations:'disabled'});
 for(const a of ADVENTURES.filter(a=>a.grade===grade)){
  await page.locator(`a[data-adventure="${a.id}"]`).click();
  await expect(page.getByRole('heading',{name:a.title,level:1})).toBeVisible();
  for(const [i,l] of a.levels.entries()){
   await expect(page.getByRole('heading',{name:l.title,exact:true})).toBeVisible();
   await page.getByRole('button',{name:'Test my setup'}).click();await expect(page.locator('.adventure-test h3')).toHaveText('Try another setup');
   await apply(page,l,l.example);
   await page.getByRole('button',{name:'Test my setup'}).click();await expect(page.locator('.adventure-test h3')).toHaveText('Level cleared');
   const record=await page.evaluate(key=>JSON.parse(localStorage.getItem('ct-quest-state-v1')??'{}').adventureDrafts[key],recordKey(a.id,i));
   expect(record.cleared).toBe(true);expect(record.passedTest).toEqual(l.example);
   expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),a.id).toBe(true);
   if(i===0&&['3-7','3-11','4-7','4-10'].includes(a.id))await page.screenshot({path:`test-results/twau-${a.id}-${testInfo.project.name}.png`,fullPage:true,animations:'disabled'});
   if(i<2)await page.getByRole('button',{name:'Next level'}).click();
  }
  await page.getByRole('button',{name:/Ask Nila for a hint/}).click();await expect(page.locator('.game-hint')).toBeVisible();
  await page.getByRole('link',{name:'Adventures',exact:true}).click();
 }
 expect(errors).toEqual([]);expect(outside).toEqual([]);
 const save=await page.evaluate(()=>JSON.parse(localStorage.getItem('ct-quest-state-v1')??'{}'));
 expect(save.arcadeProgress).toEqual({});expect(save.progress).toEqual({});
});
test('four sandboxes save tested designs and field notes, reopen from portfolio, no completion',async({page})=>{
 test.setTimeout(120000);
 for(const a of SANDBOXES){const l=a.levels[0]!;await page.goto('/#/explore/'+a.id);await page.getByLabel('My prediction').selectOption('1');await apply(page,l,l.example);await page.getByRole('button',{name:'Test my design'}).click();await expect(page.locator('.adventure-test h3')).toHaveText('Your test');await page.getByLabel('What I noticed').selectOption('2');await page.getByRole('button',{name:'Save field notes'}).click();await page.reload();await expect(page.locator('.adventure-save-status')).toContainText('Field notes saved.');}
 await page.goto('/#/portfolio');
 await expect(page.locator('[aria-labelledby="field-notes-heading"] .studio-portfolio-card')).toHaveCount(4);
 await expect(page.getByText('0/126',{exact:true})).toBeVisible();
 await page.locator('[aria-labelledby="field-notes-heading"] a').filter({hasText:'Open notes'}).first().click();await expect(page.locator('.adventure-save-status')).toContainText('Field notes saved.');
});
test('field notes record last test separately; reset preserves cleared level; optional 3D has fallback',async({page})=>{
 await page.goto('/#/explore/3-11');const l=ADVENTURES.find(a=>a.id==='3-11')!.levels[0]!;
 await page.getByLabel('My prediction').selectOption('1');await apply(page,l,l.example);await page.getByRole('button',{name:'Test my setup'}).click();await page.getByLabel('What I noticed').selectOption('1');await page.getByRole('button',{name:'Save field notes'}).click();
 await page.getByRole('button',{name:'Explore in 3D'}).click();
 await expect(page.locator('.adventure-3d canvas').or(page.getByText('3D is not available on this device.',{exact:false}))).toBeVisible();
 await page.getByRole('button',{name:'Close 3D view'}).click();
 await page.locator('button[data-control="0"][data-option="0"]').click();await expect(page.locator('.adventure-test h3')).toHaveText('Last test · setup changed');await expect(page.getByRole('button',{name:'Save field notes'})).toBeDisabled();
 await page.getByRole('button',{name:'Reset setup'}).click();await page.getByRole('button',{name:'Reset this setup'}).click();await page.reload();
 await expect(page.locator('.adventure-levels button').first().locator('svg')).toBeVisible();
 await page.getByRole('button',{name:'Test my setup'}).click();await expect(page.locator('.adventure-test h3')).toHaveText('Try another setup');
});
test('keyboard, 320px, reduced motion and accessibility scan',async({page})=>{
 await page.setViewportSize({width:320,height:780});await page.emulateMedia({reducedMotion:'reduce'});await page.goto('/#/explore/3-7');
 const first=page.locator('button[data-control="0"][data-option="1"]');await first.focus();await page.keyboard.press('Enter');await expect(first).toHaveAttribute('aria-pressed','true');
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
 const result=await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa']).analyze();expect(result.violations.map(v=>({id:v.id,nodes:v.nodes.map(n=>n.target)}))).toEqual([]);
});
test('new adventure works without WebGL, including keyboard-accessible 2D setup',async({page})=>{
 await page.addInitScript(()=>{const orig=HTMLCanvasElement.prototype.getContext;Object.defineProperty(HTMLCanvasElement.prototype,'getContext',{value:function(this:HTMLCanvasElement,type:string,...args:unknown[]){if(type.startsWith('webgl'))return null;return Reflect.apply(orig,this,[type,...args]);}});});
 await page.goto('/#/explore/4-10');await page.getByRole('button',{name:'Explore in 3D'}).click();await expect(page.getByText(/3D is not available on this device/)).toBeVisible();
 const level=ADVENTURES.find(a=>a.id==='4-10')!.levels[0]!;await apply(page,level,level.example);await page.getByRole('button',{name:'Test my setup'}).click();await expect(page.locator('.adventure-test h3')).toHaveText('Level cleared');
});
test('guest session keeps new field notes in memory but cannot persist',async({page})=>{
 await page.addInitScript(()=>{Object.defineProperty(window,'localStorage',{get(){throw new Error('blocked');}});});
 await page.goto('/#/explore/lab-wonder');const l=SANDBOXES.find(a=>a.id==='lab-wonder')!.levels[0]!;
 await page.getByLabel('My prediction').selectOption('1');await apply(page,l,l.example);await page.getByRole('button',{name:'Test my design'}).click();await page.getByLabel('What I noticed').selectOption('2');await page.getByRole('button',{name:'Save field notes'}).click();await expect(page.locator('.adventure-save-status')).toContainText('This session only.');
 await page.goto('/#/portfolio');await expect(page.locator('[aria-labelledby="field-notes-heading"] .studio-portfolio-card')).toHaveCount(1);await page.reload();await expect(page.getByText('No notes yet.')).toBeVisible();
});
test('opt-in offline preparation caches new adventures and edits survive reload',async({page,context})=>{
 await page.goto('/#/settings');await page.getByRole('button',{name:/Prepare.*offline/i}).click();await expect(page.getByText(/Offline status: ready/i)).toBeVisible({timeout:45000});
 await context.setOffline(true);
 try{
  await page.goto('/#/explore/3-7');const l=ADVENTURES.find(a=>a.id==='3-7')!.levels[0]!;await apply(page,l,l.example);await page.getByRole('button',{name:'Test my setup'}).click();await expect(page.locator('.adventure-test h3')).toHaveText('Level cleared');await page.reload();await expect(page.locator('.adventure-test h3')).toHaveText('Level cleared');
 }finally{await context.setOffline(false);}
});
