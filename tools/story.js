import {openGPU,load} from './browser.js';
import {mkdirSync,writeFileSync} from 'node:fs';
const [aspect='16x9',phase='test',step='.5']=process.argv.slice(2);
const path='review/'+phase;
mkdirSync(path,{recursive:true});
await openGPU(async(page,url)=>{
  await load(page,url,aspect);
  const portrait=aspect==='9x16',w=portrait?185:312,h=portrait?329:176;
  console.log(await page.evaluate(()=>validate()));
  for(let start=0;start<52;start+=20*step){
    const image=await page.evaluate(({w,h,step,start})=>{
      const screen=document.querySelector('canvas');
      const canvas=document.createElement('canvas');
      const cols=w>h?4:5;
      canvas.width=w*cols;canvas.height=h*Math.ceil(Math.min(20,Math.ceil((52-start)/step))/cols);
      const ctx=canvas.getContext('2d');
      ctx.imageSmoothingQuality='high';
      for(let j=0;j<20;j++){
        const t=start+j*step;if(t>=52)break;
        timeline(t);
        const x=j%cols*w,y=Math.floor(j/cols)*h;
        ctx.drawImage(screen,x,y,w,h);
        ctx.fillStyle='#000a';ctx.fillRect(x,y,37,17);
        ctx.fillStyle='white';ctx.font='12px Consolas';ctx.fillText(t.toFixed(1),x+3,y+12)
      }
      return canvas.toDataURL('image/jpeg',.94).split(',')[1]
    },{w,h,step:+step,start});
    const file=path+'/contact_'+aspect+'_'+start+'.jpg';
    writeFileSync(file,Buffer.from(image,'base64'));
    console.log(file);
  }
})
