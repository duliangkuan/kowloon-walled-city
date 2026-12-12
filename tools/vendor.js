import {mkdirSync,copyFileSync,readFileSync,existsSync} from 'node:fs';
import {dirname,relative,resolve} from 'node:path';
const root=resolve('node_modules/three'),seen=new Set();
function vendor(src){
  if(seen.has(src))return;
  seen.add(src);
  const dst=resolve('vendor',relative(root,src));
  mkdirSync(dirname(dst),{recursive:true});
  copyFileSync(src,dst);
  for(const [,name] of readFileSync(src,'utf8').matchAll(/from\s+['"](\.[^'"]+\.js)['"]/g)){
    const file=resolve(dirname(src),name);
    if(existsSync(file))vendor(file);
  }
}
for(const f of ['LICENSE','build/three.module.js','examples/jsm/controls/OrbitControls.js','examples/jsm/postprocessing/UnrealBloomPass.js'])vendor(resolve(root,f));
