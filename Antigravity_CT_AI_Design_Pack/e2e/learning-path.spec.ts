import {expect,test} from '@playwright/test';
import {TECH_GAMES} from '../src/features/futuretech/content';
import AxeBuilder from '@axe-core/playwright';

test('learning path, all grade trails and expandable navigation',async({page},info)=>{
 const external:string[]=[],errors:string[]=[];
 page.on('pageerror',e=>errors.push(e.message));
 await page.route('**/*',r=>{if(!r.request().url().startsWith('http://127.0.0.1:4173')){external.push(r.request().url());return r.abort();}return r.continue();});
 await page.goto('/#/');
 if(info.project.name==='desktop-chromium'){
  const expand=page.getByRole('button',{name:'Expand side menu'});
  await expect(expand).toBeVisible();
  await expand.focus();await page.keyboard.press('Enter');
  await expect(page.getByRole('button',{name:'Collapse side menu'})).toHaveAttribute('aria-expanded','true');
  await page.screenshot({path:'docs/learning-path-preview/desktop-menu.jpg',type:'jpeg',quality:82});
  await page.getByRole('navigation',{name:'Primary navigation'}).getByRole('link',{name:'Learning path'}).click();
 }else{
  const open=page.getByRole('button',{name:'Open side menu'});
  await open.click();await expect(page.getByRole('dialog',{name:'Side menu'})).toBeVisible();
  await expect(page.getByRole('button',{name:'Close side menu'})).toBeFocused();
  await page.screenshot({path:'docs/learning-path-preview/mobile-menu.jpg',type:'jpeg',quality:82});
  await page.keyboard.press('Escape');await expect(page.getByRole('dialog',{name:'Side menu'})).not.toBeVisible();await expect(open).toBeFocused();
  await open.click();await page.getByRole('navigation',{name:'All sections'}).getByRole('link',{name:'Learning path'}).click();
  await expect(page.getByRole('dialog',{name:'Side menu'})).not.toBeVisible();
 }
 await expect(page.getByRole('heading',{name:'My learning path',level:1})).toBeVisible();
 await expect(page.locator('.path-summary-info')).toContainText('0 of 75 games cleared');
 await expect(page.locator('.path-track-card')).toHaveCount(4);
 await page.getByRole('button',{name:'Grade 5',exact:true}).click();
 await expect(page.locator('.path-summary-info')).toContainText('0 of 69 games cleared');
 await page.getByRole('button',{name:/Future Tech Think logically/}).click();
 await expect(page.locator('.path-stop-card')).toHaveCount(4);
 await expect(page.getByRole('heading',{name:'Your next stop'})).toBeVisible();
 const next=page.getByRole('link',{name:'Start next game'});
 await expect(next).toHaveAttribute('href',/#\/explore\/tech-5-ai-or-automatic\?level=1/);
 const audit=await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21aa','wcag22aa']).analyze();
 expect(audit.violations.map(v=>({id:v.id,nodes:v.nodes.map(n=>n.target)}))).toEqual([]);
 await page.evaluate(()=>window.scrollTo(0,0));
 await page.screenshot({path:'docs/learning-path-preview/path-'+info.project.name+'.jpg',type:'jpeg',quality:82,fullPage:true});
 await page.locator('.path-stop-card').nth(1).locator('summary').click();
 await expect(page.locator('.path-stop-card').nth(1)).toHaveAttribute('open','');
 await next.click();await expect(page.getByRole('heading',{level:1})).toContainText('AI or Automatic');
 const game=TECH_GAMES[0]!,level=game.levels[0]!;
 for(const [i,n] of level.example.entries()){
  if(level.controls[i]!.options.length>6)await page.locator('select[data-control="'+i+'"]').selectOption(String(n));
  else await page.locator('button[data-control="'+i+'"][data-option="'+n+'"]').click();
 }
 await page.getByRole('button',{name:'Test my setup',exact:true}).click();
 await expect(page.locator('.adventure-test h3')).toHaveText('Level cleared');
 await page.getByRole('navigation',{name:'Primary navigation'}).getByRole('link',{name:'Learning path'}).click();
 await expect(page.locator('.path-summary-info')).toContainText('1 of 207 levels cleared');
 await expect(page.getByRole('link',{name:'Continue game'})).toHaveAttribute('href',/#\/explore\/tech-5-ai-or-automatic\?level=2/);
 if(info.project.name==='desktop-chromium'){
  await page.getByRole('button',{name:'Collapse side menu'}).click();
  await expect(page.getByRole('button',{name:'Expand side menu'})).toBeVisible();
 }else await page.setViewportSize({width:320,height:780});
 await page.reload();
 await expect(page.locator('.path-summary-info')).toContainText('1 of 207 levels cleared');
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
 await page.getByRole('button',{name:/Challenge World Bring your skills/}).click();
 await expect(page.locator('.path-game-link')).toHaveCount(3);
 await page.reload();
 await expect(page.getByRole('button',{name:/Challenge World Bring your skills/})).toHaveAttribute('aria-pressed','true');
 expect(errors).toEqual([]);expect(external).toEqual([]);
});

test('learning path is available after opt-in offline preparation',async({page,context})=>{
 await page.goto('/#/settings');
 await page.getByRole('button',{name:/Prepare.*offline/i}).click();
 await expect(page.getByText(/Offline status: ready/i)).toBeVisible({timeout:45000});
 await context.setOffline(true);
 try{
  await page.goto('/#/learning-path?grade=4&world=twau');
  await page.reload();
  await expect(page.getByRole('heading',{name:'My learning path',level:1})).toBeVisible();
  await expect(page.locator('.path-summary-info')).toContainText('0 of 73 games cleared');
  await expect(page.getByRole('button',{name:/Explore TWAU Investigate/})).toHaveAttribute('aria-pressed','true');
  await page.getByRole('link',{name:'Start next game'}).click();
  await expect(page.getByRole('heading',{level:1})).not.toHaveText('My learning path');
 }finally{await context.setOffline(false);}
});
