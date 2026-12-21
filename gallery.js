import * as THREE from 'three';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
{
/* rooms: Purple has the real pieces; the others hang "coming soon" cards until the images arrive */
const PURPLE=[['growing-old','Growing Old',.818,'Five tiny polaroids, hiding in her hair.'],['lost-soul','The Universe: Lost Soul',.801,'Halo on one side, horns on the other.'],['fix-me','Fix Me',.664,'A face in pieces, floating apart.'],['eid-art','Eid Art',.877,'The light lives in her hands.'],['heavy-is-the-head','Heavy Is the Head',.799,'Look closer: the crown is made of fists.'],['fragments','Fragments',.796,'Three faces, one mask.'],['the-dot','The Dot',.735,'Whole planets, just floating by.'],['ascension','Ascension',.603,'Hair like a storm cloud.'],['control','Control',.781,'Who is pulling the strings?'],['abiola','Abiola',.667,'A halo, eyes closed, at peace.'],['better-half','Better Half',.791,'Two people, one galaxy.'],['planetary','Planetary (DTIYS)',.76,'Every curl is a planet.']];
const ph=list=>list.map(t=>[null,t,.74,'Image coming soon.']);
const ROOMS=[
 {id:'purple',name:'Purple',dot:'#f45fb3',card:'#7b4a8e',cushion:'#7b4a8e',art:PURPLE},
 {id:'white',name:'White',dot:'#ecebe8',card:'#f6f4f0',cushion:'#cfc9c1',art:ph(['Mother Nature Pt 3','The Knot','Eyes','As Above','Inner Child','As Above II','Rose Art Collab'])},
 {id:'gold',name:'Gold',dot:'#f9d36b',card:'#f2c14e',cushion:'#c8962b',art:ph(['Butterfly Hand: Hope','Burn It Down','The Spark Between Us','Transition','Gold Goddess','Recipe for a Broken Heart','Overwhelmed','Rebirth'])},
 {id:'bluegreen',name:'Blue / Green',dot:'#4fdcc2',card:'#4fdcc2',cushion:'#2f8f86',art:ph(['Golden',"Don't Give Up",'Two Faced','Naija to the World','Dream','Face (white)','Face (dark)'])},
];
const R=7,WH=4.6,EYE=1.6,ART_Y=1.62;
let room=ROOMS[0],ART=room.art,N=ART.length,STEP=Math.PI*2/N;

const canvas=document.getElementById('gl');
const renderer=new THREE.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'});
renderer.setPixelRatio(Math.min(devicePixelRatio,2));
renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.0;
renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
const scene=new THREE.Scene();scene.background=new THREE.Color('#e9e3db');
const pm=new THREE.PMREMGenerator(renderer);scene.environment=pm.fromScene(new RoomEnvironment(),.04).texture;scene.environmentIntensity=.12;
const cam=new THREE.PerspectiveCamera(55,1,.05,60);cam.position.set(0,EYE,0);cam.rotation.order='YXZ';
const aniso=renderer.capabilities.getMaxAnisotropy();
const mk=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return [c,c.getContext('2d')]};
const ctex=(c,rep)=>{const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=aniso;if(rep){t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(...rep)}return t};
const rnd=(()=>{let s=7;return()=>(s=(s*16807)%2147483647)/2147483647})();

/* plaster: soft mottled warm white */
function plaster(){const [c,x]=mk(1024,1024);x.fillStyle='#efe9e1';x.fillRect(0,0,1024,1024);
 for(let i=0;i<1800;i++){const r=10+rnd()*70,a=rnd()*.014,cx=rnd()*1024,cy=rnd()*1024;x.fillStyle=rnd()<.5?`rgba(120,100,80,${a})`:`rgba(255,255,255,${a*1.6})`;for(const ox of [-1024,0,1024])for(const oy of [-1024,0,1024]){x.beginPath();x.arc(cx+ox,cy+oy,r,0,7);x.fill()}}
 const d=x.getImageData(0,0,1024,1024),p=d.data;for(let i=0;i<p.length;i+=4){const n=(rnd()-.5)*6;p[i]+=n;p[i+1]+=n;p[i+2]+=n}x.putImageData(d,0,0);return c}
