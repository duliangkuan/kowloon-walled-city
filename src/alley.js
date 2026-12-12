import {Batch,group,facade,random,Y} from './base.js';
import {mat} from './material.js';
const iron=0x3a4242,black=0x171f25,tin=0xa1a99e,rust=0x8c4a32,brass=0xcf883c;
const r=random(775),pick=a=>a[Math.floor(r()*a.length)];
const cables=[0x151c1d,0x2c2720,0x111214,0x1f302c,0x483425];
const paint=[0x455b55,0x8f8d7a,0x795846,0x284e4d,0x47716e,0x555757];
export const signs=[
  [-1,8.3,0,2.14],[1,6.32,8,2.24],[-1,4.15,2,2.38],[1,2.34,1,2.19],[-1,1.14,3,2.26],
  [1,-1.14,4,2.16],[-1,-2.8,5,2.23],[1,-4.67,6,2.17],[-1,-6.21,0,2.24],[1,-8.43,7,2.34],
  [1,-10.52,10,2.08],[1,-14.2,11,2.67],[-1,-15.6,30,2.27],[1,-18.3,29,2.43],[-1,-22,28,2.42]
];
export const tubes=[];
function cable(b,p,q,sag,radius,color,bend=0,n=11){
  let prev=p;
  for(let i=1;i<=n;i++){
    const u=i/n,f=4*u*(1-u),pt=p.map((x,j)=>x*(1-u)+q[j]*u+f*(j===1?-sag:j===0?bend:0));
    b.rod(prev,pt,radius,color);prev=pt;
  }
}
function lines(b){
  for(let [start,end] of [[-32,-15],[-9,-.72],[.72,9],[15,30]]){
    for(let i=0;i<35;i++){
      const x=(r()-.5)*1.37,y=2.8+r()*1.85;
      const dz=2.2+r()*3;
      for(let j=start;j<end;j+=dz){
        cable(b,[x,y,j],[x,y,Math.min(end,j+dz)],r()*.45+.074,.012+r()**2*.042,pick(cables),r()*.18-.09,8)
      }
    }
    for(let j=start+.17;j<end;j+=.16+r()*.25){
      const y=3+r()*3,z=Math.min(end,j+r()*1.9),sag=.13+r()*.56;
      for(let k=0;k<1+r()*3;k++){
        cable(b,[-.765,y+k*.032,j],[.765,y+r()*.52,z+k*.026],sag+r()*.125,.017+r()*.034,pick(cables))
      }
    }
    for(let j=start+.39;j<end;j+=2.24){
      b.box(0,2.83,j,1.55,.056,.058,rust);
      for(let s of [-1,1])b.rod([s*.72,2.46,j],[s*.48,2.81,j],.043,iron);
    }
    for(let i=0;i<6;i++){
      const x=(i%2?1:-1)*(.396+(i>>1)*.13),h=2.89+(i>>1)*.136;
      b.rod([x,h,start],[x,h,end],.085+i*.012,pick([tin,iron,rust,0x215544]));
      for(let j=start;j<end;j+=1.2)b.rod([x,h,j],[x,h,j+.085],.174,rust);
    }
  }
  for(let s of [-1,1]){
    for(let j=0;j<22;j++){
      const y=2.9+r()*3.6;
      cable(b,[s*.71,y,-.74],[s*.57,y+.19,.74],.2+r()*.39,.019+r()*.043,pick(cables));
    }
    for(let center of [-12,12])for(let i=0;i<30;i++){
      const h=3.3+r()*27;
      cable(b,[s*.66,h,center-3],[s*3.11,h+r()*1.4,center+2.6],r()+.4,.017+r()*.04,pick(cables),s*.21);
    }
  }
}
function door(b,s,z,w,num){
  const a=facade(b,.75*s,z,-s*Y);
  const shutter=r()<.56;
  a.box(0,1.145,.032,w,2.29,.062,pick(paint),shutter?5:7);
  for(let i of [-1,1])a.box(i*w/2,1.2,.062,.064,2.4,.109,iron);
  a.box(0,2.26,.103,w+.11,.14,.18,rust);
  a.box(0,.063,.075,w,.11,.138,0x696a60,1);
  if(!shutter){
    a.box(.04,1.59,.086,w*.67,.59,.036,pick([0x192525,0xb5d495,0xec9351]),2,0,r());
    for(let j=0;j<8;j++)a.box(.04+w*.33*(j/3.5-1),1.59,.122,.016,.64,.017,black);
    a.box(w*.33,1.04,.113,.061,.196,.078,brass);
    a.box(0,.62,.085,w*.77,.59,.054,pick(paint),7);
  }
  if(r()<.58){
    let u=w*(r()-.5)*.54,y=1.3+r()*.47;
    a.plate(u,y,.141,.28,.37,0xffffff,18,[0,0,r()*.16-.08],16+Math.floor(r()*4));
  }
}
function wall(b,s,start,end){
  const len=end-start,z=(start+end)/2,a=facade(b,s*.75,z,-s*Y);
  a.box(0,1.364,.004,len,2.728,.02,pick([0x95a291,0x937d6e,0x718c7e]),6);
  for(let i=0;i<4;i++){
    const u=len*(i-1.5)/4;
    door(b,s,z+u,len*(.141+r()*.029),i);
    const x=(u+len*.125-.13)*s;
    for(let j=0;j<2;j++){
      let d=.074+j*.05;
      a.tube(x+j*.114,1.44,.115,d,2.88,d,pick([tin,rust,iron]));
      for(let h=.19;h<2.82;h+=.77)a.tube(x+j*.114,h,.115,d+.033,.051,d+.033,iron);
    }
    const k=x-.253;
    if(i%2){
      for(let j=0;j<6;j++){
        a.box(k,.76+j*.168,.107,.314,.15,.176,pick([0x426d61,0xa03f27,tin,0xb3a880]));
        a.box(k,.796+j*.168,.199,.224,.023,.012,black);
        a.box(k+.083,.735+j*.168,.199,.075,.041,.012,0xf8e0ae);
      }
    }else{
      a.box(k,1.58,.091,.35,.54,.159,iron,1);
      a.box(k,1.615,.175,.273,.357,.025,0x879388,0);
      a.box(k,1.693,.194,.181,.071,.018,black);
      a.tube(k,1.54,.21,.128,.059,.128,tin,0,[Y,0,0]);
      for(let j=-1;j<2;j++){
        cable(b,a.pt(k+j*.048,1.3,.108),a.pt(x,.88+j*.19,.104),.17,.021,black);
        a.tube(k+j*.052,2.29,.122,.024,.98,.024,black);
      }
    }
  }
  for(let i=0;i<3;i++)a.rod([-len/2,2.47+i*.072,.138],[len/2,2.47+i*.072,.138],.057,pick(cables));
}
function streetLights(b){
  for(let [s,z,id,y] of signs){
    const x=s*(Math.abs(z)>9&&Math.abs(z)<15?3.1:.75);
    y=Math.max(2.44,y+.145);
    const W=.385+r()*.099,H=.93+r()*.22,X=x-s*.335;
    b.box(X,y,z,W+.052,H+.048,.125,iron);
    for(let side of [-1,1]){
      b.plane(X,y,z+side*.069,W,H,0xffffff,4,side>0?0:Math.PI,id);
      b.rod([x,y+side*H*.35,z],[X,y+side*H*.35,z],.04,rust);
    }
  }
  for(let [x,z] of [[-.21,8.72],[.18,5.37],[-.08,1.79],[.18,-1.61],[-.16,-5.13],[.08,-8.08],[0,-16],[0,-21]]){
    const y=2.79+r()*.33;
    const a=facade(b,x,z,r()*.41-.21);
    a.box(0,y+.076,0,.842,.087,.18,iron);
    for(let side of [-1,1]){
      a.box(.376*side,y,0,.043,.132,.135,tin);
      a.rod([.376*side,y,0],[.75*side-x,y+.44,0],.024,black);
    }
    a.rod([-.36,y,0],[.36,y,0],.051,0xbafff7,3,'tube',z);
    tubes.push([x,y,z]);
  }
}
export function alley(scene){
  const lane=group(scene),b=new Batch(lane,mat);
  lines(b);streetLights(b);
  for(let s of [-1,1]){
    for(let pair of [[-24,-15],[-9,-.72],[.72,9],[15,24]])wall(b,s,...pair);
    for(let z of [-12,12]){
      for(let i of [-1,1]){
        const a=facade(b,s*1.92,z+i*3,i<0?0:Math.PI);
        a.box(0,1.145,.038,1.67,2.29,.085,pick(paint),5);
        a.box(0,2.32,.136,1.97,.19,.288,iron);
        a.plate(.53,1.26,.092,.32,.47,0xffffff,18,[0,0,.12*s],s>0?17:19);
        a.tube(-.99,1.5,.19,.17,3,.17,rust);
        a.plate(0,2.58,.05,1.39,.29,0xffffff,4,0,s>0?(i>0?25:26):(i>0?24:27));
      }
    }
    for(let z of [-22,-12,0,12,22]){
      for(let j=0;j<8;j++){
        const y=3.16+r()*8;
        const x=z===0?.75:3.1;
        cable(b,[s*x,y,z-.82],[s*x,y+.2,z+.82],.38,.04,black);
      }
    }
  }
  // Uneven drain covers, curb stones, crates and wash buckets at the two junctions.
  for(let s of [-1,1]){
    for(let start of [-9,.72]){
      for(let i=0;i<17;i++){
        b.box(.621*s,.032,start+.24+i*.487,.242,.074,.471,pick(paint),1);
      }
    }
    for(let z of [-12,12]){
      const x=s*(z<0?2.5:1.91);
      for(let i=0;i<3;i++){
        const X=x+s*(r()*.06-.32),Z=z+(1.07+i*.548+r()*.04)*s;
        if(i===0){
          b.tube(X,.242,Z,.36,.48,.36,pick(paint));
          b.tube(X,.483,Z,.4,.048,.4,tin);
          b.tube(X,.514,Z,.34,.016,.34,black);
        }else{
          for(let j=0;j<i;j++){
            b.box(X,.139+j*.286,Z,.487,.274,.444,i===1?0x7c4c32:0x285957,7);
            for(let q of [-1,1])b.box(X,.188+j*.286,Z+.225*q,.201,.054,.017,black);
          }
        }
      }
    }
  }
  for(let z=-21;z<28;z+=3.54){
    const x=(r()-.5)*.43;
    b.box(x,.005,z,.41,.011,.29,iron);
    for(let i=0;i<9;i++)b.box(x+(i-4)*.043,.012,z,.021,.005,.213,black);
  }
  b.finish();return lane;
}
