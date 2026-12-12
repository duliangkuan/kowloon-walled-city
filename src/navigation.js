import * as T from 'three';
import {V} from './base.js';
import {direction} from './timeline.js';
// Use the actual instance bounds, not just the footprints. Ignore low curbs and overhead cables.
export function obstructions(props,...roots){
  const m=new T.Matrix4(),aabb=new T.Box3();
  for(const root of roots){
    root.updateMatrixWorld(true);
    root.traverse(mesh=>{
      if(!mesh.isInstancedMesh)return;
      const g=mesh.geometry;
      g.computeBoundingBox();
      for(let i=0;i<mesh.count;i++){
        mesh.getMatrixAt(i,m);
        aabb.copy(g.boundingBox).applyMatrix4(m.premultiply(mesh.matrixWorld));
        const {min:p,max:q}=aabb;
        if(p.y>1.852||q.y<.137||p.x>8||q.x< -8)continue;
        props.push([p.x,q.x,p.z,q.z]);
      }
    })
  }
}
export function validate(world,portrait,scene,jet){
  let minimum=Infinity,tightTime=0,intersections=0;
  const near=[],m=new T.Matrix4(),bounds=new T.Box3();
  scene.updateMatrixWorld(true);
  scene.traverse(mesh=>{
    if(!mesh.isInstancedMesh||mesh.material.transparent||mesh.parent===jet.root||mesh.parent===jet.far)return;
    const g=mesh.geometry;
    if(!g.boundingBox)g.computeBoundingBox();
    for(let j=0;j<mesh.count;j++){
      mesh.getMatrixAt(j,m);
      if(Math.abs(m.elements[12])>17||Math.abs(m.elements[14])>60)continue;
      bounds.copy(g.boundingBox).applyMatrix4(m.premultiply(mesh.matrixWorld));
      if(bounds.max.x< -2||bounds.min.x>1.38||bounds.max.z< -16||bounds.min.z>46)continue;
      near.push([bounds.min.x,bounds.max.x,bounds.min.y,bounds.max.y,bounds.min.z,bounds.max.z]);
    }
  });
  const cam=new T.PerspectiveCamera(50,portrait?9/16:16/9,.032,1100),hits=[];
  for(let i=0;i<=3120;i++){
    direction(cam,i/60,portrait);
    const {x,y,z}=cam.position;
    if(i>=480&&i<2880){
      for(let j=0;j<near.length;j++){
        const v=near[j];
        if(y<v[2]-2||y>v[3]+2||z<v[4]-2||z>v[5]+2)continue;
        const dist=Math.hypot(Math.max(0,v[0]-x,x-v[1]),Math.max(0,v[2]-y,y-v[3]),Math.max(0,v[4]-z,z-v[5]));
        if(dist<minimum){minimum=dist;tightTime=i/60}
        if(dist<.08)intersections++;
      }
    }
    if(y<2.1&&!world.allowed(x,z)||world.buildings.some(l=>y<l.h+.08&&x>=l.x1-.08&&x<=l.x2+.08&&z>=l.z1-.08&&z<=l.z2+.08))hits.push(i);
  }
  return {minimum,tightTime,intersections,hits:hits.length,first:hits[0],last:hits.at(-1),interior:world.allowed(0,8),counter:world.allowed(-3.34,-12),courtyard:world.allowed(14,0)}
}
// Bounds for the surrounding residential blocks and street furniture. The field
// is built once and is only used in interactive orbit mode.
export function districtHeights(district){
  const limit=580, map=new Float32Array(limit**2),m=new T.Matrix4(),bounds=new T.Box3();
  district.updateMatrixWorld(true);
  const cell=x=>Math.floor((x+limit)/2);
  district.traverse(mesh=>{
    if(!mesh.isInstancedMesh||mesh.material.transparent)return;
    const g=mesh.geometry;
    if(!g.boundingBox)g.computeBoundingBox();
    for(let i=0;i<mesh.count;i++){
      mesh.getMatrixAt(i,m);bounds.copy(g.boundingBox).applyMatrix4(m.premultiply(mesh.matrixWorld));
      const {min:p,max:q}=bounds;
      if(q.y<1.27)continue;
      const l=Math.max(cell(p.x-.29),0),h=Math.min(cell(q.x+.29),limit-1);
      const f=Math.max(cell(p.z-.29),0),g2=Math.min(cell(q.z+.29),limit-1);
      for(let z=f;z<=g2;z++)for(let x=l;x<=h;x++){
        const index=z*limit+x;map[index]=Math.max(map[index],q.y+.544);
      }
    }
  });
  return p=>map[cell(p.z)*limit+cell(p.x)]||0;
}
const tmp=V();
// Keep the free camera above the roofs or beyond the perimeter when orbiting.
export function orbitLimit(camera,orbit,height){
  const p=camera.position;
  orbit.target.clamp(V(-91,0,-62),V(91,42,62));
  if(p.y<46&&Math.abs(p.x)<104&&Math.abs(p.z)<69){
    tmp.subVectors(p,orbit.target).normalize();
    const distances=[104,46,69].map((h,i)=>{
      const k=tmp.getComponent(i);
      return Math.abs(k)<1e-6||i===1&&k<0?Infinity:(Math.sign(k)*h-orbit.target.getComponent(i))/k
    });
    const d=Math.min(...distances);
    if(isFinite(d))p.copy(orbit.target).addScaledVector(tmp,d+.21)
  }
  p.y=Math.max(1.6,p.y,height(p));camera.lookAt(orbit.target)
}
