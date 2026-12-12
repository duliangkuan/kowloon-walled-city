import * as T from 'three';
import {Y,random,facade,shape,Batch} from './base.js';
import {mat} from './material.js';
const white=0xb9b4a0,steel=0x465153;
const pick=(r,items)=>items[Math.floor(r()*items.length)];
const warmGlass=[0xa66839,0x77523a,0xb08049,0x915b39,0x54838b,0x6d8493,0x8a734e];
const slate=[0x3b4948,0x506566,0x64645e,0x6f6250,0x6b7b77];
function housing(b){
  const r=random(40228);
  // Stair cores flank groups of flats. A separate service side faces away
  // from the city, with open kitchens, covered balconies and drain stacks.
  const sites=[[-78,-96,8,.033,49],[-5,-98,10,-.065,65],[71,-93,9,.071,53],[125,-49,9,-Y,41],[129,7,8,-Y-.073,43],[125,68,8,-Y,52]];
  sites.forEach(([x,z,n,angle,L],site)=>{
    const a=facade(b,x,z,angle),floor=2.78;
    const render=[0x8b8370,0x977563,0x848c81,0x73827c,0x8c806c,0x7f827a][site];
    const trim=[0x6f7a73,0x796753,0x738788,0x90786d,0x776d59,0x63695b][site];
    const cut=[[0,.39,1],[0,.27,.74,1],[0,.57,1],[0,.35,1],[0,.48,1],[0,.35,.67,1]][site];
    for(let section=0;section<cut.length-1;section++){
      const start=(cut[section]-.5)*L,w=(cut[section+1]-cut[section])*L,X=start+w*.5;
      const levels=n+(site%2===0&&section===0?1:site===1&&section===2?-1:0),h=levels*floor;
      const dz=section===0?(site===1?.93:.47):section===1?-.19:.53;
      const back=dz-5.5,front=dz+5.5;
      const core=section===0?X+w*.21:X-w*(.14+.18*r()),y0=h+.18;
      a.box(X,h*.5,dz,w-.035,h,11,render,1);
      a.box(X,h+.075,dz,w+.16,.18,11.24,pick(r,slate),1);
      for(const end of [-1,1]){
        a.box(X,h+.411,dz+end*5.48,w+.1,.54,.16,trim,1);
        a.box(X+end*(w*.5-.06),h+.394,dz,.18,.52,10.93,trim,1);
      }
      const count=Math.round(w/(site%2===0?3.1:2.82)),bay=w/count;
      const occupied=[];
      for(let j=0;j<count;j++){
        const u=start+(j+.5)*bay,drain=j%3===1,tier=r()<.45;
        const balcony=r()<.59,clr=pick(r,[trim,trim,0x697169,0x777468,0x887b6a]);
        // On the northernmost slab the neighbouring terrace is close to
        // the west corner, so the stepped kitchen return sits at the east.
        const endWing=n!==8&&section===0&&(site===1?j>=count*.57:j<count*.43);
        const wingTop=Math.floor(levels*.76);
        if(endWing){
          // A short stepped return on the end of the slab, inside the lot.
          const H=wingTop*floor;
          a.box(u,H*.5,back-1.59,bay-.025,H,3.22,trim,1);
          a.box(u,H+.118,back-1.59,bay+.025,.25,3.41,0x4e5a55,1);
          if(j===0||j+1>=count*.43)a.box(u,H+.51,back-2.12,1.52,.56,1.08,0x637474,5);
        }
        for(let f=0;f<levels;f++){
          const y=f*floor,z0=back-(endWing&&f<wingTop?3.22:0);
          for(let side of [-1,1]){
            const away=side===-1,v=away?z0:front;
            const on=r()<(away?.19:.226);
            const color=on?pick(r,warmGlass):pick(r,[0x152427,0x151e1c,0x1a2527,0x273332]);
            a.plate(u,y+1.55,v+.04*side,bay*(tier?.67:.51),away?1.34:1.54,color,2,away?Math.PI:0,r());
          }
          if(!f){
            if(j%4===0){
              a.box(u,1.25,z0-.087,bay*.87,2.5,.31,0x334242,5);
              a.box(u,2.57,z0-.772,bay*1.04,.141,1.62,clr,0,[-.11,0,0]);
            }
            continue;
          }
          if(balcony){
            const depth=tier?1.02:.69;
            a.box(u,y+.097,z0-depth*.47,bay,.18,depth+.13,clr,1);
            a.box(u,y+.526,z0-depth,bay-.04,.66,.12,clr,1);
            if(r()<.24)a.box(u+.21,y+1.01,z0-depth-.09,1.12,.49,.08,pick(r,slate),7);
          }else if(r()<.43)a.box(u,y+2.37,z0-.279,bay*.86,.087,.74,pick(r,slate),0,[-.17,0,0]);
          if(r()<.28)a.box(u+bay*.34,y+1.194,z0-.29,.675,.57,.66,0x969084,8);
          if(tier&&r()<.38)a.box(u-bay*.3,y+1,front+.18,.64,.48,.53,0x7d8780,8);
        }
        if(drain){
          const base=endWing?wingTop*floor:0;
          a.box(u-bay*.493,(h+base)*.5,back-.103,.133,h-base,.21,steel);
        }
      }
      // Open corridors are recessed behind unevenly spaced stair enclosures.
      for(let f=1;f<levels;f++){
        a.box(X,f*floor+.29,front+.55,w,.58,.239,trim,1);
        a.box(X,f*floor+.051,front+.28,w,.142,.65,0x555e56);
      }
      const depth=2.8+r()*.84;
      a.box(core,h*.5+.78,front-.578,3.32,h+1.56,depth,trim,1);
      for(let f=0;f<levels;f++)a.plate(core,1.74+f*floor,front-.55+depth*.5,1.83,.786,f%3===0?0xa9986a:0x20302f,2,0,r());
      const liftW=4.13+r()*2.51;
      a.box(core,y0+1.23,dz+.914,liftW,2.53,4.6,trim,1);
      a.box(core,y0+2.58,dz+.914,liftW+.59,.18,5.02,0x707b73,1);
      a.box(core,y0+1.57,dz-1.43,2.06,.62,.22,0x263332,5);
      const baseX=core<X?X+w*.238:X-w*.247;
      a.box(baseX,y0+.14,dz-1.4,5.12,.32,3.17,0x494e47,1);
      if((section+site)%3){
        for(const s of [-1,1]){
          const tx=baseX+s*1.174,th=1.54+r()*.64;
          a.tube(tx,y0+.3+th/2,dz-1.44,2.08,th,2.08,0x565c56,5);
          a.tube(tx,y0+.32+th,dz-1.44,2.21,.116,2.21,0x7c8982);
        }
      }else a.box(baseX,y0+1.12,dz-1.26,4.63,1.66,2.76,0x695e51,5);
      a.box((baseX+core)/2,y0+.239,dz-1.46,Math.abs(baseX-core),.16,.195,0x938974);
      for(let i=0;i<Math.floor(w/5);i++){
        const u=start+1.54+r()*(w-3.1),v=dz-3.55-r()*.78;
        if(occupied.some(m=>Math.abs(m-u)<2.4))continue;
        occupied.push(u);
        a.box(u,y0+.36,v,1.01+r(),.77,.925,pick(r,slate),5);
        if(r()<.64){
          const hh=2.26+r()*2.7;
          a.box(u,y0+hh*.5,v,.075,hh,.08,steel);
          a.box(u,y0+hh,v,1.76,.067,.077,0x91928b,0,r()*.87);
        }
      }
      if(section===0||section===cut.length-2){
        const end=section===0?-1:1;
        for(let f=0;f<levels;f++){
          a.plate(X+end*(w*.5+.02),f*floor+1.56,dz-.3,1.56,1.08,r()<.13?pick(r,warmGlass):0x172b2a,2,end*Y, r());
        }
        a.box(X+end*(w*.5+.11),h*.5,dz+1.4,.27,h,.42,trim,1);
      }
    }
  });
}

