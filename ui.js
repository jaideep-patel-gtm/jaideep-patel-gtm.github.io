const menu=document.querySelector('#menu');
const toggle=document.querySelector('#toggle');
function setMenu(open){menu.classList.toggle('open',open);toggle.setAttribute('aria-expanded',String(open));}
toggle.addEventListener('click',()=>setMenu(!menu.classList.contains('open')));
menu.addEventListener('click',()=>setMenu(false));
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&menu.classList.contains('open')){setMenu(false);toggle.focus();}});
const progress=document.querySelector('#progress');
function update(){progress.style.width=100*scrollY/Math.max(1,document.documentElement.scrollHeight-innerHeight)+'%';}
addEventListener('scroll',update,{passive:true});update();
const reveal=new IntersectionObserver(items=>items.forEach(item=>{if(item.isIntersecting){item.target.classList.add('motion-in');reveal.unobserve(item.target);}}),{threshold:.12});
for(const card of document.querySelectorAll('.station-card,.reveal')){
  reveal.observe(card);
  card.addEventListener('pointermove',e=>{if(e.pointerType==='mouse'){const r=card.getBoundingClientRect();card.style.setProperty('--tilt',((e.clientX-r.left)/r.width-.5)*5+'deg');}});
  card.addEventListener('pointerleave',()=>card.style.removeProperty('--tilt'));
}
document.querySelector('#copy-email').addEventListener('click',async()=>{
  const address=document.querySelector('.email-text').textContent;
  try{await navigator.clipboard.writeText(address);document.querySelector('#contact-status').textContent='Email address copied.';}
  catch{const range=document.createRange();range.selectNodeContents(document.querySelector('.email-text'));const selection=getSelection();selection.removeAllRanges();selection.addRange(range);document.querySelector('#contact-status').textContent='Email selected. Use your copy command.';}
});
const bars=document.querySelector('.voice-bars');
for(let i=0;i<36;i++){const bar=document.createElement('i');bar.style.height=(8+32*Math.abs(Math.sin(i*1.34)*Math.cos(i*.16)))+'px';bars.append(bar);}
