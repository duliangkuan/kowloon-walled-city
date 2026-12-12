import * as T from 'three';
import {common} from './material.js';
import {V} from './base.js';

// Project the moving landing light onto actual roof geometry. A static depth map
// under the shop canopy resolves the occlusion of shelves, ledges and utensils.
function projector(resolution,angle,near,far){
  const camera=new T.PerspectiveCamera(angle,1,near,far);
  const target=new T.WebGLRenderTarget(resolution,resolution,{
    depthTexture:new T.DepthTexture(resolution,resolution,T.UnsignedIntType)
  });
  const matrix=new T.Matrix4();
  camera.up.set(0,0,-1);
  return {camera,target,matrix}
}
export function shadowPass(renderer,scene,jet,store,high){
  const depth=new T.MeshDepthMaterial({side:T.DoubleSide});
  const aircraft=projector(high?1536:640,93,.48,44);
  const cook=projector(high?1280:768,138,.06,6.3);
  common.airMap={value:aircraft.target.depthTexture};
  common.airProj={value:aircraft.matrix};
  common.shopMap={value:cook.target.depthTexture};
  common.shopProj={value:cook.matrix};
  function draw(light,position,aim){
    const {camera,target,matrix}=light;
    camera.position.copy(position);camera.lookAt(aim);camera.updateMatrixWorld();
    matrix.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);
    renderer.setRenderTarget(target);renderer.render(scene,camera);
  }
  store.traverse(mesh=>mesh.layers.enable(1));cook.camera.layers.set(1);
  scene.overrideMaterial=depth;
  draw(cook,V(-3.54,2.19,-12.35),V(-3.24,1.08,-12.35));
  scene.overrideMaterial=null;
  renderer.setRenderTarget(null);
  return t=>{
    if(t<8||t>=14)return;
    const pos=jet.root.position.clone().add(V(.76,-1.96,4.91));
    scene.overrideMaterial=depth;
    const hide=[];
    scene.traverse(m=>{
      if(m.visible&&(m.material?.transparent||m===jet.root||m.material?.depthWrite===false)){m.visible=false;hide.push(m)}
    });
    draw(aircraft,pos,pos.clone().add(V(2.12,-7.4,12.62)));
    for(const m of hide)m.visible=true;
    scene.overrideMaterial=null;
    renderer.setRenderTarget(null);
  }
}
