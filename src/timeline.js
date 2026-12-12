import {portraitShot} from './portrait.js';
import {clamp,ease} from './base.js';
const {sin,cos,PI}=Math;
export function direction(camera,t,portrait){
  const p=portrait;
  const aim=(x,y,z,X,H,Z,fov,roll=0)=>{
    camera.position.set(x,y,z);camera.lookAt(X,H,Z);camera.rotateZ(roll);
    camera.fov=fov;camera.updateProjectionMatrix()
  };
  const tilt=(x,y,z,pitch,yaw,fov,roll=0)=>aim(x,y,z,x+sin(yaw)*cos(pitch),y+sin(pitch),z-cos(yaw)*cos(pitch),fov,roll);
  if(p&&portraitShot(t,aim,tilt))return;
  if(t<8){
    let u=t/8;
    return aim(-154+72*u,107-36*u,235-86*u,2,12+6*u,0,42);
  }
  if(t<14){
    let u=(t-8)/6,track=ease(10.5,11.54,t)-ease(11.54,12.89,t);
    let match=ease(12.12,14,t);
    return tilt((-.35+.69*sin(4*u))*(1-match),39.47+.26*sin(5*u)+.17932*match,42-25*u-.303*match,-.061+.81*track-.369*match,-.146+.229*u-.123*match,66+6*track+8*match,.022*sin(u*7)*(1-match));
  }
  if(t<20){
    const u=(t-14)/6,q=ease(14.7,20,t);
    return tilt(.18*sin(u*2*PI),39.4-37.86*q,12+4.85*(1-ease(13.8,15.68,t)),-.43-1.02*ease(14,15.64,t)+1.47*ease(17.28,20,t),-.04*(1-ease(18,20,t))-.46*sin(u*PI),74+6*ease(18.74,20,t),.115*sin(u*2*PI));
  }
  if(t<35){
    let u=(t-20)/15,step=t*5.42+.44*sin(t*1.8),lean=sin(u*8.2),walk=ease(20,20.95,t);
    const breath=.009*sin(t*2.88)+.005*sin(t*6.87);
    const sideways=.121*lean+(.031*sin(step)+.007*sin(step*2.46))*walk;
    return tilt(sideways,1.54+(.021*sin(2*step)+breath)*walk,12-21.93*u*ease(20,20.69,t),.02+breath*walk+.24*sin(u*7.1)+.207*Math.exp(-((t-25)**2)/1.6)-.117*ease(25,28,t)+.057*ease(29,33,t),-.073*lean-.31*ease(33,35,t)+walk*(.054*sin(u*22)+.018*cos(t*3.68)),80,walk*(.009*sin(step)+.011*sin(t*1.85)))
  }
  if(t<42){
    let u=(t-35)/7;
    return aim(.18-1.24*u,1.495+.1*cos(4*u),-9.48-2.59*u,-3.45,1.61+.145*sin(5*u),-11.68-.68*u,57-8*sin(PI*u));
  }
  if(t<48){
    let u=(t-42)/6;
    return tilt(0,1.6+65*u*u,-12, .42+1.02*ease(42,44.64,t)-1.895*ease(45.34,47.57,t),PI-.33*sin(PI*u)-.34*ease(46,48,t),77,-.11*sin(PI*u));
  }
  let u=1-Math.pow(1-clamp((t-48)/4),1.38);
  return aim(-123-49*u,97+59*u,-182-57*u,0,24,6,46);
}