// The low-rise street grid has already been batched. Read its actual
// footprints, so small roof extensions do not repeat or float above a roof.
function lowRise(b){
  const r=random(21019),m=new T.Matrix4();
  for(const mesh of b.group.children){
    if(!mesh.isInstancedMesh)continue;
    const ink=mesh.geometry.getAttribute('ink');
    if(!ink)continue;
    const occupied=[],targets=[];
    for(let i=0;i<mesh.count;i++){
      const k=ink.getW(i);
      if(k!==21&&k!==1&&k!==5)continue;
      mesh.getMatrixAt(i,m);
      const e=m.elements,x=e[12],z=e[14],y=e[13],w=e[0],d=e[10],h=e[5];
      if(Math.abs(e[2])>.001||w<=0||d<=0||Math.hypot(x,z)>330)continue;
      if(k===21){
        if((z<-108||z>121)&&x>-246&&x<121||x<-145&&Math.abs(z)<157)targets.push({x,z,w,d,h});
      }else if(h>.5)occupied.push({x,z,w,d,y});
    }
    for(const {x,z,w,d,h} of targets){
      const side=z<0?-1:1;
      const a=facade(b,x,z,side<0?Math.PI:0),col=pick(r,slate);
      const total=2+Math.floor(3*r());
      for(let j=0;j<total;j++){
        const u=(r()-.5)*(w-4.1),v=(r()-.5)*(d-3.4);
        const W=1.5+r()*2.51,D=1.21+r()*1.9;
        const [X,,Z]=a.pt(u,h,v);
        if(occupied.some(o=>o.y>h&&Math.abs(o.x-X)<(W+o.w)*.5+.08&&Math.abs(o.z-Z)<(D+o.d)*.5+.08))continue;
        const H=.65+1.78*r();
        occupied.push({x:X,z:Z,w:W,d:D,y:h+H*.5});
        a.box(u,h+H*.5,v,W,H,D,pick(r,slate),5);
        a.box(u,h+H+.053,v,W+.24,.118,D+.218,0x697775);
        if(r()<.38){
          a.box(u,h+H+1.55,v,.066,3.24,.065,0x404d4c);
          a.box(u,h+H+3.18,v,2.12,.08,.08,steel,0,.2+r()*.83);
        }
      }
      const sign=r()<.49?1:-1;
      a.box(sign*(w*.5-.073),h+.167,0,.171,.35,d,col,1);
      a.box(0,h+.06,d*.33,w*.7,.115,.143,0x909385);
      if(r()<.43){
        const len=w*(.38+r()*.48);
        a.box(sign*(w-len)*.4,2.41,d*.5+.788,len,.153,1.63,pick(r,[0x4e6058,0x814d38,0x776c56,0x31585e]),0,[.134,0,0]);
      }
      if(h>3){
        const wide=w*(.33+r()*.36),v=d*.5+.353;
        for(let f=1;f<h/3;f++){
          a.box(-sign*w*.152,f*3+.094,v,wide,.183,1.03,col,1);
          if(r()<.56)a.box(-sign*w*.152,f*3+.44,v+.48,wide,.62,.132,0x636962,1);
          if(r()<.55)a.box(sign*w*.35,f*3+.8,v-.18,.84,.53,.58,0x87918a,8);
        }
        a.box(sign*w*.423,h*.5,d*.5+.13,.114,h,.23,steel);
      }
    }
  }
}

