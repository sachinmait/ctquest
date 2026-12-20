import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

test('world trail, accessible mission navigation and actual answer correctness', async ({page},testInfo)=>{
  const thirdParty:string[]=[];
  const errors:string[]=[];
  await page.route('**/*',route=>{
    if(!route.request().url().startsWith('http://127.0.0.1:4173')) {
      thirdParty.push(route.request().url());return route.abort();
    }
    return route.continue();
  });
  page.on('pageerror',err=>errors.push(err.message));
  await page.goto('/#/');
  await expect(page.getByRole('heading',{name:'Choose your world'})).toBeVisible();
  await expect(page.locator('.product-world')).toHaveCount(2);
  await expect(page.locator('.product-world img').first()).toBeVisible();
  const homeAxe=await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21aa','wcag22aa']).analyze();
  expect(homeAxe.violations).toEqual([]);
  await page.screenshot({path:`test-results/theme-${testInfo.project.name}-home.png`,fullPage:true});
  await page.getByRole('link',{name:/Grade 3 Nature & Logic Explorers/i}).click();
  await expect(page.locator('.quest-trail .trail-card')).toHaveCount(4);
  await expect(page.locator('html')).toHaveAttribute('data-grade','3');
  const gradeAxe=await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21aa','wcag22aa']).analyze();
  expect(gradeAxe.violations).toEqual([]);
  await page.screenshot({path:`test-results/theme-${testInfo.project.name}-grade.png`,fullPage:true});
  await page.getByRole('link',{name:/Garden Trail/i}).click();
  await page.getByRole('link',{name:/Lemonade Kitchen/i}).click();
  await page.getByRole('link',{name:'Learning notebook',exact:true}).click();
  await page.getByRole('radio',{name:/order never matters/i}).click();
  await expect(page.getByTestId('prediction-feedback')).toContainText('Not quite');
  await page.getByRole('radio',{name:/stirring an empty glass/i}).click();
  await expect(page.getByTestId('prediction-feedback')).toHaveClass(/banner-ok/);
  await expect(page.getByRole('heading',{name:/What makes a clear algorithm/i})).toBeVisible();
  await page.reload();
  await expect(page.getByTestId('prediction-feedback')).toHaveClass(/banner-ok/);
  await expect(page.getByRole('button',{name:'1. Connect'})).toHaveAttribute('aria-current','step');
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
  expect(thirdParty).toEqual([]);
  expect(errors).toEqual([]);
});

test('pixel 3D is lazy and can be explored, then falls back when WebGL is blocked',async({page},testInfo)=>{
  const requests:string[]=[];
  page.on('request',req=>requests.push(req.url()));
  await page.goto('/#/mission/G6-U1-M1');
  await page.getByRole('button',{name:'3. Play',exact:true}).click();
  expect(requests.some(r=>r.includes('Selective3DView'))).toBe(false);
  await page.getByRole('button',{name:'Explore in 3D'}).click();
  await expect(page.getByRole('heading',{name:'Pixel brightness in 3D'})).toBeVisible();
  const hasWebGL=await page.locator('canvas.viz3d-canvas').count();
  if(hasWebGL) {
    await page.getByRole('button',{name:'Rotate right'}).click();
    await expect(page.getByRole('button',{name:'Reset angle (45°)'})).toBeVisible();
    await page.getByRole('button',{name:'Reset angle (45°)'}).click();
    await expect(page.getByRole('button',{name:'Reset angle (30°)'})).toBeVisible();
    const pixel=page.getByRole('button',{name:/Row 1 Column 1 brightness 0/});
    if(await pixel.count()) {await pixel.click();await expect(page.getByRole('button',{name:/Row 1 Column 1 brightness 9/})).toBeVisible();}
    await page.locator('.viz3d-shell').screenshot({path:`test-results/theme-${testInfo.project.name}-pixels.png`});
  } else {
    await expect(page.getByText(/2D Fallback Active/)).toBeVisible();
  }
  expect(requests.some(r=>r.includes('Selective3DView'))).toBe(true);
  await page.getByRole('button',{name:'Close 3D view'}).click();
  await expect(page.locator('.viz3d-shell')).toHaveCount(0);
  await page.addInitScript(()=>{
    const getContext=HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext=function(this:HTMLCanvasElement,type:string,...args:unknown[]){
      if(type==='webgl2'||type==='webgl')return null;
      return (getContext as (t:string,...a:unknown[])=>RenderingContext|null).call(this,type,...args);
    } as typeof HTMLCanvasElement.prototype.getContext;
  });
  await page.reload();
  await page.getByRole('button',{name:'Explore in 3D'}).click();
  await expect(page.getByText(/2D Fallback Active/)).toBeVisible();
  await expect(page.getByRole('group',{name:'5 by 5 editable pixel grid'})).toBeVisible();
});

test('irrigation and neural layer retain live 2D values and usable 3D controls',async({page})=>{
  for(const [id,title] of [['G5-U1-M2','Soil moisture in 3D'],['G6-U1-M2','Neural layer in 3D']]){
    await page.goto('/#/mission/'+id);
    await page.getByRole('button',{name:'3. Play',exact:true}).click();
    await page.getByRole('button',{name:'Explore in 3D'}).first().click();
    await expect(page.getByRole('heading',{name:title})).toBeVisible();
    if(await page.locator('canvas.viz3d-canvas').count()){
      await page.getByRole('button',{name:'Rotate left'}).click();
      await expect(page.getByRole('button',{name:'Reset angle (15°)'})).toBeVisible();
    }else{
      await expect(page.getByText(/2D Fallback Active/)).toBeVisible();
    }
    await page.getByRole('button',{name:'Close 3D view'}).click();
    await expect(page.locator('.viz3d-shell')).toHaveCount(0);
  }
});
