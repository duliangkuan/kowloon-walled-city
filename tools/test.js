import assert from 'node:assert/strict';
import {openGPU} from './browser.js';
await openGPU(async(page,url)=>{
  await page.goto(url);
  await page.waitForFunction(()=>window.ready);
  const stats=()=>page.evaluate(()=>window.stats());
  await page.click('#play');
  let s=await stats();console.log(s);
  const check=await page.evaluate(()=>window.validate());
  assert.equal(check.hits,0);assert.equal(check.intersections,0);
  assert(check.interior&&!check.counter&&check.courtyard);
  await page.waitForTimeout(150);
  assert.equal((await stats()).time,s.time);
  const seek=async t=>page.locator('#seek').evaluate((el,t)=>{el.value=t;el.dispatchEvent(new Event('input'))},t);
  await seek(5);await page.click('#cc');await page.waitForSelector('#subtitle',{state:'visible'});
  await seek(17);await page.waitForSelector('#subtitle',{state:'hidden'});
  await page.click('#wire');assert.equal(await page.getAttribute('#wire','aria-pressed'),'true');
  await page.click('#wire');await page.getByText('自由',{exact:true}).click();
  await page.mouse.move(540,240);await page.mouse.down();await page.mouse.move(800,500);await page.mouse.up();
  assert.notEqual((await stats()).pos[0],-98);
  await page.getByText('步行',{exact:true}).click();
  await page.keyboard.down('d');await page.waitForTimeout(900);await page.keyboard.up('d');
  const x=(await stats()).pos[0];assert(x>.1&&x<=.48);
  await page.keyboard.down('w');await page.waitForTimeout(500);await page.keyboard.up('w');assert((await stats()).pos[2]<7.99);
  for(let i=1;i<5;i++){
    await page.selectOption('#start',{index:i});
    assert.notEqual((await stats()).pos[0],0)
  }
  await page.getByText('影片',{exact:true}).click();assert.equal((await stats()).mode,0);
  for(const [width,height] of [[360,760],[1366,768],[1920,1080]]){
    await page.setViewportSize({width,height});
    await page.waitForTimeout(200);
    assert(await page.evaluate(()=>document.body.scrollWidth<=innerWidth&&document.documentElement.scrollHeight<=innerHeight));
  }
  await page.click('#play');await page.waitForTimeout(300);assert((await stats()).time>17);
  await page.click('#sound');await page.waitForFunction(()=>document.querySelector('#sound').textContent==='声音');
  await page.click('#play');await page.click('#sound');
  console.log('Controls and layout OK');
},process.argv[2]||'chromium')
