import * as T from './vendor/three.module.min.js';

import {canvasRenderer} from './canvas-renderer.js';

const vec = (x=0,y=0,z=0) => new T.Vector3(x,y,z);
const palette = [0x38bdf8,0x8b5cf6,0xffb020,0x4da6ff,0x2ce08b,0xff6a1a,0xf472b6,0xbfe9ff];
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const scene = new T.Scene();
const camera = new T.PerspectiveCamera(56,1,0.1,1200);
const canvas = document.querySelector('#world');
scene.fog = new T.FogExp2(0x04070e,0.0054);

function makeGlow(){
  const bitmap = document.createElement('canvas');
  bitmap.width = bitmap.height = 64;
  const ctx = bitmap.getContext('2d');
  const gradient = ctx.createRadialGradient(32,32,0,32,32,32);
  for(const [offset,color] of [[0,'white'],[.12,'#ffffffdd'],[.38,'#ffffff48'],[1,'#ffffff00']]) gradient.addColorStop(offset,color);
  ctx.fillStyle=gradient;ctx.fillRect(0,0,64,64);
  return new T.CanvasTexture(bitmap);
}
const glow=makeGlow();
function points(parent, positions, color, size, opacity){
  const geometry=new T.BufferGeometry().setFromPoints(positions);
  const mat=new T.PointsMaterial({color,size,opacity,map:glow,transparent:true,depthWrite:false,blending:T.AdditiveBlending});
  parent.add(new T.Points(geometry,mat));
}
function line(parent, vertices, color, opacity){
  const material=new T.LineBasicMaterial({color,opacity,transparent:true,depthWrite:false});
  parent.add(new T.Line(new T.BufferGeometry().setFromPoints(vertices),material));
}
function orbitalNode(radius,color,index){
  const group=new T.Group();
  const shell=new T.Mesh(new T.IcosahedronGeometry(radius,2),new T.MeshBasicMaterial({color,wireframe:true,transparent:true,opacity:index<0?.18:.44}));
  group.add(shell);
  const scatter=Array.from({length:index<0?400:86},()=>vec().randomDirection().multiplyScalar(radius*Math.cbrt(Math.random())));
  points(group,scatter,color,radius*.075,.9);
  const bloom=new T.Sprite(new T.SpriteMaterial({map:glow,color,transparent:true,depthWrite:false,blending:T.AdditiveBlending}));
  bloom.scale.setScalar(radius*2.8);group.add(bloom);
  for(let n=0;n<2;n++){
    const ring=new T.Group();
    const sides=index===2?4:index===4?6:100;
    const circle=Array.from({length:sides+1},(_,j)=>vec(Math.cos(j*2*Math.PI/sides),0,Math.sin(j*2*Math.PI/sides)).multiplyScalar(radius*(index<0?.35:1.3)+n*.3));
    line(ring,circle,color,.72);
    ring.rotation.set(.5+n*.95,index*.2,.35*n);group.add(ring);
  }
  scene.add(group);return group;
}
const core=orbitalNode(10,0x8fdbff,-1);
const spokes=palette.map((color,index)=>{
  const angle=index*Math.PI/4-Math.PI/2;
  const node=orbitalNode(2.6,color,index);
  node.position.set(46*Math.sin(angle),1.5+2.5*Math.sin(1.7*index),46*Math.cos(angle));
  const path=new T.QuadraticBezierCurve3(node.position.clone(),node.position.clone().multiplyScalar(.53).add(vec(0,4,0)),vec());
  line(scene,path.getPoints(60),color,.62);
  const pulse=new T.Sprite(new T.SpriteMaterial({map:glow,color,transparent:true,depthWrite:false,blending:T.AdditiveBlending}));
  scene.add(pulse);
  return {node,path,pulse};
});
points(scene,Array.from({length:1400},()=>vec((Math.random()-.5)*560,(Math.random()-.5)*340,(Math.random()-.5)*560)),0xbbddff,1,.67);
const grid=new T.GridHelper(700,70,0x10253a,0x0d1d2d);
grid.position.y=-30;scene.add(grid);

