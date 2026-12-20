import { test,expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

test('arcade at 320px: keyboard-friendly pixel editing, lazy 3D fallback and offline reload',async({page,context},testInfo)=>{
 await page.setViewportSize({width:320,height:640});
 await page.emulateMedia({reducedMotion:'reduce'});
 await page.addInitScript(()=>{
  const getContext=HTMLCanvasElement.prototype.getContext;
  HTMLCanvasElement.prototype.getContext=function(this:HTMLCanvasElement,type:string,...args:unknown[]){
   if(type==='webgl'||type==='webgl2')return null;
   return (getContext as (t:string,...a:unknown[])=>RenderingContext|null).call(this,type,...args);
  } as typeof HTMLCanvasElement.prototype.getContext;
 });
 const requests:string[]=[];
 page.on('request',r=>requests.push(r.url()));
 await page.goto('/#/play/G4-U2-M2');
 await expect(page.getByRole('heading',{name:'Pixel Painter',level:1})).toBeVisible();
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
 expect(requests.some(r=>r.includes('Selective3DView'))).toBe(false);
 await page.getByText('Choose a pixel by row and column',{exact:true}).click();
 await page.getByRole('combobox',{name:'Row',exact:true}).selectOption('2');
 await page.getByRole('combobox',{name:'Column',exact:true}).selectOption('3');
 await page.getByRole('button',{name:'Colour pixel'}).focus();
 await page.keyboard.press('Enter');
 await expect(page.getByRole('button',{name:'Row 2, column 3, coloured'})).toHaveAttribute('aria-pressed','true');
 await page.getByRole('button',{name:'Explore in 3D'}).click();
 await expect(page.getByText(/2D Fallback Active/)).toBeVisible();
 await page.getByRole('button',{name:'Close 3D view'}).click();
 const results=await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21aa','wcag22aa']).analyze();
 expect(results.violations).toEqual([]);
 await page.screenshot({path:'test-results/arcade-'+testInfo.project.name+'-320px.png',fullPage:true});
 await page.goto('/#/settings');
 await page.getByRole('button',{name:/Prepare Offline Mode/i}).click();
 await expect(page.getByText(/Offline status: ready/i)).toBeVisible({timeout:15000});
 await context.setOffline(true);
 try{
  await page.goto('/#/play/G4-U2-M1');
  await page.reload();
  await expect(page.getByRole('heading',{name:'Binary Vault',level:1})).toBeVisible();
  await page.getByRole('button',{name:'Check my work'}).click();
  await expect(page.locator('.game-feedback')).toContainText('Try another way');
 }finally{await context.setOffline(false);}
});