// Each strip is a closed swept solid. Shared sections eliminate holes and
// overlapping coplanar rectangles where the sinuous walk turns sharply.
function walks(b){
  const tracks=[[],[]],ribbons=[[],[],[]];
  for(let i=0;i<150;i++){
    const u=.76*i-56.3,v=10*Math.sin(u/15)+4*Math.cos(u/7);
    tracks[0].push([v-122,1-u]);tracks[1].push([u-71,92+v]);
    if(i%15===0)for(const [x,z] of [[v-122+2.32,1-u],[u-71,92+v+2.32]]){
      b.tube(x,2.17,z,.142,4.34,.14,steel);
      b.box(x,4.29,z,.494,.33,.494,0xffc684,14,0,2.2);
      b.box(x,4.516,z,.614,.116,.614,0x354440);
      b.box(x,.331,z,.298,.67,.298,0x5c6056,1);
    }
  }
  const curve=(p,steps)=>new T.CatmullRomCurve3(p.map(([x,z])=>new T.Vector3(x,0,z))).getSpacedPoints(steps).map(q=>[q.x,q.z]);
  const [west,south]=tracks;
  west.reverse();
  const route=[
    ...curve([[-106,-72],[-117,-70],[-130,-64],west[0]],19).slice(0,-1),
    ...west,
    ...curve([west.at(-1),[-117.9,63.7],[-125.9,71],[-131.7,80],[-132.9,90],[-130.6,95.4],south[0]],24).slice(1,-1),
    ...south,
    ...curve([south.at(-1),[-8.43,79.2],[-3.2,77.45],[3.75,79.4],[9.41,77.63],[14.84,74.08]],18).slice(1)
  ];
  function strip(points,width,top,drains){
    const runs=points.map(([x,z],j)=>{
      const p=points[Math.max(j-1,0)],q=points[Math.min(j+1,points.length-1)];
      const angle=Math.atan2(q[1]-p[1],q[0]-p[0]);
      const nx=-Math.sin(angle),nz=Math.cos(angle);
      const at=(v,y)=>[x+nx*v,y,z+nz*v];
      if(j>1&&j<points.length-1&&j%5===0)b.box(x,top+.002,z,.049,.008,2*width,0x485354,24,-angle);
      if(drains&&j%19===8){
        const [X,,Z]=at(-width-.19,top);
        b.box(X,top+.024,Z,.95,.046,.37,0x252b27,0,-angle);
        for(let k=-3;k<4;k++)b.box(X+.125*k*nz,top+.057,Z-.125*k*nx,.048,.031,.38,steel,0,-angle);
      }
      return at;
    });
    function solid(lo,hi,h,dest){
      const quad=(a,b,c,d)=>dest.push(...a,...b,...c,...a,...c,...d);
      let previous;
      runs.forEach((at,j)=>{
        const cross=[at(hi,h),at(lo,h),at(lo,-.056),at(hi,-.056)];
        if(previous)for(let i=0;i<4;i++){
          const m=(i+1)%4;
          quad(previous[i],cross[i],cross[m],previous[m]);
        }
        if(!j)quad(...cross);
        if(j===runs.length-1)quad(...cross.reverse());
        previous=cross;
      });
    }
    solid(-width,width,top,ribbons[0]);
    solid(width,width+.156,top+.044,ribbons[1]);
    if(drains)solid(-width-.34,-width,top-.036,ribbons[2]);
    solid(-width-(drains?.49:.16),-width-(drains?.34:0),top+.047,ribbons[1]);
  }
  strip(route,1.246,.131,true);
  for(const controls of [
    [[-93,77.65],[-92.1,74.3],[-93.2,69.49]],
    [[-60,99.28],[-63.29,105.7],[-69.44,112.2],[-71.31,119.7]],
    [[-125.6,9.2],[-117.1,11.8],[-112.1,11.67],[-102.04,10.48]],
    [[-6.7,78.17],[-4,75.27],[-3.6,69.02]],
    [[4.59,79.1],[4.04,89.73],[3.42,102.6],[9.01,107.41],[20.38,108.07],[62.34,108.07],[73.03,100.91],[73.6,80.81],[70.4,70.54]]
  ])strip(curve(controls,controls.length*5),.906,.113,false);
  for(let i=0;i<3;i++){
    const verts=ribbons[i],geo=new T.BufferGeometry(),uv=[];
    for(let j=0;j<verts.length;j+=18)uv.push(0,0,1,0,1,1,0,0,1,1,0,1);
    geo.setAttribute('position',new T.Float32BufferAttribute(verts,3));
    geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
    geo.computeVertexNormals();shape('walk'+i,geo);
    b.add('walk'+i,0,0,0,1,1,1,[0x79746a,0x8a897c,0x292d27][i],i===1?1:24);
  }
  // Railings follow the outside of two bends, leaving breaks at the crossings.
  for(const [start,end] of [[45,64],[119,141],[179,195],[218,233],[290,310]]){
    let prev;
    for(let i=start;i<=end;i+=2){
      const [x,z]=route[i],p=route[i+1],yaw=Math.atan2(p[1]-z,p[0]-x);
      const X=x+Math.sin(yaw)*1.644,Z=z-Math.cos(yaw)*1.644;
      b.box(X,.573,Z,.096,1.111,.096,steel);
      if(prev)for(const y of [.552,1.106])b.rod([prev[0],y,prev[1]],[X,y,Z],.064,0x6c7368,0,'box');
      prev=[X,Z];
    }
  }
}

