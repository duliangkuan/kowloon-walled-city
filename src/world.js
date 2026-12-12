import {group,Batch,Y,random,facade} from './base.js';
import {mat} from './material.js';
export const floorH=2.75;
export const stone=[0x786f60,0x5a635d,0x72665a,0x8b7961,0x636967,0x918878,0x656258];
export const glass=[0xffaa57,0xffd491,0xff8440,0xffffd1,0x9be6ea,0x64a6ff,0xa9e5ce];
export function layout(scene){
  const r=random(1994),pick=a=>a[Math.floor(r()*a.length)];
  const district=group(scene),main=group(scene),lane=group(scene);
  const buildings=[],blocks=[],faces=[];
  let b=new Batch(main,mat);
  const add=(x1,z1,x2,z2,n,entry=false)=>{
    const w=x2-x1,d=z2-z1,x=(x1+x2)*.5,z=(z1+z2)*.5,h=n*floorH;
    const base=entry?3.04:0;
    b.box(x,(h+base)*.5,z,w,h-base,d,pick(stone),1);
    buildings.push({x1,z1,x2,z2,x,z,w,d,h,n,entry});
    blocks.push([x1,x2,z1,z2]);
    return buildings.at(-1)
  };
  // The adjoining lots follow two stepped street fronts. Cross lanes remain open.
  const rows=[-58,-49,-40,-32,-23,-15,-12.72,-11.28,-9,-.72,.72,9,11.28,12.72,15,23,32,40,49,57];
  for(let j=0;j<rows.length-1;j++){
    if([6,9,12].includes(j))continue;
    const z1=rows[j],z2=rows[j+1],z=(z1+z2)*.5;
    const well=Math.abs(Math.abs(z)-12)<3;
    for(let side of [-1,1]){
      let x1=well?3.1:.75;
      const limit=90+Math.round((z/8)*side+r()*4)-(Math.abs(z)>47?4:0);
      for(let i=0;x1<limit-1;i++){
        let x2=Math.min(limit,x1+6+r()*4);
        if(x2>limit-4)x2=limit;
        let n=10+Math.floor(r()*5);
        if(i===0&&z>15&&z<42)n=13+(j%2);
        const entry=i===0&&well&&z<0&&side<0;
        const lot=add(side>0?x1:-x2,z1,side>0?x2:-x1,z2,n,entry);
        const face=(x,z,yaw,w,lo,style)=>faces.push({x,z,yaw,w,lo,n,style,lot});
        if(!i)face(side*x1,z,-side*Y,z2-z1,1,well?'well':'lane');
        if(x2===limit)face(side*x2,z,side*Y,z2-z1,0,'outer');
        for(let sign of [-1,1]){
          const end=sign>0?z2:z1,street=Math.abs(end)>55;
          const exposed=street||[.72,11.28,12.72].includes(Math.abs(end));
          face(lot.x,end,sign>0?0:Math.PI,lot.w,exposed?0:10,street?'outer':exposed?'cross':'high');
          if(!i&&Math.abs(end)===15&&!well||!i&&Math.abs(end)===9&&!well)
            face(side*1.925,end,sign>0?0:Math.PI,2.35,1,'well');
        }
        x1=x2;
      }
    }
  }
  // Instanced glazing. Interior party walls are hidden except the projecting floors.
  const windows=[];
  for(const f of faces){
    const {x,z,yaw,w,lo,n,style}=f;
    const a=facade(b,x,z,yaw);
    const count=Math.max(1,Math.floor(w/(1.5+r()*.7)));
    for(let l=f.lot.entry?Math.max(1,lo):lo;l<n;l++){
      let warm=pick(glass);
      for(let i=0;i<count;i++){
        if(r()<.125)continue;
        const u=(i+.5)*w/count-w*.5+(r()-.5)*.14,y=(l+.53)*floorH;
        const width=w/count*(.58+r()*.31),h=1.03+r()*.72;
        const c=r()>.5?(r()<.64?warm:pick(glass)):0x132328;
        a.plate(u,y,.025,width,h,c,2,0,r());
        windows.push({f,u,y,width,h,c,l});
      }
    }
  }
  b.finish();
  b=new Batch(district,mat);
  b.box(0,-.21,0,1500,.4,1500,0x263339);
  for(let i=-22;i<=22;i++)for(let j=-22;j<=22;j++){
    const x=i*22,z=j*19;
    if(Math.abs(x)<112&&Math.abs(z)<75)continue;
    const h=(1+Math.floor(r()*4))*3;
    const w=10+r()*9,d=10+r()*6;
    b.box(x,h*.5,z,w,h,d,pick(stone),1);
    b.box(x+2,h+.7,z-1,4,1.4,3,0x485358);
    for(let l=2;l<h;l+=3)for(let s of [-1,1]){
      for(let a=-4;a<=4;a+=2.7)if(r()<.54)b.plane(x+a,l,z+s*(d/2+.02),1.6,1.2,pick(glass),2,s<0?Math.PI:0);
    }
  }
  b.finish();
  b=new Batch(lane,mat);
  b.box(0,-.09,0,6.5,.18,114,0x2c3e41);
  for(let k=-1;k<=1;k++){
    const z=-12+k*2;
    b.box(-5,1.5,z,.1,3,2,0xa46b42);
    b.box(-3.24,2.58,z,.46,.65,1.98,0xfca04e,2);
    b.box(-3.29,1.45,z-.97,.18,2.9,.1,0x94684d);
    b.box(-3.5,.5,z,.68,1,1.98,0x543428);
    b.box(-4,2.42,z,.17,.1,1.2,0xffc07b,3);
  }
  b.finish();
  function allowed(x,z){
    return Math.abs(x)<90&&Math.abs(z)<56&&!blocks.some(([l,h,f,g])=>x>l-.27&&x<h+.27&&z>f-.27&&z<g+.27)
  }
  return {buildings,faces,windows,main,district,lane,allowed}
}
