import * as THREE from './vendor/three.module.min.js';

const CHAPTERS = ['Overview','Market & business intelligence','Business development strategy','ICP & account scoring','Lead sourcing & enrichment','AI agents & workflow automation','Multi-channel sales execution','CRM & revenue operations','Leadership & operational excellence','Convergence'];
const COLORS = [0x65ddff,0xb4a4ff,0x6cebd2,0x98b8ff,0xfacb86,0x70c6fd,0x8ce4bf,0xf3acdf];
const chapters = [...document.querySelectorAll('.chapter')];
const experience = document.querySelector('.experience');
const sceneWrap = document.querySelector('.scene-wrap');
const view = document.querySelector('.scene-view');
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const mobile = () => matchMedia('(max-width:720px)').matches;
let active = 0, stageProgress = 0, progress = 0, scrollLength = 1, inScene = true, lastScroll = 0;
let lenis;
const dots = CHAPTERS.map((label,i)=>{
  const b=document.createElement('button');b.className='dot';b.type='button';b.title=label;b.setAttribute('aria-label','Go to '+label);
  b.addEventListener('click',()=>goTo(chapters[i]));document.querySelector('#chapter-dots').append(b);return b;
});
function goTo(el) {
  if(!el)return;
  const navOffset=el.classList.contains('chapter')||el.id==='home'?0:-parseInt(getComputedStyle(document.documentElement).getPropertyValue('--nav'));
  if(lenis)lenis.scrollTo(el,{offset:navOffset,duration:1.4});
  else window.scrollTo({top:window.scrollY+el.getBoundingClientRect().top+navOffset,behavior:reduced?'instant':'smooth'});
}
document.querySelectorAll('a[href^="#"]').forEach(a=>a.addEventListener('click',e=>{
  const el=document.getElementById(a.hash.slice(1));if(el){e.preventDefault();goTo(el);history.replaceState(null,'',a.hash)}
  document.querySelector('#nav-links').classList.remove('open');document.querySelector('.nav-toggle').setAttribute('aria-expanded','false');
}));
document.querySelector('.nav-toggle').addEventListener('click',e=>{const b=e.currentTarget,open=b.getAttribute('aria-expanded')!=='true';b.setAttribute('aria-expanded',String(open));document.querySelector('#nav-links').classList.toggle('open',open)});
document.querySelector('#copy-email').addEventListener('click',async()=>{try{await navigator.clipboard.writeText('jaipatel5565@outlook.com');document.querySelector('#contact-status').textContent='Email copied.'}catch{document.querySelector('#contact-status').textContent='Select the email address to copy it.'}});
const bars=document.querySelector('.voice-bars');for(let i=0;i<32;i++){const bar=document.createElement('i');const h=15+Math.abs(Math.sin(i*.58)*Math.cos(i*.17))*83;bar.style.setProperty('--h',h+'%');bar.style.setProperty('--delay',-(i%8)*.13+'s');bars.append(bar)}
function changeChapter(i){
  active=i;dots.forEach((d,j)=>{d.classList.toggle('active',j===i);d.classList.toggle('visited',j<i);d.setAttribute('aria-current',j===i?'step':'false')});
  document.getElementById('chapter-name').textContent=CHAPTERS[i];
  document.getElementById('chapter-count').textContent=String(i).padStart(2,'0')+' / 09';
  document.getElementById('scene-label').textContent=i===0?'INTELLIGENCE / STRATEGY / EXECUTION':i===9?'ALL SIGNALS CONNECTED':CHAPTERS[i].toUpperCase();
  document.querySelector('.scroll-prompt>span:last-child').textContent=i===0?'SCROLL TO EXPLORE':i===9?'CONTINUE TO SELECTED WORK':'SCROLL TO NEXT CAPABILITY';
  if(!reduced&&window.gsap&&i>0)gsap.fromTo(chapters[i].querySelector('.chapter-content'),{y:14,opacity:.55},{y:0,opacity:1,duration:.66,ease:'power2.out',overwrite:'auto'});
}
function updateScroll(){
  const y=window.scrollY, vh=window.innerHeight;
  const scrollMax=document.documentElement.scrollHeight-vh;
  document.querySelector('.top-progress div').style.width=(Math.max(0,Math.min(1,y/Math.max(1,scrollMax)))*100)+'%';
  const base=experience.offsetTop, relative=y-base; scrollLength=experience.offsetHeight-vh;
  inScene=relative<=scrollLength+vh*.3&&relative>=-vh;
  progress=Math.max(0,Math.min(1,relative/Math.max(1,scrollLength)));
  let next=0; const marker=relative+vh*(mobile()?.40:.51);
  chapters.forEach((c,j)=>{if(c.offsetTop<=marker)next=j});
  if(next!==active||!dots[0].classList.contains('active')&&active===0)changeChapter(next);
  stageProgress=Math.max(0,Math.min(1,(relative-chapters[next].offsetTop)/Math.max(1,chapters[next].offsetHeight)));
  lastScroll=y;
}
window.addEventListener('scroll',updateScroll,{passive:true});window.addEventListener('resize',updateScroll);
changeChapter(0);updateScroll();
if (!reduced && window.Lenis) {
  lenis = new window.Lenis({duration:1.12, smoothWheel:true, syncTouch:false, anchors:false});
  lenis.on('scroll', () => {window.ScrollTrigger?.update(); updateScroll()});
}
if (window.gsap && window.ScrollTrigger) {
  gsap.registerPlugin(ScrollTrigger);
  ScrollTrigger.create({trigger:experience,start:'top top',end:'bottom bottom',onUpdate:updateScroll});
  if (!reduced) document.querySelectorAll('.reveal').forEach(el=>{
    gsap.fromTo(el,{y:24,opacity:.35},{y:0,opacity:1,duration:.8,ease:'power2.out',scrollTrigger:{trigger:el,start:'top 88%',once:true}});
  });
}


