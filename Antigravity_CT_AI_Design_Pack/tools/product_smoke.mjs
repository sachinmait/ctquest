/* global document, window */
import { chromium } from '@playwright/test';
import fs from 'node:fs';
const manifest = JSON.parse(fs.readFileSync('content/curriculum-map.json','utf8'));
const browser = await chromium.launch({executablePath:process.env.CHROMIUM_PATH || undefined,args:['--no-sandbox']});
const page = await browser.newPage({viewport:{width:1440,height:900}});
const errors=[], external=new Set(), failures=[];
page.on('pageerror',e=>errors.push(String(e)));
page.on('request',r=>{if(!r.url().startsWith('http://127.0.0.1:4173')&&!r.url().startsWith('data:')&&!r.url().startsWith('blob:'))external.add(r.url());});
const base='http://127.0.0.1:4173';
await page.goto(base+'/#/');
await page.screenshot({path:'docs/product-screenshots/home-desktop.png',fullPage:true});
await page.getByRole('link',{name:/Grade 3 Nature & Logic Explorers/}).click();
await page.screenshot({path:'docs/product-screenshots/grade-desktop.png',fullPage:true});
let count=0,stages=0;
for (const grade of manifest.grades) for (const u of grade.units) for (const m of u.missions) {
 try {
  await page.goto(base+'/#/mission/'+m.id);
  await page.locator('#mission-heading').waitFor();
  count++;
  const rail=page.getByRole('navigation',{name:'Mission steps'});
  for(let i=0;i<6;i++){
   await rail.getByRole('button').nth(i).click();
   await page.getByRole('main').waitFor();
   const main=await page.locator('main').innerText();
   if(!main.trim()||/Something went wrong|Mission ID not found|Blueprint \(Coming Soon\)/.test(main))throw new Error('unavailable stage '+i);
   stages++;
  }
 } catch(e){failures.push(m.id+': '+e.message);}
}
await page.goto(base+'/#/mission/G5-U3-M1');
await page.getByRole('navigation',{name:'Mission steps'}).getByRole('button').nth(2).click();
await page.screenshot({path:'docs/product-screenshots/sequence-repaired.png',fullPage:true});
const cards = await page.locator('main').innerText();
if(!cards.includes('Collect and label examples.')) failures.push('G5-U3-M1 sequence text not visible');
await page.goto(base+'/#/mission/G6-U4-M3');
await page.getByRole('navigation',{name:'Mission steps'}).getByRole('button').nth(3).click();
const expected=page.getByLabel('Predict what will happen before running');
await expected.fill('15 will be Low, 30 Medium and 65 High.');
await page.getByRole('button',{name:'Run prototype tests'}).click();
await page.getByRole('heading',{name:'Actual test results'}).waitFor();
await page.screenshot({path:'docs/product-screenshots/prototype-desktop.png',fullPage:true});
await page.reload(); await page.getByRole('heading',{name:'Actual test results'}).waitFor();
const mobile=await browser.newPage({viewport:{width:390,height:844},isMobile:true,deviceScaleFactor:1});
await mobile.goto(base+'/#/');await mobile.screenshot({path:'docs/product-screenshots/home-mobile.png',fullPage:true});
for (const route of ['/','/grade/3','/grade/3/unit/3.1','/mission/G3-U1-M1','/portfolio','/settings']){
 await mobile.goto(base+'/#'+route);
 if(await mobile.evaluate(()=>document.documentElement.scrollWidth>window.innerWidth+1))failures.push('mobile overflow '+route);
}
await mobile.goto(base+'/#/mission/G3-U1-M1');
await mobile.screenshot({path:'docs/product-screenshots/mission-mobile.png',fullPage:true});
const result={missionsRendered:count,stagesRendered:stages,expectedMissions:59,expectedStages:354,errors,external:[...external],failures};
fs.writeFileSync('docs/product-smoke.json',JSON.stringify(result,null,2));
console.log(result);await browser.close();
if(errors.length||failures.length||external.size||count!==59||stages!==354)process.exitCode=1;