function patchShape(name,sides,r,bulge){
  const geo=new T.CylinderGeometry(.5,.59,1,sides,1,false);
  const pos=geo.attributes.position,irregular=Array.from({length:sides},()=>1+bulge*(r()-.5));
  for(let i=0;i<pos.count;i++){
    const x=pos.getX(i),z=pos.getZ(i);
    const k=(sides+Math.round(Math.atan2(x,z)*sides/(Math.PI*2)))%sides;
    pos.setXYZ(i,x*irregular[k],pos.getY(i),z*irregular[k]);
  }
  geo.computeVertexNormals();
  shape(name,geo);
}
function earth(b){
  const r=random(6244);
  patchShape('wash',13,r,.72);patchShape('earthwork',9,r,.48);
  // Shallow overlapping deposits, darker soil at the edge of standing water.
  // Keep most of the site as bare ground, with the same low park footprint.
  b.box(-74,.001,92,121,.018,50,0x4c4639,17);
  b.box(-122,-.001,1,41,.019,130,0x544c3c,17);
  b.box(-122,-.005,66.51,41,.02,5.022,0x464134,17);
  b.box(-138.48,-.008,94.7,8.09,.022,45.43,0x494337,17);
  b.box(45,-.002,92,117.1,.015,50,0x3d4038,17);
  b.box(38,.013,89,67,.042,34.7,0x535748,17);
  for(const [cx,cz,xRange,zRange,count] of [[-73,93,113,43,47],[-122,1,32,121,41],[37,111,94,8,12],[87.2,90,22,32,11]]){
    for(let i=0;i<count;i++){
      let x=cx+(r()-.5)*xRange,z=cz+(r()-.5)*zRange;
      const yaw=r()*.93-.47+(xRange<zRange?Y:0),w=2.25+(r()**2)*10.5,d=w*(.24+r()*.48);
      const top=.018+r()*.012,soil=pick(r,[0x675844,0x534738,0x37372d,0x454235,0x574937]);
      b.add('wash',x,(top-.022)*.5,z,w,top+.022,d,soil,17,yaw);
      if(r()<.39){
        b.add('wash',x,.018,z,w*.744,.046,d*.61,0x272c28,17,yaw);
        b.add('wash',x,.021,z,w*.698,.068,d*.54,pick(r,[0x465b5c,0x425352,0x3b4748,0x566262]),24,yaw);
      }
    }
  }
  // Paired wheel impressions bend into the construction yards.
  for(const controls of [
    [[-13,70],[-14.6,74.3],[-23,79],[-37,84.8],[-53,83.92],[-58.11,81.46]],
    [[-138,-49],[-128.38,-40],[-126,-34],[-130,-19.33],[-129,-12.14]],
    [[98,72],[99.6,85],[99.48,93.33],[96.49,102.88],[88.21,106.9]]
  ]){
    const curve=new T.CatmullRomCurve3(controls.map(([x,z])=>new T.Vector3(x,0,z)));
    const pairs=curve.getSpacedPoints(23);
    for(let i=1;i<pairs.length;i++){
      const p=pairs[i-1],q=pairs[i],yaw=Math.atan2(p.z-q.z,q.x-p.x);
      const a=facade(b,(p.x+q.x)*.5,(p.z+q.z)*.5,yaw);
      for(const sign of [-1,1])a.box(0,.047+i*.00027,sign*.81,q.distanceTo(p)+.122,.024,.22+r()*.13,0x32352e,24);
    }
  }
}

