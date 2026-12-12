import {Batch,facade,random,Y} from './base.js';
import {mat} from './material.js';
const r=random(90723),pick=a=>a[Math.floor(r()*a.length)];
const tin=0xc6bfb0,iron=0x2c352e,wood=0x9e5f2e,red=0xaa2819,cream=0xffe6ae;
const labels=[0xca492a,0xd9bf81,0x4f933d,0x953119,0xe67b30,0x538889,0xcd4966];
export const steamOutlets=[];
function stack(a,x,y,v,n,w=.095){
  for(let j=0;j<n;j++){
    const h=.183+r()*.072,X=x+j*(w+.016),color=pick(labels);
    a.tube(X,y+h/2,v,w,h,w,color);
    a.tube(X,y+h*.52,v,w+.004,h*.52,w+.004,pick([cream,red,tin]));
    a.tube(X,y+h+.012,v,w*.69,.042,w*.69,pick([iron,red,tin]));
  }
}
export function shops(group){
  const b=new Batch(group,mat);
  const a=facade(b,-3.1,-12,Y);
  a.box(0,1.5,-2.38,6.04,3,.12,0xb99b68,6);
  a.box(0,3.01,-1.04,6.04,.125,2.78,0x775636,1);
  a.box(0,.056,-1.04,6.04,.119,2.65,0x785e4e,6);
  for(let x of [-2.99,-1,1,2.99]){
    a.box(x,1.51,-1.123,.124,3,2.35,0xbcad8f,6);
    a.box(x,1.46,.073,.164,2.89,.187,iron);
    a.tube(x,1.45,.204,.051,2.9,.051,tin);
  }
  for(let i=0;i<3;i++){
    const x=(i-1)*2;
    const shutter=[.66,.29,.93][i];
    a.box(x,2.67,.21,1.97,.61,.445,iron);
    a.plate(x,2.67,.438,1.88,.551,0xffffff,4,0,12+i);
    a.box(x,2.45-shutter/2,.024,1.902,shutter,.081,0x958777,5);
    a.box(x,2.45-shutter,.024,1.9,.04,.104,tin);
    a.rod([x-.8,2.304,.234],[x+.8,2.304,.234],.048,0xffc16a,3);
    a.rod([x-.65,2.28,-1.24],[x+.65,2.28,-1.24],.063,0xffc379,3);
    a.box(x,.553,-.14,1.865,.955,.69,[0x643427,0xb99469,0x214d4d][i],i===1?6:7);
    a.box(x,1.053,-.14,1.901,.07,.78,tin);
    for(let v of [-.59,.24])a.box(x,1.009,v,1.91,.055,.039,iron);
    for(let j=0;j<5;j++){
      const y=.61+.346*j;
      a.box(x,y,-2.094,1.85,.035,.431,wood,7);
      if(!i||i===1&&j<2)stack(a,x-.78,y+.019,-1.956,13,.108);
      else if(i===1){
        for(let k=0;k<6;k++)for(let h=0;h<3+Math.floor(r()*3);h++)
          a.tube(x-.714+k*.283,y+.061+h*.041,-1.976,.231,.073,.231,h===1?0x59788a:cream);
      }else for(let k=0;k<7;k++){
        let X=x-.728+.242*k;
        a.tube(X,y+.132,-2,.201,.241,.201,pick([0x562f12,0x72553e,0x905734,0x39534c]));
        a.tube(X,y+.269,-2,.225,.047,.225,red);
        a.box(X,y+.14,-1.9,.123,.126,.009,cream);
      }
    }
    for(let j=0;j<2;j++){
      const u=x+(j===0?-.838:.838);
      a.box(u,1.356,-2.14,.076,2,.33,wood,7);
      a.box(u,1.33,-.362,.043,.558,.048,iron);
      a.rod([u,1.62,-.362],[u,1.62,-1.92],.047,tin);
    }
    a.plate(x,.558,.216,.465,.52,0xffffff,18,[0,0,-.038],i===0?22:i===1?23:21);
    if(i===1){
      for(let j=0;j<4;j++){
        let u=-.684+j*.438;
        a.rod([u,2.31,-.731],[u,1.96-r()*.088,-.731],.018,tin);
        a.tube(u,1.859,-.731,.287,.077,.287,j%2?tin:iron,0,[Y,r()-.5,0]);
      }
      // Stockpot, steel lip, side handles and ladle.
      a.tube(-.218,1.258,-.087,.594,.34,.594,0xa2a195);
      a.tube(-.218,1.431,-.087,.626,.036,.626,tin);
      a.tube(-.218,1.451,-.087,.576,.012,.576,0x6c3814);
      for(let s of [-1,1])a.box(-.218+s*.342,1.358,-.087,.121,.04,.133,iron);
      a.rod([-.206,1.43,-.141],[-.467,1.747,-.185],.024,tin);
      steamOutlets.push(a.pt(-.218,1.45,-.087));
      a.plate(.582,1.53,-.275,.473,.702,0xffffff,18,0,20);
      a.box(.582,1.53,-.291,.491,.721,.021,wood);
      for(let j=0;j<7;j++)a.tube(.381,1.124+j*.028,.058,.211,.071,.211,cream);
      a.tube(.686,1.185,.031,.162,.191,.162,red);
      for(let j=0;j<12;j++){
        const x=.631+r()*.112;
        a.rod([x,1.218,.035],[x+r()*.052-.026,1.401+.068*r(),.035+r()*.035],.008,cream);
      }
    }else if(i===0){
      for(let j=0;j<2;j++){
        a.box(x-.379,1.372+.296*j,-.037,1.074,.022,.51,tin);
        stack(a,x-.811,1.085+.296*j,.106,9,.081);
      }
      a.box(x+.487,1.368,-.252,.734,.548,.511,0x48331e,7);
      a.box(x+.486,1.368,.012,.697,.509,.059,iron);
      a.plate(x+.424,1.366,.045,.496,.391,0xffffff,12);
      for(let j=0;j<2;j++)a.tube(x+.765,1.467-j*.102,.059,.072,.043,.072,tin,0,[Y,0,0]);
      for(let s of [-1,1])a.rod([x+.5,1.637,-.28],[x+.5+s*.232,1.917,-.32],.011,iron);
    }else{
      for(let j=0;j<3;j++){
        const u=x-.6+j*.58;
        a.tube(u,1.281,-.029,.421,.38,.421,0x967039);
        a.tube(u,1.502,-.029,.463,.07,.463,0xd89f49);
        a.tube(u,1.56,-.029,.081,.06,.081,tin);
        a.plate(u,1.303,.189,.14,.189,0xffffff,18,0,21);
      }
    }
  }
  for(let i=0;i<2;i++){
    let x=1.4+i*.807;
    a.tube(x,.472,.59,.378,.096,.378,red);
    for(let j of [-.114,.114])for(let k of [-.114,.114])a.rod([x+j*1.3,.013,.59+k*1.3],[x+j,.44,.59+k],.038,tin);
  }
  a.rod([-3,3.217,.296],[3,3.217,.296],.066,iron);
  for(let i=0;i<9;i++){
    const x=-2.86+i*.713;
    a.rod([x,2.95,.095],[x,3.217,.296],.042,0x8c4a32);
    a.box(x,3.46,.153,.652,.384,.264,pick([0x736655,0xb9ac91,0x6a7d72]),5);
    a.plate(x-.091,3.46,.294,.361,.361,0x516162,8);
  }
  b.finish()
}

