import {clamp,mix,ease} from './base.js';
const {sin,cos,PI}=Math;
export function direction(camera,t,portrait){
  const p=portrait;
  const aim=(x,y,z,X,H,Z,fov,roll=0)=>{
    camera.position.set(x,y,z);camera.lookAt(X,H,Z);camera.rotateZ(roll);
    camera.fov=fov;camera.updateProjectionMatrix()
  };
  const tilt=(x,y,z,pitch,yaw,fov,roll=0)=>aim(x,y,z,x+sin(yaw)*cos(pitch),y+sin(pitch),z-cos(yaw)*cos(pitch),fov,roll);
  if(t<8){
    let u=t/8;
    return aim(-122+55*u,102-38*u,202-67*u,3,14+5*u,0,43);
  }
  if(t<14){
    let u=(t-8)/6,track=ease(10.35,11.68,t)-ease(11.68,13.45,t);
    return tilt(-.17+.3*sin(4*u),39.37+.26*sin(5*u),42-25*u,-.048+.73*track-.41*ease(12.9,14,t),-.055+.08*u,68+6*track,.022*sin(u*7));
  }
  if(t<20){
    const u=(t-14)/6,q=ease(14.7,20,t);
    return tilt(.18*sin(u*6.28),39.4-37.86*q,12+4.85*(1-ease(13.8,15.68,t)),-.43-1.02*ease(14,15.64,t)+1.47*ease(17.28,20,t),-.04-.46*sin(u*PI),74,.115*sin(u*6.28));
  }
  if(t<35){
    let u=(t-20)/15,step=t*5.3,lean=sin(u*8);
    return tilt(.105*lean+.03*sin(step),1.54+.021*sin(2*step),12-21.93*u,.026+.24*sin(u*7.1)+.207*Math.exp(-((t-25)**2)/1.6)-.18*ease(25,28,t)+.12*ease(29,33,t),-.06*lean-.19*ease(33,35,t),80,.009*sin(step))
  }
  if(t<42){
    let u=(t-35)/7;
    return aim(.8-.95*u,1.48+.08*cos(4*u),-9.8-4.2*u,-3.68,1.49+.084*sin(5*u),-11.45-1.15*u,62-6*sin(PI*u));
  }
  if(t<48){
    let u=(t-42)/6;
    return tilt(0,1.6+65*u*u,-12,.42+1.02*ease(42,44.7,t)-1.77*ease(46.18,48,t),PI-.33*sin(PI*u),77,-.11*sin(PI*u));
  }
  let u=clamp((t-48)/4);
  return aim(83+54*u,73+50*u,-148-85*u,0,24,6,47);
}