function grove(b){
  const r=random(28455);
  const geo=new T.IcosahedronGeometry(1,0),p=geo.attributes.position;
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),y=p.getY(i),z=p.getZ(i),warp=1+.19*Math.sin(x*7+z*11+y*14);
    p.setXYZ(i,x*warp,y*(.92+.1*z),z*warp);
  }
  geo.computeVertexNormals();shape('canopy',geo);
  // Wind-bent trees of different ages. Keep larger trees on the street
  // edges, with gaps at the workshop access and the north-west entrance.
  function tree(x,z,scale){
    const tall=r()<.25;
    const H=scale*(tall?4.1:2.97),R=scale*(tall?1.37:2.26);
    const dx=(r()-.5)*R*.52,dz=(r()-.5)*R*.44;
    const shades=pick(r,[[0x32442e,0x455536,0x536440],[0x343c29,0x4e5031,0x656441],[0x233e34,0x2c5241,0x426044]]);
    const root=[x,0,z],knee=[x+dx,.67*H,z+dz],crown=[x+dx*1.34,H,z+dz*1.09];
    b.add('earthwork',x,.022,z,R*1.57,.077,R*1.28,0x292e23,17,r()*6.28);
    b.rod(root,knee,.263*scale,0x493d2c,7,'box');b.rod(knee,crown,.182*scale,0x554637,7,'box');
    const count=4+Math.floor(r()*4);
    const a0=r()*6.28;
    for(let j=0;j<count;j++){
      const az=a0+2.4*j,spread=R*(.44+r()*.51),height=H*(.854+r()*.28);
      const tip=[crown[0]+spread*Math.cos(az),height,crown[2]+spread*Math.sin(az)];
      if(j%2===0)b.rod(knee,tip,.102*scale,0x5e513d,7,'box');
      const rad=R*(.49+r()*.35);
      b.add('canopy',...tip,rad,.43*rad+H*(.093+r()*.172),rad*(.78+r()*.54),shades[height<H?0:1],1,[r()*.54,az,r()-.5]);
    }
    b.add('canopy',crown[0],H*1.21,crown[2],R*.77,H*(tall?.46:.28),R*.81,shades[2],1,[.24,a0,.19]);
  }
  for(const [x,z,n,radius,scale] of [
    [-104.1,-58,2,2.15,1.19],[-104.5,-37.1,3,3.2,.81],[-103.3,-15.4,2,3.63,.98],
    [-103.4,3.3,2,2.13,.81],[-103.7,26.2,4,4.77,1.04],[-102.8,43,2,3.33,1.17],[-100.5,59,3,5.68,.95],
    [-141,-57.51,2,3.84,1.28],[-139.5,-26.12,4,6.48,1.16],[-140.5,-8.4,1,2.61,1.23],
    [-141.1,11.1,3,4.16,.93],[-141.2,47.2,3,5.65,.94],[-139,76.3,2,3.92,1.06],
    [-118,111.2,3,5.32,.97],[-79.4,113.1,2,3.66,1.06],[-12.87,108.34,2,4.09,.87],
    [6.48,99.78,1,.2,.86],[69.5,98.7,2,1.44,.74],[94,112,3,2.36,1.05]
  ]){
    const isWest=x<-99&&z<77;
    for(let j=0;j<n;j++){
      const u=(j-.5*(n-1))*radius*.82,v=(r()-.5)*2.37;
      tree(x+(isWest?v:u),z+(isWest?u:v),scale*(.72+r()*.66));
    }
  }
}