const center=id=>{
  const rect=document.getElementById(id).getBoundingClientRect();
  return Math.max(0,Math.min(document.documentElement.scrollHeight-innerHeight,rect.top+scrollY+(rect.height-innerHeight)/2));
};
let stops=[];
function measure(){
  stops=[];
  const stop=(scroll,eye,focus)=>stops.push({scroll,eye,focus});
  stop(0,vec(0,26,96),vec(0,3,0));
  stop(center('machine'),vec(0,16,72),vec(0,1,0));
  const ids=['engine','strategy','qualify','enrich','automate','engage','operate','lead'];
  spokes.forEach(({node},i)=>{
    const focus=node.position.clone();
    const eye=vec(focus.x,0,focus.z).normalize().multiplyScalar(62.5);
    eye.y=focus.y+2.5;
    const lateral=focus.clone().sub(eye).cross(vec(0,1,0)).normalize();
    eye.addScaledVector(lateral,i%2?8.2:-8.2);
    stop(center(ids[i]),eye,focus);
  });
  const wide=center('convergence');
  stop(wide,vec(0,32,86),vec());
  stop((wide+center('core'))/2,vec(0,7,30),vec());
  ['core','operator','about','work','stack','connect'].forEach((id,i)=>{
    const angle=.6+.95*i;
    const eye=vec(Math.sin(angle)*4.6,.4+.5*Math.sin(i*1.3),Math.cos(angle)*4.6);
    stop(center(id),eye,eye.clone().multiplyScalar(-.65).add(vec(0,.2,0)));
  });
}
let pointerX=0,pointerY=0;
addEventListener('pointermove',e=>{
  if(e.pointerType==='mouse'){pointerX=e.clientX/innerWidth-.5;pointerY=e.clientY/innerHeight-.5;}
});
function launch(){
  let renderer;
  try{renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'high-performance'});}
  catch{renderer=canvasRenderer(canvas);}
  let travel=scrollY,last=0;
  const eye=vec(),focus=vec(),side=vec(),up=vec(0,1,0);
  function resize(){
    camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();
    renderer.setPixelRatio(Math.min(devicePixelRatio,1.8));renderer.setSize(innerWidth,innerHeight,false);measure();
  }
  resize();new ResizeObserver(measure).observe(document.body);addEventListener('resize',resize);
  camera.position.copy(stops[0].eye);
  function draw(now){
    const frames=Math.min(3,(now-last)*.06)||1;last=now;
    travel=reduced.matches?0:travel+(scrollY-travel)*(1-.94**frames);
    let index=stops.findIndex((s,i)=>i>0 && s.scroll>=travel);
    if(index<0) index=stops.length-1;
    const a=stops[index-1],b=stops[index];
    const u=T.MathUtils.clamp((travel-a.scroll)/Math.max(1,b.scroll-a.scroll),0,1);
    const blend=u*u*(3-2*u);
    eye.lerpVectors(a.eye,b.eye,blend);focus.lerpVectors(a.focus,b.focus,blend);
    eye.y+=Math.sin(Math.PI*blend)*(index<12?3.2:.6);
    if(!reduced.matches){
      side.subVectors(focus,eye).cross(up).normalize();
      eye.addScaledVector(side,pointerX*1.8);eye.y-=pointerY*1.2;
    }
    camera.position.lerp(eye,1-.5**frames);camera.lookAt(focus);
    const time=reduced.matches?0:now*.001;
    const convergence=Math.max(0,1-Math.abs(travel-stops[10].scroll)/innerHeight);
    spokes.forEach(({node,pulse,path},i)=>{
      node.rotation.y=time*.16+i;
      path.getPointAt((time*(.18+convergence*.22)+i*.127)%1,pulse.position);
      pulse.scale.setScalar(1.5+convergence*2);
    });
    core.rotation.y=time*.05;
    core.children[0].material.opacity=camera.position.length()<9.6?.06:.18;
    core.children[2].material.color.setHex(camera.position.length()<14?0x2ce08b:0x8fdbff);
    renderer.render(scene,camera);
  }
  renderer.setAnimationLoop(draw);
}
try{launch();}catch(error){canvas.hidden=true;console.warn('3D view unavailable',error);}
