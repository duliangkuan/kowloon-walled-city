import {readFileSync,readdirSync,existsSync} from 'node:fs';
import {join} from 'node:path';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
const hash=file=>createHash('sha256').update(readFileSync(file)).digest('hex');
export function ledger(aspect,partial=false){
  if(!existsSync('.frames'))return null;
  const bySource=createHash('sha256').update(aspect);
  for(const f of ['export.js','package-lock.json','index.html',...readdirSync('src').sort().map(f=>'src/'+f)]){
    if(f==='src/portrait.js'&&aspect==='16x9')continue;
    bySource.update(f).update(readFileSync(f));
  }
  const key=aspect+'-'+bySource.digest('hex').slice(0,16);
  const candidates=readdirSync('.frames').filter(folder=>folder===key);
  if(!candidates.length)return null;
  const folder=join('.frames',key);
  const rows=[];
  for(let first=0;first<3120;first+=120){
    const chunk=join(folder,String(first).padStart(5,'0')+'.mp4');
    if(partial&&!existsSync(chunk+'.json'))break;
    const {frames,hash:signature,first:frame}=JSON.parse(readFileSync(chunk+'.json'));
    assert.equal(hash(chunk),signature);
    assert.equal(frame,first);assert.equal(frames.length,120);
    rows.push(...frames);
  }
  assert.equal(new Set(rows.map(r=>r[0])).size,rows.length);
  const luminance=rows.map(r=>r[1]);
  const maxChange=rows.map((r,i)=>[i,Math.abs(r[1]-(rows[i-1]?.[1]??r[1]))]).sort((a,b)=>b[1]-a[1]).slice(0,12);
  console.log({aspect,frames:rows.length,unique:rows.length,meanLuma:[Math.min(...luminance),Math.max(...luminance)],maxChange});
  return rows;
}
if(process.argv.includes('--partial'))for(let aspect of ['16x9','9x16'])ledger(aspect,true);
