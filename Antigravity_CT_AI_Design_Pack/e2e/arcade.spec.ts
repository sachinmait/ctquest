import { expect, test, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { GAMES } from '../src/features/arcade/catalog';
import type { Level } from '../src/features/arcade/types';
async function solve(page:Page,l:Level){
 const tile=(id:string)=>page.locator(`.arcade-tile[data-tile="${id}"]`).click();
 const bucket=(id:string)=>page.locator(`.arcade-bucket[data-bucket="${id}"]`).click();
 const slot=(label:string)=>page.locator('.arcade-slot').filter({hasText:label}).first();
 switch(l.kind){
 case 'order':for(const id of l.expected)await tile(id);break;
 case 'sort':for(const t of l.tiles){await tile(t.id);await bucket(l.expected[t.id]!);}break;
 case 'pattern':{let j=0;for(let i=0;i<l.cells.length;i++)if(l.cells[i]===null){await tile(l.expected[j++]!);await page.locator(`[data-slot-label="Blank ${i+1}"]`).click();}break;}
 case 'maze':for(const d of l.solution)await page.getByRole('button',{name:d[0]!.toUpperCase()+d.slice(1),exact:true}).click();break;
 case 'build':for(const s of l.slots){await tile(l.accepted[s.id]![0]!);await page.locator(`[data-slot-label="Place part: ${s.label}"]`).click();}break;
 case 'loop':for(const id of l.target.slice(0,l.bodyLength))await tile(id);for(let n=2;n<l.repeat;n++)await page.getByRole('button',{name:'Increase repeats'}).click();break;
 case 'branch':for(let i=0;i<l.cases.length;i++){const c=l.cases[i]!;await tile(l.expected[c.id]!);await page.locator(`[data-slot-label="Place part: ${c.label}"]`).click();await page.locator('.build-station').nth(i).getByRole('button',{name:'Test action'}).click();}break;
 case 'traffic':for(let i=0;i<l.requests.length;i++){if(i)await tile('stop');await tile(l.requests[i]!);}break;
 case 'binary':for(let i=0;i<5;i++)if(l.target&(2**(4-i)))await page.locator('.bit-switch').nth(i).click();break;
 case 'pixels':{const v=l.rows.join('');for(let i=0;i<64;i++)if(v[i]==='1')await page.locator('.pixel-palette.editable button').nth(i).click();break;}
 case 'chart':for(const b of l.buckets){for(let n=0;n<l.observations.filter(x=>x===b.id).length;n++)await page.getByRole('button',{name:`Add one ${b.label}`,exact:true}).click();}break;
 case 'classifier':for(const s of l.pool)await page.locator(`[data-sample="${s.id}"]`).click();break;
 case 'tree':await tile(l.correctQuestion);await page.locator('#tree-yes').selectOption(l.yesLeaf);await page.locator('#tree-no').selectOption(l.noLeaf);for(const t of l.items){await tile(t.id);await bucket(t.answer?l.yesLeaf:l.noLeaf);}break;
 }
 // Avoid any test-only interactions: every action above uses visible learner controls.
 void slot;
}
test('Future Tech remains Grades 3 and 4 and Grade 5 Maths is offered, first game launches from the world and progress stays separate',async({page})=>{
 await page.goto('/#/');
 await expect(page.locator('.product-world')).toHaveCount(2);
 await expect(page.locator('.maths-world-card[data-grade="5"]')).toHaveCount(1);
 await page.getByRole('link',{name:/Grade 3 Nature & Logic Explorers/}).click();
 await page.getByRole('link',{name:/Garden Trail/}).click();
 await page.getByRole('link',{name:/Lemonade Kitchen/}).click();
 await expect(page.getByRole('heading',{name:'Lemonade Kitchen',level:1})).toBeVisible();
 await expect(page.getByRole('link',{name:'Learning notebook',exact:true})).toBeVisible();
 const violations=await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21aa','wcag22aa']).analyze();
 expect(violations.violations).toEqual([]);
 await page.getByRole('button',{name:'Check my work'}).click();
 await expect(page.locator('.game-feedback')).toContainText('Try another way');
 await solve(page,GAMES['G3-U1-M1']!.levels[0]!);
 await page.getByRole('button',{name:'Check my work'}).click();
 await expect(page.locator('.game-feedback')).toContainText('Level cleared');
 await page.reload();
 await expect(page.locator('.game-hero-stars')).toHaveAttribute('aria-label','1 of 3 levels cleared');
 await page.getByRole('link',{name:'Learning notebook',exact:true}).click();
 await expect(page.getByRole('heading',{name:'Everyday Algorithms',level:1})).toBeVisible();
 await expect(page.getByTestId('prediction-feedback')).toHaveCount(0);
 const saved=await page.evaluate(()=>JSON.parse(localStorage.getItem('ct-quest-state-v1')??'{}'));
 expect(saved.arcadeProgress['G3-U1-M1']).toEqual([1]);
 expect(saved.progress['G3-U1-M1']).toBeUndefined();
 await page.goto('/#/grade/5');await expect(page.getByRole('heading',{name:'Grade 5 Maths Quest'})).toBeVisible();
});

// All 96 playable levels checked through the actual interactive production build.
// Split by grade so desktop/mobile jobs can run independently.
for(const grade of [3,4]){
 test(`Grade ${grade}: play all 16 games and all 48 levels`,async({page},testInfo)=>{
  test.setTimeout(240000);
  const external:string[]=[],errors:string[]=[];
  await page.route('**/*',route=>{if(!route.request().url().startsWith('http://127.0.0.1:4173')){external.push(route.request().url());return route.abort();}return route.continue();});
  page.on('pageerror',e=>errors.push(e.message));
  const games=Object.values(GAMES).filter(g=>g.id.startsWith('G'+grade));
  let played=0;
  for(const game of games){
   await page.goto('/#/play/'+game.id);
   await expect(page.getByRole('heading',{name:game.title,level:1,exact:true})).toBeVisible();
   for(let i=0;i<3;i++){
    const level=game.levels[i]!;
    await page.locator('.arcade-level').nth(i).click();
    await expect(page.locator('.game-coach h2')).toHaveText(level.title);
    await page.locator('.game-check').click();
    await expect(page.locator('.game-feedback')).toContainText('Try another way');
    await solve(page,level);
    await page.locator('.game-check').click();
    await expect(page.locator('.game-feedback'),game.id+' '+level.title).toContainText('Level cleared');
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),game.id+' '+level.title).toBe(true);
    played++;
   }
   await expect(page.locator('.game-hero-stars')).toHaveAttribute('aria-label','3 of 3 levels cleared');
   if(game.id===`G${grade}-U1-M3`||game.id===`G${grade}-U2-M2`)
    await page.screenshot({path:`test-results/arcade-${testInfo.project.name}-${game.id}.png`,fullPage:true});
  }
  expect(played).toBe(48);
  expect(external).toEqual([]);expect(errors).toEqual([]);
 });
}
