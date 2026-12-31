// Based on the supplied Floating Flower Garden concept by @arpita_techai.
// Personalized cinematic adaptation for Sinchu. All scene artwork is generated in code.
import * as THREE from './vendor/build/three.module.min.js';
import { createCanvasGarden } from './canvas-garden.js';
const $=id=>document.getElementById(id);
const ui=$('ui'),audio=$('soundtrack'),reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const mobile=()=>innerWidth<721, clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)), smooth=(a,b,v)=>{let x=clamp((v-a)/(b-a));return x*x*(3-2*x)}, mix=(a,b,k)=>a+(b-a)*k, TAU=Math.PI*2;
let renderer,scene,camera,flowers,portrait,stars,butterflies=[],moon,meteors=[],ground,stems,halo,ready=false,failed=false;
let started=false,revealed=false,startTime=0,elapsed=0,skipTime=0,desiredMusic=false,chapter=-1,drag=null,orbitX=0,orbitY=0,zoom=1;
let portraitImg=new Image();portraitImg.src='./portrait.webp';
const rand=(a,b)=>a+Math.random()*(b-a);
const duration=48, bloomStart=13, bloomEnd=33;
const colors=['#ff88b8','#ffa4c9','#f4c3e5','#c797ff','#9eb6ff','#fc85b4','#fbdbb3','#d7a9ee','#e56d9f'];
const rgb=hex=>[parseInt(hex.slice(1,3),16)/255,parseInt(hex.slice(3,5),16)/255,parseInt(hex.slice(5,7),16)/255];
function texture(size,draw){let c=document.createElement('canvas');c.width=c.height=size;draw(c.getContext('2d'),size);let t=new THREE.CanvasTexture(c);t.colorSpace=THREE.NoColorSpace;return t}
const heart=(t)=>[Math.sin(t)**3*5.15,-(13*Math.cos(t)-5*Math.cos(2*t)-2*Math.cos(3*t)-Math.cos(4*t))*5.15/16];
let outline=Array.from({length:180},(_,i)=>heart(i/180*TAU));
function inHeart(x,z){let hit=false;for(let i=0,j=outline.length-1;i<outline.length;j=i++){let [xi,zi]=outline[i],[xj,zj]=outline[j];if((zi>z)!=(zj>z)&&x<(xj-xi)*(z-zi)/(zj-zi)+xi)hit=!hit}return hit}
function bloomAtlas(){
 return texture(512,(c,S)=>{
  let cell=S/2;
  for(let v=0;v<4;v++){let cx=cell*(v%2+.5),cy=cell*(Math.floor(v/2)+.5),n=[5,7,12,6][v];
   for(let layer=0;layer<2;layer++){
    let count=layer?n+2:n, r=layer?43:74;
    for(let k=0;k<count;k++){c.save();c.translate(cx,cy);c.rotate(k/count*TAU+(layer?.32:0));let g=c.createLinearGradient(0,-r,0,20);g.addColorStop(0,'rgba(255,255,255,0.98)');g.addColorStop(.45,'rgba(255,255,255,0.89)');g.addColorStop(1,'rgba(134,134,134,0.96)');c.fillStyle=g;
     c.beginPath();c.moveTo(0,8);c.bezierCurveTo(-r*.62,-r*.18,-r*.6,-r*.88,0,-r*1.18);c.bezierCurveTo(r*.6,-r*.88,r*.62,-r*.18,0,8);c.fill();c.strokeStyle='rgba(255,255,255,.22)';c.lineWidth=1.6;c.stroke();c.restore();
    }
   }
   let g=c.createRadialGradient(cx-3,cy-3,0,cx,cy,16);g.addColorStop(0,'white');g.addColorStop(.4,'#edecec');g.addColorStop(1,'#a7a7a7');c.fillStyle=g;c.beginPath();c.arc(cx,cy,14,0,TAU);c.fill();
   for(let k=0;k<12;k++){let a=k/12*TAU;c.fillStyle='#fff';c.beginPath();c.arc(cx+Math.cos(a)*8,cy+Math.sin(a)*8,1.8,0,TAU);c.fill()}
  }
 })
}
function softDisc(){return texture(128,(c,S)=>{let g=c.createRadialGradient(S/2,S/2,0,S/2,S/2,S/2);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.12,'rgba(255,255,255,.85)');g.addColorStop(.34,'rgba(255,255,255,.28)');g.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=g;c.fillRect(0,0,S,S)})}
function moonTexture(){return texture(512,(c,S)=>{let x=S/2,y=S/2,r=102;let g=c.createRadialGradient(x,y,r*.2,x,y,r*2.4);g.addColorStop(0,'rgba(255,228,218,.85)');g.addColorStop(.34,'rgba(255,215,221,.2)');g.addColorStop(1,'rgba(219,160,242,0)');c.fillStyle=g;c.fillRect(0,0,S,S);c.save();c.beginPath();c.arc(x,y,r,0,TAU);c.clip();let d=c.createRadialGradient(x-45,y-44,8,x,y,r*1.22);d.addColorStop(0,'#fffae8');d.addColorStop(.62,'#f6e2db');d.addColorStop(1,'#ad92bd');c.fillStyle=d;c.fillRect(0,0,S,S);for(let i=0;i<300;i++){let px=x+rand(-r,r),py=y+rand(-r,r);c.fillStyle='rgba(132,107,155,'+rand(.012,.10)+')';c.beginPath();c.ellipse(px,py,rand(2,22),rand(2,13),rand(0,TAU),0,TAU);c.fill()}c.restore()})}
function butterflyTexture(){return texture(256,(c,S)=>{c.translate(128,128);for(let side of [-1,1]){c.save();c.scale(side,1);let g=c.createRadialGradient(18,-12,0,60,-8,92);g.addColorStop(0,'#fff');g.addColorStop(.38,'#fff4fc');g.addColorStop(.75,'#d0a9e7');g.addColorStop(1,'rgba(211,161,239,0)');c.fillStyle=g;c.beginPath();c.moveTo(0,12);c.bezierCurveTo(27,-80,115,-96,109,-30);c.bezierCurveTo(106,6,65,22,0,12);c.fill();c.beginPath();c.moveTo(0,8);c.bezierCurveTo(88,0,112,59,56,76);c.bezierCurveTo(25,80,7,41,0,8);c.fill();c.strokeStyle='rgba(255,255,255,.75)';c.lineWidth=2;for(let k=0;k<4;k++){c.beginPath();c.moveTo(3,9);c.quadraticCurveTo(47,-12-k*8,98,-20-k*13);c.stroke()}c.restore()}c.strokeStyle='#ffeffe';c.lineWidth=5;c.beginPath();c.moveTo(0,-25);c.lineTo(0,33);c.stroke();c.lineWidth=2;c.beginPath();c.moveTo(0,-23);c.quadraticCurveTo(-8,-40,-17,-44);c.moveTo(0,-23);c.quadraticCurveTo(8,-40,17,-44);c.stroke()})}
const U={uTime:{value:0},uScale:{value:1},uTex:{value:null},uReveal:{value:0}};
const flowerVS=`
attribute vec4 aDat; attribute vec3 aColor;
uniform float uTime,uScale,uReveal;
varying vec3 vColor;varying vec2 vCell;varying float vLight,vRot;
void main(){vec3 p=position; p.x+=sin(uTime*.75+aDat.z*18.)*.045;p.y+=sin(uTime*1.05+aDat.z*25.)*.04;
vec4 mv=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*mv;
float pulse=.68+.32*sin(uTime*1.6+aDat.z*48.);
float rim=step(.5,aDat.w);float outer=1.-step(-.5,aDat.w);
vLight=mix(.58+.42*pulse,.92+.08*pulse,rim)*(1.-outer*.48)*(1.-(1.-rim)*(1.-outer)*uReveal*.28);
vRot=aDat.z*6.283; vColor=aColor;vCell=vec2(mod(aDat.y,2.),floor(aDat.y/2.));
gl_PointSize=clamp(aDat.x*uScale/max(1.,-mv.z),1.,72.);
}`;
const flowerFS=`uniform sampler2D uTex;varying vec3 vColor;varying vec2 vCell;varying float vLight,vRot;void main(){
vec2 p=gl_PointCoord-.5;float r=length(p);mat2 rot=mat2(cos(vRot),sin(vRot),-sin(vRot),cos(vRot));p=rot*p+.5;
vec4 tex=texture2D(uTex,(vCell+vec2(p.x,1.-p.y))*.5);float a=tex.a*step(0.,p.x)*step(0.,p.y)*step(p.x,1.)*step(p.y,1.);
float g=exp(-r*r*13.)*.21;float alpha=max(a,g);if(alpha<.015)discard;
vec3 col=mix(vColor*.6,vColor*tex.rgb*vLight+vec3(.045)*a,a);gl_FragColor=vec4(col,alpha);
}`;
function pointGeometry(p,c,d){let g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('aColor',new THREE.Float32BufferAttribute(c,3));g.setAttribute('aDat',new THREE.Float32BufferAttribute(d,4));return g}
function createGarden(){
 let p=[],c=[],d=[],stemP=[],stemC=[],gardenSources=[];
 function add(x,z,h,hex,size,rim){
  p.push(x,h,z);c.push(...rgb(hex));d.push(size,Math.floor(rand(0,4)),Math.random(),rim);
  if(rim>=0){gardenSources.push([x,h,z]);stemP.push(x,h*.06,z,x,h,z);let green=rim===1?[.15,.19,.17]:[.12,.23,.19];stemC.push(...green,...green)}
 }
 for(let i=0;i<360;i++){let [x,z]=heart(i/360*TAU);add(x+rand(-.10,.10),z+rand(-.10,.10),rand(.24,.45),i%6?'#fff2eb':'#ffd1e2',rand(.30,.42),1)}
 for(let i=0;i<3600;){let x=rand(-5.3,5.3),z=rand(-4.1,5.6);if(!inHeart(x,z))continue;add(x,z,rand(.10,.38),colors[i%colors.length],rand(.19,.34),0);i++}
 for(let i=0;i<1900;){let a=rand(0,TAU),r=rand(5.7,22),x=Math.cos(a)*r,z=Math.sin(a)*r;if(inHeart(x,z))continue;add(x,z,rand(.1,.32),colors[i%colors.length],rand(.24,.43),-1);i++}
 flowers=new THREE.Points(pointGeometry(p,c,d),new THREE.ShaderMaterial({uniforms:U,vertexShader:flowerVS,fragmentShader:flowerFS,transparent:true,depthWrite:false}));flowers.frustumCulled=false;scene.add(flowers);
 let sg=new THREE.BufferGeometry();sg.setAttribute('position',new THREE.Float32BufferAttribute(stemP,3));sg.setAttribute('color',new THREE.Float32BufferAttribute(stemC,3));stems=new THREE.LineSegments(sg,new THREE.LineBasicMaterial({vertexColors:true,transparent:true,opacity:.28}));scene.add(stems);
 return gardenSources
}
function makePortrait(img,sources){
 // Crop to face and upper shoulders, preserving the supplied photograph's features.
 let W=116,H=142,canvas=document.createElement('canvas');canvas.width=W;canvas.height=H;let ct=canvas.getContext('2d',{willReadFrequently:true});
 let cropH=img.naturalHeight*.79,cropW=img.naturalWidth;ct.drawImage(img,0,0,cropW,cropH,0,0,W,H);let px=ct.getImageData(0,0,W,H).data;
 let p=[],c=[],d=[],orig=[],wid=5.25,hei=6.45;
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){
  let u=(x+.5)/W,v=(y+.5)/H;let dx=(u-.51)/.54,dy=(v-.48)/.59;
  let edge=1-smooth(.81,1.17,Math.sqrt(dx*dx+dy*dy));if(Math.random()>edge)continue;
  let k=(y*W+x)*4,r=px[k]/255,g=px[k+1]/255,b=px[k+2]/255,l=(r+g+b)/3; if(l<.045&&Math.random()<.5)continue;
  c.push(Math.min(1,r*1.09+.035),Math.min(1,g*1.08+.028),Math.min(1,b*1.1+.042));
  p.push((u-.5)*wid+rand(-.018,.018),1.13+(1-v)*hei+rand(-.018,.018),rand(-.04,.04));
  let from=sources[Math.floor(rand(0,sources.length))];orig.push(...from);
  d.push(rand(.074,.104),Math.floor(rand(0,4)),Math.random(),l);
 }
 let geo=pointGeometry(p,c,d);geo.setAttribute('aFrom',new THREE.Float32BufferAttribute(orig,3));
 portrait=new THREE.Points(geo,new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:U,vertexShader:`
 attribute vec3 aFrom;attribute vec4 aDat;attribute vec3 aColor;uniform float uTime,uScale,uReveal;varying vec3 vColor;varying vec2 vCell;varying float vLight,vRot;
 void main(){float w=smoothstep(aDat.z*.39,aDat.z*.39+.61,uReveal);vec3 p=mix(aFrom,position,w);
 float spin=sin(w*3.14159);float a=aDat.z*36.+w*9.;p.x+=cos(a)*spin*(1.3+aDat.z*2.);p.y+=spin*(2.9+aDat.z*1.8);p.z+=sin(a)*spin*2.6;
 p.z+=sin(position.x*1.3+position.y*.8-uTime*.8)*.065*w;
 vec4 mv=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*mv;gl_PointSize=clamp(mix(.26,aDat.x,w)*uScale/max(1.,-mv.z),1.,42.);
 vec3 warm=mix(vec3(1.,.45,.69),vec3(.64,.65,1.),aDat.z);vColor=mix(warm,aColor,smoothstep(.28,.92,w));vLight=smoothstep(0.,.09,uReveal)*(.85+.15*w);vCell=vec2(mod(aDat.y,2.),floor(aDat.y/2.));vRot=aDat.z*6.283;
 }`,fragmentShader:`
 uniform sampler2D uTex;varying vec3 vColor;varying vec2 vCell;varying float vLight,vRot;
 void main(){vec2 p=gl_PointCoord-.5;mat2 rot=mat2(cos(vRot),sin(vRot),-sin(vRot),cos(vRot));p=rot*p+.5;vec4 t=texture2D(uTex,(vCell+vec2(p.x,1.-p.y))*.5);float a=t.a*vLight*step(0.,p.x)*step(0.,p.y)*step(p.x,1.)*step(p.y,1.);if(a<.045)discard;gl_FragColor=vec4(vColor*(.63+.37*t.rgb),a);}
 `}));
 portrait.frustumCulled=false;portrait.visible=false;scene.add(portrait)
}
function makeSky(){
 let p=[],size=[],seed=[],c=[];
 for(let i=0;i<1900;i++){let a=rand(0,TAU),y=rand(4,80),r=rand(53,100);p.push(Math.cos(a)*r,y,Math.sin(a)*r);size.push(rand(1.3,3.9));seed.push(Math.random());c.push(...(i%7===0?[1,.67,.84]:i%4===0?[.69,.76,1]:[.92,.91,1]))}
 let g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('aSize',new THREE.Float32BufferAttribute(size,1));g.setAttribute('aSeed',new THREE.Float32BufferAttribute(seed,1));g.setAttribute('aColor',new THREE.Float32BufferAttribute(c,3));
 stars=new THREE.Points(g,new THREE.ShaderMaterial({uniforms:U,transparent:true,depthWrite:false,vertexShader:`attribute float aSize,aSeed;attribute vec3 aColor;uniform float uTime;varying vec4 v;void main(){vec4 mv=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*mv;gl_PointSize=aSize;v=vec4(aColor,.4+.6*pow(.5+.5*sin(uTime*.8+aSeed*80.),2.));}`,fragmentShader:`varying vec4 v;void main(){float r=length(gl_PointCoord-.5);float a=exp(-r*r*18.);gl_FragColor=vec4(v.rgb,a*v.a);}`}));
 scene.add(stars);
 moon=new THREE.Sprite(new THREE.SpriteMaterial({map:moonTexture(),transparent:true,depthWrite:false,color:0xffffff}));moon.position.set(-14,17,-36);moon.scale.set(12,12,1);scene.add(moon);
 let gt=new THREE.CircleGeometry(55,88);
 ground=new THREE.Mesh(gt,new THREE.ShaderMaterial({transparent:true,side:THREE.DoubleSide,vertexShader:`varying vec2 v;void main(){v=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:`varying vec2 v;void main(){float r=length(v);float k=exp(-r*r*.019);vec3 c=mix(vec3(.025,.018,.063),vec3(.15,.07,.125),k);gl_FragColor=vec4(c,1.-smoothstep(24.,53.,r));}`}));
 ground.rotation.x=-Math.PI/2;ground.position.y=-.045;scene.add(ground);
 // A thin, luminous ring of distant fairy lights gives the garden depth.
 let hp=[],hcol=[],hd=[];for(let i=0;i<390;i++){let a=rand(0,TAU),r=rand(5.5,24);hp.push(Math.cos(a)*r,rand(.55,4.4),Math.sin(a)*r);hcol.push(...rgb(i%3?'#ffc7a5':'#d69bff'));hd.push(rand(.06,.16),0,Math.random(),0)}
 halo=new THREE.Points(pointGeometry(hp,hcol,hd),new THREE.ShaderMaterial({uniforms:U,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,vertexShader:`attribute vec4 aDat;attribute vec3 aColor;uniform float uTime,uScale;varying vec3 c;varying float a;void main(){vec3 p=position+vec3(sin(uTime*.4+aDat.z*50.)*.18,sin(uTime*.85+aDat.z*48.)*.24,cos(uTime*.4+aDat.z*50.)*.18);vec4 mv=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*mv;gl_PointSize=clamp(aDat.x*uScale/max(1.,-mv.z),1.,22.);c=aColor;a=.28+.72*pow(.5+.5*sin(uTime*1.2+aDat.z*90.),2.);}`,fragmentShader:`varying vec3 c;varying float a;void main(){float r=length(gl_PointCoord-.5);gl_FragColor=vec4(c,exp(-r*r*15.)*a);}`}));
 scene.add(halo);
 for(let i=0;i<3;i++){let geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute([0,0,0,0,0,0],3));let line=new THREE.Line(geo,new THREE.LineBasicMaterial({color:0xf4c7e6,transparent:true,opacity:0}));scene.add(line);meteors.push(line)}
}
function makeButterflies(){let t=butterflyTexture();for(let i=0;i<24;i++){let b=new THREE.Sprite(new THREE.SpriteMaterial({map:t,color:new THREE.Color(colors[i%colors.length]),transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}));b.userData={a:rand(0,TAU),r:rand(2.5,7.4),s:rand(.16,.44),h:rand(1.1,3.3),size:rand(.36,.67),f:rand(7,14)};scene.add(b);butterflies.push(b)}}
function size(){if(!renderer)return;camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setPixelRatio(Math.min(devicePixelRatio,mobile()?1.45:1.65));renderer.setSize(innerWidth,innerHeight);U.uScale.value=innerHeight*renderer.getPixelRatio()/(2*Math.tan(THREE.MathUtils.degToRad(42/2)));if(revealed)cameraView(48,performance.now()/1000)}
function cameraView(t,T){
 let a=0,r=19,h=15,lookY=0.3,lookX=0;
 let narrow=mobile(),aspect=innerWidth/innerHeight;
 let gardenDist=narrow?Math.max(22,14/Math.max(.36,aspect)):19;
 if(!started){a=.14+Math.sin(T*.22)*.06;r=gardenDist;h=narrow?21:19;lookY=.7;}
 else if(t<bloomStart){
  let k=smooth(0,12,t);a=.14+TAU*k*.83+Math.sin(T*.13)*.04;r=mix(gardenDist,narrow?19:16,k);h=mix(narrow?21:19,narrow?10.5:10,k);lookY=mix(.7,1.1,k);
 }else{
  let k=smooth(bloomStart,31,t);a=mix(TAU*.83,TAU,k);r=mix(narrow?19:16,narrow?Math.max(19,10/Math.max(.35,aspect)):15.2,k);h=mix(narrow?10.5:10,narrow?5.6:5.1,k);lookY=mix(1.1,narrow?2.9:4.15,k);lookX=mix(0,narrow?0:-2.15,k);
  // After the reveal, orbit gently with drag/pinch or scroll controls.
  if(revealed){a+=orbitX;h+=orbitY*4;r*=zoom;lookX=narrow?0:-2.15;lookY=narrow?2.9:4.15}
 }
 camera.position.set(Math.sin(a)*r,h,Math.cos(a)*r);camera.lookAt(lookX,lookY,0);
}
const chapters=[
 [0,'A new beginning','A new year, a thousand beautiful moments.','The garden awakens'],
 [7,'A little more magic','You deserve more than just a bouquet.','A garden for you'],
 [15,'More than a bouquet','So I made you an entire garden.','The flowers take flight'],
 [25,'Every petal, every color','And every flower found its way to you.','A portrait in bloom'],
 [35,'Here’s to 2027','May this year bring you a thousand reasons to smile.','The final bloom']
];
function setChapter(t){let next=0;chapters.forEach((c,i)=>{if(t>=c[0])next=i});if(next===chapter)return;chapter=next;let c=chapters[next];$('chapter').textContent=c[1];$('storyText').textContent=c[2];$('chapterLabel').textContent=c[3]}
function animate(Tms){let T=Tms/1000;U.uTime.value=reduced?0:T;
 if(started&&!revealed){elapsed=Math.max((Tms-startTime)/1000,0);if(elapsed>=duration)finish();else{setChapter(elapsed);let pct=clamp(elapsed/duration)*100;$('progress').style.width=pct+'%';document.querySelector('.track').setAttribute('aria-valuenow',Math.round(pct));}}
 let t=revealed?duration:elapsed;
 cameraView(t,T);U.uReveal.value=started?smooth(bloomStart,bloomEnd,t):0;if(portrait)portrait.visible=U.uReveal.value>.001;
 if(moon){let a=started?smooth(0,14,t):0;moon.position.x=-14+4*a}
 for(let b of butterflies){let u=b.userData;let a=u.a+T*u.s,r=u.r,pct=U.uReveal.value;let f=reduced?1:.35+.65*Math.abs(Math.sin(T*u.f));b.position.set(Math.cos(a)*r*(1-.35*pct),u.h+Math.sin(T*1.5+u.a)*.3+pct*(1.5+Math.sin(u.a)*.7),Math.sin(a)*r);b.scale.set(u.size*f,u.size,1);b.material.rotation=Math.sin(T*1.2+u.a)*.34;b.material.opacity=.58+.3*Math.sin(T*.9+u.a)**2}
 for(let n=0;n<meteors.length;n++){let line=meteors[n],ph=(T+9*n)%27,k=ph/2.3;line.material.opacity=k<1&&!reduced?Math.sin(k*Math.PI)*.6:0;let x=-24+k*18+n*12,y=24-k*9+n*3,z=-46;let attr=line.geometry.attributes.position;attr.setXYZ(0,x,y,z);attr.setXYZ(1,x-2.4,y+1.2,z);attr.needsUpdate=true;}
 renderer.render(scene,camera)
}
function finish(){revealed=true;started=true;elapsed=duration;ui.className='revealed';$('footerRight').textContent='Drag to look around · Scroll to zoom';$('progress').style.width='100%';if(failed)$('fallback').style.display='block'}
async function setMusic(on){desiredMusic=on;if(on){try{audio.volume=.65;await audio.play()}catch(e){desiredMusic=false;$('entryHint').textContent='Music is unavailable on this device.'}}else audio.pause();$('music').setAttribute('aria-pressed',String(desiredMusic));$('music').setAttribute('aria-label',desiredMusic?'Turn music off':'Turn music on')}
function begin(withMusic=true){if(!ready&&!failed)return;started=true;revealed=false;elapsed=0;startTime=performance.now();chapter=-1;orbitX=orbitY=0;zoom=1;ui.className='playing';setChapter(0);if(withMusic){audio.currentTime=0;setMusic(true)}else if(desiredMusic){audio.currentTime=0;setMusic(true)}if(reduced||failed)finish()}
$('begin').addEventListener('click',()=>begin(true));$('replay').onclick=()=>begin(false);$('again').onclick=()=>begin(false);$('skip').onclick=finish;$('music').onclick=()=>setMusic(!desiredMusic);
$('full').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else if(document.documentElement.requestFullscreen)await document.documentElement.requestFullscreen();else $('full').style.display='none'}catch{}};
if(!document.documentElement.requestFullscreen)$('full').style.display='none';
$('photoBtn').onclick=()=>$('portraitDialog').showModal();$('closePhoto').onclick=()=>$('portraitDialog').close();$('portraitDialog').addEventListener('click',e=>{if(e.target===$('portraitDialog'))$('portraitDialog').close()});
$('world').addEventListener('pointerdown',e=>{if(!revealed)return;drag={x:e.clientX,y:e.clientY,ox:orbitX,oy:orbitY};$('world').setPointerCapture(e.pointerId)});
$('world').addEventListener('pointermove',e=>{if(!drag)return;orbitX=clamp(drag.ox-(e.clientX-drag.x)*.003,-.48,.48);orbitY=clamp(drag.oy+(e.clientY-drag.y)*.004,-.55,.55)});
for(let event of ['pointerup','pointercancel'])$('world').addEventListener(event,()=>drag=null);
$('world').addEventListener('wheel',e=>{if(!revealed)return;e.preventDefault();zoom=clamp(zoom+e.deltaY*.00055,.77,1.4)},{passive:false});
addEventListener('resize',size);
async function init(){try{
 await portraitImg.decode();
 let webCanvas=document.createElement('canvas');let gl=webCanvas.getContext('webgl2',{antialias:true,alpha:true,powerPreference:'high-performance'});if(!gl)throw Error('WebGL2 unavailable');renderer=new THREE.WebGLRenderer({canvas:webCanvas,context:gl,antialias:true,alpha:true,powerPreference:'high-performance'});renderer.setClearColor(0x000000,0);$('world').appendChild(renderer.domElement);scene=new THREE.Scene();camera=new THREE.PerspectiveCamera(42,innerWidth/innerHeight,.05,170);U.uTex.value=bloomAtlas();size();makeSky();let sources=createGarden();makePortrait(portraitImg,sources);makeButterflies();renderer.setAnimationLoop(animate);ready=true;
 }catch(e){console.warn('Using compatibility garden renderer',e);
 try{if(renderer){renderer.setAnimationLoop(null);renderer.dispose();renderer.domElement.remove();renderer=null}createCanvasGarden({img:portraitImg,world:$('world'),mobile,reduced,frame:(now)=>{
   if(started&&!revealed){elapsed=Math.max((now-startTime)/1000,0);if(elapsed>=duration)finish();else{setChapter(elapsed);let pct=clamp(elapsed/duration)*100;$('progress').style.width=pct+'%';document.querySelector('.track').setAttribute('aria-valuenow',Math.round(pct));}}
   return {t:revealed?duration:elapsed,started,revealed,orbitX,orbitY,zoom}
 }});ready=true;
 }catch(err){console.error('Garden unavailable',err);failed=true;$('fallback').style.display='block';$('entryHint').textContent='Your photo is ready.'}
 }
 $('begin').disabled=false;$('beginText').textContent='Begin the garden';
}
init();
