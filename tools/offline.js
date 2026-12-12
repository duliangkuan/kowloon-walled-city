import {build} from 'esbuild';
import {readFileSync,writeFileSync} from 'node:fs';
import {resolve} from 'node:path';

const read=file=>readFileSync(file,'utf8');
async function bundle(entry,options={}){
  const result=await build({entryPoints:[entry],bundle:true,minify:true,format:'iife',
    target:'es2022',write:false,legalComments:'inline',...options});
  return result.outputFiles[0].text;
}
const worker=await bundle('src/audio-worker.js');
const main=await bundle('src/main.js',{
  alias:{'three/addons':resolve('vendor/examples/jsm'),three:resolve('vendor/build/three.module.js')},
  plugins:[{name:'embedded-sound',setup(build){
    build.onLoad({filter:/[\\/]audio\.js$/},({path})=>{
      const audio=read(path).replace("new Worker(new URL('./audio-worker.js',import.meta.url),{type:'module'})",
        ()=>"new Worker(URL.createObjectURL(new Blob(["+JSON.stringify(worker)+"],{type:'text/javascript'})))");
      if(audio.includes('import.meta.url'))throw Error('Audio worker was not embedded');
      return {contents:audio,loader:'js'};
    });
  }}]
});
const template=read('index.html');
const html=template
  .replace(/<link href="\.\/style\.css"[^>]+>/,()=>'<style>'+read('style.css')+'</style>')
  .replace(/<script type="importmap">.*?<\/script>/,'')
  .replace(/\/\/ Boot from[\s\S]+?<\/script>/,()=>[
    '/* '+read('vendor/LICENSE')+' */',
    'requestAnimationFrame(()=>requestAnimationFrame(()=>{',
    main.replace(/<\/script/gi,'<\\/script'),
    '}));','</script>'
  ].join('\n'));
if(html.includes('location.replace(')||html.length<300000)throw Error('Offline build incomplete');
writeFileSync('offline.html',html);
console.log('offline.html',Buffer.byteLength(html),'bytes');