/* oak floor: long boards */
function oak(){const [c,x]=mk(2048,2048);const bw=128;
 for(let col=0;col<2048/bw;col++){let y=-rnd()*900;while(y<2048){const len=700+rnd()*900,l=17+rnd()*3;
  x.fillStyle=`hsl(280 4% ${l}%)`;x.fillRect(col*bw,y,bw,len);
  for(let g=0;g<40;g++){x.strokeStyle=`rgba(255,255,255,${.008+rnd()*.018})`;x.lineWidth=1+rnd()*2;x.beginPath();const gx=col*bw+rnd()*bw;x.moveTo(gx,y);x.bezierCurveTo(gx+rnd()*8-4,y+len*.3,gx+rnd()*8-4,y+len*.7,gx+rnd()*6-3,y+len);x.stroke()}
  x.fillStyle='rgba(0,0,0,.45)';x.fillRect(col*bw,y,bw,2);y+=len}
  x.fillStyle='rgba(0,0,0,.4)';x.fillRect(col*bw,0,2,2048)}
 return c}
const plasterTex=ctex(plaster(),[8,1.4]);
const wallMat=new THREE.MeshStandardMaterial({map:plasterTex,roughness:.92,color:'#ffffff'});
const wall=new THREE.Mesh(new THREE.CylinderGeometry(R,R,WH,160,1,true),wallMat);wall.material.side=THREE.BackSide;wall.position.y=WH/2;wall.receiveShadow=true;scene.add(wall);
// skirting and picture rail
const ring=(r,h,y,mat)=>{const m=new THREE.Mesh(new THREE.CylinderGeometry(r,r,h,160,1,true),mat);m.material.side=THREE.BackSide;m.position.y=y;scene.add(m);return m};
ring(R-.015,.14,.07,new THREE.MeshStandardMaterial({color:'#2f2d31',roughness:.5}));
ring(R-.012,.035,3.35,new THREE.MeshStandardMaterial({color:'#d9d2c8',roughness:.5}));
// floor
const floorTex=ctex(oak(),[3.2,3.2]);
const floor=new THREE.Mesh(new THREE.CircleGeometry(R,128),new THREE.MeshStandardMaterial({map:floorTex,roughness:.28,metalness:0,envMapIntensity:1.6}));
floor.rotation.x=-Math.PI/2;floor.receiveShadow=true;scene.add(floor);
const ao=(()=>{const [c,x]=mk(8,256);const g=x.createLinearGradient(0,0,0,256);g.addColorStop(0,'rgba(50,35,25,0)');g.addColorStop(1,'rgba(50,35,25,.35)');x.fillStyle=g;x.fillRect(0,0,8,256);return ctex(c)})();
const aoWall=new THREE.Mesh(new THREE.CylinderGeometry(R-.02,R-.02,.9,160,1,true),new THREE.MeshBasicMaterial({map:ao,transparent:true,depthWrite:false,side:THREE.BackSide}));aoWall.position.y=.45;scene.add(aoWall);
// ceiling with a round skylight and a glowing cove
const ceil=new THREE.Mesh(new THREE.RingGeometry(1.7,R,128),new THREE.MeshStandardMaterial({color:'#f1ece5',roughness:.95,side:THREE.DoubleSide}));
ceil.rotation.x=Math.PI/2;ceil.position.y=WH;scene.add(ceil);
const sky=new THREE.Mesh(new THREE.CircleGeometry(1.7,96),new THREE.MeshBasicMaterial({color:'#fffaf0'}));sky.rotation.x=Math.PI/2;sky.position.y=WH+.6;scene.add(sky);
const well=new THREE.Mesh(new THREE.CylinderGeometry(1.7,1.7,.6,96,1,true),new THREE.MeshStandardMaterial({color:'#efe8de',roughness:1,side:THREE.BackSide}));well.position.y=WH+.3;scene.add(well);
const cove=new THREE.Mesh(new THREE.TorusGeometry(R-.25,.03,8,200),new THREE.MeshBasicMaterial({color:'#fff1d6'}));cove.rotation.x=Math.PI/2;cove.position.y=WH-.12;scene.add(cove);
// light: soft daylight from the skylight, warm fill, and one spot per work
scene.add(new THREE.HemisphereLight('#f3eee6','#2b2a2e',1.0)); // cool, low fill so the beam can do the talking
const sun=new THREE.DirectionalLight('#fff4e2',.25);sun.position.set(.6,10,.4);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);
Object.assign(sun.shadow.camera,{left:-R,right:R,top:R,bottom:-R,near:1,far:20});sun.shadow.bias=-.0004;sun.shadow.radius=6;scene.add(sun);
// a low round bench in the middle, so the room has a centre
const bench=new THREE.Mesh(new THREE.CylinderGeometry(.95,.95,.42,96),new THREE.MeshStandardMaterial({color:'#e9e3db',roughness:.6}));bench.position.y=.21;bench.castShadow=true;bench.receiveShadow=true;scene.add(bench);
const cushion=new THREE.Mesh(new THREE.CylinderGeometry(.9,.92,.06,96),new THREE.MeshStandardMaterial({color:'#7b4a8e',roughness:.9}));cushion.position.y=.45;scene.add(cushion);

