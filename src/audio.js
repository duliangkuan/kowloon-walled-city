// Create the same PCM as the encoder without blocking WebGL. Start only on user gesture.
export function listen(btn,getState){
  let ctx,source,buffer,enabled=false,anchor;
  function sync(){
    if(source){source.stop();source.disconnect();source=null}
    const {time,paused}=getState();
    if(!buffer||!enabled||paused||time>=52)return;
    source=ctx.createBufferSource();
    source.buffer=buffer;source.connect(ctx.destination);
    anchor=ctx.currentTime-time;
    source.start(0,time);
  }
  btn.onclick=()=>{
    if(!ctx){
      ctx=new AudioContext({sampleRate:48000});
      const worker=new Worker(new URL('./audio-worker.js',import.meta.url),{type:'module'});
      worker.onmessage=({data})=>{
        worker.terminate();
        buffer=ctx.createBuffer(2,data[0].length,48000);
        data.forEach((a,i)=>buffer.copyToChannel(a,i));
        btn.textContent='声音';sync()
      };
      btn.textContent='…'
    }
    ctx.resume();enabled=!enabled;btn.setAttribute('aria-pressed',enabled);sync();
  };
  return {sync,clock:()=>source?ctx.currentTime-anchor:null}
}
