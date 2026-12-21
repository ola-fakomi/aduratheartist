/* Adura loader: the hand-drawn wordmark "boils" through Frank's 10 variations,
   settles on the main logo and fades away.
   Include once, in <head>:  <script src="loader.js"></script>
   Plays once per browser session. Skipped under prefers-reduced-motion.
   Fires window event "adura:loaded" the moment the page starts to show
   (right away when the loader is skipped). html.aload is set while it runs. */
(function(){
 var H=document.documentElement, KEY='adura-loader-seen';
 var done=function(){window.ADURA_LOADER={active:false};H.classList.remove('aload');dispatchEvent(new Event('adura:loaded'))};
 var seen=false;try{seen=sessionStorage.getItem(KEY)==='1'}catch(e){}
 if(/[?&]loader=1/.test(location.search))seen=false;
 if(seen||matchMedia('(prefers-reduced-motion: reduce)').matches){window.ADURA_LOADER={active:false};
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',function(){setTimeout(done)});else setTimeout(done);return}
 try{sessionStorage.setItem(KEY,'1')}catch(e){}
 window.ADURA_LOADER={active:true};H.classList.add('aload');

 var me=document.currentScript, base=me&&me.src?me.src.replace(/[^\/]*$/,''):'';
 var css=
 'html.aload::after{content:"";position:fixed;inset:0;z-index:2147483000;background:#2f2d31}'+
 'html.aload.aload-on::after{display:none}html.aload body{overflow:hidden}'+
 '#aload{position:fixed;inset:0;z-index:2147483001;background:#2f2d31;color:#ecebe8;display:grid;place-items:center;overflow:hidden;transition:opacity .55s cubic-bezier(.4,0,.2,1) .12s}'+
 '#aload .al-grain{position:absolute;inset:-50%;pointer-events:none;opacity:.16;mix-blend-mode:screen;background-image:url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' width=\'220\' height=\'220\'%3E%3Cfilter id=\'n\'%3E%3CfeTurbulence type=\'fractalNoise\' baseFrequency=\'.9\' numOctaves=\'3\' stitchTiles=\'stitch\'/%3E%3CfeColorMatrix values=\'0 0 0 0 .93  0 0 0 0 .92  0 0 0 0 .91  0 0 0 .5 0\'/%3E%3C/filter%3E%3Crect width=\'100%25\' height=\'100%25\' filter=\'url(%23n)\'/%3E%3C/svg%3E");animation:al-grain .4s steps(3) infinite}'+
 '@keyframes al-grain{0%{transform:translate(0,0)}33%{transform:translate(-4%,3%)}66%{transform:translate(3%,-2%)}}'+
 '#aload .al-stage{position:relative;width:min(76vw,600px);aspect-ratio:720/223.13}'+
 '#aload .al-mark{position:absolute;inset:0}'+
 '#aload .al-mark img{position:absolute;inset:0;width:100%;height:100%;visibility:hidden;-webkit-user-drag:none;user-select:none}'+
 '#aload .al-mark img.on{visibility:visible}'+
 '#aload.out{opacity:0;pointer-events:none}'+
 '#aload.out .al-grain{animation:none}';
 var st=document.createElement('style');st.textContent=css;(document.head||H).appendChild(st);

 var FR=['f01.svg','f02.svg','f03.svg','f04.svg','f05.svg','f06.svg','f07.svg','f08.svg','f09.webp','f10.svg'];
 // tiny per-frame shake so even a held frame feels hand-made
 var J=[[-.4,.5,-.5],[1.1,.4,.6],[-.8,-.2,.45],[0,.5,.5],[.8,1,-.45],[-1,.9,-.3],[-.3,.6,.15],[.3,-.7,-.4],[1,-.2,.6],[.7,0,.35]];
 var MIN=1700, MAX=4000, FPS=10, t0=performance.now(), el, imgs=[], loaded=document.readyState==='complete', exiting=false;
 addEventListener('load',function(){loaded=true});

 function mount(){
  el=document.createElement('div');el.id='aload';el.setAttribute('aria-hidden','true');
  el.innerHTML='<div class="al-grain"></div><div class="al-stage"><div class="al-mark"></div>'+'</div>';
  var mk=el.querySelector('.al-mark');
  FR.forEach(function(f,i){var im=new Image();im.alt='';im.decoding='async';im.src=base+'loader/'+f;im.dataset.i=i;mk.appendChild(im);imgs.push(im);
   (im.decode?im.decode():new Promise(function(r){im.onload=r})).then(function(){im._ok=1},function(){})});
  document.body.appendChild(el);H.classList.add('aload-on');
  (imgs[0].decode?imgs[0].decode():Promise.resolve()).then(function(){imgs[0]._ok=1;start()},start);
  setTimeout(function(){if(!started)finish()},2500); // frames never arrived: don't hold the page
 }
 var started=false,frame=0,shown=0;
 function ready(im){return im._ok===1}
 function show(i){imgs[shown].classList.remove('on');imgs[i].classList.add('on');shown=i;
  var j=J[i];imgs[i].style.transform='translate('+j[0]+'px,'+j[1]+'px) rotate('+j[2]+'deg)'}
 function start(){if(started)return;started=true;show(0);var last=performance.now();
  (function tick(now){if(exiting)return;
   var t=now-t0, p=Math.min(1,t/MIN);
   if(!loaded)p=Math.min(p,.88+.1*Math.min(1,(t-MIN)/(MAX-MIN)));
   if(now-last>=1000/FPS){last=now;
    // walk 1..10 in order, skipping any variation that hasn't loaded yet
    for(var k=1;k<=10;k++){var n=(frame+k)%10;if(ready(imgs[n])){frame=n;break}}
    show(frame)}
   if((p>=1&&loaded)||t>MAX)return land();
   requestAnimationFrame(tick)})(performance.now());
 }
 function land(){exiting=true;show(0);setTimeout(finish,300)}
 function finish(){if(!el||el.classList.contains('out'))return;exiting=true;
  var stage=el.querySelector('.al-stage');
  stage.style.transition='transform .5s cubic-bezier(.4,0,.2,1),opacity .32s';stage.style.transform='scale(.96)';stage.style.opacity=0;
  setTimeout(out,240);
 }
 function out(){el.classList.add('out');done();setTimeout(function(){el.remove()},800)}

 if(document.body)mount();else document.addEventListener('DOMContentLoaded',mount);
})();
