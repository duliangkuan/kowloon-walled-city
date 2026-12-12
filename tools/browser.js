import {resolve} from 'node:path';
import {start} from '../server.js';
process.env.PLAYWRIGHT_BROWSERS_PATH=resolve('.browsers');
const {chromium}=await import('playwright');
export async function openGPU(fn,channel='chromium'){
  const server=await start(0);
  const url='http://127.0.0.1:'+server.address().port+'/';
  try{
    for(const headless of [true,false]){
      const browser=await chromium.launch({channel,headless,args:['--enable-gpu','--ignore-gpu-blocklist','--use-angle=d3d11','--disable-background-timer-throttling','--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows']});
      try{
        const page=await browser.newPage({viewport:{width:1920,height:1080}});
        const errors=[];
        await page.addInitScript(()=>addEventListener('error',e=>window.pageFailure=e.message));
        page.on('console',m=>{ if(m.type()==='error')errors.push(m.text()); if(m.type()!=='debug')console.log(m.type(),m.text()) });
        page.on('pageerror',e=>{errors.push(e.message);console.error(e)});
        const gpu=await page.evaluate(()=>{
          const gl=document.createElement('canvas').getContext('webgl2');
          const ext=gl?.getExtension('WEBGL_debug_renderer_info');
          return ext?gl.getParameter(ext.UNMASKED_RENDERER_WEBGL):'no WebGL2';
        });
        console.log({gpu,headless});
        if(!/intel/i.test(gpu)||/swiftshader/i.test(gpu))continue;
        const result=await fn(page,url,errors);
        if(errors.length)throw Error(errors.join('\n'));
        return result;
      }finally{await browser.close()}
    }
    throw Error('Intel WebGL2 unavailable');
  }finally{server.close()}
}
export async function load(page,url,aspect='16x9'){
  await page.goto(url+'?export=1&aspect='+aspect);
  await page.waitForFunction(()=>window.ready||window.pageFailure,null,{timeout:90000});
  const fault=await page.evaluate(()=>window.pageFailure);if(fault)throw Error(fault);
}
