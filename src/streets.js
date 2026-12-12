import {Batch,random,Y,facade} from './base.js';
import {mat} from './material.js';
import {stone,glass} from './world.js';
export function streets(group){
  const r=random(4331),pick=a=>a[Math.floor(r()*a.length)];
  const b=new Batch(group,mat);

  // Vary the width of each block, while keeping adjoining parcels disjoint.
  const parcels=random(11215);
  const cut=(i,d,f)=>i*d+Math.sin(i*f+.071)*d*.183;
  for(let i=-23;i<=23;i++)for(let j=-25;j<=25;j++){
    const left=cut(i-.5,22,2.76),right=cut(i+.5,22,2.76);
    const top=cut(j-.5,19,1.69),bottom=cut(j+.5,19,1.69);
    const x=(left+right)*.5+(r()-.5)*1.13,z=(top+bottom)*.5+(r()-.5)*.92;
    if(left<143&&right>-146&&bottom>-106&&top<121)continue;
    const far=Math.hypot(x,z)>262;
    const h=(far?3+Math.floor(r()**2*12):1+Math.floor(r()*4))*3;
    const w=(right-left)*(far?.66+.13*r():.64+.234*r());
    const d=(bottom-top)*(far?.64+.13*r():.63+.22*r());
    b.box(x,h*.5,z,w,h,d,pick(stone),21,far?.21*Math.sin(x*.024+z*.006):0,r());
    if(far)continue;
    if(w>11.3&&d>10.2&&parcels()<.503){
      const side=parcels()<.5?1:-1;
      const wt=w*(.372+.16*parcels()),ht=1.73+parcels()*2.23;
      const x0=x+side*(w-wt)*.5;
      b.box(x0,h+ht*.5,z,wt,ht,d-.36,pick(stone),21,0,parcels());
      b.box(x0,h+ht,z,wt+.11,.16,d-.33,pick(stone),1);
      if(parcels()<.5)b.box(x0,h+ht+.71,z,wt*.75,1.4,1.65,0x565e60,5);
      b.box(x-side*w*.36,h+.78,z,w*.129,1.56,d*.63,0x645450,5);
      continue;
    }
    const X=x+(r()-.5)*w*.57,Z=z+(r()-.5)*d*.54;
    if(r()<.9){
      const H=1.13+r()*2.3;
      b.box(X,h+H*.5,Z,w*.22+r()*3.21,H,2+r()*4,0x526263,1);
    }
    for(let k=0;k<3;k++)if(r()<.64)b.box(x+(r()-.5)*w*.7,h+.63,z+(r()-.5)*d*.61,1.93,1.26,1.32,pick(stone),5);
    for(let s of [-1,1]){
      const a=facade(b,x,z+s*(d*.5+.01),s<0?Math.PI:0);
      a.box(0,h+.155,0,w,.34,.24,pick(stone),1);
      if(r()<.54){
        a.box(0,2.88,.39,w,.14,.935,0x564b3b);
        a.plate(0,2.076,.033,w*.89,.618,pick(glass),14,0,r()*.87+.28);
      }
      if(r()<.39){
        a.rod([1,h,0],[1,h+3.44,0],.061,0x293733);
        a.box(1,h+3.44,0,1.88,.069,.091,0x566569);
      }
    }
  }
  // Narrow boundary roads with sodium lamps, paint, canopies and parked vehicles.
  for(let side of [-1,1])for(let flank of [false,true]){
    if(flank?side<0:side>0)continue;
    const a=facade(b,flank?side*108:0,flank?0:side*74,flank?side*Y:side<0?Math.PI:0);
    const L=flank?128:210;
    for(let sign of [-1,1]){
      a.box(0,.03,sign*5.51,L,.12,1.64,0x6d7470,1);
      a.box(0,.011,sign*4.23,L,.024,.1,0xba9146);
      a.box(0,.01,sign*4.04,L,.021,.111,0xcdaa65);
    }
    for(let i=0;i<L-3;i+=5)a.box(i-L*.5+1.8,.013,0,2.8,.016,.129,0xede4c4);
    for(let i=-L/2+4;i<L/2;i+=13){
      a.box(i,3,-5,.096,6,.096,0x343d3e);
      a.rod([i,5.76,-5],[i,6.24,-3.4],.113,0x505454);
      a.box(i,6.2,-3.4,.47,.167,.99,0xffa25c,14,0,3.25);
      a.box(i,5.07,-4.98,.649,1.73,.066,pick([0x76392a,0x425948,0x9f7131]));
    }
    for(let i=0;i<14;i++){
      let u=-L/2+i*L/14+r()*1.81,sign=r()>.5?1:-1,z=sign*(1.93+r()*1.39),c=pick([0x9c2b1b,0x344d55,0xe0dcc4,0x275039,0x6d7477]);
      a.box(u,.604,z,4.29,.726,1.73,c);
      a.box(u-.139,1.12,z,2.44,.499,1.49,0x15262b);
      a.box(u-.148,1.416,z,2.32,.137,1.511,r()<.29?0xc0c0be:c);
      for(let s of [-1,1]){
        for(let o of [-1,1])a.tube(u+s*1.36,.35,z+o*.808,.677,.24,.677,0x172324,0,[Y,0,0]);
        a.box(u-2.15*sign,.73,z+s*.59,.065,.19,.31,0xf0351a,14,0,1.83);
        a.box(u+2.15*sign,.73,z+s*.59,.065,.174,.31,0xffecc8,14,0,1.38);
      }
    }
  }
  b.finish();
}
