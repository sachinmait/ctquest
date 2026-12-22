import {expect,test} from '@playwright/test';
test('written examples appear in Maths, Future Tech and TWAU without voice controls',async({page},info)=>{
 const errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));
 const routes=[
  {route:'/#/maths/play/math-4-5-a',example:'1 of 2 equal parts shaded',file:'fractions'},
  {route:'/#/play/G4-U2-M1',example:'Binary: 0, 1, 1',file:'binary'},
  {route:'/#/explore/3-4',example:'Soil water',file:'plants'},
  {route:'/#/studio/4.2',example:'Pixel rows: 110',file:'pixels'}
 ];
 for(const item of routes){
  await page.goto(item.route);
  const intro=page.getByRole('region',{name:'Before you play'});
  const example=intro.getByRole('group',{name:'Worked example'});
  await expect(intro.getByRole('heading',{name:'How to play'})).toBeVisible();
  await expect(example).toBeVisible();
  const specific=item.file==='plants'?example.getByText(item.example,{exact:true}):example.getByRole('img',{name:item.example});
  await expect(specific).toBeVisible();
  await expect(page.locator('.local-speech-control')).toHaveCount(0);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
  await intro.screenshot({path:'docs/visual-teaching-preview/'+item.file+'-'+info.project.name+'.jpg',type:'jpeg',quality:86});
 }
 expect(errors).toEqual([]);
});