let render, resize, rendererMode='3D';
const pointer={x:0,y:0};
window.addEventListener('pointermove',e=>{if(!mobile()&&!reduced){pointer.x=(e.clientX/innerWidth-.5)*2;pointer.y=(e.clientY/innerHeight-.5)*2}},{passive:true});
const nodeCoords = Array.from({length:8},(_,i)=>{const angle=i*Math.PI/4+Math.PI/8;return [Math.cos(angle)*4.05,Math.sin(angle)*2.95,Math.sin(angle*2+.6)*1.32]});
let seed=31274;function random(){seed=(seed*1664525+1013904223)>>>0;return seed/4294967296}
function makeTexture(){
  const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d');const r=x.createRadialGradient(64,64,1,64,64,64);r.addColorStop(0,'rgba(255,255,255,1)');r.addColorStop(.13,'rgba(255,255,255,.86)');r.addColorStop(.32,'rgba(255,255,255,.18)');r.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=r;x.fillRect(0,0,128,128);return new THREE.CanvasTexture(c)
}
function init3D(){
  const canvas=document.querySelector('#universe');
  const renderer=new THREE.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'high-performance'});
  renderer.setPixelRatio(Math.min(devicePixelRatio,mobile()?1.5:2));
  renderer.setClearColor(0x080e1b,0);renderer.outputColorSpace=THREE.SRGBColorSpace;
  const scene=new THREE.Scene();scene.fog=new THREE.FogExp2(0x0b1528,.019);
  const camera=new THREE.PerspectiveCamera(48,1,.1,100);
  camera.position.set(0,.5,14);
  const network=new THREE.Group();scene.add(network);
  const positions=nodeCoords.map(p=>new THREE.Vector3(...p));
  const glowTex=makeTexture();
  const glow=(color,size,opacity=.8)=>{
    const sprite=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex,color,transparent:true,opacity,blending:THREE.AdditiveBlending,depthWrite:false}));sprite.scale.set(size,size,1);return sprite;
  };
  const core=new THREE.Group();network.add(core);
  const coreMesh=new THREE.Mesh(new THREE.IcosahedronGeometry(1.05,2),new THREE.MeshBasicMaterial({color:0x193e62,transparent:true,opacity:.7,depthWrite:false}));
  const coreWire=new THREE.Mesh(new THREE.IcosahedronGeometry(1.35,2),new THREE.MeshBasicMaterial({color:0x70dffe,wireframe:true,transparent:true,opacity:.43}));
  const coreInner=new THREE.Mesh(new THREE.IcosahedronGeometry(.62,1),new THREE.MeshBasicMaterial({color:0xf9d7a2,wireframe:true,transparent:true,opacity:.9}));
  const coreGlow=glow(0x59d7ff,5.4,.72);
  core.add(coreMesh,coreWire,coreInner,coreGlow);
  const ringGroup=new THREE.Group();core.add(ringGroup);
  for(let i=0;i<3;i++){const ring=new THREE.Mesh(new THREE.TorusGeometry(1.75+i*.18,.012,6,140),new THREE.MeshBasicMaterial({color:i===1?0xf9d09a:0x83c7ff,transparent:true,opacity:.48}));ring.rotation.set(.7+i*.8,.5+i*.85,.3+i*.5);ringGroup.add(ring)}
  const pointCloud=[];
  for(let i=0;i<460;i++){const theta=random()*2*Math.PI,z=random()*2-1,r=1.47+random()*.12;pointCloud.push(Math.sqrt(1-z*z)*Math.cos(theta)*r,z*r,Math.sqrt(1-z*z)*Math.sin(theta)*r)}
  function points(data,color,size,opacity){const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(data,3));return new THREE.Points(geo,new THREE.PointsMaterial({color,size,map:glowTex,transparent:true,opacity,blending:THREE.AdditiveBlending,depthWrite:false,sizeAttenuation:true}))}
  core.add(points(pointCloud,0xa8e9ff,.083,.83));
  const stars=[];for(let i=0;i<1500;i++)stars.push((random()-.5)*48,(random()-.5)*36,(random()-.5)*42-7);
  const starCloud=points(stars,0x92b9e8,.055,.52);scene.add(starCloud);
  const orbits=new THREE.Group();network.add(orbits);
  for(let i=0;i<3;i++){const curve=new THREE.EllipseCurve(0,0,4.65+i*.25,3.35+i*.18,0,2*Math.PI);const geometry=new THREE.BufferGeometry().setFromPoints(curve.getPoints(180).map(p=>new THREE.Vector3(p.x,p.y,0)));const loop=new THREE.LineLoop(geometry,new THREE.LineBasicMaterial({color:i===1?0x6780a3:0x529db9,transparent:true,opacity:.21}));loop.rotation.set(.22+i*.24,-.3+i*.4,.12-i*.2);orbits.add(loop)}
  const geometries=[new THREE.IcosahedronGeometry(.49,1),new THREE.OctahedronGeometry(.58,0),new THREE.DodecahedronGeometry(.52),new THREE.TorusKnotGeometry(.35,.11,70,8,2,3),new THREE.IcosahedronGeometry(.52,1),new THREE.TetrahedronGeometry(.65,0),new THREE.BoxGeometry(.87,.87,.87),new THREE.OctahedronGeometry(.61,1)];
  const nodes=[],paths=[],beads=[];
  for(let i=0;i<8;i++){
    const g=new THREE.Group();g.position.copy(positions[i]);network.add(g);
    const color=COLORS[i], wire=new THREE.Mesh(geometries[i],new THREE.MeshBasicMaterial({color,wireframe:true,transparent:true,opacity:.85}));
    const solid=new THREE.Mesh(geometries[i],new THREE.MeshBasicMaterial({color,transparent:true,opacity:.10,depthWrite:false}));
    const halo=glow(color,2.2,.67);const outer=new THREE.Mesh(new THREE.TorusGeometry(.78,.012,6,64),new THREE.MeshBasicMaterial({color,transparent:true,opacity:.55}));outer.rotation.set(.6,.8,0);g.add(wire,solid,halo,outer);
    nodes.push({g,wire,solid,halo,outer});
    const p=positions[i];const control=p.clone().multiplyScalar(.48);control.z+=Math.sin(i*1.8)*1.1;
    const curve=new THREE.QuadraticBezierCurve3(new THREE.Vector3(0,0,0),control,p);
    const path=new THREE.Line(new THREE.BufferGeometry().setFromPoints(curve.getPoints(50)),new THREE.LineBasicMaterial({color,transparent:true,opacity:.28,blending:THREE.AdditiveBlending}));
    network.add(path);paths.push({curve,path});
    for(let j=0;j<3;j++){const bead=glow(color,.22,.9);network.add(bead);beads.push({bead,curve,phase:j/3+i*.17,i})}
    const next=positions[(i+1)%8];network.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints([p,next]),new THREE.LineBasicMaterial({color:0x607f9e,transparent:true,opacity:.17})));
  }
  const targetLook=new THREE.Vector3(),smoothLook=new THREE.Vector3(),wanted=new THREE.Vector3(),camGoal=new THREE.Vector3();
  let t0=0;
  resize=()=>{const w=view.clientWidth,h=view.clientHeight;if(!w||!h)return;renderer.setPixelRatio(Math.min(devicePixelRatio,mobile()?1.5:2));renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix()};
  render=(time,dt)=>{
    if(!inScene)return;
    const t=reduced?0:time;
    const hero=reduced||active===0||active===9;
    const s=active===9?1.17:1;
    network.rotation.y=reduced?0:Math.sin(t*.16)*.12+pointer.x*.065;
    network.rotation.x=reduced?0:Math.cos(t*.16)*.055+pointer.y*.04;
    network.scale.lerp(new THREE.Vector3(s,s,s),Math.min(1,dt*2.2));
    coreWire.rotation.y=t*.13;coreWire.rotation.x=t*.09;coreInner.rotation.z=-t*.2;ringGroup.rotation.y=t*.15;ringGroup.rotation.z=t*.07;
    coreGlow.material.opacity=active===9?.96:.68+Math.sin(t*1.4)*.08;
    for(let i=0;i<8;i++){
      const n=nodes[i],hot=active===i+1,level=hot||active===9;
      n.wire.rotation.set(.4+t*(.15+i*.015),.6+t*(.16+i*.01),i*.2+t*.08);n.solid.rotation.copy(n.wire.rotation);n.outer.rotation.y=.5+t*.17+i*.3;
      n.g.scale.lerp(new THREE.Vector3().setScalar(hot?1.45:active===9?1.10:1),Math.min(dt*3,1));
      n.halo.material.opacity=THREE.MathUtils.lerp(n.halo.material.opacity,level?.94:.57,Math.min(dt*3,1));
      paths[i].path.material.opacity=THREE.MathUtils.lerp(paths[i].path.material.opacity,level?.88:active===0?.36:.19,Math.min(dt*3,1));
    }
    beads.forEach(({bead,curve,phase,i})=>{const v=active===9?1.3:active===i+1?.8:.27;const p=((t*v+phase)%1+1)%1;bead.position.copy(curve.getPoint(active===9?1-p:p));bead.material.opacity=(active===i+1||active===9)?1:.45});
    if(hero){wanted.set(0,0,0);camGoal.set((reduced?0:pointer.x*.38+Math.sin(t*.13)*.38),.2+(reduced?0:pointer.y*.3),mobile()?15.5:13.6);if(active===9)camGoal.z*=1.12}
    else{
      wanted.copy(positions[active-1]);wanted.applyMatrix4(network.matrixWorld);
      const angle=(active-1)*Math.PI/4;
      camGoal.copy(wanted).add(new THREE.Vector3(Math.cos(angle)*.85+(reduced?0:pointer.x*.25),Math.sin(angle)*.55+(reduced?0:pointer.y*.16),mobile()?5.5:5.3));
      if(active===5)camGoal.z+=.5;
    }
    const f=reduced?1:1-Math.exp(-dt*2.6);camera.position.lerp(camGoal,f);smoothLook.lerp(wanted,f);camera.lookAt(smoothLook);starCloud.rotation.y=t*.008;renderer.render(scene,camera)
  };
  canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();try{initFallback()}catch{}});
  resize();
}
function initFallback(){
  rendererMode='2D FALLBACK';document.querySelector('#universe').style.display='none';
  const canvas=document.querySelector('#fallback');canvas.style.display='block';const ctx=canvas.getContext('2d');
  let W=1,H=1,dpr=1;let cam=[0,0,13],aim=[0,0,0];
  const stars=Array.from({length:270},()=>[random(),random(),random()*.9+.1]);
  const shapes=[new THREE.IcosahedronGeometry(.49,1),new THREE.OctahedronGeometry(.58),new THREE.DodecahedronGeometry(.52),new THREE.TorusKnotGeometry(.36,.11,45,6,2,3),new THREE.IcosahedronGeometry(.52,1),new THREE.TetrahedronGeometry(.65),new THREE.BoxGeometry(.87,.87,.87),new THREE.OctahedronGeometry(.61,1)];
  const wireVertices=shapes.map(g=>Array.from(new THREE.WireframeGeometry(g).attributes.position.array));
  const coreVertices=Array.from(new THREE.WireframeGeometry(new THREE.IcosahedronGeometry(1.08,2)).attributes.position.array);
  const innerVertices=Array.from(new THREE.WireframeGeometry(new THREE.IcosahedronGeometry(.56,1)).attributes.position.array);
  resize=()=>{dpr=Math.min(devicePixelRatio,2);W=view.clientWidth;H=view.clientHeight;canvas.width=Math.round(W*dpr);canvas.height=Math.round(H*dpr)};
  resize();
  render=(time,dt)=>{
    if(!inScene)return;const t=reduced?0:time;ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,W,H);
    stars.forEach(([x,y,a])=>{ctx.fillStyle='rgba(163,206,246,'+a*.38+')';ctx.fillRect(x*W,y*H,1.5,1.5)});
    const focus=!reduced&&active>0&&active<9?nodeCoords[active-1]:[0,0,0],z=!reduced&&active>0&&active<9?6:13.4;
    const rate=reduced?1:1-Math.exp(-dt*2.7);
    aim=aim.map((x,i)=>x+(focus[i]-x)*rate);cam[2]+=(z-cam[2])*rate;
    const angle=Math.sin(t*.19)*.16;
    function project(p){const x=p[0]*Math.cos(angle)+p[2]*Math.sin(angle)-aim[0],y=p[1]-aim[1],z2=p[2]*Math.cos(angle)-p[0]*Math.sin(angle)-aim[2];const k=Math.min(W,H)*.96/Math.max(1,cam[2]-z2);return [W/2+x*k,H/2-y*k,k]}
    const c=project([0,0,0]);const ps=nodeCoords.map(project);
    function circle(x,y,r,color,alpha){ctx.save();ctx.globalAlpha=alpha;ctx.strokeStyle=color;ctx.lineWidth=1.1;ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.stroke();ctx.restore()}
    function bloom(x,y,r,color){const g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,color+'90');g.addColorStop(1,color+'00');ctx.fillStyle=g;ctx.fillRect(x-r,y-r,r*2,r*2)}
    const line=(a,b,color,alpha)=>{ctx.strokeStyle=color;ctx.globalAlpha=alpha;ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(a[0],a[1]);ctx.lineTo(b[0],b[1]);ctx.stroke();ctx.globalAlpha=1};
    bloom(c[0],c[1],c[2]*2.5,'#61cfff');for(let r=1;r<4;r++)circle(c[0],c[1],c[2]*(.6+r*.29),'#7ddfff',.5);ctx.save();ctx.translate(c[0],c[1]);ctx.rotate(t*.12);for(let i=0;i<3;i++){ctx.beginPath();ctx.ellipse(0,0,c[2]*1.8,c[2]*.55,i*Math.PI/3,0,Math.PI*2);ctx.strokeStyle='#70b9ec80';ctx.stroke()}ctx.restore();
    function drawWire(vertices,center,scale,rot,color,opacity){
      const ca=Math.cos(rot),sa=Math.sin(rot),cb=Math.cos(rot*.53+.4),sb=Math.sin(rot*.53+.4);
      function vertex(i){let x=vertices[i]*scale,y=vertices[i+1]*scale,z=vertices[i+2]*scale;const nx=x*ca+z*sa,nz=-x*sa+z*ca,ny=y*cb-nz*sb;return project([center[0]+nx,center[1]+ny,center[2]+y*sb+nz*cb])}
      ctx.beginPath();for(let i=0;i<vertices.length;i+=6){const a=vertex(i),b=vertex(i+3);ctx.moveTo(a[0],a[1]);ctx.lineTo(b[0],b[1])}ctx.globalAlpha=opacity;ctx.strokeStyle=color;ctx.lineWidth=.95;ctx.stroke();ctx.globalAlpha=1;
    }
    drawWire(coreVertices,[0,0,0],active===9?1.20:1,t*.10,'#7ddfff',active===9?.85:.53);
    drawWire(innerVertices,[0,0,0],1,-t*.17,'#facb86',.78);
    ps.forEach((p,i)=>{const color='#'+COLORS[i].toString(16).padStart(6,'0'),hot=active===i+1||active===9;line(c,p,color,hot?.85:.38);line(p,ps[(i+1)%8],color,.16);const radius=p[2]*(hot?.78:.48);bloom(p[0],p[1],radius*3.4,color);circle(p[0],p[1],radius*1.5,color,.38);
      drawWire(wireVertices[i],nodeCoords[i],hot?1.4:1,t*.21+i*.8,color,hot?.95:.79);for(let j=0;j<3;j++){const base=(t*(hot?.7:.22)+j/3+i*.16)%1;const v=active===9?1-base:base;const x=c[0]+(p[0]-c[0])*v,y=c[1]+(p[1]-c[1])*v;ctx.fillStyle=color;ctx.beginPath();ctx.arc(x,y,2.3,0,Math.PI*2);ctx.fill()}});
  };
}
try{init3D()}catch(error){console.warn('WebGL unavailable; using canvas projection.',error);initFallback()}
if(rendererMode!=='3D')document.getElementById('render-state').textContent='REVENUE ENGINE · LITE';
window.addEventListener('resize',()=>resize?.(),{passive:true});
new ResizeObserver(()=>resize?.()).observe(view);
let last=performance.now();
function frame(now){
  const dt=Math.min((now-last)/1000,.05);last=now;
  lenis?.raf(now);if(render)render(now/1000,dt);requestAnimationFrame(frame)
}
requestAnimationFrame(frame);
const loader=document.querySelector('#loader');document.querySelector('#load-num').textContent='100%';
setTimeout(()=>loader.classList.add('done'),reduced?0:500);
setTimeout(()=>loader.classList.add('done'),2200);
window.addEventListener('pageshow',()=>{updateScroll();resize?.()});
