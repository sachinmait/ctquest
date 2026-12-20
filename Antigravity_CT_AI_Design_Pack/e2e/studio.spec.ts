import {test,expect} from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import {STUDIO_SPECS} from '../src/features/studio/catalog';

test('all eight Make Lab designs are editable, save, reload and stay apart from game / worksheet progress',async({page},testInfo)=>{
 test.setTimeout(90000);
 page.setDefaultTimeout(12000);
 const errors:string[]=[],external:string[]=[];
 page.on('pageerror',e=>errors.push(e.message));
 await page.route('**/*',route=>{if(!route.request().url().startsWith('http://127.0.0.1:4173')){external.push(route.request().url());return route.abort();}return route.continue();});
 await page.emulateMedia({reducedMotion:'reduce'});
 await page.goto('/#/');
 await page.getByRole('link',{name:/Make Lab Draw/}).click();
 await expect(page.locator('.studio-card')).toHaveCount(8);
 for(const s of STUDIO_SPECS){
  await page.goto('/#/studio/'+s.id);
  await expect(page.getByRole('heading',{name:s.title,level:1})).toBeVisible();
  await page.getByRole('button',{name:'Ask Binni for an idea'}).click();
  await expect(page.locator('.studio-mentor-tip')).toContainText(s.mentor);
  switch(s.id){
   case '3.1':
    await page.getByRole('button',{name:'Pond',exact:true}).click();
    for(let i=0;i<4;i++)await page.getByRole('button',{name:'Right',exact:true}).click();
    await page.getByRole('button',{name:'Run my route'}).click();
    await expect(page.getByText('The robot reached your chosen place.')).toBeVisible();
    break;
   case '3.2':
    await page.getByRole('combobox',{name:'Shape 2',exact:true}).selectOption({value:'4'});
    await page.getByRole('button',{name:'4 times',exact:true}).click();
    await expect(page.locator('.studio-motif')).toHaveCount(16);break;
   case '3.3':
    await page.getByRole('button',{name:'Touch sensor',exact:true}).click();
    await page.getByRole('group',{name:'2. Switch on if…'}).getByRole('button',{name:'Touched',exact:true}).click();
    await page.getByRole('button',{name:'Bell',exact:true}).click();
    await page.getByRole('group',{name:'Pretend sensor reading'}).getByRole('button',{name:'Touched',exact:true}).click();
    await expect(page.locator('.studio-gadget')).toContainText('Bell ON');
    await page.getByRole('group',{name:'Pretend sensor reading'}).getByRole('button',{name:'Not touched',exact:true}).click();
    await expect(page.locator('.studio-gadget')).toContainText('Bell OFF');break;
   case '3.4':
    await page.getByRole('combobox',{name:'Choose a story',exact:true}).selectOption({value:'1'});
    await page.getByRole('button',{name:'Ask how the robot was programmed.'}).click();
    await expect(page.locator('.studio-comic')).toContainText('Ask how the robot was programmed.');break;
   case '4.1':
    await page.getByRole('combobox',{name:'Move 1',exact:true}).selectOption({value:'2'});
    await page.getByRole('button',{name:'4 times',exact:true}).click();
    await expect(page.locator('.studio-sequence>div')).toHaveCount(16);
    await page.getByRole('button',{name:'Play my show'}).click();
    await expect(page.locator('.studio-theatre')).toContainText('Move 16 of 16');
    await page.getByRole('button',{name:'Raining',exact:true}).click();
    await expect(page.locator('.studio-sequence>div')).toHaveCount(1);break;
   case '4.2':
    await page.getByRole('button',{name:'Pixel row 1 column 8',exact:true}).click();
    await page.getByRole('combobox',{name:'Row',exact:true}).selectOption({value:'1'});
    await page.getByRole('combobox',{name:'Column',exact:true}).selectOption({value:'0'});
    await page.getByRole('button',{name:'Paint chosen pixel'}).click();
    await expect(page.locator('.studio-binary')).toContainText('00000001');
    await expect(page.locator('.studio-binary')).toContainText('10000000');break;
   case '4.3':
    for(const card of await page.locator('button.studio-sample').all())await card.click();
    await page.getByRole('button',{name:'Test my examples'}).click();
    await expect(page.getByText('4 of 4 labels match.')).toBeVisible();break;
   case '4.4':
    await page.getByRole('combobox',{name:'Choose a pretend claim',exact:true}).selectOption({value:'2'});
    await page.getByRole('button',{name:'Old message: Closed last Monday.'}).click();
    await page.getByRole('button',{name:'Ask the librarian.'}).click();
    await expect(page.locator('.studio-poster')).toContainText('Ask the librarian.');break;
  }
  await page.getByRole('button',{name:'Save creation'}).click();
  const before=await page.evaluate(id=>JSON.parse(localStorage.getItem('ct-quest-state-v1')??'{}').studioDrafts[id],s.id);
  expect(before.saved).toBe(true);
  await page.reload();
  await expect(page.getByText('Creation saved. On this device.')).toBeVisible();
  expect(await page.evaluate(id=>JSON.parse(localStorage.getItem('ct-quest-state-v1')??'{}').studioDrafts[id],s.id)).toEqual(before);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),s.id).toBe(true);
  if(['3.2','3.3','4.2','4.3','4.4'].includes(s.id))await page.screenshot({path:`test-results/studio-${testInfo.project.name}-${s.id}.png`,fullPage:true,animations:'disabled'});
 }
 await page.goto('/#/portfolio');
 await expect(page.locator('.studio-portfolio-card')).toHaveCount(8);
 await expect(page.getByText('0/192',{exact:true})).toBeVisible();
 const saved=await page.evaluate(()=>JSON.parse(localStorage.getItem('ct-quest-state-v1')??'{}'));
 expect(saved.arcadeProgress).toEqual({});expect(saved.progress).toEqual({});
 expect(errors).toEqual([]);expect(external).toEqual([]);
});
test('interactive mentor, audio opt-in and visual feedback in both existing game families',async({page})=>{
 await page.addInitScript(()=>{
  // Count actual oscillator starts without replacing audio synthesis.
  (window as unknown as {toneStarts:number}).toneStarts=0;
  const start=OscillatorNode.prototype.start;
  OscillatorNode.prototype.start=function(...args:Parameters<OscillatorNode['start']>){(window as unknown as {toneStarts:number}).toneStarts++;return start.apply(this,args);};
 });
 await page.goto('/#/play/G3-U1-M1');
 await page.getByRole('button',{name:/Ask Tara for a hint/}).click();
 await expect(page.locator('.game-hint')).toBeVisible();
 await page.locator('.game-check').click();
 await expect(page.locator('.game-feedback')).toContainText('Try another way');
 expect(await page.evaluate(()=>(window as unknown as {toneStarts:number}).toneStarts)).toBe(0);
 await page.getByRole('button',{name:'Sound effects off'}).click();
 await expect(page.getByRole('button',{name:'Sound effects on'})).toBeVisible();
 await page.locator('.game-check').click();
 expect(await page.evaluate(()=>(window as unknown as {toneStarts:number}).toneStarts)).toBeGreaterThan(0);
 await page.getByRole('button',{name:'Sound effects on'}).click();
 const previous=await page.evaluate(()=>(window as unknown as {toneStarts:number}).toneStarts);
 await page.locator('.game-check').click();
 expect(await page.evaluate(()=>(window as unknown as {toneStarts:number}).toneStarts)).toBe(previous);
 await page.goto('/#/play/G3-U1-M1-B');
 await expect(page.getByRole('button',{name:'Sound effects off'})).toBeVisible();
 await page.getByRole('button',{name:/Ask Tara for a hint/}).click();
 await expect(page.locator('.game-hint')).toBeVisible();
});
test('320px keyboard alternative, reduced motion, local reset and accessibility',async({page},testInfo)=>{
 await page.setViewportSize({width:320,height:800});
 await page.emulateMedia({reducedMotion:'reduce'});
 await page.goto('/#/studio/4.2');
 await page.getByRole('combobox',{name:'Row',exact:true}).selectOption({value:'7'});
 await page.getByRole('combobox',{name:'Column',exact:true}).selectOption({value:'7'});
 const paint=page.getByRole('button',{name:'Paint chosen pixel'});await paint.focus();await page.keyboard.press('Enter');
 await expect(page.getByRole('button',{name:'Pixel row 8 column 8',exact:true})).toHaveAttribute('aria-pressed','true');
 await page.getByRole('button',{name:'Save creation'}).click();
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
 const axe=await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']).analyze();
 expect(axe.violations).toEqual([]);
 await page.screenshot({path:`test-results/studio-${testInfo.project.name}-320.png`,fullPage:true,animations:'disabled'});
 await page.emulateMedia({media:'print'});
 await expect(page.locator('.studio-print-evidence')).toBeVisible();
 await expect(page.locator('.studio-print-evidence pre')).toContainText('00000001');
 await page.emulateMedia({media:'screen'});
 await page.getByRole('button',{name:'Start over'}).click();
 await page.getByRole('button',{name:'Keep my design'}).click();
 await expect(page.getByRole('button',{name:'Pixel row 8 column 8',exact:true})).toHaveAttribute('aria-pressed','true');
 await page.getByRole('button',{name:'Start over'}).click();
 await page.getByRole('button',{name:'Reset this design'}).click();
 await expect(page.getByRole('button',{name:'Pixel row 8 column 8',exact:true})).toHaveAttribute('aria-pressed','false');
});
test('Make Lab works in guest mode with blocked storage',async({page})=>{
 await page.addInitScript(()=>{Object.defineProperty(window,'localStorage',{get(){throw new Error('blocked');}});});
 await page.goto('/#/studio/3.2');
 await page.getByRole('button',{name:'4 times',exact:true}).click();
 await page.getByRole('button',{name:'Save creation'}).click();
 await expect(page.locator('.studio-save-status')).toContainText('This session only.');
 await expect(page.locator('.studio-motif')).toHaveCount(16);
 await page.getByRole('navigation',{name:'Primary navigation'}).getByRole('link',{name:'My work'}).click();
 await expect(page.locator('.studio-portfolio-card')).toHaveCount(1);
 await page.reload(); // Guest-only work cannot survive a full reload.
 await expect(page.getByText('No designs yet.')).toBeVisible();
});
test('Make Lab opens, edits and reloads offline after opt-in',async({page,context})=>{
 await page.goto('/#/settings');
 await page.getByRole('button',{name:/Prepare.*offline/i}).click();
 await expect(page.getByText(/Offline status: ready/i)).toBeVisible({timeout:45000});
 await context.setOffline(true);
 try{
  await page.goto('/#/studio/3.3');
  await page.getByRole('button',{name:'Bell',exact:true}).click();
  await page.getByRole('button',{name:'Save creation'}).click();
  await page.reload();
  await expect(page.locator('.studio-gadget')).toContainText('Bell');
  await expect(page.getByText('Creation saved. On this device.')).toBeVisible();
 }finally{await context.setOffline(false);}
});
test('normal-motion route playback can pause, resume and finish without a timer score',async({page})=>{
 await page.emulateMedia({reducedMotion:'no-preference'});
 await page.goto('/#/studio/3.1');
 await page.getByRole('button',{name:'Pond',exact:true}).click();
 for(let i=0;i<4;i++)await page.getByRole('button',{name:'Right',exact:true}).click();
 await page.getByRole('button',{name:'Run my route'}).click();
 await expect(page.getByRole('button',{name:'Pause preview'})).toBeVisible();
 await page.getByRole('button',{name:'Pause preview'}).click();
 const current=await page.locator('.studio-preview [role=status]').innerText();
 await expect(page.getByRole('button',{name:'Run my route'})).toBeVisible();
 await expect(page.locator('.studio-preview [role=status]')).toHaveText(current);
 await page.getByRole('button',{name:'Next step'}).click();
 await expect(page.locator('.studio-preview [role=status]')).not.toHaveText(current);
 await page.getByRole('button',{name:'Run my route'}).click();
 await expect(page.getByText('The robot reached your chosen place.')).toBeVisible();
 await page.getByRole('button',{name:'Rewind preview'}).click();
 await expect(page.getByText('Move 0 of 4',{exact:true})).toBeVisible();
});
