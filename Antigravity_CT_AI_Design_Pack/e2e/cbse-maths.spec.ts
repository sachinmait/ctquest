import {test,expect,type Page} from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import {MATH_GAMES,mathGamesForGrade} from '../src/features/maths/catalog';
import {blank,fixture,type Challenge} from '../src/features/maths/engine';
async function play(page:Page,c:Challenge){
 const f=fixture(c);
 switch(c.kind){
 case 'slots':for(const [i,n] of f.values.entries()){
  const control=page.locator('select[data-field="'+i+'"]');
  if(c.fields[i]!.options.length>6)await control.selectOption(String(n));else await page.locator('button[data-field="'+i+'"][data-option="'+n+'"]').click();
 }break;
 case 'paint':for(const [i,n] of f.cells.entries())if(n!==blank(c).cells[i])await page.locator('[data-cell="'+i+'"]').click();break;
 case 'path':for(const m of f.moves)await page.locator('[data-move="'+m+'"]').click();break;
 case 'pour':for(const p of f.pours)await page.locator('[data-pour="'+p+'"]').click();break;
 case 'pairs':for(const n of f.pairs)await page.locator('[data-pair="'+n+'"]').click();break;
 }
}
for(const grade of [3,4,5]){
 test('Grade '+grade+' all Maths games and levels',async({page},info)=>{
  test.skip(info.project.name==='mobile-chromium','exhaustive desktop run; individual mobile board types below');
  test.setTimeout(360000);
  const external:string[]=[],errors:string[]=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.route('**/*',r=>{if(!r.request().url().startsWith('http://127.0.0.1:4173')){external.push(r.request().url());return r.abort();}return r.continue();});
  await page.goto('/#/maths/grade/'+grade);
  await expect(page.locator('.maths-game-card')).toHaveCount(mathGamesForGrade(grade).length);
  for(const g of mathGamesForGrade(grade)){
   await page.goto('/#/maths/play/'+g.id+'?level=1');
   await expect(page.getByRole('heading',{name:g.title,exact:true,level:1})).toBeVisible();
   for(const [i,c] of g.levels.entries()){
    const button=page.getByRole('button',{name:'Check my work'});
    await button.click();
    await expect(page.locator('.math-feedback')).toHaveAttribute('data-passed','false');
    await play(page,c);await button.click();
    await expect(page.locator('.math-feedback')).toHaveAttribute('data-passed','true');
    if(i<2)await page.getByRole('button',{name:'Next level'}).click();
   }
   const saved=await page.evaluate(id=>JSON.parse(localStorage.getItem('ct-quest-state-v1')??'{}').mathProgress[id],g.id);
   expect(saved).toEqual([1,2,3]);
  }
  expect(external).toEqual([]);expect(errors).toEqual([]);
 });
}
test('Maths worlds, practice and saved levels',async({page})=>{
 await page.goto('/#/');
 await expect(page.locator('.maths-world-card')).toHaveCount(3);
 await page.locator('.maths-world-card[data-grade="5"]').click();
 await expect(page.getByRole('heading',{name:'Grade 5 Maths Quest',exact:true})).toBeVisible();
 await page.getByLabel('Find a chapter').selectOption('1');
 await expect(page.locator('.maths-game-card')).toHaveCount(2);
 const g=mathGamesForGrade(5)[0]!;
 await page.locator('.maths-game-card').first().click();
 await expect(page.getByRole('heading',{name:g.title,exact:true})).toBeVisible();
 await page.getByRole('button',{name:'Check my work'}).click();
 await expect(page.locator('.math-feedback')).toContainText('Not quite yet');
 await play(page,g.levels[0]!);await page.getByRole('button',{name:'Check my work'}).click();
 await expect(page.locator('.math-feedback')).toContainText('Level cleared!');
 await page.getByText('One more thought',{exact:true}).click();
 await page.getByRole('button',{name:g.answers[1],exact:true}).click();await expect(page.locator('.learning-note').last()).toHaveAttribute('data-correct','false');
 await page.getByRole('button',{name:g.answers[0],exact:true}).click();await expect(page.locator('.learning-note').last()).toHaveAttribute('data-correct','true');
 await page.reload();await expect(page.getByRole('heading',{name:g.title,exact:true})).toBeVisible();
 await expect(page.locator('.maths-header')).toContainText('1/3 levels cleared');
 await page.goto('/#/portfolio');await expect(page.getByRole('heading',{name:'My Maths Quests'})).toBeVisible();await expect(page.getByText('1 of 90 levels cleared')).toBeVisible();
 await page.goto('/#/subjects?grade=5&subject=Maths');// Grade 5 Future Tech added five more Mathematics-tagged experiences.
 await expect(page.locator('.learning-library-card')).toHaveCount(58);
});
for(const [name,predicate] of [
 ['number tiles',(c:Challenge)=>c.kind==='slots'&&c.visual.kind==='tokens'],
 ['cube view',(c:Challenge)=>c.kind==='slots'&&c.visual.kind==='cubes'],
 ['fraction strips',(c:Challenge)=>c.kind==='slots'&&c.visual.kind==='fraction'],
 ['pixel design',(c:Challenge)=>c.kind==='paint'],
 ['route grid',(c:Challenge)=>c.kind==='path'],
 ['pour jugs',(c:Challenge)=>c.kind==='pour'],
 ['factor pair table',(c:Challenge)=>c.kind==='pairs'],
 ['cipher wheel',(c:Challenge)=>c.kind==='slots'&&c.visual.kind==='code']
] as const){
 test('Accessible board: '+name,async({page},info)=>{
  const game=MATH_GAMES.find(g=>g.levels.some(predicate))!;const i=game.levels.findIndex(predicate);
  await page.goto('/#/maths/play/'+game.id+'?level='+(i+1));
  await expect(page.getByRole('heading',{name:game.title,exact:true,level:1})).toBeVisible();
  if(info.project.name==='mobile-chromium')await page.setViewportSize({width:320,height:768});
  await expect(page.locator('.maths-workbench')).toBeVisible();
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+1)).toBe(true);
  const violations=await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21aa','wcag22aa']).analyze();
  expect(violations.violations.map(v=>({id:v.id,nodes:v.nodes.map(n=>n.target)}))).toEqual([]);
  await play(page,game.levels[i]!);await page.getByRole('button',{name:'Check my work'}).click();
  await expect(page.locator('.math-feedback')).toHaveAttribute('data-passed','true');
 });
}
test('Maths offline reload, keyboard and local level persistence',async({page,context})=>{
 const g=mathGamesForGrade(3).find(x=>x.levels[0]?.kind==='slots')!;
 await page.emulateMedia({reducedMotion:'reduce'});
 await page.goto('/#/settings');
 await page.getByRole('button',{name:/Prepare Offline Mode/i}).click();
 await expect(page.getByText(/Offline status: ready/i)).toBeVisible({timeout:20000});
 await context.setOffline(true);
 try{
  await page.goto('/#/maths/play/'+g.id+'?level=1');await page.reload();
  await expect(page.getByRole('heading',{name:g.title,exact:true})).toBeVisible();
  const tutorial=page.getByText('How to play · try an example',{exact:true});
  await tutorial.focus();await page.keyboard.press('Enter');
  await expect(page.locator('.maths-intro')).toHaveAttribute('open','');
  await play(page,g.levels[0]!);
  await page.getByRole('button',{name:'Check my work'}).focus();await page.keyboard.press('Enter');
  await expect(page.locator('.math-feedback')).toHaveAttribute('data-passed','true');await page.reload();
  await expect(page.locator('.maths-header')).toContainText('1/3 levels cleared');
 }finally{await context.setOffline(false);}
});
test('Maths remains playable if storage is denied, with no false persistence',async({page})=>{
 await page.addInitScript(()=>{Object.defineProperty(window,'localStorage',{get(){throw new Error('blocked');}});});
 const g=mathGamesForGrade(3)[0]!;
 await page.goto('/#/maths/play/'+g.id+'?level=1');await play(page,g.levels[0]!);
 await page.getByRole('button',{name:'Check my work'}).click();
 await expect(page.locator('.math-feedback')).toHaveAttribute('data-passed','true');
 await expect(page.locator('.maths-header')).toContainText('1/3 levels cleared');await page.reload();
 await expect(page.locator('.maths-header')).toContainText('0/3 levels cleared');
});