/* dramatic light: a warm low beam through leaves (a gobo), following you round the room */
function leaves(){const S=1024,[c,x]=mk(S,S);x.fillStyle='#fff';x.fillRect(0,0,S,S);x.filter='blur(4px)';x.fillStyle='rgba(0,0,0,.32)';
 const leaf=(cx,cy,len,w,ang)=>{x.save();x.translate(cx,cy);x.rotate(ang);x.beginPath();x.moveTo(0,0);x.quadraticCurveTo(len*.5,-w,len,0);x.quadraticCurveTo(len*.5,w,0,0);x.fill();x.restore()};
 const branch=(x0,y0,ang,len,depth)=>{const x1=x0+Math.cos(ang)*len,y1=y0+Math.sin(ang)*len;x.save();x.lineWidth=Math.max(2,depth*3);x.strokeStyle='rgba(0,0,0,.32)';x.beginPath();x.moveTo(x0,y0);x.lineTo(x1,y1);x.stroke();x.restore();
  for(let k=0;k<11;k++){const t=rnd();leaf(x0+(x1-x0)*t,y0+(y1-y0)*t,28+rnd()*40,7+rnd()*10,ang+(rnd()<.5?-1:1)*(.5+rnd()*.7))}
  if(depth>0){branch(x1,y1,ang-.4-rnd()*.3,len*.72,depth-1);branch(x1,y1,ang+.35+rnd()*.3,len*.7,depth-1)}};
 branch(-40,120,.35,300,3);branch(S+30,260,Math.PI-.5,280,3);branch(200,S+40,-1.2,260,2);branch(S*.75,-40,1.9,240,2);branch(-30,S*.7,-.2,220,2);
 x.filter='none';
 // soft edge so the beam fades out
 const g=x.createRadialGradient(S/2,S/2,S*.28,S/2,S/2,S*.5);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(0,0,0,1)');x.fillStyle=g;x.fillRect(0,0,S,S);
 const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t}
const beam=new THREE.SpotLight('#ffd9a8',38,30,.55,.7,1.2);beam.map=leaves();beam.castShadow=true;beam.shadow.mapSize.set(1024,1024);beam.shadow.bias=-.0005;beam.shadow.camera.near=.5;
scene.add(beam,beam.target);

/* shared frame pieces */
const shadowMat=(()=>{const [c,x]=mk(256,256);const g=x.createRadialGradient(128,128,70,128,128,128);g.addColorStop(0,'rgba(20,16,14,.42)');g.addColorStop(.7,'rgba(20,16,14,.3)');g.addColorStop(1,'rgba(20,16,14,0)');x.fillStyle=g;x.fillRect(0,0,256,256);
 return new THREE.MeshBasicMaterial({map:ctex(c),transparent:true,depthWrite:false})})();
