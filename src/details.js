import * as T from 'three';
import {Y,random,Batch,group,facade,shape} from './base.js';
import {mat} from './material.js';
const iron=0x344448,rust=0x82492d,tin=0x759197,dark=0x253030;
const sheet=[0x497477,0x42565e,0x86533d,0x777774,0x3b6064];
const clothes=[0xbb4a3d,0xe3dbbb,0x997248,0x426e8e,0x707971,0xb38e93,0x2f4c5f];
const r=random(13168),pick=a=>a[Math.floor(r()*a.length)];
function shirt(){
  let pts=[[-.23,.5],[-.36,.46],[-.71,.26],[-.59,.016],[-.37,.105],[-.39,-.48],[-.1,-.45],[.38,-.49],[.36,.105],[.58,.016],[.72,.26],[.36,.46],[.23,.5],[.12,.4],[-.12,.4]];
  const g=new T.ExtrudeGeometry(new T.Shape(pts.map(p=>new T.Vector2(...p))),{depth:.02,bevelEnabled:false});
  shape('shirt',g);
}
function laundry(a,b,u,y,v,w,yaw){
  for(let i of [-1,1])a.rod([u+i*w/2,y,0],[u+i*w/2,y,v],.044,rust);
  a.rod([u-w*.55,y,v],[u+w*.55,y,v],.029,tin);
  for(let i=0;i<3;i++){
    const h=.52+.32*r(),x=u+(i-1)*w*.34;
    a.rod([x,y,v],[x,y-.097,v],.011,iron);
    b.add(r()<.52?'box':'shirt',...a.pt(x,y-h*.5-.08,v),w*.24,h,.034,pick(clothes),9,[r()*.13,yaw-.27+r()*.6,r()*.14-.07]);
  }
}
function exterior(world,scene){
  const outside=group(scene),wells=group(scene),b1=new Batch(outside,mat),b2=new Batch(wells,mat);
  shirt();
  for(const f of world.faces){
    const near=['well','lane'].includes(f.style)||f.style==='cross'&&Math.abs(f.x)<10;
    if(near&&Math.abs(f.z)>24||!near&&f.style!=='outer')continue;
    const b=near?b2:b1,a=facade(b,f.x,f.z,f.yaw);
    const top=f.n*2.75;
    for(let i=0;i<(near?3:2);i++){
      const x=f.w*(i===0?-.47:i===1?.47:.417);
      a.tube(x,top*.5,.081,.071+r()*.088,top,.108,pick([rust,tin,iron,dark]));
      if(near)for(let j=.75;j<top;j+=1.55)a.tube(x,j,.081,.155,.054,.155,tin);
    }
    for(let j=1;j<f.n;j++){
      if(r()>.77)continue;
      a.box(0,j*2.75,.044,f.w,.135,.156,0x5c655d,1);
    }
    if(!near){
      if(r()<.68){
        const x=f.w*.35,h=3.6+r()*5;
        a.box(x,h/2+2,.43,1.29,h,.65,iron);
        a.plate(x,h/2+2,.77,1.17,h-.14,0xffffff,4,0,Math.floor(r()*12));
      }
      a.box(0,2.52,.54,f.w,.15,1.28,pick(sheet),5,[.13,0,0]);
    }
  }
  for(let {f,u,y,width:w,h,c,l} of world.windows){
    const near=f.style==='well'||f.style==='lane'||f.style==='cross'&&Math.abs(f.x)<10;
    if(!near&&f.style!=='outer'||near&&(Math.abs(f.z)>24||!l))continue;
    const b=near?b2:b1,a=facade(b,f.x,f.z,f.yaw),lo=y-h/2,hi=y+h/2;
    const cage=r()<.44,depth=f.style==='lane'?.22:.3+r()*.32;
    const tint=pick([iron,tin,rust,dark]);
    if(near||r()<.75)a.box(u,lo-.037,.084,w+.09,.076,.25,0x868276,1);
    if(cage){
      for(let yy of [lo,hi])a.box(u,yy,.5*depth,w,.075,depth,tint);
      a.box(u,lo+h*.38,depth,w,.032,.032,tint);
      const n=near?Math.ceil(w/.14):4;
      for(let j=0;j<=n;j++)a.box(u+w*(j/n-.5),y,depth,.024,h,.024,tint);
      if(near)for(let s of [-1,1])for(let dy of [-.38,0,.38])a.box(u+s*w/2,y+dy,depth/2,.027,.024,depth,tint);
      if(r()<.26)a.box(u+w*.19,lo+.146,depth*.48,w*.31,.27,depth*.72,pick(sheet));
    }
    if(r()<.37){
      let x=u+(r()-.5)*w*.43,v=.25,H=lo-.307;
      a.box(x,H,v,.695,.456,.51,0xc5ba9e);
      a.plate(x-.08,H,v+.262,.43,.43,0x697373,8);
      if(near){
        for(let j=0;j<6;j++)a.box(x+.237,H-.13+j*.05,v+.256,.118,.019,.012,dark);
        a.rod([x+.34,H,.25],[x+.58,H-.13,.08],.042,iron);
        for(let j of [-1,1])a.box(x+j*.231,H-.265,.22,.054,.061,.53,tint);
      }
    }
    if(r()<.21){
      const dep=depth+.27;
      a.box(u,hi+.134,dep/2,w+.14,.059,dep,pick(sheet),5,[.16,0,0]);
      if(near)for(let s of [-1,1])a.rod([u+s*w*.43,hi-.27,0],[u+s*w*.43,hi+.085,dep*.82],.021,tint);
    }
    if(r()<.125&&(f.style!=='lane'||l>1))laundry(a,b,u,hi-.22,depth+.24,w,f.yaw);
    if(!near&&r()<.108){
      a.box(u,y,.38,w+.17,h+.41,.78,pick(sheet),5);
      a.plate(u,y,.781,w*.79,h*.79,c,2,0,r());a.box(u,hi+.26,.49,w+.28,.09,1.07,iron);
    }
    if(near){
      for(let s of [-1,1]){
        a.box(u+s*w*.5,y,.041,.071,h+.13,.096,tint);
        a.box(u,y+s*h*.5,.042,w,.067,.098,tint);
      }
    }
  }
  b1.finish();b2.finish();return {outside,wells}
}
function rooftops(scene,world){
  const roofs=group(scene),fine=group(scene),b=new Batch(roofs,mat),f=new Batch(fine,mat);
  for(const lot of world.buildings){
    const {x,z,w,d,h}=lot;
    const close=Math.abs(x)<23&&z>-18&&z<50;
    for(let i of [-1,1]){
      b.box(x,h+.194,z+i*(d/2-.08),w,.391,.157,0x60706a,1);
      b.box(x+i*(w/2-.08),h+.187,z,.16,.376,d,0x55615e,1);
    }
    const sign=x>0?1:-1;
    if(d>4){
      const X=x+sign*.17*w,Z=z-.2*d,H=1.85+r()*.97;
      const W=2.1+r()*1.5;
      if(r()<.82){
        b.box(X,h+H/2,Z,W,H,2.59,pick(sheet),r()<.5?5:1);
        b.box(X,h+H,Z,W+.35,.15,3.02,pick(sheet),0,[.043,0,0]);
        b.plane(X,h+H*.52,Z+1.311,W*.48,.85,r()>.39?0xffb76c:0x26383e,2,0,r());
        if(close)for(let j=0;j<11;j++)f.box(X-W*.5+j*W/10,h+H/2,Z+1.31,.034,H,.026,dark);
      }
      if(r()<.63||close){
        const tx=x-sign*w*.158,tz=z+.239*d,H=1.25+r()*1.61,W=1.15+r()*.71;
        b.tube(tx,h+H/2+.51,tz,W,H,W,pick([0x477378,0x405c5c,0x918f7e,0x726a5b]));
        for(let s of [-1,1]){
          b.box(tx+s*W*.315,h+.26,tz,.17,.56,W*.821,iron);
          b.tube(tx,h+.52+H*(.5+.47*s),tz,W+.078,.118,W+.078,dark);
        }
        if(close){
          for(let v=.28;v<H;v+=.25)f.tube(tx,h+.51+v,tz,W+.032,.041,W+.032,tin);
          f.tube(tx,h+.58+H,tz,W*.5,.17,W*.5,dark);
          f.rod([tx,h+.64+H,tz],[tx+W*.72,h+.64+H,tz],.088,tin);
          f.tube(tx+W*.72,h+H*.5+.345,tz,.083,H+.65,.083,tin);
        }
      }
      if(close){
        const u=x-sign*(w/2-.48),len=d*.74;
        const a=facade(f,u,z,Y);
        for(let j=0;j<=3;j++)a.tube((j/3-.5)*len,h+.84,0,.046,1.68,.046,tin);
        a.plate(0,h+.92,0,len,1.32,tin,11);
        a.plate(0,h+.92,.001,len,1.32,tin,11,Math.PI);
        a.box(0,h+1.62,0,len,.052,.051,tin);
        for(let j=0;j<9;j++){
          const X=x+(r()-.5)*w*.84,Z=z+(r()-.5)*d*.8;
          f.box(X,h+.23,Z,.41+r()*.6,.46,.58,pick(sheet),5,r()*.28);
        }
      }
    }
    for(let i=0;i<(close?7:3);i++){
      let X=x+(r()-.5)*(w-.5),Z=z+(r()-.5)*(d-.5);
      if(Math.abs(X)<2)X=sign*(2.1+r());
      const H=2.8+r()*(Math.abs(X)<9&&h>37?1.11:3.46),y=h+H,angle=r()*6.28;
      const a=facade(close?f:b,X,Z,angle);
      a.box(0,h+H/2,0,.042,H,.042,iron,10,0,h);
      a.box(0,y,0,1.53,.043,.046,tin,10,0,h);
      const count=close?8:4;
      for(let j=0;j<count;j++)a.box((j/(count-1)-.5)*1.47,y,.014,.042,.035,.46+j/count*.64,iron,10,0,h);
      if(close){
        a.box(0,y-.66,0,.042,.043,1.52,tin,10,0,h);
        a.rod([-.75,h,0],[0,y-1,0],.019,iron,10,'box',h);
        a.rod([.81,h,.4],[0,y-1,0],.019,iron,10,'box',h);
      }
    }
  }
  b.finish();f.finish();return {roofs,fine}
}
export function details(world,scene){
  const {outside,wells}=exterior(world,scene),{roofs,fine}=rooftops(scene,world);
  return ({x,y,z})=>{
    outside.visible=Math.abs(x)>62||Math.abs(z)>46||y>47;
    wells.visible=Math.abs(x)<24&&Math.abs(z)<49&&y<55;
    roofs.visible=y>17||Math.abs(x)>80||Math.abs(z)>55;
    fine.visible=y>20&&Math.abs(x)<30;
  }
}
