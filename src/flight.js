import * as T from 'three';
import {Batch,Y,group,shape} from './base.js';
import {mat} from './material.js';
export function aircraft(scene){
  const root=group(scene),b=new Batch(root,mat);
  // Lathed body with an upswept tail, local nose along +Z.
  const profile=[[-20,.02],[-19, .48],[-16,1.03],[-12,1.73],[-9,2.04],[12,2.04],[14,1.91],[15.3,1.72],[16.6,1.27],[17.45,.81],[18,.2],[18.02,.01]];
  const g=new T.LatheGeometry(profile.map(([z,r])=>new T.Vector2(r,z)),48);
  g.rotateX(Y);
  const attr=g.attributes.position;
  for(let j=0;j<attr.count;j++){
    const z=attr.getZ(j);
    attr.setY(j,attr.getY(j)+Math.max(0,-z-10)*.155-Math.max(0,z-14)*.145);
  }
  g.computeVertexNormals();shape('body',g);
  b.add('body',0,0,0,1,1,1,0xe5e0ce);
  function foil(name,pts,thickness,col,rot,pos){
    const shape2d=new T.Shape(pts.map(p=>new T.Vector2(...p)));
    const f=new T.ExtrudeGeometry(shape2d,{depth:thickness,bevelEnabled:true,bevelSize:.056,bevelThickness:.08,bevelSegments:2});
    shape(name,f);
    b.add(name,...pos,1,1,1,col,0,rot);
  }
  foil('rudder',[[-19,1],[-18,7],[-16.4,7],[-10,1]],.26,0x427e85,-Y,[.13,0,0]);
  for(let s of [-1,1]){
    foil('wing'+s,[[.9*s,3.8],[17.6*s,-4.9],[17.6*s,-6.2],[6*s,-3.7],[.9*s,-3.7]],.28,0xbfc6c6,[Y,0,s*.065],[0,-.48,0]);
    foil('tail'+s,[[s,-13],[6.3*s,-17],[6.3*s,-18.3],[s,-16.5]],.19,0xcedada,[Y,0,s*.1],[0,1,0]);
    b.box(6*s,-.91,2,.45,1.42,2.7,0x566977);
    b.add('round',6*s,-1.8,3,2.72,4,2.72,0xb9c3c7,0,[Y,0,0]);
    b.add('round',6*s,-1.8,5,2.68,.26,2.68,0xe5dfcf,0,[Y,0,0]);
    b.add('round',6*s,-1.8,5.14,2.32,.04,2.32,0x0d171c,0,[Y,0,0]);
    b.add('ball',6*s,-1.8,5.21,.57,.57,.57,0x91a0a6);
    b.add('round',6*s,-1.8,.79,2.12,.8,2.12,0x2b3e43,0,[Y,0,0]);
    for(let i=0;i<30;i++)b.add('ball',2*s,.33,12-i*.72,.12,.41,.28,0xffd398,2);
    for(let i=0;i<3;i++)b.box((.36+i*.56)*s,.61,16.04-i*i*.238,.68,.56,.1,0x142125,0,[-.66,s*(.2+i*.46),0]);
    for(let [x,y,z,r] of [[s*2.62,-3.65,-3,1.15],[s*.23,-3.54,12.1,.79]]){
      b.tube(x,y+1.65,z,.21,3.3,.21,0xa0a8a7);
      for(let o of [-.23,.23])b.add('round',x+o,y,z,r,.37,r,0x141c21,0,[0,0,Y]);
    }
  }
  b.finish();
  const far=root.clone();scene.add(far);far.rotation.y=1.08;
  return {root,far,move(t){
    root.visible=t>=7.9&&t<14.1;
    root.position.set(-1.05+(t-11.5)*1.2,46-(t-11.5)*1.1,26+(t-11.58)*56);
    root.rotation.set(-.028,.021,.021);
    far.visible=t>=47.9;
    far.position.set(-173+(t-48)*42,105-(t-48)*5.1,120+(t-48)*22.45);
  }}
}
