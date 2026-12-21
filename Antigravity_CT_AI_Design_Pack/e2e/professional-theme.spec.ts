import {expect,test} from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

test('adventure homepage renders local art, preserves every world and supports keyboard navigation',async({page},info)=>{
 const errors:string[]=[],external:string[]=[];
 page.on('pageerror',e=>errors.push(e.message));
 await page.route('**/*',r=>{
  if(!r.request().url().startsWith('http://127.0.0.1:4173')){external.push(r.request().url());return r.abort();}
  return r.continue();
 });
 await page.goto('/#/');
 await expect(page.getByRole('heading',{name:'What will you discover today?'})).toBeVisible();
 await expect(page.locator('.quest-hero-art img')).toBeVisible();
 expect(await page.locator('.quest-hero-art img').evaluate((img:HTMLImageElement)=>img.complete&&img.naturalWidth>0)).toBe(true);
 await expect(page.locator('.maths-world-card')).toHaveCount(3);
 await expect(page.locator('.tech-worlds .product-world')).toHaveCount(3);
 await expect(page.locator('.home-discovery-grid>a')).toHaveCount(3);
 await expect(page.locator('.mentor-choice')).toHaveCount(4);
 await expect(page.locator('.mentor-choice').filter({hasText:'Practice'})).toBeVisible();
 const binni=page.getByRole('button',{name:/Binni Practice/});
 await binni.focus();await page.keyboard.press('Enter');await expect(binni).toHaveAttribute('aria-pressed','true');
 await expect(page.locator('.quest-hero-guide')).toContainText('Binni');
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
 const audit=await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21aa','wcag22aa']).analyze();
 expect(audit.violations.map(v=>({id:v.id,nodes:v.nodes.map(n=>n.target)}))).toEqual([]);
 await page.screenshot({path:'docs/professional-preview/home-'+info.project.name+'.jpg',type:'jpeg',quality:85,fullPage:true});
 if(info.project.name==='mobile-chromium'){
  await page.setViewportSize({width:320,height:780});
  await page.emulateMedia({reducedMotion:'reduce'});
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
  await page.screenshot({path:'docs/professional-preview/home-320.jpg',type:'jpeg',quality:85,fullPage:true});
 }
 await page.locator('.maths-world-card[data-grade="5"]').click();
 await expect(page.getByRole('heading',{name:/Grade 5 Maths/})).toBeVisible();
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
 await page.screenshot({path:'docs/professional-preview/maths-'+info.project.name+'.jpg',type:'jpeg',quality:85});
 await page.goto('/#/grade/5');
 await expect(page.getByRole('heading',{name:'Grade 5 Future Tech Lab'})).toBeVisible();
 await expect(page.locator('.tech-grid .adventure-card')).toHaveCount(16);
 await page.screenshot({path:'docs/professional-preview/future-tech-'+info.project.name+'.jpg',type:'jpeg',quality:85});
 await page.getByRole('link',{name:/Teach the Robot/}).click();
 await expect(page.getByRole('heading',{name:'Teach the Robot',level:1})).toBeVisible();
 await expect(page.getByRole('button',{name:'Practice',exact:true})).toBeVisible();
 await page.screenshot({path:'docs/professional-preview/game-'+info.project.name+'.jpg',type:'jpeg',quality:85});
 expect(errors).toEqual([]);expect(external).toEqual([]);
});
