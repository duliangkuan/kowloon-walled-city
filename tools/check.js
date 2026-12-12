import {mkdirSync,writeFileSync} from 'node:fs';
import {openGPU,load} from './browser.js';
const [, ,phase='test',aspect='16x9',...times]=process.argv;
const dir='review/'+phase;
mkdirSync(dir,{recursive:true});
await openGPU(async(page,url)=>{
  await load(page,url,aspect);
  for(let t of times.map(Number)){
    const data=await page.evaluate(t=>{window.timeline(t);return document.querySelector('canvas').toDataURL('image/jpeg',.97).split(',')[1]},t);
    writeFileSync(dir+'/'+aspect+'_'+t+'.jpg',Buffer.from(data,'base64'));
    console.log('checked',t,data.length);
  }
});
