import * as T from 'three';
export const common={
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
    N=normalize(mat3(m)*normal);
    U=uv;pigment=ink;seed=param;
    gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);
  }`,
  fragmentShader:scan+`
  varying vec4 pigment;
  varying vec3 P,N;varying vec2 U;varying float seed;
  float edge(vec2 p){
    vec2 e=min(p,1.-p)/max(fwidth(p),vec2(.00001));
    return 1.-smoothstep(.12,1.1,min(e.x,e.y));
  }
  void main(){
    vec3 n=normalize(N),v=cameraPosition-P;
    float d=length(v);v/=d;
    vec3 albedo=pigment.rgb;
    float k=pigment.a;
    float sky=.32+.52*max(n.y,0.)+.18*dot(n,normalize(vec3(.42,.6,-.76)));
    vec3 col=albedo*sky*vec3(.47,.76,.83);
    if(k==1.)col*=.58+.47*smoothstep(0.,33.,P.y);
    if(k==2.){
      vec2 st=U;
      float crossbar=step(.025,abs(st.x-.5))*step(.028,abs(st.y-.72));
      col=albedo*(.45+.55*st.y)*(.17+crossbar*.83);
    }
    if(k==3.)col=albedo*1.46;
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
