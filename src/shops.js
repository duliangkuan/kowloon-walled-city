import * as T from 'three';
import {shape,Batch,facade,random,Y} from './base.js';
import {mat,scan} from './material.js';
let r;
const pick=a=>a[Math.floor(r()*a.length)];
const tin=0xc6bfb0,iron=0x2c352e,wood=0x9e5f2e,red=0xaa2819,cream=0xffe6ae;
const labels=[0xca492a,0xd9bf81,0x4f933d,0x953119,0xe67b30,0x538889,0xcd4966];
export const steamOutlets=[];
const black=0x10161a;
const lathe=(name,profile,steps=32)=>shape(name,new T.LatheGeometry(profile.map(p=>new T.Vector2(...p)),steps));

// These two emitters share the film clock, including when scrubbing backwards.
// Bending the display in 3D keeps the reflections and bezel in register off axis.
function emitters(group){
  const display=new T.PlaneGeometry(1,1,24,16),p=display.attributes.position;
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),y=p.getY(i);
    p.setXYZ(i,x*(1-.19*y*y),y*(1-.21*x*x),.024-.069*x*x-.063*y*y);
  }
  display.computeVertexNormals();
  shape('crtGlass',display);
  const flame=new T.ConeGeometry(.5,1,7,4,true);
  const vertices=flame.attributes.position;
  for(let i=0;i<vertices.count;i++){
    const q=vertices.getY(i)+.5,f=.8+.54*Math.sin(q*Math.PI);
    vertices.setXYZ(i,vertices.getX(i)*f+.18*q*q,q-.5,vertices.getZ(i)*f);
  }
  shape('jetFlame',flame);
  return new Batch(group,new T.ShaderMaterial({
    uniforms:mat.uniforms,vertexShader:mat.vertexShader,
    fragmentShader:scan+`
      varying vec4 pigment;
      varying vec3 P,N;
      varying vec2 U;
      varying float seed;
      uniform sampler2D grit;
      void main(){
        vec3 c;
        if(pigment.a==12.){
          vec2 st=U*2.-1.;
          float rim=1.-smoothstep(.84,1.02,max(abs(st.x)+.16*pow(st.y*st.y,3.),abs(st.y)+.18*pow(st.x*st.x,3.)));
          float roll=fract(.5*st.y+.21*time);
          vec2 q=U+vec2(.007*sin(time*19.+st.y*11.),0.);
          float v=texture2D(grit,vec2(q.x*.45,q.y*1.4+.021*time)).r;
          float snow=texture2D(grit,q*.63+vec2(floor(time*22.)*.153,0.)).g;
          float sync=.88+.14*sin(time*23.)+.17*sin(6.*time+.3)+.084*sin(time*77.);
          float signal=(.18+v*.63+snow*.18)*sync*(.87+.13*sin(q.y*334.))*(1.-.53*exp(-abs(roll-.7)*19.));
          c=vec3(.127,.591,1.29)*signal*rim;
          vec3 reflected=reflect(normalize(P-cameraPosition),normalize(N));
          float bar=1.-smoothstep(.014,.064,abs(reflected.y-.174-.035*reflected.x));
          c+=vec3(.165,.145,.092)*bar*(1.-smoothstep(.57,.82,U.x))+vec3(.012,.024,.034);
        }else{
          float heat=.94+.14*sin(seed+time*21.)+.1*sin(time*34.+seed*4.);
          float core=smoothstep(.0,.41,U.y)*(1.-smoothstep(.46,1.1,U.y));
          c=mix(vec3(.044,.143,.462),vec3(.19,.89,1.62),core)*heat;
        }
        gl_FragColor=vec4(reveal(c,vec3(.02,.09,.114)),1.);
      }`
  }));
}
// Tight occlusion at the feet of small props, inside the broader lamp shadow.
function counterShadows(a,group){
  const contact=new Batch(group,new T.ShaderMaterial({
    uniforms:mat.uniforms,transparent:true,depthWrite:false,vertexShader:mat.vertexShader,
    fragmentShader:scan+`
      varying vec2 U;
      varying float seed;
      void main(){
        float d=length(U*2.-1.);
        float alpha=(1.-smoothstep(.22,.98,d))*seed*smoothstep(-.08,.0,wipe);
        gl_FragColor=vec4(.009,.009,.006,alpha);
      }`
  }));
  const shadow=(x,z,w,d,gain=.65)=>contact.plane(...a.pt(x,1.0895,z),w,d,0x000000,0,[-Y,Y,0],gain);
  shadow(-1.53,-.162,.99,.78);
  shadow(-.218,-.1,.96,.73);
  shadow(.395,.052,.276,.225);
  shadow(.688,.015,.312,.273);
  shadow(-.815,.021,.208,.176);
  shadow(-.69,.124,.204,.171);
  shadow(-.603,-.01,.202,.156);
  for(const x of [1.414,1.973,2.552])shadow(x,-.038,.627,.568);
  contact.finish();
}
function television(a,lights,x){
  const cx=x+.47;
  for(const u of [-.29,.29])a.box(cx+u,1.101,-.122,.074,.028,.287,black);
  a.box(cx,1.373,-.251,.742,.524,.504,0x64391e,7);
  a.box(cx,1.373,.004,.712,.493,.047,0x242526);
  a.box(cx-.066,1.373,.032,.543,.429,.021,0x54504a,16);
  a.box(cx-.066,1.373,.046,.529,.414,.019,black);
  lights.add('crtGlass',...a.pt(cx-.066,1.373,.063),.51,.396,1,0xffffff,12,Y);
  a.box(cx+.276,1.374,.031,.12,.444,.016,0x101319);
  for(let j=0;j<2;j++){
    const u=cx+.277,h=1.51-j*.112;
    a.rod([u,h,.039],[u,h,.045],.084,0x858278,16,'round');
    a.rod([u,h,.045],[u,h,.074],.071,0x07080b,0,'round');
    a.rod([u,h,.074],[u,h,.076],.052,0x232120,0,'round');
    const angle=j?-.77:.49;
    a.rod([u,h,.078],[u+Math.sin(angle)*.029,h+Math.cos(angle)*.029,.078],.005,cream);
    for(let k=-3;k<=3;k++){
      const w=k*.48;
      a.rod([u+.046*Math.sin(w),h+.046*Math.cos(w),.041],[u+.051*Math.sin(w),h+.051*Math.cos(w),.041],.0028,tin);
    }
  }
  for(let k=0;k<9;k++)a.box(cx+.275,1.187+k*.012,.043,.094,.004,.011,0x46443d);
  a.box(cx+.264,1.318,.042,.061,.018,.015,black);
  a.box(cx+.312,1.318,.045,.009,.009,.01,0xf5210d,14,0,.87);
  a.box(cx+.028,1.642,-.24,.097,.023,.065,black);
  for(let s of [-1,1]){
    a.rod([cx+.027,1.645,-.24],[cx+.027+s*.165,1.823,-.278],.011,iron);
    a.rod([cx+.027+s*.165,1.823,-.278],[cx+.027+s*.318,1.988,-.313],.006,tin,16);
  }
}

