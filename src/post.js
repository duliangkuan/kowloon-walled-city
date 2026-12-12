import * as T from 'three';
import {UnrealBloomPass} from 'three/addons/postprocessing/UnrealBloomPass.js';
import {FullScreenQuad} from 'three/addons/postprocessing/Pass.js';
import {common} from './material.js';
import {V,clamp} from './base.js';

export function pipeline(renderer,scene,camera,high,ground){
  const size=common.resolution.value;
  const hdr=!!renderer.extensions.has('EXT_color_buffer_float');
  const target=new T.WebGLRenderTarget(2,2,{type:hdr?T.HalfFloatType:T.UnsignedByteType,samples:high?4:0,depthTexture:new T.DepthTexture(2,2,T.UnsignedIntType)});
  const water=new T.WebGLRenderTarget(2,2,{type:hdr?T.HalfFloatType:T.UnsignedByteType});
  const mirror=camera.clone();
  const bloom=new UnrealBloomPass(new T.Vector2(64,64),.48,.47,.66);
  bloom.highPassUniforms.smoothWidth.value=.29;
  const uniforms={shutterIndex:{value:0},weight:{value:1},...common,film:{value:target.texture},zbuf:{value:target.depthTexture},proj:{value:new T.Vector4()},interior:{value:0},eye:{value:camera.position},cameraWorld:{value:camera.matrixWorld}};
  const final=new FullScreenQuad(new T.ShaderMaterial({
    uniforms,depthTest:false,depthWrite:false,
    defines:{QUALITY:high?1:0},
    vertexShader:`varying vec2 U; void main(){U=uv;gl_Position=vec4(position.xy,0.,1.);}`,
    fragmentShader:`
      varying vec2 U;
      uniform sampler2D film,zbuf;
      uniform vec2 resolution;
      uniform vec4 proj;
      uniform float time,interior,wipe,weight,shutterIndex;
      uniform sampler2D grit;
      uniform vec3 eye;
      uniform mat4 cameraWorld;
      float noise(vec2 p){
        vec3 p3=fract(vec3(p.xyx)*.1031);p3+=dot(p3,p3.yzx+33.33);return fract((p3.x+p3.y)*p3.z);
      }
      vec3 view(vec2 q){
        float z=proj.z/(proj.w-textureLod(zbuf,q,0.).x);
        return vec3((q*2.-1.)*proj.xy,-1.)*z;
      }
      float ao(vec2 q,float angle,out vec3 bounceLight){
        bounceLight=vec3(0.);
        vec3 p=view(q);if(p.z < -390.)return 1.;
        vec2 texel=1./resolution;
        vec3 a=view(q+vec2(texel.x,0.))-p,b=p-view(q-vec2(texel.x,0.));
        vec3 c=view(q+vec2(0.,texel.y))-p,d=p-view(q-vec2(0.,texel.y));
        vec3 normal=normalize(cross(abs(a.z)<abs(b.z)?a:b,abs(c.z)<abs(d.z)?c:d));
        float rad=clamp(-p.z*.044,.34,4.2);
        vec2 radius=min(vec2(.105),rad/(-p.z*2.*proj.xy));
        vec2 offs=vec2(cos(angle),sin(angle));
        float sum=0.;
        #if QUALITY == 1
          const int samples=22;
        #else
          const int samples=6;
        #endif
        for(int i=0;i<samples;i++){
          offs=mat2(-.73737,.67549,-.67549,-.73737)*offs;
          float disk=(float(i)+.87)/float(samples);
          vec2 sampleAt=q+offs*radius*disk*disk;
          vec3 v=view(sampleAt)-p;
          float ds=length(v);
          float facing=max(0.,dot(normal,v)/max(ds,.0001)-.079);
          float cover=facing*(1.-smoothstep(.0,rad,ds))*smoothstep(.001,.012,ds/rad);
          sum+=cover;
          #if QUALITY == 1
            vec3 reflected=textureLod(film,sampleAt,0.).rgb;
            bounceLight+=min(reflected*reflected,vec3(2.4))*cover;
          #endif
        }
        bounceLight*=.84/float(samples);return clamp(1.-sum*(3.17/float(samples)),.327,1.);
      }
      // Integrate the lit humid air along each view ray, ending at the first solid surface.
      vec3 haze(vec2 q){
        if(abs(eye.x)>9.||abs(eye.z)>24.||eye.y>47.)return vec3(0.);
        vec3 delta=mat3(cameraWorld)*view(q);
        float d=min(length(delta),42.);
        vec3 dir=normalize(delta);
        float amount=0.;
        float jitter=noise(floor(gl_FragCoord.xy));
        float s=eye.z>0.?1.:-1.;
        #if QUALITY == 1
          const int slices=18;
        #else
          const int slices=6;
        #endif
        for(int i=0;i<slices;i++){
          vec3 p=eye+dir*d*(float(i)+jitter)/float(slices);
          vec2 off=p.xz-vec2(-.23,s*11.46)-vec2(.036,.024)*(p.y-5.);
          float width=.76+.008*p.y;
          float ray=exp(-dot(off,off)*.71/width);
          float striation=textureLod(grit,off*.17+time*.002,1.).r;
          amount+=ray*(.18+.82*striation)*smoothstep(-.16,.6,p.y)*(1.-smoothstep(29.,39.,p.y));
        }
        return vec3(.38,.748,.79)*(1.-exp(-.095*amount*d/float(slices)))*mix(1.,.454,smoothstep(.3,1.,abs(dir.y)));
      }
      vec3 humidAir(vec2 q,vec3 base){
        if(eye.y<30.)return base;
        vec3 ray=mat3(cameraWorld)*view(q);
        float len=min(length(ray),455.);
        vec3 dir=normalize(ray);
        float density=0.,aura=0.;
        for(int i=0;i<6;i++){
          vec3 p=eye+dir*len*(float(i)+.47)/6.;
          vec2 uv=p.xz+vec2(.31,.176)*p.y-time*vec2(.59,.12);
          float low=textureLod(grit,uv*.00286,1.).r;
          float fine=textureLod(grit,uv*.013,1.).r;
          float dust=smoothstep(.226,.813,low*.68+fine*.32);
          density+=dust*(1.-smoothstep(46.,132.,p.y));
          aura+=dust*exp(-abs(p.y-28.)*.038);
        }
        float mask=smoothstep(30.,52.,eye.y);
        float opacity=1.-exp(-.00029*density*len);
        vec3 glow=vec3(.168,.261,.276)+vec3(.123,.058,.019)*clamp(aura*.45,0.,1.);
        return mix(base,glow,opacity*mask);
      }
      float cones(vec2 q){
        if(time<8.||time>=14.)return 0.;
        vec3 delta=mat3(cameraWorld)*view(q);
        vec3 dir=normalize(delta);
        vec3 eyeRel=eye-vec3(1.4+(time-11.58)*9.,46.38-(time-11.5)*1.1,26.+(time-11.58)*56.);
        // Integrate forward scattering only in the finite volumes below the two wing lights.
        float dist=min(length(delta),110.);
        float begin=clamp((eyeRel.z-47.)/max(.001,-dir.z),0.,dist);
        float end=clamp((eyeRel.z-3.)/max(.001,-dir.z),0.,dist);
        if(end-begin<.01||eyeRel.z<3.)return 0.;
        float v=0.;
        float j=noise(floor(gl_FragCoord.xy));
        for(int k=0;k<14;k++){
          vec3 rel=eyeRel+dir*mix(begin,end,(float(k)+j)/14.);
          float width=max(.31,(rel.z-3.)*.143);
          vec2 d=vec2(abs(rel.x-.16*rel.z)-2.46,rel.y+1.29+.267*(rel.z-3.));
          float rad=dot(d,d)/(width*width);
          v+=exp(-rad*1.41)*exp(-.053*rel.z);
        }
        return min(.231,v*(end-begin)*.00166);
      }
      vec3 compress(vec3 c){
        vec3 hi=max(c-.67,vec3(0.));
        return min(c,vec3(.67))+.347*(1.-exp(-hi*2.52));
      }
      void main(){
        vec2 p=U-.5,ab=p*dot(p,p)*.0038;
        vec3 col=vec3(texture2D(film,U+ab).r,texture2D(film,U).g,texture2D(film,U-ab).b);
        float mask=smoothstep(-.012,.006,wipe-U.x);
        vec3 indirect; float occ=ao(U,6.28318*noise(floor(gl_FragCoord.xy)+shutterIndex*18.7),indirect);
        col*=mix(1.,occ,mask*(1.-smoothstep(.41,.92,max(col.r,max(col.g,col.b)))));
        col+=indirect*mask*(.34+.61*col);
        col+=(haze(U)+vec3(.996,.912,.721)*cones(U))*mask;
        col=mix(col,humidAir(U,col),mask);
        col*=vec3(1.06,1.056,.996);
        col=max(col-vec3(.012,.008,.009),vec3(0.));
        col=compress(col);
        float l=dot(col,vec3(.222,.69,.088));
        col=mix(vec3(l),col,1.06);
        col*=1.-.48*dot(p,p);
        float grain=noise(gl_FragCoord.xy+127.*mod(floor(time*60.+.5),89.))-.5;
        col+=grain*(.028+.022*l);
        #if QUALITY == 1
          gl_FragColor=vec4(col*col*weight,1.);
        #else
          gl_FragColor=vec4(col,1.);
        #endif
      }`
  }));
  // Film exposure is integrated before readback; the accumulator is cleared for each t.
  const sum=high?new T.WebGLRenderTarget(2,2,{type:T.HalfFloatType,depthBuffer:false}):null;
  const output=high?new FullScreenQuad(new T.ShaderMaterial({
    uniforms:{picture:{value:sum.texture}},
    depthTest:false,depthWrite:false,
    vertexShader:'varying vec2 U;void main(){U=uv;gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader:'varying vec2 U;uniform sampler2D picture;void main(){gl_FragColor=vec4(sqrt(max(vec3(0.),texture2D(picture,U).rgb)),1.);}'
  })):null;
  if(high){
    final.material.transparent=true;final.material.blending=T.AdditiveBlending;
  }
  const forward=V(),up=V();
  return {
    resize(){
      const w=size.x,h=size.y;
      target.setSize(w,h);sum?.setSize(w,h);
      water.setSize(Math.round(w*(high?.62:.28)),Math.round(h*(high?.62:.28)));
      const scale=high?.68:.31;
      bloom.setSize(Math.round(w*scale),Math.round(h*scale));
    },
    render(i,count){
      const {x,y,z}=camera.position;
      const mix=clamp((34-y)/17);
      uniforms.interior.value=mix;
      const a=camera.near,b=camera.far;
      uniforms.proj.value.set(1/camera.projectionMatrix.elements[0],1/camera.projectionMatrix.elements[5],a*b/(b-a),b/(b-a));
      // Reflect the basis across the street plane. A right-handed camera reverses screen X.
      const reflect=y>0&&y<12&&Math.abs(x)<10&&Math.abs(z)<40&&common.wipe.value>0;
      ground.visible=false;
      if(reflect){
        mirror.copy(camera);
        mirror.projectionMatrix.elements[8]*=-1;
        mirror.position.y=-y;
        camera.getWorldDirection(forward);forward.y*=-1;
        up.set(0,1,0).applyQuaternion(camera.quaternion);up.y*=-1;
        mirror.up.copy(up);mirror.lookAt(forward.add(mirror.position));
        renderer.setRenderTarget(water);renderer.render(scene,mirror);
      }
      ground.visible=true;common.reflection.value=reflect?water.texture:null;
      renderer.setRenderTarget(target);renderer.render(scene,camera);
      bloom.strength=.36-mix*.113;bloom.threshold=.455+mix*.201;
      bloom.render(renderer,null,target,0,false);
      if(!high){
        renderer.setRenderTarget(null);final.render(renderer);return;
      }
      renderer.setRenderTarget(sum);
      renderer.autoClear=false;
      if(i===0)renderer.clear();
      uniforms.weight.value=1/count; uniforms.shutterIndex.value=i;
      final.render(renderer);renderer.autoClear=true;
      if(i===count-1){
        renderer.setRenderTarget(null);output.render(renderer);
      }
    }
  };
}
