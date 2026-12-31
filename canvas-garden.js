// Perspective Canvas renderer for devices without WebGL.
export function createCanvasGarden({img,world,frame,mobile,reduced}){
 const canvas=document.createElement('canvas');world.appendChild(canvas);const ctx=canvas.getContext('2d',{alpha:false});
 const TAU=Math.PI*2,rand=(a,b)=>a+Math.random()*(b-a),clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),smooth=(a,b,x)=>{let t=clamp((x-a)/(b-a));return t*t*(3-2*t)},lerp=(a,b,k)=>a+(b-a)*k;
 let W,H,DPR,clock=0,last=-1,stars=[],garden=[],lights=[],fly=[],petals=[],palette=['#f9bad9','#ff73b0','#d9a1ec','#bc9dff','#a4c9fd','#f6dbb2','#f5a0cc','#fff3df','#e8a0fd'],sprites=[];
 function flowerSprite(color,kind=0,glow=true){let c=document.createElement('canvas');c.width=c.height=64;let g=c.getContext('2d');g.translate(32,32);
  if(glow){let a=g.createRadialGradient(0,0,0,0,0,31);a.addColorStop(0,color+'70');a.addColorStop(.45,color+'30');a.addColorStop(1,color+'00');g.fillStyle=a;g.fillRect(-32,-32,64,64)}
  let n=[5,8,12,6][kind%4];
  for(let k=0;k<n;k++){g.save();g.rotate(k/n*TAU+kind*.17);let q=g.createLinearGradient(0,2,0,-24);q.addColorStop(0,color);q.addColorStop(.4,color);q.addColorStop(1,'#fff3f4');g.fillStyle=q;g.beginPath();g.moveTo(0,2);g.bezierCurveTo(-11,-3,-12,-23,0,-24);g.bezierCurveTo(12,-23,11,-3,0,2);g.fill();g.restore()}
  g.fillStyle='#fff1cf';g.beginPath();g.arc(0,0,4.2,0,TAU);g.fill();g.fillStyle='#fff';g.beginPath();g.arc(-1,-1,1.3,0,TAU);g.fill();return c
 }
 for(let col of palette) sprites.push(Array.from({length:4},(_,i)=>flowerSprite(col,i)));
 function dotSprite(color){let c=document.createElement('canvas');c.width=c.height=48;let g=c.getContext('2d');let d=g.createRadialGradient(24,24,0,24,24,24);d.addColorStop(0,'#ffffff');d.addColorStop(.1,color);d.addColorStop(.28,color+'88');d.addColorStop(1,color+'00');g.fillStyle=d;g.fillRect(0,0,48,48);return c}
 let sparkSprites=palette.map(dotSprite);
 function heart(t){return [Math.sin(t)**3*5.1,-(13*Math.cos(t)-5*Math.cos(2*t)-2*Math.cos(3*t)-Math.cos(4*t))*5.1/16]}
 const outline=Array.from({length:100},(_,i)=>heart(i/100*TAU))
 function inHeart(x,z){let inside=false;for(let i=0,j=outline.length-1;i<outline.length;j=i++){let [xi,zi]=outline[i],[xj,zj]=outline[j];if((zi>z)!=(zj>z)&&x<(xj-xi)*(z-zi)/(zj-zi)+xi)inside=!inside}return inside}
 function add(x,z,rim){garden.push({x,z,y:rand(.14,.36),s:rim===1?rand(.28,.42):rand(.22,.35),c:rim===1?7:Math.floor(rand(0,palette.length)),k:Math.floor(rand(0,4)),seed:rand(0,TAU),rim})}
 for(let i=0;i<310;i++){let [x,z]=heart(i/310*TAU);add(x+rand(-.10,.10),z+rand(-.10,.10),1)}
 for(let i=0;i<2600;){let x=rand(-5.2,5.2),z=rand(-4,5.5);if(!inHeart(x,z))continue;add(x,z,0);i++}
 for(let i=0;i<1250;){let a=rand(0,TAU),r=rand(5.7,23),x=Math.cos(a)*r,z=Math.sin(a)*r;if(inHeart(x,z))continue;add(x,z,-1);i++}
 for(let i=0;i<260;i++)lights.push({x:rand(-15,15),y:rand(.5,5.5),z:rand(-17,16),c:Math.floor(rand(0,palette.length)),s:rand(.05,.15),phase:rand(0,TAU)});
 for(let i=0;i<24;i++)fly.push({a:rand(0,TAU),r:rand(1.4,7.2),h:rand(.8,3.6),s:rand(.24,.5),c:Math.floor(rand(0,palette.length)),f:rand(8,14),size:rand(.28,.48)});
 for(let i=0;i<440;i++)stars.push({u:Math.random(),v:Math.random()*.89,s:rand(.4,1.7),p:rand(0,TAU),c:i%5===0?'#e4b5f6':'#f4eafa'});
 // Prepare a dense floral portrait using the original image colors, with an organically feathered edge.
 const pw=116,ph=142,pc=document.createElement('canvas');pc.width=pw;pc.height=ph;let pctx=pc.getContext('2d',{willReadFrequently:true});pctx.drawImage(img,0,0,img.naturalWidth,img.naturalHeight*.79,0,0,pw,ph);const pixels=pctx.getImageData(0,0,pw,ph).data;
 const mosaic=document.createElement('canvas');mosaic.width=928;mosaic.height=1136;let m=mosaic.getContext('2d'),tile=8;
 const chosen=[];for(let y=0;y<ph;y++)for(let x=0;x<pw;x++){let u=(x+.5)/pw,v=(y+.5)/ph,r=Math.hypot((u-.51)/.54,(v-.48)/.58),edge=1-smooth(.82,1.18,r);if(Math.random()>edge)continue;let q=(y*pw+x)*4,rr=pixels[q],gg=pixels[q+1],bb=pixels[q+2],lum=(rr+gg+bb)/3;if(lum<18&&Math.random()<.42)continue;
   let cx=(x+.5)*tile+rand(-1.8,1.8),cy=(y+.5)*tile+rand(-1.8,1.8);let R=Math.min(255,rr*1.05+5),G=Math.min(255,gg*1.04+5),B=Math.min(255,bb*1.06+6);let a=rand(0,TAU),size=rand(3.9,5.5);
   m.save();m.translate(cx,cy);m.rotate(a);m.fillStyle='rgb('+Math.round(R)+','+Math.round(G)+','+Math.round(B)+')';m.beginPath();for(let k=0;k<6;k++){let ang=k/6*TAU;m.ellipse(Math.cos(ang)*size*.52,Math.sin(ang)*size*.52,size*.63,size*.38,ang,0,TAU)}m.fill();m.fillStyle='rgba(255,235,244,.23)';m.beginPath();m.arc(0,0,1.3,0,TAU);m.fill();m.restore();
   if(chosen.length<4200&&Math.random()<.32)chosen.push({u,v,rr:R,gg:G,bb:B,seed:Math.random(),c:Math.floor(rand(0,palette.length)),k:Math.floor(rand(0,4)),from:garden[Math.floor(rand(0,2900))]})
 }
 // Mosaic precomputed for high-resolution final reveal; thousands of actual sprites fly into it.
 petals=chosen;
 function resize(){W=innerWidth;H=innerHeight;DPR=Math.min(devicePixelRatio,1.45);canvas.width=Math.round(W*DPR);canvas.height=Math.round(H*DPR);ctx.setTransform(DPR,0,0,DPR,0,0)}
 resize();addEventListener('resize',resize);
 let moon=document.createElement('canvas');moon.width=moon.height=256;let mc=moon.getContext('2d'),mg=mc.createRadialGradient(128,128,0,128,128,126);mg.addColorStop(0,'#fff3df');mg.addColorStop(.36,'#f7d6d0');mg.addColorStop(.37,'#ffd9e15c');mg.addColorStop(.62,'#e7a8d617');mg.addColorStop(1,'#f1c2d200');mc.fillStyle=mg;mc.fillRect(0,0,256,256);mc.save();mc.beginPath();mc.arc(128,128,46,0,TAU);mc.clip();for(let i=0;i<90;i++){mc.fillStyle='rgba(123,102,149,'+rand(.015,.13)+')';mc.beginPath();mc.ellipse(rand(82,174),rand(82,174),rand(2,10),rand(2,7),rand(0,TAU),0,TAU);mc.fill()}mc.restore();
 function butterfly(x,y,size,flap,color){ctx.save();ctx.translate(x,y);ctx.scale(flap,1);ctx.fillStyle=color;ctx.shadowColor=color;ctx.shadowBlur=10;for(let sign of [-1,1]){ctx.save();ctx.scale(sign,1);ctx.beginPath();ctx.moveTo(0,0);ctx.bezierCurveTo(size*.25,-size*.75,size*.9,-size*.63,size*.6,-size*.03);ctx.bezierCurveTo(size*.48,size*.15,size*.18,size*.12,0,0);ctx.fill();ctx.beginPath();ctx.moveTo(0,0);ctx.bezierCurveTo(size*.75,-size*.1,size*.53,size*.64,size*.22,size*.38);ctx.quadraticCurveTo(size*.06,size*.23,0,0);ctx.fill();ctx.restore()}ctx.restore()}
 function render(now){
  requestAnimationFrame(render);if(now-last<30)return;last=now;let {t,started,revealed,orbitX,orbitY,zoom}=frame(now),T=reduced?0:now/1000;
  let bloom=started?smooth(13,33,t):0,fin=started?smooth(27,34,t):0,narrow=mobile();
  // Hand-composed starfield with layered atmosphere.
  ctx.setTransform(DPR,0,0,DPR,0,0);let bg=ctx.createLinearGradient(0,0,0,H);bg.addColorStop(0,'#090719');bg.addColorStop(.36,'#160e30');bg.addColorStop(.70,'#362040');bg.addColorStop(1,'#100a20');ctx.fillStyle=bg;ctx.fillRect(0,0,W,H);
  let neb=ctx.createRadialGradient(W*.62,H*.4,0,W*.62,H*.4,Math.max(W,H)*.65);neb.addColorStop(0,'#6b3a7555');neb.addColorStop(.6,'#3f2d7130');neb.addColorStop(1,'#07051a00');ctx.fillStyle=neb;ctx.fillRect(0,0,W,H);
  for(let s of stars){let x=(s.u*W+Math.sin(T*.04)*8+W)%W,y=s.v*H;ctx.globalAlpha=.22+.58*Math.pow(.5+.5*Math.sin(T*.9+s.p),2);ctx.fillStyle=s.c;ctx.beginPath();ctx.arc(x,y,s.s,0,TAU);ctx.fill()}ctx.globalAlpha=1;
  let md=Math.min(W,H)*(narrow?.30:.32);ctx.drawImage(moon,W*(narrow?.22:.79)-md/2,H*(narrow?.31:.24)-md/2,md,md);
  if(!reduced){let mtime=(T+4)%22;if(mtime<1.6){let k=mtime/1.6,x=W*(.28+k*.45),y=H*(.10+k*.2);ctx.strokeStyle='rgba(255,218,241,'+Math.sin(k*Math.PI)*.7+')';ctx.lineWidth=1.4;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x-W*.05,y-H*.035);ctx.stroke()}}
  // Perspective projection onto the screen, using a moving virtual camera.
  let a,dist,elev,centerY,centerX;let k=smooth(0,12,t);
  if(!started){a=.12+Math.sin(T*.2)*.06;dist=narrow?23:18;elev=narrow?.80:.83;centerY=H*(narrow?.57:.56);centerX=W*.5}
  else if(t<13){a=.12+TAU*.83*k;dist=lerp(narrow?23:18,narrow?20:16,k);elev=lerp(narrow?.80:.83,.60,k);centerY=H*.62;centerX=W*.5}
  else {let q=smooth(13,31,t);a=lerp(TAU*.83,TAU,q)+(revealed?orbitX:0);dist=lerp(narrow?20:16,narrow?20:15,q)*(revealed?zoom:1);elev=lerp(.60,.20,q)+(revealed?orbitY*.12:0);centerY=lerp(H*.62,H*(narrow?.68:.77),q);centerX=lerp(W*.5,W*(narrow?.50:.69),q)}
  let focal=Math.min(W*(narrow?1.64:.9),H*(narrow?1.1:1.18)),sin=Math.sin(a),cos=Math.cos(a),se=Math.sin(elev),ce=Math.cos(elev);
  function project(x,y,z){let xx=x*cos-z*sin,zz=x*sin+z*cos,vy=y*ce-zz*se,depth=dist-zz*ce-y*se;let s=focal/Math.max(.8,depth);return {x:centerX+xx*s,y:centerY-vy*s,s,depth}}
  // Soft light pooled beneath the flowers, adding a hazy night meadow.
  let g=ctx.createRadialGradient(centerX,centerY,0,centerX,centerY,Math.min(W,H)*.64);g.addColorStop(0,'#a0538353');g.addColorStop(.55,'#3e21442a');g.addColorStop(1,'#14081a00');ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
  let gp=[];for(let f of garden){let p=project(f.x,f.y,f.z);if(p.depth<2||p.x<-45||p.x>W+45||p.y<-45||p.y>H+45)continue;gp.push({f,p})}gp.sort((a,b)=>b.p.depth-a.p.depth);
  for(let {f,p} of gp){let s=clamp(f.s*p.s*1.30,2,35);let twinkle=.72+.28*Math.sin(T*1.7+f.seed*10);ctx.globalAlpha=(f.rim===1?.99:f.rim===0?.83:.40)*twinkle*(f.rim===0?1-bloom*.30:1)*(f.rim===-1?smooth(H*.24,H*.55,p.y):1);if(f.rim>=0&&s>5){let base=project(f.x,0,f.z);ctx.strokeStyle='#52705a';ctx.lineWidth=.7;ctx.beginPath();ctx.moveTo(base.x,base.y);ctx.lineTo(p.x,p.y);ctx.stroke()}ctx.drawImage(sprites[f.c][f.k],p.x-s/2,p.y-s/2,s,s)}ctx.globalAlpha=1;
  let portraitW=Math.min(W*(narrow?.82:.39),H*(narrow?.48:.64)*pw/ph),portraitH=portraitW*ph/pw;
  let destX=W*(narrow?.50:.69)+Math.sin(orbitX)*W*.07,destY=H*(narrow?.40:.43)+orbitY*H*.06;
  if(revealed){portraitW/=zoom;portraitH/=zoom}
  // Rose-colored aura surrounding the flowers, never obscuring the portrait.
  if(bloom>0){let a=ctx.createRadialGradient(destX,destY,portraitW*.1,destX,destY,portraitH*.68);a.addColorStop(0,'rgba(249,159,204,'+bloom*.15+')');a.addColorStop(.45,'rgba(177,109,216,'+bloom*.12+')');a.addColorStop(1,'rgba(177,109,216,0)');ctx.fillStyle=a;ctx.fillRect(0,0,W,H);
   if(fin>0){ctx.globalAlpha=fin;ctx.drawImage(mosaic,destX-portraitW/2,destY-portraitH/2,portraitW,portraitH);ctx.globalAlpha=1}
   if(fin<.999){for(let p of petals){let q=smooth(p.seed*.36,p.seed*.36+.64,bloom);if(q<=0)continue;let src=project(p.from.x,p.from.y,p.from.z),destx=destX+(p.u-.5)*portraitW,desty=destY+(p.v-.5)*portraitH;let arc=Math.sin(q*Math.PI),px=lerp(src.x,destx,q)+Math.cos(p.seed*TAU*5+q*6)*arc*W*.20,py=lerp(src.y,desty,q)-arc*H*(.12+p.seed*.18),sz=lerp(Math.max(3,src.s*.23),portraitW/pw*1.9,q);ctx.globalAlpha=(1-fin)*smooth(0,.12,q)*.9;ctx.drawImage(sprites[p.c][p.k],px-sz/2,py-sz/2,sz,sz)}ctx.globalAlpha=1}
  }
  for(let f of lights){let p=project(f.x,f.y+Math.sin(T+f.phase)*.21,f.z);if(p.depth<3)continue;let s=clamp(f.s*p.s*2,2,13);ctx.globalAlpha=.25+.65*Math.pow(.5+.5*Math.sin(T*1.3+f.phase),2);ctx.drawImage(sparkSprites[f.c],p.x-s/2,p.y-s/2,s,s)}ctx.globalAlpha=1;
  for(let b of fly){let aa=b.a+T*b.s,p=project(Math.cos(aa)*b.r,b.h+bloom*1.25+Math.sin(T*1.4+b.a)*.25,Math.sin(aa)*b.r);if(p.depth<2)continue;let s=clamp(b.size*p.s,7,27);ctx.globalAlpha=.66+.25*Math.sin(T+b.a)**2;butterfly(p.x,p.y,s,.35+.65*Math.abs(Math.sin(T*b.f)),palette[b.c])}ctx.globalAlpha=1;
 }
 requestAnimationFrame(render);
}