function cooker(a,b,lights){
  const u=-.218,v=-.087;
  a.box(u,1.107,v,.67,.037,.55,black);
  a.box(u,1.148,v,.709,.076,.59,0x7f7660,16);
  a.box(u,1.183,v,.716,.012,.593,0x4f5350,16);
  a.box(u,1.145,.212,.686,.065,.012,0x343939);
  for(let j=0;j<8;j++)a.box(u-.289+.021*j,1.144,.22,.009,.035,.006,0x0c0b0a);
  a.rod([u+.135,1.145,.215],[u+.135,1.145,.223],.073,tin,16,'round');
  a.rod([u+.135,1.145,.223],[u+.135,1.145,.24],.063,black,0,'round');
  a.box(u+.135,1.145,.245,.018,.057,.013,0x2a2726,0,[0,0,-.55]);
  a.box(u+.147,1.164,.252,.009,.009,.003,cream);
  a.tube(u,1.192,v,.358,.021,.358,black);
  for(let j=0;j<35;j++){
    const t=j*2*Math.PI/35,rx=Math.cos(t),rz=Math.sin(t);
    if(j%7===0){
      a.rod([u+.164*rx,1.204,v+.164*rz],[u+.287*rx,1.204,v+.287*rz],.025,black);
      a.box(u+.272*rx,1.218,v+.272*rz,.036,.06,.021,black,0,-t);
      continue;
    }
    const h=.028+r()*.021;
    lights.add('jetFlame',...a.pt(u+.187*rx,1.201+h*.5,v+.187*rz),.025,h,.025,0xffffff,3,[.32*rx,0,.32*rz],r()*15);
  }
  lathe('stockPot',[[0,0],[.264,0],[.282,.004],[.292,.014],[.296,.031],[.296,.246],[.304,.255],[.306,.262],[.302,.267],[.297,.268],[.291,.264],[.287,.254],[.288,.03],[.278,.019],[0,.019]],48);
  b.add('stockPot',...a.pt(u,1.247,v),1,1,1,0xc4bfb3,16);
  b.add('round',...a.pt(u,1.495,v),.572,.004,.572,0x6a421e);
  for(const s of [-1,1]){
    const x=u+s*.294;
    for(const j of [-1,1]){
      a.box(x+s*.052,1.44,v+j*.068,.13,.023,.017,tin,16);
      a.box(x,1.44,v+j*.068,.023,.052,.031,0x9b8775,16);
    }
    a.rod([x+s*.115,1.44,v-.079],[x+s*.115,1.44,v+.079],.035,black,0,'round');
  }
  a.rod([-.225,1.495,-.141],[-.493,1.814,-.185],.021,tin,16);
  a.rod([-.473,1.79,-.18],[-.571,1.905,-.197],.031,wood,7);
  steamOutlets.push(a.pt(-.204,1.504,-.155));
}
function counter(a,b){
  // Enamel menu on two wire loops. Leave the prices clear of the bowl stack.
  const mx=.557,my=1.75,mv=-.285;
  a.box(mx,my,mv,.581,.774,.031,0x8c4024,7);
  a.plate(mx,my,mv+.017,.56,.749,0xab9673,4,0,20);
  for(const s of [-1,1]){
    const u=mx+s*.216;
    a.rod([u,2.104,mv+.024],[u+s*.027,2.95,-.259],.005,iron);
    a.rod([u,2.104,mv+.016],[u,2.104,mv+.027],.019,0x5d3b22,16);
  }
  for(let j=0;j<5;j++){
    const x=.393+r()*.009,y=1.089+j*.035;
    b.add('bowl',...a.pt(x,y,.058),1,1,1,j===1?0xe9dbc9:0xffedc9);
    for(const dy of [.058,.072]){
      const d=dy===.058?.208:.219;
      b.add('round',...a.pt(x,y+dy,.058),d,.004,d,j===1?0x903727:0x1b4e6a);
    }
  }
  lathe('soyBottle',[[0,0],[.04,0],[.048,.01],[.048,.132],[.045,.147],[.025,.164],[.021,.178],[.021,.198],[0,.198]],20);
  const paper=new T.CylinderGeometry(.049,.049,.09,15,1,true,-1.08,2.16);
  shape('sauceLabel',paper);
  for(let j=0;j<3;j++){
    const x=[-.812,-.69,-.597][j],v=[.021,.136,-.003][j],sy=[1.16,1,.87][j],yaw=Y+[-.14,.08,-.34][j];
    b.add('soyBottle',...a.pt(x,1.089,v),1,sy,1,[0x4e190a,0x2e1106,0x793116][j],16);
    b.add('sauceLabel',...a.pt(x,1.089+.081*sy,v),1,sy,1,0xc7a27d,4,yaw,[57,59,61][j]);
    a.tube(x,1.089+.198*sy,v,.052,.03,.052,j===1?cream:red);
    a.tube(x,1.089+.22*sy,v,.017,.03,.017,j===1?red:cream);
  }
  // Fold the dishcloth over the front of the counter with an uneven lower hem.
  const cloth=new T.PlaneGeometry(.206,.174,16,5),pos=cloth.attributes.position;
  for(let i=0;i<pos.count;i++){
    const x=pos.getX(i),y=pos.getY(i);
    pos.setXYZ(i,x,y+(y-.087)*(.04*Math.sin(x*71)+.57*x),.008*Math.sin(x*108+y*3)+.006*Math.sin(x*48));
  }
  cloth.computeVertexNormals();
  shape('dishcloth',cloth);
  a.box(.159,1.093,.159,.205,.012,.24,0xbfad88,9);
  b.add('dishcloth',...a.pt(.159,1.012,.277),1,1,1,0xbfad88,9,Y);
  a.tube(.688,1.184,.017,.167,.19,.167,0x922111);
  b.add('round',...a.pt(.688,1.279,.017),.172,.009,.172,0xc66020);
  b.add('round',...a.pt(.688,1.284,.017),.155,.006,.155,0x221509);
  for(let j=0;j<15;j++){
    const x=.641+r()*.087,z=-.013+r()*.06;
    a.rod([x,1.21,z],[x+r()*.072-.036,1.387+.069*r(),z+r()*.048-.024],.008,pick([cream,0xc99244,0xe6b86c]));
  }
}

