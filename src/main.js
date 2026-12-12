import * as T from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {V,clamp} from './base.js';
import {common,makeSky} from './material.js';
import {layout} from './world.js';
import {aircraft} from './flight.js';
import {details} from './details.js';
import {alley} from './alley.js';
import {shops} from './shops.js';
import {direction} from './timeline.js';
const params=new URLSearchParams(location.search), exporting=params.get('export')==='1',portrait=params.get('aspect')==='9x16';
const $=s=>document.querySelector(s);
const scene=new T.Scene(),camera=new T.PerspectiveCamera(50,16/9,.032,1100);
const renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:exporting,powerPreference:'high-performance'});
const canvas=renderer.domElement;
$('#stage').append(canvas);
const world=layout(scene),jet=aircraft(scene);
const lod=details(world,scene),passage=alley(scene);
shops(world.lane);
makeSky(scene);
const orbit=new OrbitControls(camera,canvas);
orbit.enabled=false;orbit.target.set(0,18,0);orbit.maxDistance=440;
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
  common.resolution.value.set(canvas.width,canvas.height);
}
function timeline(t){
  time=clamp(t,0,52);
  if(!mode)direction(camera,time,portrait);
  if(mode===2)camera.rotation.set(pitch,-yaw,0,'YXZ');
  jet.move(time);
  common.time.value=time;common.wipe.value=wire?-.12:mode?1.12:clamp(time/2)*1.18-.09;
  const {x,y,z}=camera.position;
  const inside=Math.abs(x)<8&&Math.abs(z)<50&&y<25;
  common.inside.value=inside?1:0;
  world.district.visible=!inside;world.lane.visible=y<36;passage.visible=Math.abs(x)<22&&y<40;lod(camera.position);
  renderer.render(scene,camera);
  if(!exporting){
    slider.value=time;
    $('output').textContent='00:'+time.toFixed(1).padStart(4,'0');
    $('#subtitle').hidden=!subs||time<2||time>=7;
  }
}
function setMode(i){
  mode=i;orbit.enabled=i===1;
  if(i===1){camera.position.set(-98,90,168);orbit.update();camera.fov=52}
  if(i===2){camera.position.set(0,1.54,8);yaw=0;pitch=0;camera.fov=81}
  camera.updateProjectionMatrix();
  buttons.forEach((el,j)=>el.setAttribute('aria-pressed',j===i));
  $('#tip').textContent=['','拖动旋转 · 滚轮缩放 · 右键平移','WASD 移动 · 拖动环视 · 点击画面锁定鼠标 · Esc 释放'][i];
  timeline(time)
}
function walk(dt){
  const a=keys.has('KeyD')-keys.has('KeyA'),b=keys.has('KeyW')-keys.has('KeyS');
  const k=dt*1.42/Math.max(1,Math.hypot(a,b));
  const p=camera.position;
  const x=p.x+(a*Math.cos(yaw)+b*Math.sin(yaw))*k,z=p.z+(a*Math.sin(yaw)-b*Math.cos(yaw))*k;
  if(world.allowed(x,p.z))p.x=x;
  if(world.allowed(p.x,z))p.z=z;
}
function play(){
  paused=!paused;if(!paused&&time>=52)time=0;
  $('#play').textContent=paused?'▶':'Ⅱ';$('#play').setAttribute('aria-label',paused?'播放':'暂停')
}
function controls(){
  $('footer').hidden=false;
  let last=performance.now(),touched=last,dirty=true;
  buttons.forEach((el,i)=>el.onclick=()=>setMode(i));
  $('#play').onclick=play;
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
    const dt=Math.max(0,(now-last)/1000);last=now;
    if(mode===2&&keys.size){walk(Math.min(.08,dt));dirty=true}
    if(!paused||dirty){timeline(paused?time:time+dt);dirty=false;if(time>=52&&!paused)play()}
    $('footer').classList.toggle('sleep',now-touched>3400&&!paused&&!$('footer').matches(':hover'));
    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick)
}
resize();timeline(0);$('#loading').hidden=true;
window.timeline=timeline;window.ready=true;
window.stats=()=>({lots:world.buildings.length,windows:world.windows.length,pos:camera.position.toArray(),time,mode,...renderer.info.render});
if(!exporting)controls();
