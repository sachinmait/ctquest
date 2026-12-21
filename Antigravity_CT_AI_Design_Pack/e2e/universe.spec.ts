import {test,expect} from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
test('adventure island and collection navigate authentic grade trails',async({page},info)=>{
 const errors:string[]=[],outside:string[]=[];
 page.on('pageerror',e=>errors.push(e.message));
 await page.route('**/*',r=>{if(!r.request().url().startsWith('http://127.0.0.1:4173')){outside.push(r.request().url());return r.abort();}return r.continue();});
 await page.goto('/#/');
 await expect(page.locator('.universe-bento')).toBeVisible();
 await expect(page.locator('.home-world-showcase')).toBeVisible();
 await expect(page.getByTestId('island-canvas').or(page.getByText(/3D is unavailable/))).toBeVisible({timeout:30000});
 await page.screenshot({path:'docs/universe-preview/home-'+info.project.name+'.jpg',quality:85,type:'jpeg'});
 await page.getByRole('link',{name:'Open my learning path'}).click();
 await expect(page.getByRole('heading',{name:'Discovery Island'})).toBeVisible();
 await page.getByRole('button',{name:'Grade 5',exact:true}).click();
 await expect(page.getByRole('heading',{name:'Future Frontier'})).toBeVisible();
 await page.getByRole('button',{name:'Visit Robot Observatory · Future Tech',exact:true}).click();
 await expect(page.getByRole('button',{name:'Visit Robot Observatory · Future Tech',exact:true})).toHaveAttribute('aria-pressed','true');
 await expect(page.getByRole('link',{name:'Start next game'})).toHaveAttribute('href',/#\/explore\/tech-5-ai-or-automatic\?level=1/);
 await page.locator('.universe-map').screenshot({path:'docs/universe-preview/map-'+info.project.name+'.jpg',quality:85,type:'jpeg'});
 const audit=await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21aa','wcag22aa']).analyze();
 expect(audit.violations.map(v=>({id:v.id,nodes:v.nodes.map(n=>n.target)}))).toEqual([]);
 await page.getByRole('button',{name:'Explore in 3D',exact:true}).click();
 const canvas=page.getByTestId('island-canvas');
 await expect(canvas.or(page.getByText(/3D is unavailable/))).toBeVisible({timeout:30000});
 if(await canvas.isVisible()){
  await expect(page.getByRole('button',{name:'Visit Puzzle Plaza · Maths Quest'})).toBeVisible();
  await page.getByRole('button',{name:'Turn right'}).click();
  await page.getByRole('button',{name:'Visit Mission Workshop · Challenge World'}).click();
  await expect(page.locator('.path-game-link')).toHaveCount(3);
  await page.locator('.universe-map').screenshot({path:'docs/universe-preview/3d-'+info.project.name+'.jpg',quality:85,type:'jpeg'});
  await page.getByRole('button',{name:'Map',exact:true}).click();
 }
 await page.goto('/#/collection');
 await expect(page.getByRole('heading',{name:'My collection',level:1})).toBeVisible();
 await expect(page.locator('.collection-badge')).toHaveCount(12);
 await expect(page.locator('.collection-badge[data-earned=true]')).toHaveCount(0);
 await page.getByRole('button',{name:'Grade 4',exact:true}).click();
 await expect(page.locator('.collection-badge')).toHaveCount(4);
 await page.screenshot({path:'docs/universe-preview/collection-'+info.project.name+'.jpg',quality:85,type:'jpeg'});
 if(info.project.name==='mobile-chromium'){await page.setViewportSize({width:320,height:780});expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);}
 expect(errors).toEqual([]);expect(outside).toEqual([]);
});
test('3D failure retains illustrated navigation',async({page})=>{
 await page.addInitScript(()=>{const original=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(this:HTMLCanvasElement,type:string,...rest:unknown[]){if(type.startsWith('webgl'))return null;return Reflect.apply(original,this,[type,...rest]);} as typeof original;});
 await page.goto('/#/learning-path?grade=4&world=maths');
 await page.getByRole('button',{name:'Explore in 3D',exact:true}).click();
 await expect(page.getByText(/3D is unavailable/)).toBeVisible();
 await page.getByRole('button',{name:'Visit Nature Reserve · Explore TWAU'}).click();
 await expect(page.getByRole('button',{name:'Visit Nature Reserve · Explore TWAU'})).toHaveAttribute('aria-pressed','true');
 await expect(page.getByRole('link',{name:'Start next game'})).toBeVisible();
});
