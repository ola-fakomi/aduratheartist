/* Adura motion layer: micro-interactions borrowed from Frank's reference recording.
   Hooks into the markup built by sc.js; needs no changes to the pages beyond the include.
   - scribbles below the fold draw on as you scroll (scrubbed, like a pen following the page)
   - doodles "boil" like hand-drawn animation, and redraw when you hover them
   - buttons and links get a chalk underline on hover; brush headings wiggle letter by letter
   - cursor parallax on artworks and hero peeks, fanned tiles on Home
   - a charcoal marquee above the footer that follows scroll direction
   - cut-here lines with scissors between Work spreads; About steps light up in turn
   - a rolling word reel on About ("love to draw faces / galaxies / ...")
   All motion is skipped for prefers-reduced-motion, and paused while the marker is in use. */
(function(){
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
const FINE=matchMedia('(hover: hover) and (pointer: fine)').matches;
const root=document.documentElement;
const drawing=()=>document.body.classList.contains('drawing');
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
const NS='http://www.w3.org/2000/svg';
root.classList.add('mo');if(RM)root.classList.add('mo-still');

function start(){
 if(!window.ADURA){return}
 extraFilters();
 band();
 cuts();
 reel();
 splitHeadings();
 if(!RM){hoverMarks();redrawOnHover();wiggle();cursor();}
 collect();
 // re-collect whenever sc.js repaints (resize, fonts, Work re-render)
 let q;new MutationObserver(ms=>{
  if(ms.every(m=>[...m.addedNodes,...m.removedNodes].every(n=>n.nodeType!==1||n.closest?.('.band,.cut,.ink-layer')||n.classList?.contains('hov'))))return;
  cancelAnimationFrame(q);q=requestAnimationFrame(()=>{cuts();collect();kick()});
 }).observe(document.body,{childList:true,subtree:true});
 addEventListener('scroll',kick,{passive:true});addEventListener('resize',kick);
 kick();
}

/* ---------- extra chalk filters, so doodles can boil between three versions of the same line ---------- */
function extraFilters(){
 const base=document.getElementById('chalk');if(!base)return;
 [['chalk-b',11,21],['chalk-c',5,33]].forEach(([id,s1,s2])=>{
  if(document.getElementById(id))return;
  const f=base.cloneNode(true);f.id=id;const t=f.querySelectorAll('feTurbulence');t[0].setAttribute('seed',s1);t[1].setAttribute('seed',s2);
  base.parentNode.appendChild(f);
 });
}

/* ---------- scroll-scrubbed scribbles ---------- */
let items=[];
function collect(){
 const old=new Map(items.map(i=>[i.svg,i]));items=[];
 const vh=innerHeight;
 document.querySelectorAll('svg.sc:not(.still):not(.hov)').forEach(svg=>{
  if(svg.closest('.nav,.mk,.band,.reel'))return;
  const host=svg.classList.contains('arrows')?null:svg.parentElement;
  if(svg.classList.contains('arrows')){
   svg.querySelectorAll(':scope > g').forEach(g=>{
    const o=old.get(g);items.push(o||{svg:g,el:g,paths:[...g.querySelectorAll('path')],cur:-1});
   });return;
  }
  const r=host.getBoundingClientRect(),docTop=r.top+scrollY;
  if(docTop<vh*.72)return; // first screen keeps the timed draw-on from sc.js
  const o=old.get(svg);
  items.push(o&&o.paths[0]?.isConnected?o:{svg,el:host,paths:[...svg.querySelectorAll('path')],cur:-1});
 });
 if(RM)items.forEach(i=>write(i,1));
}
function write(it,p){
 const n=it.paths.length,lag=n>1?.3:0;
 it.paths.forEach((path,k)=>{
  const pk=clamp((p-k*lag)/(1-(n-1)*lag||1));
  path.style.transition='none';path.style.strokeDashoffset=(1-pk).toFixed(4);
 });
 it.cur=p;
}
let raf=0;
function kick(){if(!raf)raf=requestAnimationFrame(frame)}
let lastY=scrollY,vel=0,bandX=0,dir=-1,mx=0,my=0,tmx=0,tmy=0;
function frame(){
 raf=0;let busy=false;const vh=innerHeight;
 // scribbles
 for(const it of items){
  if(it.hold&&performance.now()<it.hold)continue;
  const r=it.el.getBoundingClientRect();if(!r.height&&!r.width)continue;
  const c=r.top+r.height*.5;
  const t=RM?1:clamp((vh*.96-c)/(vh*.42));
  if(it.cur<0){if(t>.999){write(it,1);continue}write(it,0)}
  const d=t-it.cur;
  if(Math.abs(d)>.002){write(it,it.cur+d*.16);busy=true}else if(it.cur!==t)write(it,t);
 }
 if(!RM){
  // scroll velocity → marquee
  const y=scrollY,dy=y-lastY;lastY=y;
  vel+=(dy-vel)*.2;if(Math.abs(dy)>.5)dir=dy>0?-1:1;
  const tr=document.querySelector('.band-track');
  if(tr){const w=tr.scrollWidth/2||1;bandX=(bandX+dir*(.6+Math.min(Math.abs(vel),60)*.35))%w;if(bandX>0)bandX-=w;tr.style.transform=`translate3d(${bandX.toFixed(1)}px,0,0)`;busy=true}
  // hero drift
  root.style.setProperty('--hs',clamp(y/vh).toFixed(3));
  // per-spread parallax on Work and cut-line scissors
  document.querySelectorAll('.spread,.feat,.ahead .me').forEach(el=>{const r=el.getBoundingClientRect();if(r.bottom<-200||r.top>vh+200)return;
   el.style.setProperty('--pp',clamp((r.top+r.height/2-vh/2)/vh,-1,1).toFixed(3))});
  document.querySelectorAll('.cut').forEach(el=>{const r=el.getBoundingClientRect();if(r.top<-50||r.top>vh+50)return;
   el.style.setProperty('--cp',clamp((vh*.95-r.top)/(vh*.75)).toFixed(3))});
  // cursor smoothing
  if(!drawing()){mx+=(tmx-mx)*.08;my+=(tmy-my)*.08}
  root.style.setProperty('--mx',mx.toFixed(3));root.style.setProperty('--my',my.toFixed(3));
  if(Math.abs(tmx-mx)>.002||Math.abs(tmy-my)>.002)busy=true;
 }
 // About steps light up in order
 document.querySelectorAll('.hire .step').forEach(s=>{s.classList.toggle('lit',s.getBoundingClientRect().top<vh*.78)});
 if(busy)kick();
}

/* ---------- cursor ---------- */
function cursor(){
 if(!FINE)return;
 addEventListener('pointermove',e=>{if(e.pointerType!=='mouse'||drawing())return;tmx=e.clientX/innerWidth*2-1;tmy=e.clientY/innerHeight*2-1;kick()},{passive:true});
 document.addEventListener('mouseleave',()=>{tmx=tmy=0;kick()});
 // tiles tilt toward the cursor
 document.addEventListener('pointermove',e=>{
  const t=e.target.closest&&e.target.closest('.tile,.item,.thing');if(!t||drawing())return;
  const r=t.getBoundingClientRect();t.style.setProperty('--tx',((e.clientX-r.left)/r.width*2-1).toFixed(3));t.style.setProperty('--ty',((e.clientY-r.top)/r.height*2-1).toFixed(3));
 },{passive:true});
 document.addEventListener('pointerout',e=>{const t=e.target.closest&&e.target.closest('.tile,.item,.thing');if(t&&!t.contains(e.relatedTarget)){t.style.setProperty('--tx',0);t.style.setProperty('--ty',0)}});
}

/* ---------- redraw a scribble ---------- */
function redraw(svg,dur=.75){
 const it=items.find(i=>i.svg===svg);if(it)it.hold=performance.now()+(dur+.5)*1000;
 const ps=svg.querySelectorAll('path');
 ps.forEach(p=>{p.style.transition='none';p.style.strokeDashoffset=1});
 svg.getBoundingClientRect();
 ps.forEach((p,k)=>{p.style.transition=`stroke-dashoffset ${dur}s cubic-bezier(.55,.1,.3,1) ${k*.14}s`;p.style.strokeDashoffset=0});
}
function redrawOnHover(){
 if(!FINE)return;
 const seen=new WeakMap();
 document.addEventListener('pointerover',e=>{
  if(e.pointerType!=='mouse'||drawing())return;
  const host=e.target.closest&&e.target.closest('.tile,.thing,.step,.item,.doodle,.count,[data-sc]:not(.bk):not(.figure *)');
  if(!host||host.closest('.nav,.mk'))return;
  const now=performance.now();if(now-(seen.get(host)||0)<1400)return;seen.set(host,now);
  const svgs=[...host.querySelectorAll('svg.sc:not(.hov)')].filter(s=>!s.classList.contains('arrows')&&!s.parentElement.classList.contains('bk'));
  svgs.forEach((s,i)=>setTimeout(()=>redraw(s,host.classList.contains('doodle')?.5:.7),i*90));
  if(host.classList.contains('doodle')){host.classList.remove('wob');void host.offsetWidth;host.classList.add('wob')}
 });
}

/* ---------- chalk underline on hover for buttons and links ---------- */
function hoverMarks(){
 if(!FINE)return;
 const sel='.btn,.nav nav a:not([aria-current]),.foot nav a,.next a,.later .it,.picker button';
 document.addEventListener('pointerover',e=>{
  if(e.pointerType!=='mouse'||drawing())return;
  const el=e.target.closest&&e.target.closest(sel);if(!el||el.contains(e.relatedTarget))return;
  let svg=el.querySelector(':scope > svg.hov');
  if(!svg){
   const nav=el.closest('.nav,.picker');
   el.dataset.sc='under';el.dataset.c=nav?'yellow':(el.closest('.coll')?'var(--mark)':'pink');
   el.dataset.w=nav?'2.6':el.classList.contains('btn')?'4':'3.2';
   el.dataset.pad=nav?'-62% -4 -6 -4':el.classList.contains('btn')?'-82% 4 26 4':el.closest('.next')?'-90% 0 18 0':'-70% 0 14 0';
   el.dataset.still='';
   ADURA.paintMark(el);
   ['sc','c','w','pad','still'].forEach(k=>delete el.dataset[k]);
   svg=el.querySelector(':scope > svg.sc');if(!svg)return;
   svg.classList.remove('still');svg.classList.add('hov');
  }
  svg.style.opacity=1;redraw(svg,.45);
 });
 document.addEventListener('pointerout',e=>{
  const el=e.target.closest&&e.target.closest(sel);if(!el||el.contains(e.relatedTarget))return;
  const svg=el.querySelector(':scope > svg.hov');if(!svg)return;
  svg.querySelectorAll('path').forEach(p=>{p.style.transition='stroke-dashoffset .3s ease-in';p.style.strokeDashoffset=-1});
 });
 // repaints would bake our temporary marks in; drop them on resize
 addEventListener('resize',()=>document.querySelectorAll('svg.hov').forEach(s=>s.remove()));
}

/* ---------- brush headings wiggle letter by letter ---------- */
function splitHeadings(){
 document.querySelectorAll('h1.brush,h2.brush,h3.brush').forEach(h=>{
  if(h.dataset.split||h.querySelector('.logomark'))return;h.dataset.split=1;
  if(!h.hasAttribute('aria-label'))h.setAttribute('aria-label',h.textContent.replace(/\s+/g,' ').trim());
  let i=0;
  const walk=n=>{[...n.childNodes].forEach(c=>{
   if(c.nodeType===3){
    if(!c.textContent.trim())return;
    const f=document.createDocumentFragment();
    c.textContent.split(/(\s+)/).forEach(w=>{
     if(!w)return;if(/^\s+$/.test(w)){f.append(w);return}
     const ws=document.createElement('span');ws.className='lw';ws.setAttribute('aria-hidden','true');
     [...w].forEach(ch=>{const l=document.createElement('span');l.className='lt';l.textContent=ch;l.style.setProperty('--i',i++);l.style.setProperty('--j',((i*37)%7-3));ws.append(l)});
     f.append(ws);
    });
    c.replaceWith(f);
   }else if(c.nodeType===1&&!c.matches('svg,.doodle,.reel'))walk(c);
  })};
  walk(h);
 });
}
function wiggle(){
 if(!FINE)return;
 document.addEventListener('pointerover',e=>{
  if(e.pointerType!=='mouse'||drawing())return;
  const h=e.target.closest&&e.target.closest('[data-split]');if(!h||h.contains(e.relatedTarget)||h.classList.contains('wig'))return;
  h.classList.add('wig');setTimeout(()=>h.classList.remove('wig'),900);
 });
}

/* ---------- marquee above the footer ---------- */
function band(){
 const foot=document.querySelector('.foot');if(!foot||document.querySelector('.band'))return;
 const words=['say hi','commissions','prints soon','faces','galaxies','fan art','football','made by hand'];
 const star=`<svg class="bs" viewBox="0 0 40 40" aria-hidden="true"><path d="M20 3 Q22 18 37 20 Q22 22 20 37 Q18 22 3 20 Q18 18 20 3Z"/></svg>`;
 const run=words.map(w=>`<span>${w}</span>${star}`).join('');
 const b=document.createElement('div');b.className='band';b.setAttribute('aria-hidden','true');
 b.innerHTML=`<div class="band-in"><div class="band-track brush">${run}${run}${run}${run}</div></div>`;
 foot.before(b);
}

/* ---------- cut-here lines between Work spreads ---------- */
const SCISSORS=`<svg class="sci" viewBox="0 0 64 40" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="10" cy="9" r="7"/><circle cx="10" cy="31" r="7"/><path class="bl1" d="M16 13 L60 30"/><path class="bl2" d="M16 27 L60 10"/></g></svg>`;
function cuts(){
 document.querySelectorAll('#coll .spread').forEach((sp,k,all)=>{
  if(k===all.length-1)return;const nx=sp.nextElementSibling;if(nx&&nx.classList.contains('cut'))return;
  const c=document.createElement('div');c.className='cut';c.setAttribute('aria-hidden','true');
  c.innerHTML=`<span class="cut-line"></span><span class="cut-s">${SCISSORS}</span><span class="cut-tag hand">cut here</span>`;
  sp.after(c);
 });
}

/* ---------- rolling word reel ---------- */
function reel(){
 const h=document.querySelector('.draws h2.brush');if(!h||h.querySelector('.reel'))return;
 const words=['faces','galaxies','fan art','football','dreams'];
 h.setAttribute('aria-label',h.textContent.trim()+': '+words.join(', '));
 const r=document.createElement('span');r.className='reel';r.setAttribute('aria-hidden','true');
 r.innerHTML=`<span class="reel-win"><span class="reel-track">${words.map(w=>`<span>${w}</span>`).join('')}${`<span>${words[0]}</span>`}</span></span><span class="reel-ring"></span>`;
 h.append(' ',r);
 const win=r.querySelector('.reel-win'),track=r.querySelector('.reel-track'),ring=r.querySelector('.reel-ring'),spans=[...track.children];
 let i=0;
 const fit=()=>{const w=spans[i].getBoundingClientRect().width;win.style.width=w+'px';ring.style.width=w+'px'};
 const ringDraw=()=>{ring.dataset.sc='circle';ring.dataset.c='pink';ring.dataset.w='4';ring.dataset.pad='14 22 10 14';ring.dataset.still='';ring.dataset.seed=7+i;ADURA.paintMark(ring);['sc','c','w','pad','still','seed'].forEach(k=>delete ring.dataset[k]);const s=ring.querySelector('svg');if(s){s.classList.remove('still');s.classList.add('hov');if(!RM)redraw(s,.6)}};
 const go=()=>{
  if(document.hidden||drawing())return;
  i++;track.style.transition='transform .7s cubic-bezier(.5,-.3,.3,1.35)';track.style.transform=`translateY(${-i}em)`;
  fit();ring.querySelector('svg')?.remove();
  setTimeout(()=>{if(i===words.length){i=0;track.style.transition='none';track.style.transform='translateY(0)'}ringDraw()},720);
 };
 requestAnimationFrame(()=>{fit();ringDraw()});
 if(document.fonts)document.fonts.ready.then(()=>{fit();ringDraw()});
 addEventListener('resize',()=>{fit();ringDraw()});
 if(!RM)setInterval(go,2300);
}

if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start();
})();
