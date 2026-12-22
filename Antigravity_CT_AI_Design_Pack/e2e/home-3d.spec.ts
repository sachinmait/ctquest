import {expect,test} from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

test('homepage opens the real 3D world immediately and every marker navigates to its grade trail',async({page},info)=>{
 const errors:string[]=[],outside:string[]=[];
 page.on('pageerror',e=>errors.push(e.message));
 await page.route('**/*',r=>{if(!r.request().url().startsWith('http://127.0.0.1:4173')){outside.push(r.request().url());return r.abort();}return r.continue();});
 await page.goto('/#/');
 await expect(page.getByRole('heading',{name:'Explore your world'})).toBeVisible();
 const map=page.locator('.home-world-showcase'),canvas=map.getByTestId('island-canvas');
 await expect(canvas).toBeVisible({timeout:30000});
 await expect(canvas).toHaveAttribute("data-ready","true",{timeout:30000});
 await expect(map.getByRole('button',{name:'Explore in 3D',exact:true})).toHaveAttribute('aria-pressed','true');
 await expect(map.getByRole('button',{name:'Visit Puzzle Plaza · Maths Quest'})).toBeVisible();
 const marker=map.getByRole('button',{name:'Visit Puzzle Plaza · Maths Quest'});
 const position=await marker.evaluate(el=>el.style.left);
 await map.getByRole('button',{name:'Turn right'}).click();
 await expect.poll(async()=>marker.evaluate(el=>el.style.left)).not.toBe(position);
 if(info.project.name==='desktop-chromium'){
  const before=await marker.evaluate(el=>el.style.left),rect=(await canvas.boundingBox())!;
  await page.mouse.move(rect.x+rect.width*.42,rect.y+rect.height*.85);await page.mouse.down();await page.mouse.move(rect.x+rect.width*.59,rect.y+rect.height*.85,{steps:5});await page.mouse.up();
  await expect.poll(async()=>marker.evaluate(el=>el.style.left)).not.toBe(before);
 }
 await map.getByRole('button',{name:'Reset view'}).click();
 await map.getByRole('button',{name:'Grade 5',exact:true}).click();
 await expect(map.getByRole('heading',{name:'Future Frontier'})).toBeVisible();
 await expect(map.getByRole('button',{name:'Grade 5',exact:true})).toHaveAttribute('aria-pressed','true');
 await expect(map.getByRole('link',{name:'Open my learning path'})).toHaveAttribute('href',/#\/learning-path\?grade=5/);
 await page.evaluate(()=>window.scrollTo(0,0));await page.screenshot({path:'docs/home-3d-preview/home-'+info.project.name+'.jpg',type:'jpeg',quality:88});
 await map.screenshot({path:'docs/home-3d-preview/island-'+info.project.name+'.jpg',type:'jpeg',quality:87});
 const audit=await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21aa','wcag22aa']).analyze();
 expect(audit.violations.map(v=>({id:v.id,nodes:v.nodes.map(n=>n.target)}))).toEqual([]);
 await map.getByRole('button',{name:'Visit Robot Observatory · Future Tech'}).focus();await page.keyboard.press('Enter');
 await expect(page).toHaveURL(/learning-path\?grade=5&world=tech/);
 await expect(page.getByRole('link',{name:'Start next game'})).toHaveAttribute('href',/#\/explore\/tech-5-ai-or-automatic\?level=1/);
 expect(errors).toEqual([]);expect(outside).toEqual([]);
});

test('homepage can use the illustrated map if WebGL is unavailable',async({page},info)=>{
 await page.addInitScript(()=>{const original=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(this:HTMLCanvasElement,type:string,...rest:unknown[]){if(type.startsWith('webgl'))return null;return Reflect.apply(original,this,[type,...rest]);} as typeof original;});
 await page.goto('/#/');
 const map=page.locator('.home-world-showcase');
 await expect(map.getByText(/3D is unavailable/)).toBeVisible({timeout:30000});
 await expect(map.getByRole('button',{name:'Map',exact:true})).toHaveAttribute('aria-pressed','true');
 await map.getByRole('button',{name:'Grade 4',exact:true}).click();
 await expect(map.getByRole('heading',{name:'Creator Coast'})).toBeVisible();
 await map.getByRole('button',{name:'Visit Nature Reserve · Explore TWAU'}).click();
 await expect(page).toHaveURL(/learning-path\?grade=4&world=twau/);
 if(info.project.name==='mobile-chromium'){await page.setViewportSize({width:320,height:780});await page.goto('/#/');expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);}
});
