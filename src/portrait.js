// Portrait cinematography. Positions and optical axes are keyed in world coordinates.
import {clamp,ease,mix} from './base.js';
const {sin,cos,PI}=Math;
export function portraitShot(t,aim,tilt){
  if(t<8){
    const u=t/8;
    aim(-183+83*u,173-72*u,244-69*u,-11,13+6*u,13+16*u,73-4*u);
  }else if(t<14){
    const u=(t-8)/6,track=ease(10.65,11.52,t)-ease(11.52,12.86,t),match=ease(12.44,14,t);
    const az=-.153+.137*u+.134*track;
    tilt((-.375+.578*sin(u*5.13))*(1-match),39.39+.16*sin(PI*u),43-26.303*u,
      .041+1.029*track-.47*match,mix(az,-.162,match),87+8*match+10*track,.014*sin(PI*2*u));
  }else if(t<20){
    const u=(t-14)/6,q=ease(14.7,20,t);
    tilt(-.255*sin(2*PI*u),39.39-37.891*q,12+4.845*(1-ease(13.8,15.68,t)),
      -.429-1.063*ease(14,15.76,t)+1.581*ease(17.1,20,t),-.162*(1-q)+.391*sin(PI*u),
      95+4*ease(14,16,t)-6*ease(18,20,t),-.076*sin(2*PI*u));
  }else if(t<35){
    const u=(t-20)/15,q=ease(20,21,t),step=t*5.39+.43*sin(1.78*t);
    const stepX=.104*sin(9*u)+.027*sin(step)*q;
    const stepY=1.499+q*(.023*sin(2*step)+.009*sin(t*3.64));
    const pan=.117*sin(14*u)-.154*ease(32,34,t)-.213*ease(33.4,35,t);
    const pitch=.089+.258*ease(22.8,24.9,t)-.504*ease(25,28.16,t)+.27*ease(29.68,33.98,t);
    tilt(stepX,stepY,12-21.92*u*ease(20,20.73,t),pitch+.007*q*sin(5*t),pan,93+.99*sin(6*u),.011*sin(step)*q);
  }else if(t<42){
    const u=(t-35)/7,advance=ease(35,41.8,t);
    aim(1.13-1.882*u,1.51+.144*cos(u*4.8),-9.89-2.21*u,
      -3.269,1.513+.088*sin(4.1*u),-10.56-1.604*ease(35.4,39.42,t)-.043*ease(39.58,41.96,t),75-5.7*advance);
  }else if(t<48){
    const u=(t-42)/6;
    tilt(.206*sin(u*PI*2),1.56+70.81*u*u,-12.29+.31*sin(u*PI),.795+.654*ease(42,44.53,t)-1.975*ease(45.14,47.79,t),
      PI+.411*sin(PI*u)-.211*ease(46,48,t),89-9*ease(45,48,t),.084*sin(PI*u));
  }else{
    const u=1-Math.pow(1-clamp((t-48)/4),1.41);
    aim(-54-81*u,137+74*u,-245-34*u,-8+10*u,19+4*u,1,76-6*u);
  }
  return true
}