const loader=new THREE.TextureLoader();
const frameMat=new THREE.MeshStandardMaterial({color:'#1c1a1c',roughness:.55,metalness:.1});
const backMat=new THREE.MeshStandardMaterial({color:'#121012',roughness:.9});
const liftMat=new THREE.MeshBasicMaterial({color:'#000',transparent:true,opacity:.55});
const matMat=new THREE.MeshStandardMaterial({color:"#ffffff",roughness:.95});
const SHARED=new Set([shadowMat,frameMat,backMat,liftMat,matMat]);
const wrap=(x,text,max)=>{const out=[];let line='';for(const w of text.split(' ')){const t=line?line+' '+w:w;if(x.measureText(t).width>max&&line){out.push(line);line=w}else line=t}out.push(line);return out};
/* placeholder print: the room colour, the title, a pencilled frame and "image coming soon" */
const lum=h=>{const n=parseInt(h.slice(1),16);return(.3*(n>>16)+.59*(n>>8&255)+.11*(n&255))/255};
function card(title,col){const W=740,H=1000,[c,x]=mk(W,H);x.fillStyle=col;x.fillRect(0,0,W,H);
 const ink=lum(col)>.55?'#2f2d31':'#ffffff';
 // paper grain
 for(let i=0;i<5000;i++){x.fillStyle=rnd()<.5?'rgba(0,0,0,.035)':'rgba(255,255,255,.05)';x.fillRect(rnd()*W,rnd()*H,1.5,1.5)}
 x.strokeStyle=ink;x.globalAlpha=.35;x.lineWidth=3;x.setLineDash([14,12]);x.strokeRect(46,46,W-92,H-92);x.setLineDash([]);x.globalAlpha=1;
 x.fillStyle=ink;x.font='800 92px "Bricolage Grotesque"';const lines=wrap(x,title.toUpperCase(),W-180);
 let y=H/2-(lines.length*88)/2+60;lines.forEach(l=>{x.fillText(l,90,y);y+=88});
 x.font='400 40px "Gochi Hand"';x.globalAlpha=.8;x.fillText('image coming soon',92,y+30);x.globalAlpha=1;
 return ctex(c)}

/* graffiti: a few spray-painted art doodles on the wall between pieces */
const SPRAY=['#f45fb3','#4fdcc2','#f9d36b','#3a9cf2','#2f2d31'];
const logoImg=new Image();logoImg.src='logo.svg';
function spray(draw,col,seed){const [c,x]=mk(512,512);let s=seed;const R_=()=>(s=(s*16807)%2147483647)/2147483647;
 x.lineCap='round';x.lineJoin='round';x.strokeStyle=col;x.fillStyle=col;x.shadowColor=col;x.shadowBlur=7;
 const P=pts=>{x.beginPath();pts.forEach(([a,b],k)=>k?x.lineTo(a+(R_()-.5)*3,b+(R_()-.5)*3):x.moveTo(a,b));x.stroke()};
 const drip=(a,b,len)=>{x.save();x.lineWidth=4;x.beginPath();x.moveTo(a,b);x.lineTo(a+(R_()-.5)*2,b+len);x.stroke();x.beginPath();x.arc(a,b+len,4.5,0,7);x.fill();x.restore()};
 draw(x,P,drip,R_);
 // overspray speckle
 x.shadowBlur=0;for(let i=0;i<260;i++){x.globalAlpha=.25+R_()*.4;x.beginPath();x.arc(256+(R_()-.5)*440,256+(R_()-.5)*440,R_()*1.6,0,7);x.fill()}x.globalAlpha=1;
 return ctex(c)}
