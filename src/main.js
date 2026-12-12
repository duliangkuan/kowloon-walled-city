import {streetWear} from './street-wear.js';
import * as T from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {V,clamp} from './base.js';
import {common,makeSky} from './material.js';
import {layout} from './world.js';
import {aircraft} from './flight.js';
import {shadowPass} from './shadows.js';
import {bakeCity} from './bounce.js';
import {branches} from './sideways.js';
import {atmosphere} from './atmosphere.js';
import {lightVolume} from './lighting.js';
import {pipeline} from './post.js';
import {pavement} from './pavement.js';
import {details} from './details.js';
import {alley} from './alley.js';
import {shops} from './shops.js';
import {listen} from './audio.js';
import {obstructions,validate,orbitLimit,districtHeights} from './navigation.js';
import {direction} from './timeline.js';
const params=new URLSearchParams(location.search), exporting=params.get('export')==='1',portrait=params.get('aspect')==='9x16';
const $=s=>document.querySelector(s);
const scene=new T.Scene(),camera=new T.PerspectiveCamera(50,16/9,.032,1100);
const renderer=new T.WebGLRenderer({antialias:false,preserveDrawingBuffer:exporting,powerPreference:'high-performance'});
renderer.info.autoReset=false;
const canvas=renderer.domElement;
$('#stage').append(canvas);
const world=layout(scene);
const safetyHeight=exporting?null:districtHeights(world.district);
const lod=details(world,scene),passage=alley(scene);
shops(world.lane);streetWear(passage);
obstructions(world.props,world.lane,passage);
const alleys=branches(scene);
bakeCity(scene,world);
const jet=aircraft(scene);
const climate=atmosphere(scene,jet,exporting,world);
makeSky(scene);
lightVolume();
const shadows=shadowPass(renderer,scene,jet,world.lane,exporting);
const post=pipeline(renderer,scene,camera,exporting,pavement(scene));
const orbit=new OrbitControls(camera,canvas);
orbit.minDistance=2.6;orbit.maxPolarAngle=Math.PI*.538;orbit.enabled=false;orbit.target.set(0,18,0);orbit.maxDistance=440;
let sound,stickX=0,stickY=0;
let time=0,mode=0,paused=exporting,wire=false,subs=false,yaw=0,pitch=0;
const keys=new Set(),slider=$('#seek'),buttons=[...document.querySelectorAll('#modes button')];
function resize(){
  const ar=portrait?9/16:16/9;
  const w=exporting?(portrait?1080:1920):Math.min(innerWidth,innerHeight*ar);
  const h=w/ar;
  const ratio=exporting?1:Math.min(devicePixelRatio,(portrait?1080:1920)/w);
  renderer.setSize(Math.round(w*ratio),Math.round(h*ratio),false);
  canvas.style.width=w+'px';canvas.style.height=h+'px';
  camera.aspect=ar;camera.updateProjectionMatrix();
  common.resolution.value.set(canvas.width,canvas.height);post.resize();
}
function expose(time,i,count){
  if(!mode)direction(camera,time,portrait);
  if(mode===1)orbitLimit(camera,orbit,safetyHeight);
  if(mode===2)camera.rotation.set(pitch,-yaw,0,'YXZ');
  jet.move(time);
  common.time.value=time;common.wipe.value=wire?-.12:mode?1.12:clamp(time/2)*1.18-.09;
  const {x,y,z}=camera.position;
  const inside=Math.abs(x)<8&&Math.abs(z)<50&&y<25;
  common.inside.value=inside?1:0;
  world.district.visible=!inside;world.lane.visible=y<45;passage.visible=Math.abs(x)<22&&y<40;lod(camera.position);
  camera.near=mode?.052:y>47?Math.min(1.9,.13+(y-47)*.064):y>7?.121:.032;
  camera.updateProjectionMatrix();
  if(count>1){
    // Shift the physical aperture and shear the frustum to keep the focus plane fixed.
    const iris=(time<8?.012:time<14?.016:time<20?.009:time<35?.006:time<42?.011:.009)*Math.sqrt((i+.5)/count);
    const focus=time<8?175:time<14?Math.max(8,Math.abs(time-11.5)*33):time<20?5.4:time<35?2.48:time<42?3.92-(time-35)*.269:time<48?6:220;
    const dx=Math.cos(i*2.39996)*iris,dy=Math.sin(i*2.39996)*iris;
    camera.translateX(dx);camera.translateY(dy);
    const p=camera.projectionMatrix.elements;
    p[8]+=((i+.5)/count-.5)*2/canvas.width-dx*p[0]/focus;
    p[9]+=(((i*3+.5)%count)/count-.5)*2/canvas.height-dy*p[5]/focus;
  }
  alleys(camera.position);climate(camera.position);shadows(time);post.render(i,count);
}
function timeline(t){
  time=clamp(t,0,52);renderer.info.reset();
  const count=exporting?(time>=10.5&&time<=11.99||time>=35&&time<42?10:5):1;
  for(let i=0;i<count;i++){
    const offset=((i+.5)/count-.5)/120;
    // Only integrate the same shot. Opening frames of cuts use a forward shutter.
    const start=time>=48?48:time>=42?42:time>=35?35:time>=8?8:0;
    expose(clamp(time+offset,start,52),i,count);
  }
  if(exporting)direction(camera,time,portrait);
  if(!exporting){
    slider.value=time;
    $('output').textContent='00:'+time.toFixed(1).padStart(4,'0');
    $('#subtitle').hidden=!subs||time<2||time>=7;
  }
}
const starts=[[0,8,0,0],[.21,-11.51,-1.401,.019],[5.437,.318,.796,.073],[21.76,12.43,.166,.255],[-26.5,5.68,0,.08]];
function locate(i){
  const [x,z,angle,tilt]=starts[i];
  if(!world.allowed(x,z))throw Error('Inaccessible starting point '+i);
  camera.position.set(x,1.54,z);yaw=angle;pitch=tilt;
  camera.fov=portrait?94:81;camera.updateProjectionMatrix();timeline(time);
}
function setMode(i){
  mode=i;orbit.enabled=i===1;
  const touch=matchMedia('(pointer:coarse)').matches;
  $('#joystick').hidden=!touch||mode!==2;stickX=stickY=0;
  if(i===1){camera.position.set(-98,90,168);orbit.update();camera.fov=52}
  $('#start').hidden=i!==2;
  if(i===2)locate($('#start').selectedIndex);
  camera.updateProjectionMatrix();
  buttons.forEach((el,j)=>el.setAttribute('aria-pressed',j===i));
  $('#tip').textContent=['','拖动旋转 · 滚轮缩放 · 右键平移','WASD 移动 · 拖动环视 · 点击画面锁定鼠标 · Esc 释放'][i];
  if(touch&&mode===2)$('#tip').textContent='拖动左侧圆盘行走 · 滑动画面环视';
  timeline(time)
}
function walk(dt){
  const a=keys.has('KeyD')-keys.has('KeyA')+stickX,b=keys.has('KeyW')-keys.has('KeyS')+stickY;
  const k=dt*1.42/Math.max(1,Math.hypot(a,b));
  const p=camera.position;
  const x=p.x+(a*Math.cos(yaw)+b*Math.sin(yaw))*k,z=p.z+(a*Math.sin(yaw)-b*Math.cos(yaw))*k;
  if(world.allowed(x,p.z))p.x=x;
  if(world.allowed(p.x,z))p.z=z;
}
function play(){
  paused=!paused;if(!paused&&time>=52)time=0;
  sound?.sync();
  $('#play').textContent=paused?'▶':'Ⅱ';$('#play').setAttribute('aria-label',paused?'播放':'暂停')
}
function controls(){
  $('footer').hidden=false;
  sound=listen($('#sound'),()=>({time,paused}));
  const pad=$('#joystick');
  pad.onpointerdown=e=>{pad.setPointerCapture(e.pointerId);pad.onpointermove(e)};
  pad.onpointermove=e=>{
    if(!pad.hasPointerCapture(e.pointerId))return;
    const rect=pad.getBoundingClientRect();
    stickX=clamp((e.clientX-rect.left-47)/32,-1,1);
    stickY=clamp((rect.top+47-e.clientY)/32,-1,1);
    pad.firstChild.style.transform='translate('+stickX*28+'px,'+-stickY*28+'px)';
  };
  pad.onlostpointercapture=()=>{stickX=stickY=0;pad.firstChild.style.transform=''};
  let last=performance.now(),touched=last,dirty=true;
  buttons.forEach((el,i)=>el.onclick=()=>setMode(i));
  $('#play').onclick=play;
  $('#start').onchange=e=>locate(e.target.selectedIndex);
  $('#wire').onclick=e=>{e.target.setAttribute('aria-pressed',wire=!wire);dirty=true};
  $('#cc').onclick=e=>{e.target.setAttribute('aria-pressed',subs=!subs);dirty=true};
  $('#full').onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen();
  slider.oninput=()=>{if(!paused)play();timeline(+slider.value)};
  orbit.addEventListener('change',()=>dirty=true);
  addEventListener('resize',()=>{resize();dirty=true});
  addEventListener('keydown',e=>{
    if(e.code==='Space'&&e.target.tagName!=='BUTTON'){e.preventDefault();if(!e.repeat)play()}
    keys.add(e.code);touched=performance.now()
  });
  addEventListener('keyup',e=>keys.delete(e.code));addEventListener('blur',()=>keys.clear());
  canvas.addEventListener('click',()=>{if(mode===2&&matchMedia('(pointer:fine)').matches)canvas.requestPointerLock()?.catch(()=>{})});
  addEventListener('pointermove',e=>{
    touched=performance.now();
    if(mode!==2||(!document.pointerLockElement&&(!e.buttons||e.target!==canvas)))return;
    yaw+=e.movementX*.0024;pitch=clamp(pitch-e.movementY*.0024,-1.54,1.54);dirty=true;
  });
  addEventListener('pointerdown',()=>touched=performance.now());
  function tick(now){
    const dt=clamp((now-last)/1000,0,.11);last=now;
    if(mode===2&&(keys.size||stickX||stickY)){walk(Math.min(.08,dt));dirty=true}
    if(!paused||dirty){timeline(paused?time:(sound.clock()??time+dt));dirty=false;if(time>=52&&!paused)play()}
    $('footer').classList.toggle('sleep',!mode&&now-touched>3400&&!paused&&!$('footer').matches(':hover'));
    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick)
}
resize();timeline(0);$('#loading').hidden=true;
window.timeline=timeline;window.ready=true;
window.validate=()=>validate(world,portrait,scene,jet);
window.stats=()=>({lots:world.buildings.length,windows:world.windows.length,pos:camera.position.toArray(),time,mode,...renderer.info.render});
if(!exporting)controls();
