import {expect,test} from '@playwright/test';
test('homepage is navigation-free, learner navigation appears only inside, and home hides it again',async({page})=>{
 await page.goto('/#/');
 await expect(page.getByRole('heading',{name:'What will you discover today?'})).toBeVisible();
 await expect(page.locator('#quest-sidebar')).toHaveCount(0);
 await expect(page.getByRole('link',{name:'My learning path'})).toHaveCount(0);
 await page.getByRole('button',{name:/Free explore/}).click();
 await page.getByRole('link',{name:/Enter my world/}).click();
 await expect(page.getByRole('heading',{name:'My learning path'})).toBeVisible();
 await expect(page.locator('#quest-sidebar')).toHaveCount(1);
 await expect(page.locator('.quest-shell')).toHaveAttribute('data-landing','false');
 await page.getByRole('link',{name:'CT Quest home'}).click();
 await expect(page.locator('#quest-sidebar')).toHaveCount(0);
 await expect(page.getByRole('button',{name:/Free explore/})).toHaveAttribute('aria-pressed','true');
});
test('binary puzzle keeps original assessment and the 2D view works with WebGL unavailable',async({page})=>{
 await page.addInitScript(()=>{Object.defineProperty(window,'WebGLRenderingContext',{value:undefined});Object.defineProperty(window,'WebGL2RenderingContext',{value:undefined});Reflect.deleteProperty(window,'WebGLRenderingContext');Reflect.deleteProperty(window,'WebGL2RenderingContext');});
 await page.goto('/#/play/G4-U2-M1');
 await expect(page.getByRole('heading',{name:'Binary Vault'})).toBeVisible();
 await page.getByRole('button',{name:'Switch 4: off'}).click();
 await page.getByRole('button',{name:'Switch 1: off'}).click();
 await page.getByRole('button',{name:'Check my work'}).click();
 await expect(page.getByText('Level cleared!',{exact:true})).toBeVisible();
 await expect(page.locator('.spatial-canvas')).toHaveCount(0);
});
test('teacher guide route is retired',async({page})=>{
 await page.goto('/#/teacher');
 await expect(page.getByRole('heading',{name:'What will you discover today?'})).toBeVisible();
 await expect(page.getByRole('heading',{name:'Teacher Guide'})).toHaveCount(0);
});