function utensils(a,b){
  // The deeper shelf is for dishes. One pan, a wire strainer and a ladle
  // hang to the left so there is dark tile behind the steam.
  a.rod([-.963,2.164,-.748],[.963,2.164,-.748],.024,tin,16);
  shape('wireRim',new T.TorusGeometry(.127,.005,6,32));
  lathe('pan',[[0,0],[.096,0],[.115,.013],[.134,.05],[.136,.062],[.128,.063],[.106,.02],[0,.011]]);
  for(let i=0;i<3;i++){
    const x=[-.749,-.361,.196][i],y=[1.806,2.006,1.819][i],v=-.735;
    a.rod([x,2.176,-.775],[x,2.191,v+.02],.008,iron);
    a.rod([x,2.191,v+.02],[x,2.124,v+.018],.008,iron);
    a.rod([x,2.135,v+.017],[x,y+.043,v],i===0?.032:.015,i===0?0x442c19:tin,i===0?7:16);
    if(i===0)b.add('pan',...a.pt(x,y,v),1,1,1,0x1e2220,0,[Y-.09,Y+.22,0]);
    if(i===1){
      b.add('wireRim',...a.pt(x,y,v),.84,.84,.84,tin,16,Y);
      for(let j=-5;j<=5;j++){
        const d=j*.018,L=Math.sqrt(.106*.106-d*d);
        a.rod([x+d,y-L,v],[x+d,y+L,v],.0029,tin,16);
        a.rod([x-L,y+d,v],[x+L,y+d,v],.0029,tin,16);
      }
    }
    if(i===2)b.add('bowl',...a.pt(x,y,v),.63,.86,.63,0x959892,16,[Y,Y+.53,0]);
  }
}
function stack(a,x,y,v,n,w=.095){
  for(let j=0;j<n;j++){
    const h=.183+r()*.072,X=x+j*(w+.016),color=pick(labels);
    if(r()<.112)continue;
    const wide=r()>.59;
    if(wide){
      a.box(X,y+h/2,v,w,h,w,color,7);
      a.box(X,y+h-.012,v,w+.004,.012,w+.004,cream);
    }else{
      a.tube(X,y+h/2,v,w,h,w,pick([iron,0x5f2a0a,0x234b35]),16);
      a.tube(X,y+h+.029,v,w*.54,.059,w*.54,0x3a2516,16);
      a.tube(X,y+h+.061,v,w*.61,.017,w*.61,pick([red,tin]));
    }
    a.plate(X,y+h*.51,v+w*.51,w*.831,h*.591,0xffffff,18,0,48+Math.floor(r()*16));
  }
}
function teaShop(a,b){
  lathe('teaLid',[[0,0],[.219,0],[.223,.004],[.223,.016],[.21,.019],[.204,.034],[.168,.048],[.068,.058],[0,.058]]);
  shape('teaTag',new T.CylinderGeometry(.212,.212,.104,15,1,true,-.51,1.02));
  for(let j=0;j<3;j++){
    const u=[1.414,1.973,2.552][j],v=[-.052,-.079,-.026][j];
    const h=[.377,.412,.35][j],lid=1.089+h,metal=[0xb79253,0xa27a3c,0xd2b381][j];
    b.add('round',...a.pt(u,1.089+h/2,v),.421,h,.421,metal,16);
    for(const y of [1.117,lid-.026])b.add('round',...a.pt(u,y,v),.431,.011,.431,0xcdab70,16);
    b.add('teaLid',...a.pt(u,lid,v),1,1,1,metal,16);
    b.add('round',...a.pt(u,lid+.065,v),.045,.034,.045,black);
    b.add('round',...a.pt(u,lid+.083,v),.077,.024,.077,0x241713);
    b.add('teaTag',...a.pt(u,1.089+h*.63,v),1,1,1,0x90805e,4,Y-[.31,.49,.59][j],32+j);
    a.rod([u,1.186,v+.201],[u,1.186,v+.34],.031,tin,16);
    a.rod([u,1.186,v+.198],[u,1.186,v+.225],.064,0xb3955b,16,'round');
    a.tube(u,1.17,v+.316,.037,.088,.037,tin,16);
    a.box(u,1.225,v+.316,.105,.021,.017,red,0,[.2,-.5+j*.48,0]);
  }
  for(let j=0;j<3;j++){
    b.add('bowl',...a.pt(1.697,1.089+.028*j,.14),.77,.91,.77,cream);
    b.add('round',...a.pt(1.697,1.154+.028*j,.14),.168,.005,.168,0x125644);
  }
  b.add('bowl',...a.pt(2.254,1.089,.119),.75,.92,.75,0xeee1ca);
}
export function shops(group){
  r=random(90723);steamOutlets.length=0;
  const b=new Batch(group,mat),lights=emitters(group);
  shape('bowl',new T.LatheGeometry([[0,0],[.055,0],[.055,.009],[.074,.018],[.107,.067],[.109,.078],[.105,.08],[.096,.067],[.071,.031],[.05,.025],[0,.025]].map(p=>new T.Vector2(...p)),24));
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
    const shutter=[.553,.24,.781][i];
    const mount=[.22,.44,.17][i],H=[.46,.578,.406][i];
    a.box(x,2.667,mount/2,1.976,H+.06,mount,iron);
    a.plate(x,2.667,mount+.004,1.884,H,0xffffff,4,0,12+i);
    for(const s of [-1,1]){
      const u=x+s*.816;
      a.box(u,2.919,mount*.48,.036,.18,mount+.022,0x613b22,16);
      a.box(x+s*.965,2.667,mount+.006,.018,H+.04,.019,tin,16);
      a.rod([u,2.91,-.043],[u,2.667-H*.5,mount-.025],.019,iron);
      a.box(u,2.349,.09,.037,.078,.225,0x5f503d,16);
    }
    a.box(x,2.45-shutter/2,.024,1.902,shutter,.081,0x958777,5);
    a.box(x,2.45-shutter,.024,1.9,.04,.104,tin);
    a.box(x,2.34,.188,1.756,.023,.242,iron);
    for(let s of [-1,1])a.box(x+s*.8,2.293,.221,.089,.109,.118,tin);
    a.rod([x-.8,2.304,.234],[x+.8,2.304,.234],.041,i?0xffbc67:0xb8e4d5,3);
    const h=i===1?2.415:2.28;
    a.box(x,h+.026,-1.24,1.41,.045,.127,0x5b564a);
    a.rod([x-.65,h-.012,-1.24],[x+.65,h-.012,-1.24],.039,i===1?0xffbc66:0xffc379,3);
    for(const s of [-1,1])a.rod([x+s*.573,h+.04,-1.24],[x+s*.573,2.95,-1.24],.014,iron);
    a.box(x,.553,-.14,1.865,.955,.69,[0x643427,0xb99469,0x214d4d][i],i===1?6:7);
    a.box(x,1.053,-.14,1.901,.07,.78,i===1?tin:wood,i===1?16:7);
    for(let v of [-.59,.24])a.box(x,1.009,v,1.91,.055,.039,iron);
    for(let j=0;j<5;j++){
      const y=.61+.346*j;
      a.box(x,y,-2.094,1.85,.035,.431,wood,7);
      if(!i||i===1&&j<2)stack(a,x-.78,y+.019,-1.956,13,.108);
      else if(i===1){
        for(let k=0;k<6;k++){
          const count=1+Math.floor(r()*6),dx=x-.714+k*.283+r()*.058-.029;
          if(r()<.18)continue;
          for(let h=0;h<count;h++)
            b.add('bowl',...a.pt(dx+r()*.009,y+.018+h*.037,-1.976),1,1,1,h===2&&k%2?0x517184:cream);
        }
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
      utensils(a,b);
      cooker(a,b,lights);
      counter(a,b);
    }else if(i===0){
      for(let u of [-.889,.088])a.box(x+u,1.385,-.178,.044,.58,.043,wood);
      for(let j=0;j<5;j++){
        const u=x-.782+j*.174,v=.256+r()*.024,top=1.873-r()*.106;
        a.rod([u,top+.051,v],[u,1.94,.058],.007,iron);
        for(let k=0;k<(j===3?1:2);k++){
          const y=top-k*.182,turn=[0,0,(r()-.5)*.138];
          a.box(u,y,v,.143,.181,.036,pick(labels),9,turn);
          a.plate(u,y,v+.02,.138,.171,0xffffff,18,turn,48+[4,5,2,0,3,6,1,2,5,4][2*j+k]);
          a.box(u,y+.087,v,.15,.013,.039,tin,16,turn);
        }
      }
      for(let j=0;j<2;j++){
        a.box(x-.409,1.372+.296*j,-.037,.952,.022,.51,tin);
        stack(a,x-.811,1.085+.296*j,.088,8,.081);
      }
      television(a,lights,x);
    }else{
      teaShop(a,b);
    }
  }
  for(let i=0;i<2;i++){
    let x=1.4+i*.807;
    b.add('round',...a.pt(x,.472,.59),.378,.096,.378,red);
    for(let j of [-.114,.114])for(let k of [-.114,.114])a.rod([x+j*1.3,.013,.59+k*1.3],[x+j,.44,.59+k],.038,tin);
  }
  a.rod([-3,3.217,.296],[3,3.217,.296],.066,iron);
  for(let i=0;i<9;i++){
    const x=-2.86+i*.713;
    a.rod([x,2.95,.095],[x,3.217,.296],.042,0x8c4a32);
    a.box(x,3.46,.153,.652,.384,.264,pick([0x736655,0xb9ac91,0x6a7d72]),5);
    a.plate(x-.091,3.46,.294,.361,.361,0x516162,8);
  }
  b.finish();lights.finish();counterShadows(a,group);
}