function works(b){
  const r=random(8721);
  const sheet=[0x566264,0x5c5e50,0x665543,0x4a5554,0x6d7775,0x754937];
  function hoarding(x1,z1,x2,z2,height){
    const L=Math.hypot(x2-x1,z2-z1),count=Math.ceil(L/2.47),w=L/count;
    const a=facade(b,x1,z1,Math.atan2(z1-z2,x2-x1));
    for(let i=0;i<=count;i++){
      const h=height*(.86+r()*.173),u=i*w;
      a.box(u,height*.514,0,.113,height*1.097,.13,steel);
      if(i===count)break;
      a.box(u+w*.5,h*.5,0,w-.021,h,.072,pick(r,sheet),5);
      a.box(u+w*.5,h-.045,.015,w,.072,.12,0x999480);
      if(i%3===1)a.box(u+w*.5,h*.68,.059,.66,.241,.046,0xcfa254,0);
      if(i%2===0)a.rod([u,h*.74,0],[u,.04,-.695],.083,0x5a4738,7,'box');
    }
  }
  function hut(x,z,angle,w,d,h){
    const a=facade(b,x,z,angle),tone=pick(r,sheet);
    a.box(0,h*.5,0,w,h,d,tone,5);
    a.box(0,h+.089,.338,w+.49,.177,d+1.22,pick(r,slate),0,[.092,0,0]);
    const count=Math.ceil(w/1.28);
    for(let j=0;j<=count;j++)a.box(-w*.5+j*w/count,h+.186,.338,.059,.061,d+1.22,0x81877a,0,[.092,0,0]);
    a.box(-w*.267,h*.414,d*.5+.058,1.19,h*.84,.14,0x273334,5);
    a.box(w*.198,h*.626,d*.5+.062,w*.352,h*.338,.159,0x243231);
    for(const sign of [-1,1])a.box(sign*w*.461,h*.46,d*.5+.781,.081,h*.931,.084,steel);
    for(let j=0;j<3;j++)a.box(w*.163+.64*j,.39,d*.5+.82,.575,.74,.616,0x715d42,7);
    a.box(0,.052,0,w+.71,.13,d+1.47,0x44504a,1);
  }
  function pipes(x,z,angle){
    const a=facade(b,x,z,angle);
    for(let side of [-1,1])a.box(1.43*side,.148,0,.36,.273,2.1,0x624936,7);
    for(let i=0;i<5;i++){
      const z=i<3?(i-1)*.62:(i-3.5)*.62,y=i<3?.557:1.059;
      const len=4.16+r()*.846;
      a.tube(0,y,z,.588,len,.588,0x8c8874,1,[0,0,Y]);
      for(let s of [-1,1])a.tube(s*len*.5,y,z,.442,.041,.442,0x192626,0,[0,0,Y]);
    }
  }
  for(const [x,z,w,d,h] of [
    [-68.3,77.48,8.2,3.73,1.09],[-58.92,78.53,4.91,3.22,.74],[-34.61,89.2,8.06,3.69,1.01],
    [-29.42,88.33,4.43,4.17,.738],[-122.7,-32.12,4.51,6.39,1.21],[-124.33,-35.44,4.29,4.37,.71],
    [-110.7,55.94,4.43,5.63,.67],[83.14,102.06,6.62,3.41,.76],[78.03,102.69,3.84,2.41,.61]
  ]){
    for(let j=0;j<3;j++){
      const H=h*(1-j*.279);
      b.add('earthwork',x+.53*j,H*.442,z-.223*j,w*(.62-.093*j),H,d*(.61-.12*j),pick(r,[0x65553e,0x735635,0x65614f]),17,r()*.71);
    }
    for(let i=0;i<8;i++)b.box(x+(r()-.5)*w,.092,z+(r()-.5)*d,.23+r()*.34,.31,.28,0x6e695b,1,[.56*r(),6*r(),.39*r()]);
  }
  hoarding(-81.4,74.5,-79.7,80,1.62);
  hoarding(-79.7,80,-64.2,81.3,1.61);
  hoarding(-52.5,92.7,-31,93.42,1.23);
  hoarding(-31,93.42,-24.8,89.17,1.23);
  hoarding(-132.2,-41.47,-136.77,-18.31,1.48);
  hoarding(-136.77,-18.31,-131.31,-10.58,1.46);
  hoarding(-129.65,-9.66,-124.8,-8.33,1.52);
  hoarding(77.1,73.31,77.1,89.13,1.63);
  hoarding(95.45,81.12,95.45,100.06,1.75);
  hoarding(95.45,100.06,89.41,100.06,1.72);
  hut(-76.17,73.14,.04,6.17,3.22,2.32);
  hut(-57.57,73.34,-.14,4.77,2.73,2.37);
  hut(-51.11,73.52,.076,5.93,3.16,2.26);
  hut(-130.24,-15.11,Y-.21,6.42,3.67,2.59);
  hut(81.86,110.78,Math.PI+.128,7.13,3.27,2.61);
  pipes(-43.16,88.86,-.159);pipes(-37.36,88.46,-.138);pipes(-131.07,-29.14,Y-.075);
  // Survey stakes, reinforcing rods and stacked formwork at the unfinished slab.
  for(let j=0;j<11;j++){
    const u=79.24+j*1.38;
    b.box(u,.089,86,.065,.044,23.7,steel);
    for(const z of [74.39,97.56])b.box(u,.486,z,.078,.932,.077,0x785139);
  }
  for(let j=0;j<17;j++)b.box(86,.115,74.86+j*1.39,15.72,.053,.057,steel);
  for(let j=0;j<7;j++)b.box(81+r()*.52,.17+j*.115,91+r()*.34,1.75,.106,4.15,0x876a46,7,.088+r()*.07);
  const pile=facade(b,90.55,78.27,-.24);
  for(let j=0;j<3;j++)for(let k=0;k<4;k++)pile.box(j*.924,.251+k*.421,0,.83,.379,1.47,0x898670,1);
  for(const [x,z] of [[-94.2,71.13],[-91.85,71.2],[-7.07,71.5],[-.64,71.5],[4.32,73.62],[7.17,73.68],[68.42,72.92],[72.17,72.9],[76,91.19],[76,93.6],[-105.1,9.07],[-105.2,12.27]]){
    b.box(x,.536,z,.19,1.07,.19,0x8b4e2d);
    b.box(x,.849,z,.208,.133,.208,0xe3c683);
    b.box(x,.163,z,.39,.34,.39,0x787567,1);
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
    for(let s of [-1,1]){
      a.rod([side*L/2,1.98,2*s],[side*(L/2+.86),1.69,2*s],.099,white,0,'box');
      a.rod([side*(L/2+.86),1.69,2*s],[side*(L/2+.86),.08,2*s],.099,white,0,'box');
    }
    a.plate(side*(L/2+.83),.91,0,4,1.65,0x949f98,11,-side*Y);
    stripe(side*(L/2-3.9),0,.316,.319);
    for(let j=0;j<15;j++){
      const t=(j-7)*Math.PI/15;
      a.box(side*(L/2-5)-side*1.95*Math.cos(t),.115,1.95*Math.sin(t),.123,.015,.435,white,24,side*t);
    }
    for(let j=-W/2;j<W/2+.2;j+=2)a.tube(side*(L/2+1),1.72,j,.052,3.45,.052,steel);
    a.plate(side*(L/2+1),1.7,0,W,3.4,steel,11,-side*Y);
    for(const [lo,hi] of [[-L/2-1,-24.1],[-21.51,21.51],[24.1,L/2+1]]){
      const z=side*(W/2+1),count=Math.ceil((hi-lo)/2.51);
      for(let j=0;j<=count;j++)a.box(lo+j*(hi-lo)/count,1.1,z,.077,2.2,.077,steel);
      a.box((lo+hi)*.5,2.12,z,hi-lo,.08,.08,steel);
      a.box((lo+hi)*.5,.15,z,hi-lo,.26,.21,0x76786a,1);
      a.plate((lo+hi)*.5,1.17,z,hi-lo,1.91,steel,11,side>0?0:Math.PI);
    }
  }
  for(let j=0;j<40;j++){
    let angle=Math.PI*j/20;
    a.box(4*Math.cos(angle),.113,4*Math.sin(angle),.137,.014,.671,white,24,-angle);
  }
}
function pitchEdge(b){
  for(let side of [-1,1]){
    const a=facade(b,38+side*13.4,105.02,0);
    for(let i=0;i<3;i++){
      a.box(0,.124+i*.138,i*.629,15.411,.25+i*.276,.634,0x707366,1);
      a.box(0,.249+i*.276,i*.629-.243,15.419,.077,.124,0x989282);
    }
    for(let x of [-7.29,-3.7,3.7,7.29]){
      a.box(x,.89,1.59,.087,1.78,.087,steel);
      a.rod([x,1.75,1.59],[x,.85,-.39],.079,steel,0,'box');
    }
    a.box(0,1.75,1.59,14.71,.082,.074,steel);
    const c=facade(b,38+side*11.6,72.44,0);
    for(let x of [-3.17,0,3.17]){
      c.box(x,1.27,-.65,.116,2.54,.131,steel);
      c.rod([x,2.04,-.65],[x,2.55,.4],.082,steel,0,'box');
    }
    c.box(0,2.58,0,6.89,.157,1.74,0x617571,0,[-.08,0,0]);
    c.box(0,.516,.09,6.21,.139,.54,0x9f8155,7);
    for(let x of [-2.77,-.9,.9,2.77])c.box(x,.224,.09,.157,.47,.514,0x525146);
  }
  for(let x of [13.11,17.42,58.68,62.78])b.box(x,.537,73.42,.111,1.074,.11,0xaba06e);
}

function park(b,buildings){
  const r=random(6244);
  earth(b);walks(b);grove(b);works(b);
  pitch(facade(b,38,89,0),56,28);pitchEdge(b);
  for(let x=-87;x<=94;x+=13){
    if(x===-48||x===30)continue;
    b.tube(x,2.78,67,.11,5.56,.11,steel);
    b.box(x,5.52,67,.756,.15,.312,0xffb174,14,0,2.27);
    b.box(x,5.68,67,.76,.16,.351,steel);
  }
  // Park boundary, construction fencing, works shelters and the second (unfinished) court.
  for(let i=-94;i<88;i+=2.05){
    b.box(i,.093,69.8,2.02,.196,.32,0x858477,1);
    if(i< -90.8||i> -13.5&&i<12||i>68&&i<73.41)continue;
    b.tube(i,.49,69.82,.062,.87,.062,steel);
    for(let h of [.39,.9])b.box(i+1,h,69.82,2.05,.037,.046,steel);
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
  const b=new Batch(group,mat);
  lowRise(b);housing(b);park(b,buildings);hills(b);b.finish();
}
