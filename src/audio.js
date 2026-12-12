// Create the same PCM as the encoder without blocking WebGL. Auto-start and unlock on first gesture if browser suspends audio.
export function listen(btn,getState){
  let ctx,source,buffer,enabled=true,anchor;
  function sync(){
    if(source){source.stop();source.disconnect();source=null}
    const {time,paused}=getState();
    if(!ctx||!buffer||!enabled||paused||time>=52||ctx.state!=='running')return;
    source=ctx.createBufferSource();
    source.buffer=buffer;source.connect(ctx.destination);
    anchor=ctx.currentTime-time;
    source.start(0,time);
  }
  function unlock(){
    if(!ctx||!enabled)return;
    ctx.resume().then(()=>{
      if(ctx.state==='running'){
        removeEventListener('pointerdown',unlock,true);
        removeEventListener('keydown',unlock,true);
        removeEventListener('touchstart',unlock,true);
        if(enabled)sync();
      }
    }).catch(()=>{});
  }
  function init(){
    if(ctx)return;
    ctx=new AudioContext({sampleRate:48000});
    const worker=new Worker(new URL('./audio-worker.js',import.meta.url),{type:'module'});
    worker.onmessage=({data})=>{
      worker.terminate();
      buffer=ctx.createBuffer(2,data[0].length,48000);
      data.forEach((a,i)=>buffer.copyToChannel(a,i));
      btn.textContent='声音';
      if(ctx.state==='running')sync();
      else unlock();
    };
    btn.textContent='…';
    btn.setAttribute('aria-pressed','true');
    if(ctx.state!=='running'){
      addEventListener('pointerdown',unlock,true);
      addEventListener('keydown',unlock,true);
      addEventListener('touchstart',unlock,true);
      unlock();
    }
  }
  btn.onclick=()=>{
    init();
    enabled=!enabled;
    btn.setAttribute('aria-pressed',enabled);
    if(enabled){
      ctx.resume().then(()=>{if(enabled)sync()}).catch(()=>{});
    }else{
      sync();
    }
  };
  init();
  return {sync,clock:()=>source&&ctx&&ctx.state==='running'?ctx.currentTime-anchor:null}
}
