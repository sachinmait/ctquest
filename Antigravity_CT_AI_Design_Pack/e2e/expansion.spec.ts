import { test,expect,type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { EXPANSION_GAMES } from '../src/features/arcade/expansion/catalog';
import type { Puzzle } from '../src/features/arcade/expansion/types';

async function solve(page:Page,p:Puzzle){
 for(let i=0;i<p.controls.length;i++){
  const c=p.controls[i]!,target=p.solution[i]!;
  if(c.initial===target)continue;
  const direct=page.locator(`button[data-control="${i}"][data-current]`);
  if(await direct.count()){
   let count=0;
   while(Number(await direct.getAttribute('data-current'))!==target){
    await direct.click();if(++count>c.options.length)throw Error('direct control did not reach value');
   }
   continue;
  }
  if(c.mode==='choice'){
   const select=page.locator(`select[data-control="${i}"]`);
   if(await select.count())await select.selectOption(String(target));
   else await page.locator(`button[data-control="${i}"][data-value="${target}"]`).click();
  }else if(c.mode==='toggle'){
   await page.locator(`button[data-control="${i}"][data-value="${target}"]`).click();
  }else{
   let value=c.initial;
   while(value!==target){value+=target>value?1:-1;await page.locator(`button[data-control="${i}"][data-value="${value}"]`).click();}
  }
 }
}
test('two grades show 32 games, eight per trail, game and notebook progress independent',async({page})=>{
 await page.addInitScript(data=>{if(!localStorage.getItem('ct-quest-state-v1'))localStorage.setItem('ct-quest-state-v1',JSON.stringify(data));},{schemaVersion:1,curriculumVersion:'1.0.0-proposed',profileId:'local-test',alias:'Explorer 1',guestMode:false,lastVisitedRoute:null,preferences:{companionId:'tara',fontScale:'normal',contrastMode:'standard',reducedMotion:false,audioEnabled:false},progress:{},drafts:{},arcadeProgress:{'G3-U1-M1':[1]}});
 await page.goto('/#/');
 await expect(page.locator('.product-world')).toHaveCount(3);
 await expect(page.locator('.product-world').first()).toContainText('32 games cleared');
 await page.getByRole('link',{name:/Grade 3 Nature & Logic Explorers/}).click();
 await expect(page.locator('.world-banner')).toContainText('of 32 games cleared');
 await page.getByRole('link',{name:/Garden Trail/}).click();
 await expect(page.locator('.arcade-game-card')).toHaveCount(8);
 await page.getByRole('link',{name:/Picnic Planner/}).click();
 await expect(page.getByRole('heading',{name:'Picnic Planner',level:1})).toBeVisible();
 await page.locator('.game-check').click();
 await expect(page.locator('.game-feedback')).toContainText('Try another way');
 await solve(page,EXPANSION_GAMES['G3-U1-M1-B']!.levels[0]!);
 await page.locator('.game-check').click();
 await expect(page.locator('.game-feedback')).toContainText('Level cleared');
 await page.reload();
 await expect(page.locator('.game-hero-stars')).toHaveAttribute('aria-label','1 of 3 levels cleared');
 const saved=await page.evaluate(()=>JSON.parse(localStorage.getItem('ct-quest-state-v1')??'{}'));
 expect(saved.arcadeProgress['G3-U1-M1-B']).toEqual([1]);
 expect(saved.arcadeProgress['G3-U1-M1']).toEqual([1]);
 expect(saved.progress['G3-U1-M1']).toBeUndefined();
 await page.getByRole('link',{name:'Learning notebook',exact:true}).click();
 await expect(page.getByRole('heading',{name:'Everyday Algorithms',level:1})).toBeVisible();
 await page.goto('/#/portfolio');
 await expect(page.getByText('/192',{exact:false})).toBeVisible();
});
for(const grade of [3,4]){
 test(`Grade ${grade}: all 16 added games, all 48 levels through real learner controls`,async({page},testInfo)=>{
  test.setTimeout(240000);
  const external:string[]=[],errors:string[]=[];
  await page.route('**/*',route=>{if(!route.request().url().startsWith('http://127.0.0.1:4173')){external.push(route.request().url());return route.abort();}return route.continue();});
  page.on('pageerror',e=>errors.push(e.message));
  const games=Object.values(EXPANSION_GAMES).filter(g=>g.id.startsWith('G'+grade));
  let played=0;
  for(const game of games){
   await page.goto('/#/play/'+game.id);
   await expect(page.getByRole('heading',{name:game.title,exact:true,level:1})).toBeVisible();
   for(let i=0;i<3;i++){
    const p=game.levels[i]!;
    await page.locator('.arcade-level').nth(i).click();
    await expect(page.locator('.game-coach h2')).toHaveText(p.title);
    await page.locator('.game-check').click();
    await expect(page.locator('.game-feedback'),game.title+' blank '+p.title).toContainText('Try another way');
    await solve(page,p);
    await page.locator('.game-check').click();
    await expect(page.locator('.game-feedback'),game.title+' '+p.title).toContainText('Level cleared');
    expect(await page.evaluate(()=>document.documentElement.scrollWidth <= innerWidth+1),game.title+' '+p.title).toBe(true);
    played++;
   }
   await expect(page.locator('.game-hero-stars')).toHaveAttribute('aria-label','3 of 3 levels cleared');
   if(['G3-U1-M2-B','G3-U2-M2-B','G3-U3-M3-B','G4-U2-M1-B','G4-U3-M1-B','G4-U4-M3-B'].includes(game.id))
     await page.screenshot({path:`test-results/expansion-${testInfo.project.name}-${game.id}.png`,fullPage:true});
  }
  expect(played).toBe(48);
  expect(external).toEqual([]);expect(errors).toEqual([]);
 });
}
test('new boards have responsive and keyboard-friendly direct interaction',async({page},testInfo)=>{
 await page.setViewportSize({width:320,height:640});
 await page.emulateMedia({reducedMotion:'reduce'});
 await page.goto('/#/play/G4-U2-M1-B');
 await expect(page.getByRole('heading',{name:'Packet Repair Squad',level:1})).toBeVisible();
 await page.locator('.xp-direct').nth(4).focus();
 await page.keyboard.press('Enter');
 await page.locator('.game-check').click();
 await expect(page.locator('.game-feedback')).toContainText('Level cleared');
 expect(await page.evaluate(()=>document.documentElement.scrollWidth <= innerWidth+1)).toBe(true);
 const violations=await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21aa','wcag22aa']).analyze();
 expect(violations.violations).toEqual([]);
 await page.screenshot({path:`test-results/expansion-${testInfo.project.name}-320.png`,fullPage:true});
});
test('all 32 new game screens fit the narrow 320px viewport',async({page},testInfo)=>{
 test.skip(testInfo.project.name!=='desktop-chromium','Same 320px viewport test already run on desktop Chromium.');
 await page.setViewportSize({width:320,height:640});
 for(const g of Object.values(EXPANSION_GAMES)){
  await page.goto('/#/play/'+g.id);
  await expect(page.getByRole('heading',{name:g.title,exact:true,level:1})).toBeVisible();
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),g.id).toBe(true);
 }
});
test('new games load and play after opt-in offline preparation',async({page,context})=>{
 await page.goto('/#/settings');
 await page.getByRole('button',{name:/Prepare Offline Mode/i}).click();
 await expect(page.getByText(/Offline status: ready/i)).toBeVisible({timeout:15000});
 await context.setOffline(true);
 try{
  await page.goto('/#/play/G3-U1-M3-B');
  await page.reload();
  await expect(page.getByRole('heading',{name:'Island Bridge Builder',level:1})).toBeVisible();
  await solve(page,EXPANSION_GAMES['G3-U1-M3-B']!.levels[0]!);
  await page.locator('.game-check').click();
  await expect(page.locator('.game-feedback')).toContainText('Level cleared');
 }finally{await context.setOffline(false);}
});
