import {createHash,randomUUID} from 'node:crypto';
import {createServer} from 'node:http';
import {spawn} from 'node:child_process';
import {once} from 'node:events';
import {resolve,relative,dirname} from 'node:path';
import {fileURLToPath} from 'node:url';
import {existsSync,mkdirSync,readFileSync,readdirSync,renameSync,statSync,unlinkSync,writeFileSync} from 'node:fs';
import ffmpeg from 'ffmpeg-static';
import {openGPU,load} from './tools/browser.js';
import {soundscape} from './src/sound.js';
process.chdir(dirname(fileURLToPath(import.meta.url)));

const fps=60,total=52*fps,step=120,bytes=1920*1080*4;
const argv=process.argv.slice(2);
const aspects=argv.filter(a=>['16x9','9x16'].includes(a));
if(!aspects.length)aspects.push('16x9','9x16');
const until=Number(argv.find(a=>a.startsWith('--until='))?.split('=')[1]||total);
if(!Number.isInteger(until)||until<1||until>total)throw Error('Invalid stop frame');
const digest=buffer=>createHash('sha256').update(buffer).digest('hex');
const id=i=>String(i).padStart(5,'0');
const write=(file,data)=>{writeFileSync(file+'.tmp',data);renameSync(file+'.tmp',file)};
function signature(aspect){
  const hash=createHash('sha256').update(aspect);
  for(const file of ['export.js','package-lock.json','index.html',...readdirSync('src').sort().map(f=>'src/'+f)]){
    if(file==='src/portrait.js'&&aspect==='16x9')continue;
    hash.update(file).update(readFileSync(file));
  }
  return hash.digest('hex').slice(0,16);
}
async function run(args,input,quiet=true){
  const proc=spawn(ffmpeg,['-hide_banner','-loglevel',quiet?'error':'info','-y',...args],{windowsHide:true,stdio:[input?'pipe':'ignore','ignore','pipe']});
  let messages='';
  proc.stderr.on('data',b=>messages=(messages+b.toString()).slice(-32768));
  const end=once(proc,'close');
  if(input){
    const stdin=proc.stdin;
    stdin.on('error',()=>{});
    for(const file of input){
      if(stdin.destroyed)break;
      if(!stdin.write(readFileSync(file)))await new Promise(ok=>{
        function resume(){stdin.off('drain',resume);stdin.off('close',resume);ok()}
        stdin.once('drain',resume);stdin.once('close',resume);
      });
    }
    stdin.end();
  }
  const [status]=await end;
  if(status)throw Error('ffmpeg '+status+' '+messages);
  return messages;
}
function frameInfo(pixels){
  let avg=0,lo=255,hi=0,n=0;
  for(let j=0;j<bytes;j+=4*199){
    const l=(54*pixels[j]+183*pixels[j+1]+19*pixels[j+2])>>8;
    avg+=l;n++;lo=Math.min(lo,l);hi=Math.max(hi,l);
  }
  avg/=n;
  if(avg<1.6||avg>245||hi-lo<24)throw Error('Unexpected flat output '+avg);
  return [digest(pixels),+avg.toFixed(4),lo,hi];
}
// One opaque loopback-only endpoint. Accept just the expected frame numbers and size.
async function receiver(origin){
  const key=randomUUID();
  let collect=null;
  const server=createServer(async(req,res)=>{
    if(req.method!=='POST'||req.headers.origin!==origin||!req.url.startsWith('/'+key+'/')||!collect||Number(req.headers['content-length'])!==bytes){
      res.writeHead(403);res.end();return;
    }
    res.setHeader('Access-Control-Allow-Origin',origin);
    try{
      const n=Number(req.url.split('/').at(-1));
      const pixels=Buffer.allocUnsafe(bytes);let size=0;
      for await(const chunk of req){chunk.copy(pixels,size);size+=chunk.length}
      if(size!==bytes)throw Error('Incomplete readback');
      collect(n,pixels);res.end('ok');
    }catch(e){console.error(e);res.writeHead(500);res.end(e.message)}
  });
  server.listen(0,'127.0.0.1');await once(server,'listening');
  return {url:'http://127.0.0.1:'+server.address().port+'/'+key+'/',accept:f=>collect=f,close:()=>server.close()};
}
async function capture(page,url,frameNumbers){
  // Limit the lifetime of transient browser-backed frame bodies even if the
  // browser delays collecting the handles after a successful HTTP response.
  for(let offset=0;offset<frameNumbers.length;offset+=30){
    const batch=frameNumbers.slice(offset,offset+30);
    await page.evaluate(async({url,frameNumbers})=>{
      const cvs=document.querySelector('canvas'),gl=cvs.getContext('webgl2');
      const pixels=new Uint8Array(cvs.width*cvs.height*4);
      const waiting=[];
      for(const frame of frameNumbers){
        if(waiting.length>=2)await waiting.shift();
        window.timeline(frame/60);
        gl.readPixels(0,0,cvs.width,cvs.height,gl.RGBA,gl.UNSIGNED_BYTE,pixels);
        if(gl.isContextLost()||gl.getError()!==gl.NO_ERROR)throw Error('WebGL readback failure '+frame);
        waiting.push(fetch(url+frame,{method:'POST',body:new Blob([pixels])}).then(async r=>{
          const reply=await r.text();
          if(!r.ok||reply!=='ok')throw Error('Frame '+frame+' failed: '+reply);
        }));
      }
      await Promise.all(waiting);
    },{url,frameNumbers:batch});
    await page.requestGC();
  }
}
async function exportMovie(page,url,errors,aspect){
  const width=aspect==='9x16'?1080:1920,height=aspect==='9x16'?1920:1080;
  const folder=resolve('.frames',aspect+'-'+signature(aspect));
  mkdirSync(folder,{recursive:true});mkdirSync('output',{recursive:true});
  const dst=resolve('output','kowloon_'+aspect+'.mp4');
  const raw=i=>resolve(folder,id(i)+'.rgba');
  console.log('Cache',folder);
  await load(page,url,aspect);
  const checks=await page.evaluate(()=>{
    const c=document.querySelector('canvas'),gl=c.getContext('webgl2'),ext=gl.getExtension('WEBGL_debug_renderer_info');
    return {...window.validate(),gpu:gl.getParameter(ext.UNMASKED_RENDERER_WEBGL),w:c.width,h:c.height,ui:!document.querySelector('footer').hidden}
  });
  console.log(checks);
  if(checks.hits||checks.intersections||!checks.gpu.includes('Intel')||checks.ui||checks.w!==width||checks.h!==height||errors.length)
    throw Error('Preflight failed');
  const server=await receiver(new URL(url).origin);
  const pieces=[];
  const t0=performance.now();
  try{
    for(let first=0;first<until;first+=step){
      const stop=Math.min(total,first+step),out=resolve(folder,id(first)+'.mp4'),index=out+'.json';
      if(existsSync(index)&&existsSync(out)){
        const saved=JSON.parse(readFileSync(index));
        if(saved.frames.length===stop-first&&saved.hash===digest(readFileSync(out))){
          console.log(aspect,'verified segment',first,'to',stop-1);
          pieces.push(out);continue;
        }
      }
      const requested=new Set(),frames=[];
      for(let i=first;i<Math.min(stop,until);i++){
        const file=raw(i);
        if(existsSync(file)&&statSync(file).size===bytes&&existsSync(file+'.sha')){
          const info=frameInfo(readFileSync(file));
          if(readFileSync(file+'.sha','utf8')===info[0]){frames[i-first]=info;continue}
        }
        requested.add(i);
      }
      console.log(aspect,'resuming at',first,'cached',frames.filter(Boolean).length,'missing',requested.size);
      server.accept((i,pixels)=>{
        if(!requested.delete(i))throw Error('Unexpected frame '+i);
        const info=frameInfo(pixels);
        write(raw(i),pixels);write(raw(i)+'.sha',info[0]);
        frames[i-first]=info;
        if((i+1)%30===0)console.log(aspect,i+1,'/',total,'elapsed',((performance.now()-t0)/1000).toFixed(1),'s');
      });
      await capture(page,server.url,[...requested]);
      server.accept(null);
      if(requested.size||errors.length)throw Error('Frame job failed '+errors.join(' '));
      if(until<stop){console.log('Saved partial segment through frame',until-1);return}
      for(let i=1;i<frames.length;i++)if(frames[i][0]===frames[i-1][0])throw Error('Repeated frame '+(first+i));
      const temp=out+'.part.mp4';
      const files=Array.from({length:stop-first},(_,i)=>raw(first+i));
      await run(['-f','rawvideo','-pix_fmt','rgba','-video_size',width+'x'+height,'-framerate','60','-i','pipe:0',
        '-vf','vflip,scale=out_color_matrix=bt709:out_range=tv,format=yuv420p','-an','-c:v','libx264','-preset','slow','-threads','6',
        '-crf','18','-g','120','-pix_fmt','yuv420p','-color_primaries','bt709','-color_trc','bt709','-colorspace','bt709',
        '-video_track_timescale','60000',temp],files);
      renameSync(temp,out);write(index,JSON.stringify({first,frames,hash:digest(readFileSync(out))}));
      pieces.push(out);
      // Only our own committed temporary frame pairs in the current fingerprint directory.
      for(const file of files){
        if(dirname(file)!==folder||!/^\d{5}\.rgba$/.test(relative(folder,file)))throw Error('Unexpected scratch path');
        unlinkSync(file);unlinkSync(file+'.sha');
      }
    }
    if(until<total)return;
    const list=resolve(folder,'movie.ffconcat');
    write(list,'ffconcat version 1.0\n'+pieces.map(f=>"file '"+relative(folder,f)+"'").join('\n')+'\n');
    const [left,right]=soundscape(),pcm=new Float32Array(left.length*2);
    for(let i=0;i<left.length;i++){pcm[2*i]=left[i];pcm[2*i+1]=right[i]}
    const sound=resolve(folder,'sound.f32');
    write(sound,pcm);
    const temp=dst+'.part.mp4';
    await run(['-f','concat','-safe','1','-i',list,'-f','f32le','-ar','48000','-ac','2','-i',sound,
      '-map','0:v','-map','1:a','-c:v','copy','-c:a','aac','-b:a','224k','-movflags','+faststart','-video_track_timescale','60000',temp]);
    renameSync(temp,dst);unlinkSync(sound);
    console.log('Saved',dst,statSync(dst).size,'bytes');
  }finally{server.close()}
}
// Do not share Chromium's Blob storage between the two movies. A failed
// transfer can be retried from the last verified raw frame or encoded segment.
for(const aspect of aspects){
  for(let attempt=0;;attempt++){
    try{
      await openGPU((page,url,errors)=>exportMovie(page,url,errors,aspect));
      break;
    }catch(e){
      const retry=/Failed to fetch|ERR_BLOB_OUT_OF_MEMORY|context lost|WebGL readback failure|Target page, context or browser has been closed|Page crashed/i.test(String(e));
      if(!retry||attempt>=2)throw e;
      console.warn('Reopening Chromium after transfer failure',aspect,attempt+1);
    }
  }
}
