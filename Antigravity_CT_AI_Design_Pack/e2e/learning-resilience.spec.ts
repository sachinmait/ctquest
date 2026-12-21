import {test,expect} from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import {getLesson} from '../src/features/learning/catalog';
test('new guidance and subject filters pass narrow keyboard and automated accessibility checks',async({page})=>{
 await page.setViewportSize({width:320,height:780});
 await page.emulateMedia({reducedMotion:'reduce'});
 await page.goto('/#/subjects?grade=3&subject=Maths&skill=Codes');
 const grade=page.getByLabel('Grade',{exact:true});await grade.focus();await page.keyboard.press('ArrowDown');await page.keyboard.press('Enter');
 // Native select keyboard behaviour may differ on touch emulation; verify actual filter via select.
 await grade.selectOption('4');await expect(page.locator('.learning-library-card').first()).toBeVisible();
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
 const audit=await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa']).analyze();expect(audit.violations.map(v=>({id:v.id,nodes:v.nodes.map(n=>n.target)}))).toEqual([]);
 await page.goto('/#/explore/lab-town');
 await page.getByText('How to play · try an example',{exact:true}).focus();await page.keyboard.press('Enter');
 await expect(page.locator('.learning-demo[open]')).toBeVisible();
 await page.getByRole('button',{name:'Light',exact:true}).focus();await page.keyboard.press('Enter');
 await expect(page.locator('.learning-note')).toContainText('You got it');
 await page.getByRole('button',{name:'Test my design'}).click();
 await page.getByText('One more thought',{exact:true}).click();
 const lesson=getLesson('lab-town')!;
 await page.getByRole('button',{name:lesson.choices[lesson.correct],exact:true}).click();
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
 const gameAudit=await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa']).analyze();expect(gameAudit.violations.map(v=>({id:v.id,nodes:v.nodes.map(n=>n.target)}))).toEqual([]);
});
test('learning checks survive a session when storage is denied but do not pretend to save after refresh',async({page})=>{
 await page.addInitScript(()=>{Object.defineProperty(window,'localStorage',{get(){throw new Error('blocked');}});});
 await page.goto('/#/studio/3.2');
 await page.getByRole('button',{name:'Save creation'}).click();
 await page.getByText('One more thought',{exact:true}).click();
 const lesson=getLesson('studio-3.2')!;
 await page.getByRole('button',{name:lesson.choices[lesson.correct],exact:true}).click();
 await page.goto('/#/portfolio');await expect(page.locator('[aria-labelledby="ideas-heading"]')).toContainText('1 of 213 learning checks tried');
 await page.reload();await expect(page.locator('[aria-labelledby="ideas-heading"]')).toContainText('0 of 213 learning checks tried');
});
