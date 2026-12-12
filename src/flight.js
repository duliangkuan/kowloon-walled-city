import * as T from 'three';
import {Batch,Y,group,shape,mix,ease} from './base.js';
import {mat} from './material.js';

// Local axes: +Z is the nose, +Y is up. Dimensions in metres.
const {sin,cos,PI}=Math;
const metal=0xb5c1c5,paint=0xe4e4da,seam=0x536267,steel=0x82929a;
const sides=[-1,1];
const body=[
  [-20,.095,1.55],[-19.8,.25,1.51],[-19,.445,1.39],[-17,.846,1.06],
  [-15,1.246,.729],[-12,1.77,.24],[-10,2,.03],[-9,2.04,0],[12,2.04,0],
  [13.65,1.956,-.008],[14.4,1.899,-.047],[15.12,1.771,-.139],
  [15.58,1.661,-.225],[16.03,1.498,-.305],[16.53,1.284,-.38],
  [17.04,1.013,-.448],[17.42,.805,-.509],[17.72,.588,-.534],
  [17.9,.356,-.555],[18.006,.168,-.56],[18.03,.001,-.56]
];
function lathe(name,profile,segments=40){
  const g=new T.LatheGeometry(profile.map(([z,r])=>new T.Vector2(r,z)),segments);
  g.rotateX(Y);g.rotateZ(PI);
  if(profile[0].length>2){
    const pos=g.attributes.position;
    for(let i=0;i<pos.count;i++)pos.setY(i,pos.getY(i)+profile[i%profile.length][2]);
    g.computeVertexNormals();
  }
  shape(name,g);
}
function section(z){
  const i=body.findIndex(p=>p[0]>=z),a=body[i-1],b=body[i],u=(z-a[0])/(b[0]-a[0]);
  return [mix(a[1],b[1],u),mix(a[2],b[2],u)];
}
// Parametric panels follow the underlying hull. Combine patches of one finish.
function panels(b){
  const sets=new Map();
  function grid(col,n,m,point,reverse=false,k=15,gain=0){
    const key=[col,k,gain].join('/');
    if(!sets.has(key))sets.set(key,{col,k,gain,vertices:[],indices:[],uv:[]});
    const {vertices,indices,uv}=sets.get(key);
    const start=vertices.length/3;
    for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){
      vertices.push(...point(i/n,j/m));uv.push(i/n,j/m);
      if(i===n||j===m)continue;
      const a=start+j*(n+1)+i,d=a+n+1;
      if(reverse)indices.push(a,d,a+1,a+1,d,d+1);
      else indices.push(a,a+1,d,a+1,d+1,d);
    }
  }
  return {grid,finish(){
    for(const [key,{col,k,gain,vertices,indices,uv}] of sets){
      const g=new T.BufferGeometry();
      g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
      g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
      g.setIndex(indices);g.computeVertexNormals();
      shape('jet'+key,g);b.add('jet'+key,0,0,0,1,1,1,col,k,0,gain);
    }
  }};
}
function fuselage(b,grid){
  lathe('hull',body,64);
  b.add('hull',0,0,0,1,1,1,paint,15);
  // Bake the asymmetric fairing dimensions into the mesh, preserving smooth normals.
  shape('fairing',new T.SphereGeometry(.5,24,16).scale(1.636,1.399,10.8));
  // Each windshield spans two loft sections, with a metal post between panes.
  const panes=[[17.555,.022,16.36,.016],[17.06,.922,15.994,.604],
    [16.185,1.245,15.56,.836],[15.089,1.349,14.855,1.007]];
  const onHull=(z,a,offset=.013)=>{
    const [r,y]=section(z);return [(r+offset)*sin(a),y+(r+offset)*cos(a),z];
  };
  // Skin joins follow the circular cross sections, including the upswept tail.
  const skinLine=0xadbbb9;
  for(let z of [-16.2,-13.5,-11.18,-8.8,-6.37,-3.55,3.22,5.11,8.59,10.76,13.48,16.54]){
    grid(skinLine,1,40,(u,v)=>onHull(z+.013*u,(.408+1.184*v)*PI,.007));
  }
  for(let a of [2.066,2.897,3.386,4.217]){
    for(let i=2;i<=13;i++){
      grid(skinLine,1,1,(u,v)=>onHull(mix(body[i-1][0],body[i][0],u),a+.006*v,.006));
    }
  }
  for(let s of sides){
    for(let j=0;j<3;j++){
      const panel=(u,v,d)=>{
        const [a,p,c,q]=panes[j].map((x,i)=>mix(x,panes[j+1][i],u));
        return onHull(mix(a,c,v),s*mix(p,q,v),d);
      };
      grid(seam,12,7,(u,v)=>panel(u,v,.013),s<0);
      grid(0x0c1b26,12,6,(u,v)=>panel(.036+.922*u,.044+.91*v,.023),s<0,14,.81);
      grid(0x41636d,12,2,(u,v)=>panel(.042+.91*u,.711+.22*v,.029),s<0,14,.68);
      b.rod(panel(.14,.09,.048),panel(.82,.145,.046),.021,0x0e1c25);
    }
    // Window bezels, low warm cabin lights, doors and belly access panels.
    for(let i=0;i<31;i++){
      const z=11.42-.681*i,lit=sin(i*3.1+cos(i*4.7)+s);
      b.add('port',2.013*s,.337,z,.097,.392,.279,seam,0,[0,0,s*.167]);
      b.add('port',2.036*s,.34,z,.075,.319,.207,0xffd5a2,14,[0,0,s*.167],lit<-.79?.11:.67+.24*lit);
    }
    for(let z of [12.67,-10.1]){
      for(let i of sides){
        const a=.999+(i+1)*.492;
        b.rod(onHull(z-.445,s*a),onHull(z+.445,s*a),.025,seam,0,'box');
        for(let j=0;j<10;j++){
          const p=t=>onHull(z+i*.445,s*(.999+t*.0984));
          b.rod(p(j),p(j+1),.025,seam,0,'box');
        }
      }
      const [x,y]=onHull(z,s*1.393);
      b.add('port',x,y,z,.077,.19,.171,0x112d3a,0,[0,0,.17*s]);
    }
    const band=(a,z)=>onHull(z,s*a,.012);
    for(const [z,w] of [[6.91,1.9],[-7.42,1.66]]){
      for(let i of sides){
        const p=t=>band(2.17+t*.069,z+i*w/2);
        for(let j=0;j<8;j++)b.rod(p(j),p(j+1),.019,steel,0,'box');
        const a=i<0?2.17:2.722;
        b.rod(band(a,z-w/2),band(a,z+w/2),.019,steel,0,'box');
      }
    }
    b.add('fairing',s*1.48,-1.154,-.7,1,1,1,0xc7cece,15);
    for(let z of [9.14,4.18,-5.97,-8.48]){
      const hatch=(u,v,r)=>onHull(z+u*.62,PI+s*(.312+v*.074),r);
      grid(skinLine,1,4,(u,v)=>hatch(u-.5,v-.5,.009),s<0);
      grid(0xcdd2d0,1,4,(u,v)=>hatch((u-.5)*.93,(v-.5)*.83,.013),s<0);
      for(let i=0;i<3;i++)b.rod(hatch(.11*i+.076,-.29,.021),hatch(.11*i+.076,.29,.021),.019,steel,0,'box');
    }
    const probe=onHull(15.03,s*1.981);
    b.rod(probe,[probe[0]+s*.155,probe[1]-.082,15.486],.051,steel,15);
    for(let j=0;j<4;j++)b.box(s*(.819+j*.094),-1.878+j*.049,1.441,.053,.072,.69,seam,0,[0,0,s*.456]);
    b.add('port',s*.41,-1.837,13.952,.404,.247,.354,seam,0);
    b.add('port',s*.41,-1.87,14,.235,.193,.245,0xffe3b4,14,0,2.96);
  }
  b.add('round',0,1.55,-20,.209,.103,.209,0x14202a,0,[Y,0,0]);
  b.add('port',0,1.63,-20.15,.094,.094,.13,0xe7efe9,14,0,.94);
  for(let s of sides){
    b.tube(0,s*2.039,-.32,.278,.057,.278,steel,15);
    b.add('port',0,s*2.11,-.32,.2,.141,.2,0xff1807,14,0,.76);
  }
  for(let z of [7.98,-7.99]){
    b.box(0,-2.057,z,.17,.056,.512,steel,15);
    b.box(0,-2.169,z-.05,.052,.207,.225,metal,15,[.38,0,0]);
  }
}
function wings(b,grid){
  // Work in span / chord coordinates so sweep and dihedral remain independent.
  shape('flapTrack',new T.SphereGeometry(.5,12,10).scale(.279,.345,2.65));
  for(let s of sides){
    for(let tail of [false,true]){
      const point=(x,q,face=0,flaps=false)=>{
        const leading=tail?-11.81-.824*x:4.896-.5555*x;
        const trailing=tail?-16.1-.362*x:-3.7-.205*Math.max(0,x-5.3);
        const chord=leading-trailing;
        const y=tail?.91+.117*x:-.512+.069*x;
        const camber=.082*Math.sqrt(q)*(1-q)*chord;
        const depth=(.105+.21*(1-q))*Math.sqrt(4*q*(1-q))*Math.min(1,chord*.22);
        const sag=flaps?chord*Math.max(0,q-.736)*.47:0;
        return [x*s,y+camber+face*depth-sag,mix(leading,trailing,q)];
      };
      const spans=tail?[1,6.32]:[1.16,3.73,5.3,8.5,11.55,14.7,17.6];
      const bands=[[0,.085,metal],[.085,.103,seam],[.103,.733,0xbec7c9],[.733,.759,seam],[.759,1,0xcdd2d0]];
      for(let i=0;i<spans.length-1;i++){
        const a=spans[i],b=spans[i+1],flaps=!tail&&i<5;
        for(let face of sides)for(let [l,r,col] of bands){
          grid(col,2,l===0?7:l===.103?8:3,(u,v)=>point(mix(a,b,u),mix(l,r,v),face,flaps),s*face<0);
        }
        if(i===spans.length-2)grid(seam,14,1,(u,v)=>point(b,u,2*v-1),s<0);
        if(flaps&&i===4)grid(seam,5,1,(u,v)=>point(b,.736+.264*u,2*v-1,true),s<0);
      }
      if(tail)continue;
      for(let x of [3.73,5.3,8.5,11.55,14.7]){
        const p=point(x,.823,-1,true);
        b.add('flapTrack',p[0],p[1]-.046,p[2]-.34,1,1,1,0x95a4ac,15,[-.206,0,0]);
        b.rod(point(x,.102,-1),point(x,.733,-1),.023,seam,0,'box');
      }
    }
    b.add('ball',s*2.42,-.617,3.384,.619,.4,.93,seam,0);
    b.add('ball',s*2.426,-.697,3.56,.37,.27,.587,0xfff2d5,14,0,3.42);
    b.add('port',s*17.595,.716,-5.29,.184,.143,.371,s<0?0x11ff82:0xff1208,14,0,1.96);
    b.add('port',s*17.603,.715,-5.8,.136,.123,.247,0xf0f5fa,14,0,.73);
    b.rod([17.6*s,.589,-5.986],[17.6*s,1.146,-6.042],.085,metal,15,'box');
  }
  const fin=new T.Shape([[-19,1.24],[-18.63,7.17],[-16.98,7.17],[-11.44,2.26],[-9.63,1.53]].map(p=>new T.Vector2(...p)));
  const g=new T.ExtrudeGeometry(fin,{depth:.186,bevelThickness:.075,bevelSize:.07,bevelSegments:3});
  shape('fin',g);
  b.add('fin',.093,0,0,1,1,1,0x447883,15,-Y);
  for(let s of sides)b.rod([.169*s,1.65,-17.32],[.169*s,7.13,-18.012],.038,seam,0,'box');
}