const DOODLES=[
 // crown with sparkles
 (x,P,drip)=>{x.lineWidth=14;P([[130,330],[110,170],[200,260],[256,140],[312,260],[402,170],[382,330],[130,330]]);drip(170,330,60);drip(350,330,38);x.lineWidth=8;P([[420,90],[420,150]]);P([[390,120],[450,120]])},
 // spiral with drips
 (x,P,drip)=>{x.lineWidth=13;const pts=[];for(let i=0;i<120;i++){const t=i/120*Math.PI*6,r=8+i*1.6;pts.push([256+Math.cos(t)*r,240+Math.sin(t)*r])}P(pts);drip(330,330,70);drip(200,360,45)},
 // star burst
 (x,P)=>{x.lineWidth=13;const pts=[];for(let i=0;i<=10;i++){const a=-Math.PI/2+i*Math.PI/5,r=i%2?70:170;pts.push([256+Math.cos(a)*r,256+Math.sin(a)*r])}P(pts);x.lineWidth=7;for(let i=0;i<6;i++){const a=i*Math.PI/3+.3;P([[256+Math.cos(a)*200,256+Math.sin(a)*200],[256+Math.cos(a)*235,256+Math.sin(a)*235]])}},
 // the A tag
 (x,P,drip)=>{if(logoImg.complete&&logoImg.naturalWidth){x.save();x.filter='blur(.6px)';x.drawImage(logoImg,40,180,432,113);x.globalCompositeOperation='source-in';x.fillRect(0,0,512,512);x.restore()}drip(120,300,80);drip(300,262,50)},
 // paintbrush stroke
 (x,P,drip)=>{x.lineWidth=40;x.globalAlpha=.9;P([[70,330],[170,260],[280,300],[400,210],[450,190]]);x.globalAlpha=1;drip(160,280,70);drip(290,320,50);drip(410,230,40)},
 // heart
 (x,P)=>{x.lineWidth=14;P([[256,400],[140,300],[110,200],[160,130],[230,140],[256,190],[282,140],[352,130],[402,200],[372,300],[256,400]]);x.lineWidth=7;P([[420,110],[460,80]]);P([[430,150],[480,140]])},
 // halo / planet orbit
 (x,P)=>{x.lineWidth=12;const a=[],b=[];for(let i=0;i<=60;i++){const t=i/60*Math.PI*2;a.push([256+Math.cos(t)*90,256+Math.sin(t)*90]);b.push([256+Math.cos(t)*210,256+Math.sin(t)*58-Math.cos(t)*30])}P(a);P(b.slice(8,52))},
 // paint palette
 (x,P)=>{x.lineWidth=13;const pts=[];for(let i=0;i<=40;i++){const t=i/40*Math.PI*2;pts.push([256+Math.cos(t)*190*(1+.12*Math.sin(3*t)),256+Math.sin(t)*140])}P(pts);[[190,200],[260,170],[330,200],[350,280]].forEach(([a,b])=>{x.beginPath();x.arc(a,b,20,0,7);x.fill()});x.lineWidth=10;x.beginPath();x.arc(190,300,30,0,7);x.stroke()},
 // eye
 (x,P)=>{x.lineWidth=13;P([[90,256],[170,180],[256,160],[342,180],[422,256],[342,332],[256,352],[170,332],[90,256]]);x.beginPath();x.arc(256,256,48,0,7);x.fill();x.lineWidth=7;for(let i=0;i<5;i++){const a=-Math.PI*.85+i*Math.PI*.17;P([[256+Math.cos(a)*130,240+Math.sin(a)*130],[256+Math.cos(a)*175,240+Math.sin(a)*175]])}},
 // loop arrow
 (x,P)=>{x.lineWidth=12;const pts=[];for(let i=0;i<=80;i++){const t=i/80;pts.push([60+t*380,300-Math.sin(t*Math.PI)*90+(t>.35&&t<.6?Math.sin((t-.35)/.25*Math.PI*2)*-60:0)])}P(pts);P([[400,250],[445,300],[390,330]])},
 // pencil
 (x,P)=>{x.lineWidth=12;P([[110,330],[360,180],[400,250],[150,400],[110,330]]);P([[110,330],[60,430],[150,400]]);P([[330,198],[370,268]])},
 // squiggle with dots
 (x,P,drip)=>{x.lineWidth=12;const pts=[];for(let i=0;i<=24;i++)pts.push([70+i*16,256+Math.sin(i*1.1)*60]);P(pts);[[120,150],[220,130],[330,150]].forEach(([a,b])=>{x.beginPath();x.arc(a,b,12,0,7);x.fill()});drip(250,300,50)},
];
const grafHeights=[2.55,.95,2.7,2.35,1.05,2.6,1.0,2.5,1.1,2.65,.9,2.4],grafSize=[1.05,1.15,.95,1.3,1.25,.95,1.15,1.1,.95,1.2,.9,1.05];

