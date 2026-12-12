import * as T from 'three';
import {Y,random,facade,shape,Batch} from './base.js';
import {mat} from './material.js';
const white=0xb9b4a0,steel=0x465153;
function housing(b){
  for(let [x,z,n,angle,length] of [[-78,-96,8,.033,49],[-5,-98,10,-.065,65],[71,-93,9,.071,53],[125,-49,9,-Y,41],[129,7,8,-Y-.073,43],[125,68,8,-Y,52]]){
    const a=facade(b,x,z,angle);
    let h=n*2.78;
    a.box(0,h/2,0,length,h,11,n===10?0x8f6c5f:n===8?0x797f73:0x969085,21,0,.12+.041*n);
    if(n!==8){
      let wing=length*.31;
      a.box(-length*.5+wing*.5,h*.384,-8.23,wing,h*.768,6.28,0x526463,21);
      a.box(-length*.5+wing*.5,h*.768,-8.23,wing+.24,.278,6.73,0x616359,1);
    }
    a.box(0,h+.356,0,length+.16,.714,11.24,0x454b48,1);
    for(let off of [-5.55,5.55])a.box(0,h+.84,off,length,.51,.149,0x62716a,1);
    for(let j=0;j<length-2;j+=12+n%3){
      const X=j-length/2+1.1;
      a.box(X,h/2+.54,0,2.2,h+1.112,13.43,white,1);
      for(let i=0;i<n;i++){
        a.box(X,1.34+i*2.78,6.73,1.25,.92,.21,i%4===0?0xffdfad:0x18272a,2);
      }
    }
    for(let j=0;j<length*.5;j+=6.5){
      a.box(j-length*.25,h+1.2,2.93,2.1,.89,2,steel);
      a.tube(j-length*.25,h+2.15,2.93,.131,2.41,.131,steel);
    }
    for(let i=0;i<n;i++)a.box(0,i*2.78+.23,5.674,length,.53,.66,0x928778,1);
    for(let i=0;i<n-1;i++){
      if(n===9&&i%2)continue;
      for(let j=0;j<length-3;j+=10.1){
        a.box(j-length*.5+4.46,i*2.78+2.72,-5.67,6.18,.193,.61,0x857659,1);
        if(i%3===1)a.box(j-length*.5+3.07,i*2.78+2.13,-5.74,.81,.484,.55,0x948e85);
      }
    }
    a.box(0,h+1.61,0,8.38,2.6,6,0x68706e,1);
  }
}
function pitch(a,L,W){
  const stripe=(x,z,w,d)=>a.box(x,.113,z,w,.012,d,white,24);
  a.box(0,.048,0,L+2,.105,W+2,0x4c6454,17);
  stripe(0,0,.13,W);
  for(let side of [-1,1]){
    stripe(side*L/2,0,.16,W);stripe(0,W/2*side,L,.14);
    stripe(side*(L/2-5),0,.12,12);
    for(let s of [-1,1]){
      stripe(side*(L/2-2.5),6*s,5,.14);
      a.tube(side*L/2,1,2*s,.122,2,.122,white);
    }
    a.box(side*L/2,2,0,.129,.129,4.13,white);
    for(let j=-W/2;j<W/2+.2;j+=2)a.tube(side*(L/2+1),1.72,j,.052,3.45,.052,steel);
    a.plate(side*(L/2+1),1.7,0,W,3.4,steel,11,-side*Y);
    for(let j=-L/2;j<L/2;j+=2.5)a.tube(j,1.1,side*(W/2+1),.06,2.2,.06,steel);
    a.box(0,2.12,side*(W/2+1),L,.08,.08,steel);
  }
  for(let j=0;j<40;j++){
    let angle=Math.PI*j/20;
    a.box(4*Math.cos(angle),.113,4*Math.sin(angle),.137,.014,.671,white,0,-angle);
  }
}
function park(b,buildings){
  b.box(-74,.001,92,121,.018,50,0x403d37,17);
  b.box(-122,-.001,1,41,.019,130,0x5b503d,17);
  pitch(facade(b,38,89,0),56,28);
  const r=random(6244);
  for(let side of [-1,1]){
    const ground=side>0?facade(b,-71,92,0):facade(b,-122,1,Y);
    for(let i=0;i<150;i++){
      const x=i*.76-56.3,z=10*Math.sin(x/15)+4*Math.cos(x/7);
      const a=.667*Math.cos(x/15)-.57*Math.sin(x/7);
      ground.box(x,.023,z,1.2,.028,3.43,0x918578,24,-Math.atan(a));
      if(i%15===0){
        ground.tube(x,2.17,z+2.32,.142,4.34,.14,steel);
        ground.box(x,4.29,z+2.32,.494,.33,.494,0xffc684,14,0,2.2);
      }
    }
    for(let i=0;i<4;i++){
      const x=r()*83-42,z=i%2?15:-15;
      ground.box(x,.714,z,3,1.44,1.6,0x755f48,5);
      ground.box(x,1.48,z,3.44,.145,2.08,0x627479);
    }
  }
  for(let x=-87;x<=94;x+=13){
    if(x===-48||x===30)continue;
    b.tube(x,2.78,67,.11,5.56,.11,steel);
    b.box(x,5.52,67,.756,.15,.312,0xffb174,14,0,2.27);
    b.box(x,5.68,67,.76,.16,.351,steel);
  }
  // Park boundary, construction fencing, works shelters and the second (unfinished) court.
  for(let i=-94;i<88;i+=2.05){
    b.box(i,.093,69.8,2.02,.196,.32,0x858477,1);
    if(i> -11&&i<12)continue;
    b.tube(i,.49,69.82,.062,.87,.062,steel);
    for(let h of [.39,.9])b.box(i+1,h,69.82,2.05,.037,.046,steel);
  }
  for(let i=0;i<5;i++){
    const a=facade(b,-82+i*11,72.7,r()*.21);
    a.box(0,.71,0,4.66,1.42,1.81,0x463e31,5);
    a.box(0,1.55,0,5.13,.21,2.34,0x7c766d);
    for(let j=0;j<5;j++)a.box(-1.34+.7*j,.28,1.43,.6,.54,.65,0x6c5739,7);
  }
  for(let side of [-1,1]){
    for(let dz of [78,100]){
      const x=side*29+38;
      b.tube(x,5.55,dz,.176,11.1,.176,steel);
      b.box(x,11,dz,1.921,.52,.317,steel);
      for(let l of [-1,0,1])b.box(x+l*.61,10.92,dz,.543,.36,.39,0xffe39a,14,0,dz===100?.13:1.85);
    }
    for(let k=0;k<8;k++)b.box(86+side*8,.18,76+3.2*k,.36,.38,3.12,0x958f7d,1);
    b.box(86,.15,86+side*12.1,16,.32,.37,0x8a836d,1);
  }
  b.box(86,.032,86,16,.077,24,0x584431,17);
  // Makeshift perimeter stalls and parked delivery vans.
  for(let i=0;i<23;i++){
    const z=-61+i*5.61;
    const edge=Math.min(...buildings.filter(q=>q.z1<z+2.75&&q.z2>z-2.75).map(q=>q.x1));
    const x=edge-2.74-r()*1.6;
    const a=facade(b,x,z,-Y);
    if(r()<.32)continue;
    const w=2.54+r()*2.67;
    a.box(0,1.12,0,w,2.24,2.05,steel,5);
    a.box(0,2.27,.314,w+.39,.143,3.024,r()<.35?0x594134:0x455752,0,[.15,0,0]);
    if(r()<.5)a.plate(0,1.9,1.064,w*.8,.33,0xff9b4a,14,0,.85);
    for(let s of [-1,1])a.tube(s*w*.434,1.023,1.643,.069,2.061,.069,steel);
  }
  for(let [x,z,angle] of [[-12,69.2,.056],[.18,68.74,.033],[77,68,.21],[-109,18,Y],[-110,-47,Y]]){
    const a=facade(b,x,z,angle);
    a.box(-.69,1.24,0,3.28,1.82,1.974,0x989077,5);
    a.box(1.573,.69,0,1.41,.871,1.957,r()<.45?0x99533d:0x446362);
    a.box(1.461,1.41,0,1.214,.68,1.792,0x1e2728);
    a.box(1.462,1.813,0,1.362,.165,1.936,0x879088);
    for(let s of [-1,1])for(let q of [-1,1])a.tube(s*1.54,.362,q*.937,.71,.24,.71,0x0b1b20,0,[Y,0,0]);
  }
  for(let x=-97;x<=-60;x+=6.32){
    b.box(x,.327,71.17,4.2,.51,.293,0x716a53,7);
  }
  for(let k=0;k<54;k++){
    const z=r()*136-68,x=(k%3===0?-106:-144)+r()*2.35;
    const h=2+r()*2.7;
    b.tube(x,h*.5,z,.21,h,.23,0x40392e);
    for(let j=0;j<4;j++)b.add('leaves',x+(r()-.5)*2,h+.62+r()*1.25,z+(r()-.5)*2,1.1+r()*1.95,1.2+r()*1.7,2.27,0x34442d,1,r()*6.28);
  }
}
// Faceted terrain outside the grid, with distant lights attached to the slopes.
function hills(b){
  const r=random(771);
  for(const side of [-1,1]){
    const geo=new T.PlaneGeometry(1060,320,117,43);
    geo.rotateX(-Y);
    const points=geo.attributes.position;
    for(let i=0;i<points.count;i++){
      let x=points.getX(i),z=points.getZ(i);
      let h=(62+13*Math.sin(x*.016)+17*Math.cos(x*.01)+6*Math.sin(x*.04+z*.009)+r()*5)*Math.sin(Math.PI*(z+160)/320)**1.5;
      points.setY(i,h-6);
      if(h>64&&r()<.12)b.box(x,h-5.34,side*549+z,1.5,1.32,1.5,0xffb878,14,0,1.3);
    }
    geo.computeVertexNormals();shape('hill'+side,geo);
    b.add('hill'+side,0,0,side*549,1,1,1,0x1e3335,23);
  }
}
export function neighbourhood(group,buildings){
  shape('leaves',new T.DodecahedronGeometry(1,0));
  const b=new Batch(group,mat);
  housing(b);park(b,buildings);hills(b);b.finish();
}
