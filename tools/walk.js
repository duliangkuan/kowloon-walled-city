import {openGPU} from './browser.js';
import {mkdirSync} from 'node:fs';
import assert from 'node:assert/strict';
const dir='review/walk';
mkdirSync(dir,{recursive:true});
await openGPU(async(page,url)=>{
  await page.goto(url);
  await page.waitForFunction(()=>window.ready);
  await page.click('#play');await page.locator('#modes button').nth(2).click();
  for(let i=0;i<5;i++){
    await page.selectOption('#start',{index:i});
    await page.waitForTimeout(250);
    let s=await page.evaluate(()=>stats());
    console.log(i,s.pos);
    assert.equal(s.mode,2);
    await page.screenshot({path:dir+'/16x9_'+i+'.jpg',quality:94});
  }
})