/* one group per room, rebuilt when you switch */
let hall=null,pending=0,progress=()=>{},anchors=[],plateEls=[];
function hang(g,i,[file,title,ar,note]){
 const a=i*STEP,f=new THREE.Group();f.position.set(-Math.sin(a)*(R-.045),ART_Y,-Math.cos(a)*(R-.045));f.lookAt(0,ART_Y,0);g.add(f);
 const AH=1.5,AW=AH*ar,GAP=.024,F=.02,D=.075;
 const fw=AW+2*(GAP+F),fh=AH+2*(GAP+F);
 const sh=new THREE.Mesh(new THREE.PlaneGeometry(fw*1.14,fh*1.1),shadowMat);sh.position.set(.035,-.075,.001);f.add(sh);
 const back=new THREE.Mesh(new THREE.PlaneGeometry(fw-2*F,fh-2*F),backMat);back.position.z=.004;f.add(back);
 const bar=(w,h,x,y)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,D),frameMat);m.position.set(x,y,D/2);m.castShadow=true;f.add(m)};
 bar(fw,F,0,fh/2-F/2);bar(fw,F,0,-fh/2+F/2);bar(F,fh-2*F,-fw/2+F/2,0);bar(F,fh-2*F,fw/2-F/2,0);
 const lift=new THREE.Mesh(new THREE.PlaneGeometry(AW,AH),liftMat);lift.position.set(.01,-.014,.03);f.add(lift);
 const art=new THREE.Mesh(new THREE.PlaneGeometry(AW,AH),new THREE.MeshBasicMaterial({color:'#e9e9e9',toneMapped:false}));art.position.z=.045;f.add(art);
 if(file){pending++;const mine=hall;loader.load(`art/${file}.jpg`,t=>{if(mine!==hall){t.dispose();return}t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=aniso;art.material.map=t;art.material.needsUpdate=true;pending--;progress()},undefined,()=>{pending--;progress()})}
 else{art.material.map=card(title,room.card);art.material.color.set('#ffffff')}
 f.updateMatrixWorld(true);
 anchors[i]={side:f.localToWorld(new THREE.Vector3(-fw/2-.1,.05,.02)),below:f.localToWorld(new THREE.Vector3(0,-fh/2-.07,.02))};
}
function graffiti(g,ri){for(let i=0;i<N;i++){const k=(i+ri*5)%DOODLES.length,a=i*STEP-STEP*.575,sz=grafSize[i%12],h=grafHeights[i%12],
 m=new THREE.Mesh(new THREE.PlaneGeometry(sz,sz),new THREE.MeshStandardMaterial({map:spray(DOODLES[k],SPRAY[(i+ri)%SPRAY.length],1000+k*77+ri),transparent:true,depthWrite:false,roughness:.85}));
 m.position.set(-Math.sin(a)*(R-.03),h,-Math.cos(a)*(R-.03));m.lookAt(0,h,0);m.rotateZ((i%3-1)*.12);g.add(m)}}
function dispose(g){g.traverse(o=>{if(o.geometry)o.geometry.dispose();const ms=Array.isArray(o.material)?o.material:[o.material];ms.forEach(m=>{if(!m||SHARED.has(m))return;if(m.map)m.map.dispose();m.dispose()})});scene.remove(g)}
function build(r){
 if(hall)dispose(hall);
 room=r;ART=r.art;N=ART.length;STEP=Math.PI*2/N;pending=0;
 hall=new THREE.Group();scene.add(hall);anchors=[];
 ART.forEach((x,i)=>hang(hall,i,x));graffiti(hall,ROOMS.indexOf(r));
 cushion.material.color.set(r.cushion);
 plates.innerHTML=ART.map(([file,t,,note])=>`<article class="plate" style="--c:${room.dot}"><h3>${esc(t)}</h3><p class="by">Adura (Gbolahan)<br>Digital illustration · ${esc(room.name)} collection</p>${file?`<p class="note">${esc(note)}</p>`:'<span class="soon">image coming soon</span>'}</article>`).join('');plateEls=[...plates.children];
 snaps.innerHTML=ART.map(([,t])=>`<section class="snap" aria-label="${esc(t)}"></section>`).join('');
 last=-1;
}

