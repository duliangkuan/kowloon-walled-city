import assert from 'node:assert/strict';
import {readFileSync,statSync,writeFileSync,mkdirSync,copyFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {createHash} from 'node:crypto';
import {spawn,execFileSync} from 'node:child_process';
import {once} from 'node:events';
import ffmpeg from 'ffmpeg-static';
import {ledger} from './ledger.js';
import {openGPU,load} from './browser.js';
const samples=[5,11,17,28,38,50],expectedCuts=[8,35,42,48];
const final='review/final',phase='review/phase4';
mkdirSync(final,{recursive:true});mkdirSync(phase,{recursive:true});
const hash=data=>createHash('sha256').update(data).digest('hex');
function rawFrame(file){
  return execFileSync(ffmpeg,['-hide_banner','-loglevel','error','-i',file,'-f','rawvideo','-pix_fmt','rgb24','pipe:1'],{windowsHide:true,maxBuffer:7*1024*1024});
}
function run(args){
  return execFileSync(ffmpeg,['-hide_banner','-loglevel','error','-y',...args],{windowsHide:true,timeout:120000});
}
function frameDifference(a,b){
  let sum=0,abs=0;
  assert.equal(a.length,b.length);
  for(let i=0;i<a.length;i++){
    const delta=a[i]-b[i];sum+=delta*delta;abs+=Math.abs(delta)
  }
  return {mae:+(abs/a.length).toFixed(3),psnr:+(10*Math.log10(65025*a.length/sum)).toFixed(2)};
}
async function decode(aspect,file,dir=phase){
  const size=aspect==='16x9'?'1920x1080':'1080x1920';
  const low=aspect==='16x9'?'160:90':'90:160';
  // Decode every frame and inspect the timestamps before resizing. Frame-level
  // checksums provide an independent freeze check in addition to the source ledger.
  const proc=spawn(ffmpeg,['-hide_banner','-nostats','-i',file,'-map','0:v:0','-vf',
    'showinfo,blackdetect=d=0.01:pix_th=0.025:pic_th=0.987,vfrdet,scale='+low+':flags=area,format=gray',
    '-fps_mode','passthrough','-an','-f','rawvideo','pipe:1','-map','0:a:0','-af','volumedetect','-f','null','NUL'],
    {windowsHide:true,stdio:['ignore','pipe','pipe']});
  let log='',remaining=Buffer.alloc(0),previous=null;
  const row=14400,light=[],mad=[];
  proc.stderr.on('data',b=>log+=b.toString());
  proc.stdout.on('data',b=>{
    const data=Buffer.concat([remaining,b]);
    let offset=0;
    while(data.length-offset>=row){
      const frame=data.subarray(offset,offset+row);
      let brightness=0,motion=0;
      for(let i=0;i<row;i++){brightness+=frame[i];if(previous)motion+=Math.abs(frame[i]-previous[i])}
      light.push(brightness/row);mad.push(motion/row);previous=frame;offset+=row;
    }
    remaining=data.subarray(offset);
  });
  const [status]=await once(proc,'close');
  if(status!==0)throw Error(log.slice(-1800));
  const meta=log.split(/\r?\n/).filter(line=>line.includes('Stream #0:')||line.includes('Duration:')||/mean_volume|max_volume|VFR:|black_start/.test(line));
  const frames=[...log.matchAll(/\bn:\s*(\d+)\s+pts:\s*(-?\d+)\s+pts_time:\s*(\S+).*?checksum:([0-9A-F]+)/g)];
  const pts=frames.map(f=>Number(f[2]));
  const codes=frames.map(f=>f[4]);
  const duplicates=frames.flatMap((f,i)=>i&&codes[i]===codes[i-1]?[i]:[]);
  const broken=pts.flatMap((p,i)=>p!==i*1000?[i]:[]);
  const cuts=expectedCuts.map(x=>x*60);
  const changes=mad.map((v,i)=>({n:i,t:+(i/60).toFixed(4),mad:+v.toFixed(3),brightness:+light[i].toFixed(3)}));
  const sorted=[...changes].sort((a,b)=>b.mad-a.mad);
  const anomalies=changes.filter(({mad:v,n})=>{
    if(n<4||n>3116||cuts.includes(n))return false;
    const typical=[...mad.slice(n-4,n),...mad.slice(n+1,n+5)].sort((a,b)=>a-b)[4];
    return v>Math.max(3.5,typical*2.85)
  });
  const results={file:resolve(file),bytes:statSync(file).size,sha256:hash(readFileSync(file)),meta,
    frames:frames.length,invalidPts:broken,adjacentIdentical:duplicates,
    minLuma:Math.min(...light),maxLuma:Math.max(...light),majorChanges:sorted.slice(0,12),anomalies};
  console.log(results);
  writeFileSync(dir+'/decoded_'+aspect+'.json',JSON.stringify(results,null,2));
  assert(meta.some(s=>s.includes('Video: h264')&&s.includes('yuv420p')&&s.includes(size)&&s.includes('60 fps')));
  assert(meta.some(s=>s.includes('Audio: aac')&&s.includes('48000 Hz')&&s.includes('stereo')));
  assert(meta.some(s=>s.includes('00:00:52.00')));
  assert.equal(frames.length,3120);assert.equal(light.length,3120);assert.equal(remaining.length,0);
  assert.equal(broken.length,0);assert.equal(duplicates.length,0);
  assert(!log.includes('black_start:'));
  return results;
}
async function compare(aspect,file){
  const matches=[],rows=ledger(aspect);
  await openGPU(async(page,url)=>{
    await load(page,url,aspect);
    const checks=await page.evaluate(()=>window.validate());
    assert.equal(checks.hits,0);assert.equal(checks.intersections,0);
    const render=async t=>Buffer.from(await page.evaluate(t=>{
      timeline(t);
      return document.querySelector('canvas').toDataURL('image/png').split(',')[1]
    },t),'base64');
    for(let t of samples){
      const name=aspect+'_'+t+'.png',shot=final+'/'+name,canvas=phase+'/web_'+name;
      // Exact seek, decode one video frame at the requested presentation time.
      run(['-ss',String(t),'-i',file,'-map','0:v:0','-frames:v','1',shot]);
      copyFileSync(shot,phase+'/'+name);
      const bytes=await render(t);writeFileSync(canvas,bytes);
      const web=rawFrame(canvas);
      const scores=frameDifference(web,rawFrame(shot));
      if(rows){
        const stride=aspect==='16x9'?1920:1080,height=web.length/stride/3;
        const rgba=Buffer.alloc(stride*height*4,255);
        for(let y=0;y<height;y++){
          const dest=(height-y-1)*stride*4;
          for(let x=0;x<stride;x++){
            const p=(y*stride+x)*3,o=dest+x*4;
            rgba[o]=web[p];rgba[o+1]=web[p+1];rgba[o+2]=web[p+2];
          }
        }
        scores.matchesOriginalPixels=hash(rgba)===rows[t*60][0];
      }
      const res={t,shot:resolve(shot),...scores};matches.push(res);console.log(res);
      assert(scores.mae<7&&scores.psnr>25);
    }
    for(let t of [38,11,28,5]){
      const before=readFileSync(phase+'/web_'+aspect+'_'+t+'.png');
      assert.equal(hash(before),hash(await render(t)),'Non-deterministic render at '+t);
    }
    console.log('Round-trip seeks identical');
    writeFileSync(phase+'/match_'+aspect+'.json',JSON.stringify({matches,checks,repeat:[38,11,28,5]},null,2));
  });
}
for(let aspect of process.argv.slice(2).length?process.argv.slice(2):['16x9','9x16']){
  if(!['16x9','9x16'].includes(aspect))throw Error(aspect);
  const file='output/kowloon_'+aspect+'.mp4';
  await decode(aspect,file);
  await compare(aspect,file);
  const portrait=aspect==='9x16';
  for(const start of [0,20,40]){
    const cols=portrait&&start!==40?5:4,count=start===40?12:20;
    const dims=portrait?'186:330':'312:176';
    run(['-ss',String(start),'-i',file,'-map','0:v:0','-vf',
      'select=not(mod(n\\,60)),scale='+dims+':flags=lanczos,tile='+cols+'x'+Math.ceil(count/cols)+':nb_frames='+count,
      '-frames:v','1','-q:v','2',phase+'/contact_'+aspect+'_'+start+'.jpg']);
  }
}