function engines(b,root){
  // The flared inlet curls back into a recessed fan. No cylinder cap over the blades.
  lathe('nacelle',[[.84,1.066],[1.39,1.194],[2.49,1.297],[3.64,1.347],[4.72,1.282],[5,1.234]]);
  lathe('inlet',[[4.89,1.256],[5.065,1.233],[5.147,1.188],[5.159,1.131],[5.11,1.074],[5.017,1.057]]);
  lathe('intake',[[5.031,1.062],[4.93,1.054],[4.63,1.024],[4.398,1.034]]);
  lathe('exhaust',[[-.396,.281],[.383,.603],[.977,.749],[1.11,.751]]);
  lathe('spinner',[[0,.212],[.138,.203],[.262,.161],[.357,.074],[.383,.003]],24);
  const blade=new T.Shape([[.134,-.024],[.48,-.021],[.87,.041],[1.018,.13],[1.018,.254],[.73,.141],[.417,.08],[.134,.021]].map(p=>new T.Vector2(...p)));
  shape('blade',new T.ShapeGeometry(blade));
  const fans=[];
  for(let s of sides){
    const x=6*s,y=-1.794;
    b.box(x,-.511,1.343,.384,1.067,3.18,steel,15);
    b.add('ball',x,-.398,1.147,.634,1.028,4.219,metal,15,[.151,0,0]);
    b.add('nacelle',x,y,0,1,1,1,0xc1cbce,15);
    b.add('inlet',x,y,0,1,1,1,0xf6f3e9,15);
    b.add('intake',x,y,0,1,1,1,0x142129,14,0,.58);
    b.add('exhaust',x,y,0,1,1,1,0x535f66,0);
    b.add('round',x,y,.885,2.188,.067,2.188,0x0a1419,0,[Y,0,0]);
    b.add('round',x,y,4.376,2.119,.07,2.119,0x070e15,14,[Y,0,0],.58);
    for(let [z,d] of [[1.512,2.439],[2.54,2.617],[4.424,2.619]]){
      b.add('round',x,y,z,d,.029,d,seam,0,[Y,0,0]);
    }
    b.box(x,y-1.325,3.301,.146,.053,1.326,seam,0);
    const rotor=group(root),rot=new Batch(rotor,mat);
    rotor.position.set(x,y,4.455);fans.push(rotor);
    for(let i=0;i<22;i++)rot.add('blade',0,0,0,1,1,1,0x354349,14,[0,0,i*PI/11],.46);
    rot.add('spinner',0,0,0,1,1,1,0x637078,0);
    for(let j=0;j<15;j++){
      const point=i=>[sin(i*.386)*(.021+i*.0086),cos(i*.386)*(.021+i*.0086),.389-.000445*i*i];
      rot.rod(point(j),point(j+1),.018,0xd6d7bf,14,'box',.56);
    }
    rot.finish();
  }
  return fans;
}
function gear(b){
  // One nose strut, two main struts. Round shoulders, two grooves and recessed hubs.
  lathe('tyre',[[-.166,.219],[-.184,.359],[-.169,.458],[-.121,.529],
    [-.065,.542],[-.054,.531],[-.043,.542],[.043,.542],[.054,.531],
    [.065,.542],[.121,.529],[.169,.458],[.184,.359],[.166,.219]],32);
  for(const s of [-1,0,1]){
    const main=!!s,x=2.662*s,z=main?-2.68:12.1,y=main?-3.579:-3.723;
    const scale=main?1:.728,top=main?-.626:-1.884;
    const height=top-y,offset=main?.249:.184;
    const strut=(a,bottom,d,c)=>b.tube(x,y+(a+bottom)/2,z,d*scale,bottom-a,d*scale,c,15);
    strut(0,height,.161,0xd5d6d5);strut(.581,height,.26,steel);
    for(let a of [.14,.49,.641,1.042,height-.184])strut(a,a+.091,.318,seam);
    b.rod([x,y+.867,z],[x*.56,top-.09,z-1.226],.137*scale,metal,15);
    b.rod([x,y+.867,z],[x*1.236,top-.029,z+.867],.097*scale,seam,15);
    for(let j of sides){
      b.rod([x+j*.077,y+.166,z],[x+j*.112,y+.616,z+.284],.057*scale,seam,15,'box');
      b.rod([x+j*.112,y+.616,z+.284],[x+j*.077,y+.937,z],.063*scale,metal,15,'box');
      const X=x+j*offset;
      b.add('tyre',X,y,z,scale,scale,scale,0x0c151b,0,Y);
      for(let [dist,d,w,c] of [[0,.483,.365,steel],[.182,.365,.028,seam],[.205,.186,.081,metal]]){
        b.add('round',X+j*dist*scale,y,z,d*scale,w*scale,d*scale,c,15,[0,0,Y]);
      }
      for(let i=0;i<8;i++){
        const a=PI*i/4;
        b.tube(X+j*.206*scale,y+.139*cos(a)*scale,z+.139*sin(a)*scale,.052*scale,.031*scale,.052*scale,0x111a20,0,[0,0,Y]);
      }
    }
    b.add('round',x,y,z,.191,.966*scale,.191,seam,15,[0,0,Y]);
    if(main){
      b.box(x,-.867,z+.512,1.452,.173,2.776,0x1f2c30,0);
      b.box(x+s*.365,-1.477,z+.198,.087,1.572,1.156,metal,15,[0,0,-s*.178]);
      b.rod([x,y+1.447,z],[x*.37,-1.509,z+.04],.146,steel,15);
      for(let j=0;j<4;j++){
        const h=-1.114-j*.294;
        b.box(x+s*(.413+(h+1.477)*Math.tan(.178)),h,z+.193,.052,.044,1.108,seam,0);
      }
    }else{
      b.box(0,-2.024,z+.126,.787,.088,1.746,0x152127,0);
      for(let j of sides)b.box(j*.425,-2.32,z+.298,.059,.627,1.334,paint,15,[0,0,j*.156]);
    }
  }
}
export function aircraft(scene){
  const root=group(scene),b=new Batch(root,mat),skin=panels(b);
  shape('port',new T.SphereGeometry(.5,10,6));
  fuselage(b,skin.grid);wings(b,skin.grid);gear(b);
  const fans=engines(b,root);
  skin.finish();b.finish();
  const far=root.clone();scene.add(far);
  const farFans=fans.map(f=>far.children[root.children.indexOf(f)]);
  return {root,far,move(t){
    root.visible=t>=8&&t<14;
    root.position.set(1.4+(t-11.58)*9,46.38-(t-11.5)*1.1,26+(t-11.58)*56);
    const bank=.116-.154*ease(8.46,11.22,t)+.024*ease(11.25,12.22,t);
    root.rotation.set(-.028+.0035*sin(t*2.44),.159,bank+.004*cos(4.11*t));
    far.visible=t>=48;
    far.position.set(-72+(t-48)*42,99-(t-48)*5.1,124+(t-48)*22.45);
    far.rotation.set(-.026,1.08,.088-.119*ease(48,51.92,t));
    for(let i=0;i<2;i++){
      const spin=t*(55.39+i*.311)+i*1.04;
      fans[i].rotation.z=spin;farFans[i].rotation.z=spin;
    }
  }};
}