/* page */
const $=id=>document.getElementById(id);
const esc=s=>s.replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const snaps=$('snaps'),plates=$('plates'),num=$('num'),hint=$('hint'),list=$('roomList'),swapEl=$('swap'),enterEl=$('enter'),btn=$('enterBtn'),btnLabel=$('enterLabel');
const html=document.documentElement;html.classList.add('locked');
const total=ROOMS.reduce((s,r)=>s+r.art.length,0);
$('chips').innerHTML=ROOMS.map(r=>`<span style="--c:${r.dot}"><i></i>${esc(r.name)}</span>`).join('');
list.innerHTML=ROOMS.map(r=>`<li><button type="button" data-id="${r.id}" style="--c:${r.dot}"><i></i><b>${esc(r.name)}</b><small>${r.art.length} pieces${r.art[0][0]?'':' · soon'}</small></button></li>`).join('');
const mark=()=>{list.querySelectorAll('button').forEach(b=>b.toggleAttribute('aria-current',b.dataset.id===room.id));const a=list.querySelector('[aria-current]'),nav=list.parentElement;if(a&&nav.scrollWidth>nav.clientWidth)nav.scrollLeft=Math.max(0,a.parentElement.offsetLeft-a.parentElement.parentElement.offsetLeft-20)};
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
let entered=false,switching=false;
function setRoom(id,push){const r=ROOMS.find(x=>x.id===id);if(!r||switching||(r===room&&hall))return;
 if(!entered||!hall){build(r);mark();return}
 switching=true;swapEl.classList.add('on');
 setTimeout(()=>{build(r);mark();scrollTo({top:0,behavior:'instant'});cur=0;fwd=NEAR*.6;if(push)history.replaceState(null,'','#'+r.id);
  const reveal=()=>{swapEl.classList.remove('on');switching=false};
  if(!pending)setTimeout(reveal,120);else{let waited=0;const iv=setInterval(()=>{waited+=100;if(!pending||waited>2500){clearInterval(iv);reveal()}},100)}
 },RM?0:360)}
list.addEventListener('click',e=>{const b=e.target.closest('button');if(b)setRoom(b.dataset.id,true)});
addEventListener('hashchange',()=>setRoom(location.hash.slice(1),false));

/* entry screen: load the first room behind it, then let them in */
let ready=false;
progress=()=>{const loadedN=ART.filter(a=>a[0]).length-pending,all=ART.filter(a=>a[0]).length||1;
 if(!ready){btn.style.setProperty('--p',Math.round(loadedN/all*100)+'%');if(!pending)open()}};
function open(){if(ready)return;ready=true;btn.disabled=false;btn.classList.add('ready');enterEl.classList.add('ok');btnLabel.textContent='Enter gallery';}
setTimeout(open,9000);
function enter(){if(entered||!ready)return;entered=true;
 const y=((idleYaw%(2*Math.PI))+3*Math.PI)%(2*Math.PI)-Math.PI;yawOff=y;
 enterEl.classList.add('gone');html.classList.remove('locked');html.classList.add('in');scrollTo({top:0,behavior:'instant'});
 if(location.hash.slice(1)!==room.id)history.replaceState(null,'','#'+room.id)}
btn.addEventListener('click',enter);

const go=k=>scrollTo({top:Math.max(0,Math.min(N-1,k))*innerHeight,behavior:'smooth'});
$('prev').onclick=()=>go(Math.round(scrollY/innerHeight)-1);
$('next').onclick=()=>go(Math.round(scrollY/innerHeight)+1);
addEventListener('keydown',e=>{if(!entered){if(e.key==='Enter'&&ready&&document.activeElement===document.body)enter();return}
 if(e.key==='ArrowRight')go(Math.round(scrollY/innerHeight)+1);if(e.key==='ArrowLeft')go(Math.round(scrollY/innerHeight)-1)});
let NEAR=3.9;
function size(){const w=innerWidth,h=innerHeight,asp=w/h;renderer.setSize(w,h,false);cam.aspect=asp;
 const hf=asp<1?50:58;NEAR=asp<1?4.75:3.3;cam.fov=Math.min(78,Math.max(38,2*Math.atan(Math.tan(hf/2*Math.PI/180)/asp)*180/Math.PI));cam.updateProjectionMatrix()}
