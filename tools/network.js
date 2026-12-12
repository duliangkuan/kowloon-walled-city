import {openGPU} from './browser.js';
import {readFileSync,mkdirSync,writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';
await openGPU(async(page,url)=>{
  // Expose the same walker predicate in this isolated test tab only.
  await page.route('**/src/main.js',route=>route.fulfill({contentType:'text/javascript',body:
    readFileSync('src/main.js','utf8')+'\nwindow.walkCheck={allowed:world.allowed,starts};'}));
  await page.goto(url);
  await page.waitForFunction(()=>window.ready);
  await page.click('#play');
  const report=await page.evaluate(()=>{
    const {allowed,starts}=window.walkCheck;
    const targets=[...starts,[0,-30],[0,30],[-40,0],[44,0],[0,12],[0,-12],[23,0]];
    const scale=5,w=511,h=341;
    const key=(x,z)=>Math.round(x*scale)+255+(Math.round(z*scale)+170)*w;
    const distance=new Int32Array(w*h);distance.fill(-1);
    const todo=[key(0,8)];distance[todo[0]]=0;
    for(let j=0;j<todo.length;j++){
      const pos=todo[j];
      for(let idx of [pos-1,pos+1,pos-w,pos+w]){
        if(distance[idx]!==-1)continue;
        const col=idx%w,row=Math.floor(idx/w);
        if(col===0||row===0||col>=w-1||row>=h-1)continue;
        if(!allowed((col-255)/scale,(row-170)/scale)){distance[idx]=-2;continue}
        distance[idx]=distance[pos]+1;todo.push(idx)
      }
    }
    return {resolution:.2,connected:todo.length,locations:targets.map(([x,z])=>({x,z,valid:allowed(x,z),metres:distance[key(x,z)]/scale}))}
  });
  console.log(report);mkdirSync('review/phase4',{recursive:true});
  writeFileSync('review/phase4/connectivity.json',JSON.stringify(report,null,2));
  assert(report.locations.every(p=>p.valid&&p.metres>=0));
});
