import * as T from 'three';
import {atlas,weather} from './atlas.js';
export const common={
  board:{value:atlas()},grit:{value:weather()},
  time:{value:0},wipe:{value:1.1},resolution:{value:new T.Vector2()},inside:{value:0}
};
export const scan=`
uniform float wipe,time,inside;
uniform vec2 resolution;
vec3 reveal(vec3 col,vec3 wire){
  float s=wipe-gl_FragCoord.x/resolution.x;
  return mix(wire,col,smoothstep(-.001,.001,s))+vec3(.31,.94,1.)*(exp(-abs(s)*90.)*.7+exp(-abs(s)*620.)*1.5);
}
`;
export const mat=new T.ShaderMaterial({uniforms:common,
  vertexShader:`
  attribute vec4 ink;attribute float param;
  varying vec4 pigment;
  varying vec3 P,N;varying vec2 U;varying float seed;
  uniform float time;
  void main(){
    mat4 m=modelMatrix*instanceMatrix;
    P=(m*vec4(position,1.)).xyz;
    if(ink.a==10.){
      float t=time-11.58-(P.z-26.)/56.;
      P.x+=max(0.,P.y-param)*.016*sin(t*32.+P.x*.44)*exp(-abs(t)*3.);
    }
    N=normalize(mat3(m)*normal);
    U=uv;pigment=ink;seed=param;
    gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);
  }`,
  fragmentShader:scan+`
  varying vec4 pigment;
  varying vec3 P,N;varying vec2 U;varying float seed;
  uniform sampler2D board,grit;
  float edge(vec2 p){
    vec2 e=min(p,1.-p)/max(fwidth(p),vec2(.00001));
    return 1.-smoothstep(.12,1.1,min(e.x,e.y));
  }
  void main(){
    vec3 n=normalize(N),v=cameraPosition-P;
    float d=length(v);v/=d;
    vec3 albedo=pigment.rgb;
    float k=pigment.a;
    vec2 uv=abs(n.y)>.65?P.xz:vec2(abs(n.x)>.55?P.z:P.x,P.y);
    vec3 gritA=texture2D(grit,uv*.42).rgb;
    vec3 gritB=texture2D(grit,uv*vec2(1.5,.095)).rgb;
    float f=gritA.r*.46+gritB.r*.38+gritA.g*.16;
    float worn=smoothstep(.32,.64,f);
    vec3 oxide=vec3(.34,.163,.08);
    if(k==1.||k==6.||k==17.){
      albedo*=.39+.73*worn+.21*gritA.g;
      albedo*=.54+.46*smoothstep(0.,.22,min(U.x,1.-U.x)*8.+f*.22);
      float drip=texture2D(grit,uv*vec2(3.8,.042)).r;
      albedo*=.54+.46*smoothstep(.12,.52,drip*.5+gritB.r*.5);
      albedo=mix(albedo,oxide*.56,.4*(1.-smoothstep(.18,.39,f)));
      if(k==6.){
        vec2 i=fract(uv*vec2(4.,7.));
        albedo*=.52+.48*smoothstep(.02,.055,min(i.x,i.y));
      }
    }
    if(k==0.||k==10.)albedo=mix(albedo,oxide,.61*(1.-smoothstep(.2,.35,f)))*(.71+.41*gritA.r);
    if(k==5.){
      float v=fract(P.y*16.);
      albedo*=(.47+.56*smoothstep(.0,.31,v)-.29*smoothstep(.63,1.,v))*(.5+.6*worn);
    }
    if(k==7.)albedo*=.45+.7*gritB.r;
    if(k==8.){
      vec2 a=(U-.5)*2.;float radius=length(a);
      albedo*=radius<.86&&radius>.14?.15+.56*smoothstep(.83,.91,fract(radius*9.)):1.;
      if(radius<.87&&abs(a.y*a.x)<.009)albedo*=2.8;
    }
    if(k==9.)albedo*=.83+.14*sin(U.x*25.+U.y*1.5)+gritB.r*.26;
    if(k==11.){
      vec2 mesh=fract(vec2(uv.x+uv.y,uv.x-uv.y)*8.);
      if(min(mesh.x,mesh.y)>.083)discard;
    }
    float sky=.39+.52*max(n.y,0.)+.18*dot(n,normalize(vec3(.42,.6,-.76)));
    vec3 col=albedo*sky*vec3(.47,.76,.83);
    if(k==1.)col*=.69+.5*smoothstep(0.,33.,P.y);
    if(k==2.){
      vec2 st=U;
      float crossbar=step(.025,abs(st.x-.5))*step(.028,abs(st.y-.72));
      float curtain=sin(st.x*46.+seed*28.)*.1+gritA.r*.16;
      float shade=smoothstep(.04,.14,min(st.x,1.-st.x))*smoothstep(.0,.07,st.y);
      float blinds=mix(1.,.55+.4*smoothstep(.15,.53,fract(st.y*16.)),step(.71,seed));
      col=albedo*(.49+.65*st.y+curtain)*(.065+crossbar*.935)*(.4+.6*shade)*blinds;
      col*=1.-.55*step(st.x,.36*step(.38,seed))*step(seed,.7);
    }
    if(k==3.)col=albedo*1.46;
    if(k==4.||k==18.){
      float idx=floor(seed);
      vec2 q=(vec2(mod(idx,4.),7.-floor(idx/4.))+mix(vec2(.008),vec2(.992),U))/vec2(4.,8.);
      vec3 tex=texture2D(board,q).rgb;
      col=tex*(k==18.?.46:idx<8.||idx>=28.?1.43:1.08)*albedo;
    }
    if(k==12.)col=vec3(.21,.63,1.)*(.8+.14*sin(U.y*163.)+.12*gritA.g);
    float fog=1.-exp(-max(0.,d-65.)*.004);
    col=mix(col,vec3(.11,.235,.265),fog);
    vec3 wire=vec3(.018,.052,.066)+vec3(.41,.88,.91)*edge(U)*mix(1.,.32,step(1.99,k))*(1.-fog);
    gl_FragColor=vec4(reveal(col,wire),1.);
  }`
});
export function makeSky(scene){
  const material=new T.ShaderMaterial({uniforms:common,side:T.BackSide,depthWrite:false,vertexShader:`
  varying vec3 ray;void main(){
    ray=position;
    gl_Position=(projectionMatrix*viewMatrix*vec4(cameraPosition+position,1.)).xyww;
  }`,fragmentShader:scan+`
  varying vec3 ray;void main(){
    vec3 r=normalize(ray);vec3 col=mix(vec3(.11,.235,.265),vec3(.012,.036,.073),smoothstep(0.,.52,r.y));
    gl_FragColor=vec4(reveal(col,vec3(.012,.038,.049)),1.);
  }`});
  const sky=new T.Mesh(new T.BoxGeometry(2,2,2),material);
  sky.renderOrder=100;sky.frustumCulled=false;scene.add(sky);
}