size();addEventListener('resize',size);
let fwd=1.2,cur=0,mx=0,my=0,tmx=0,tmy=0,last=-1,idleYaw=0,yawOff=0,lt=0;
addEventListener('pointermove',e=>{if(e.pointerType!=='mouse')return;tmx=e.clientX/innerWidth*2-1;tmy=e.clientY/innerHeight*2-1},{passive:true});

const start=ROOMS.find(r=>r.id===location.hash.slice(1))||ROOMS[0];
document.fonts.load('800 46px "Bricolage Grotesque"').then(()=>Promise.all([document.fonts.load('500 26px "DM Sans"'),document.fonts.load('italic 400 26px "DM Sans"'),document.fonts.load('400 40px "Gochi Hand"')])).catch(()=>{}).finally(()=>{
 const go1=()=>{build(start);mark();progress();requestAnimationFrame(loop)};
 if(logoImg.complete)go1();else{logoImg.onload=go1;logoImg.onerror=go1}});

function loop(t){
 requestAnimationFrame(loop);
 const dt=Math.min(64,t-(lt||t));lt=t;
 let yaw,dir;
 if(!entered){
  // behind the entry screen: stand near the middle and turn slowly
  idleYaw+=RM?0:dt*.00005;yaw=idleYaw;fwd+=(1.2-fwd)*.05;dir=yaw;
 }else{
  const target=scrollY/innerHeight,d=target-cur;cur+=RM?d:d*.06;if(Math.abs(d)<.0005)cur=target;
  yawOff*=RM?0:.955;if(Math.abs(yawOff)<.0005)yawOff=0;
  // stand close to each piece; drift back a little only while between two pieces
  const f=Math.min(1,Math.abs(cur-Math.round(cur))*2),away=f*f*(3-2*f),fT=NEAR*(1-(RM?0:.45*away))*(1-Math.min(1,Math.abs(yawOff)*1.5)*.6);fwd+=(fT-fwd)*.07;
  yaw=cur*STEP+yawOff;dir=yaw;
  const k=Math.max(0,Math.min(N-1,Math.round(cur)));
  if(k!==last){last=k;num.textContent=`${room.name} room · ${k+1} of ${N}`}
  hint.style.opacity=cur>.25?0:1;
 }
 mx+=(tmx-mx)*.04;my+=(tmy-my)*.04;
 cam.rotation.y=yaw-mx*.07;cam.rotation.x=-my*.04-.01;
 cam.position.set(-Math.sin(dir)*fwd,EYE,-Math.cos(dir)*fwd);
 {const s=Math.sin(yaw),c=Math.cos(yaw);
  const lx=-2.6,lz=2.2,px=lx*c+lz*-s,pz=-lx*s+lz*c;beam.position.set(px,4.3,pz);
  const sway=RM?0:Math.sin(t/2300)*.05+Math.sin(t/900)*.015;const ta=yaw+.06+sway;beam.target.position.set(-Math.sin(ta)*R,1.9,-Math.cos(ta)*R);}
 renderer.render(scene,cam);
 if(entered)placePlates();
}
const V=new THREE.Vector3();
function placePlates(){const wide=innerWidth>760&&innerWidth/innerHeight>=1;
 plateEls.forEach((el,i)=>{const a=anchors[i],o=Math.max(0,1-Math.abs(cur-i)*2.4);
  if(!a||o<=0){if(el.style.visibility!=='hidden')el.style.visibility='hidden';return}
  V.copy(wide?a.side:a.below).project(cam);if(V.z>1){el.style.visibility='hidden';return}
  const x=(V.x+1)/2*innerWidth,y=(1-V.y)/2*innerHeight;
  el.style.visibility='visible';el.style.opacity=o.toFixed(3);
  el.style.transform=wide?`translate(${(x-el.offsetWidth).toFixed(1)}px,${y.toFixed(1)}px)`:`translate(${(x-el.offsetWidth/2).toFixed(1)}px,${y.toFixed(1)}px)`})}
}
