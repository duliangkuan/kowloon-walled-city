import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {resolve,extname,sep} from 'node:path';

const base=fileURLToPath(new URL('.',import.meta.url));
const mime={'.js':'text/javascript','.css':'text/css','.html':'text/html','.ico':'image/x-icon'};
export function start(port=5173){
  const http=createServer(async(req,res)=>{
    try {
      let path=decodeURIComponent(new URL(req.url,'http://localhost').pathname);
      if(path==='/')path='/index.html';
      if(!/^\/(index\.html|style\.css|(src|vendor)\/[\w.\/-]+\.js)$/.test(path))throw Error();
      const file=resolve(base,'.'+path);
      if(!file.startsWith(base)||file.includes(sep+'..'))throw Error();
      const bytes=await readFile(file);
      res.writeHead(200,{'Content-Type':mime[extname(path)]+'; charset=utf-8','Cache-Control':'no-cache'});
      res.end(bytes);
    }catch{res.writeHead(404);res.end('Not found')}
  });
  return new Promise((ok,fail)=>http.once('error',fail).listen(port,'127.0.0.1',()=>ok(http)));
}
if(process.argv[1]===fileURLToPath(import.meta.url)){
  await start();
  console.log('http://127.0.0.1:5173/');
}
