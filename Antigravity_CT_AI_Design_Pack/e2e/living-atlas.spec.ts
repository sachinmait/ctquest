import {test,expect} from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

test('all three original models load, animate on demand, and preserve grade trails',async({page},info)=>{
 const external:string[]=[],errors:string[]=[],models:string[]=[];
 page.on('pageerror',e=>errors.push(e.message));page.on('request',r=>{if(r.url().endsWith('.glb'))models.push(r.url());});
 await page.route('**/*',r=>{if(!r.request().url().startsWith('http://127.0.0.1:4173')){external.push(r.request().url());return r.abort();}return r.continue();});
 await page.goto('/#/');
 const world=page.locator('.home-world-showcase');
 for(const g of [3,4,5]){
  await world.getByRole('button',{name:'Grade '+g,exact:true}).click();
  const canvas=world.getByTestId('island-canvas');
  await expect(canvas).toHaveAttribute('data-ready','true',{timeout:30000});
  const pin=world.getByRole('button',{name:'Visit Puzzle Plaza · Maths Quest'});
  await expect(pin).toBeVisible();
  const original=await pin.evaluate(e=>e.style.left);
  await world.getByRole('button',{name:'Turn left'}).click();
  await expect.poll(()=>pin.evaluate(e=>e.style.left)).not.toBe(original);
  await world.getByRole('button',{name:'Zoom in'}).click();
  await expect(world.getByRole('button',{name:'Zoom out'})).toBeEnabled();
  await world.getByRole('button',{name:'Reset view'}).click();
  await world.getByRole('button',{name:'Pause motion'}).click();
  await expect(world.getByRole('button',{name:'Play motion'})).toBeVisible();
  await world.getByRole('button',{name:'Play motion'}).click();
  await world.locator('.atlas-viewport').screenshot({path:'docs/living-world-preview/runtime-'+g+'-'+info.project.name+'.jpg',type:'jpeg',quality:88});
  await world.getByRole('button',{name:'Map',exact:true}).click();
  await expect(world.locator('.atlas-poster img')).toBeVisible();
  expect(await world.locator('.atlas-poster img').evaluate((img:HTMLImageElement)=>img.complete&&img.naturalWidth>0)).toBe(true);
  await world.getByRole('button',{name:'Explore in 3D'}).click();
 }
 await page.emulateMedia({reducedMotion:'reduce'});
 await expect(world.getByRole('button',{name:'Motion reduced'})).toBeDisabled();
 await expect(world.getByTestId('island-canvas')).toHaveAttribute('data-ready','true',{timeout:30000});
 const audit=await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21aa','wcag22aa']).analyze();
 expect(audit.violations.map(v=>({id:v.id,targets:v.nodes.map(n=>n.target)}))).toEqual([]);
 if(info.project.name==='mobile-chromium'){await page.setViewportSize({width:320,height:780});expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);}
 await world.getByRole('button',{name:'Visit Robot Observatory · Future Tech'}).focus();await page.keyboard.press('Enter');
 await expect(page).toHaveURL(/learning-path\?grade=5&world=tech/);
 expect(new Set(models).size).toBe(3);expect(external).toEqual([]);expect(errors).toEqual([]);
});

test('missing model still presents the same grade atlas and navigation',async({page})=>{
 await page.route('**/*.glb',r=>r.abort());
 await page.goto('/#/');
 const world=page.locator('.home-world-showcase');
 await expect(world.getByText(/3D is unavailable/)).toBeVisible({timeout:30000});
 await world.getByRole('button',{name:'Grade 4',exact:true}).click();
 await expect(world.locator('.atlas-poster img')).toBeVisible();
 await world.getByRole('button',{name:'Visit Nature Reserve · Explore TWAU'}).click();
 await expect(page).toHaveURL(/learning-path\?grade=4&world=twau/);
});
