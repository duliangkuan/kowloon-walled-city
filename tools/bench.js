import {openGPU} from './browser.js';
import {mkdirSync,writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const channel=process.argv[2]||'chromium';
await openGPU(async(page,url)=>{
  const offsite=[];
  page.on('request',req=>{if(!req.url().startsWith(url)&&!req.url().startsWith('data:'))offsite.push(req.url())});
  await page.goto(url);
  await page.waitForFunction(()=>window.ready);
  await page.locator('#play').click();
  const checks=await page.evaluate(()=>window.validate());
  assert.equal(checks.hits,0);assert.equal(checks.intersections,0);
  const results=await page.evaluate(async()=>{
    const screen=document.querySelector('canvas');
    const gl=screen.getContext('webgl2'),ext=gl.getExtension('WEBGL_debug_renderer_info');
    const gpu=gl.getParameter(ext.UNMASKED_RENDERER_WEBGL);
    const next=()=>new Promise(done=>requestAnimationFrame(done));
    const measurements=[];
    for(let [t0,length] of [[4.5,1.2],[10.36,1.2],[16.6,1.2],[24.5,1.2],[27.3,1.2],[37.5,1.2],[44.4,1.2],[49.7,1.2]]){
      for(let j=0;j<10;j++){timeline(t0);await next()}
      const start=await next(),intervals=[];let last=start;
      do{
        timeline(t0+.001*(last-start));const t=await next();
        intervals.push(t-last);last=t;
      }while(last-start<1000*length);
      const {calls,triangles}=stats();
      intervals.sort((a,b)=>a-b);
      measurements.push({t0,fps:+(intervals.length*1000/(last-start)).toFixed(2),p95ms:+intervals[Math.floor(.95*intervals.length)].toFixed(2),calls,triangles});
    }
    return {gpu,width:screen.width,height:screen.height,measurements}
  });
  assert.equal(offsite.length,0);assert.equal(results.width,1920);assert.equal(results.height,1080);
  const info={channel,offsite,checks,...results};
  console.log(info);
  mkdirSync('review/phase4',{recursive:true});
  writeFileSync('review/phase4/preview_'+channel+'.json',JSON.stringify(info,null,2))
},channel);
