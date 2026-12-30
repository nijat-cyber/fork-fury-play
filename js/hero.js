'use strict';
// ═══════════ HERO: fully animated waitress rig (replaces the old static Chars.draw) ═══════════
// Per-character animation state lives on p._a (created lazily, so menu/preview objects work too).
// Motion: distance-driven walk cycle with 2-bone IK legs, counter-swinging arms, body lean + squash/stretch,
// spring-physics ponytail (world space, so it trails behind real movement), skirt/apron sway, tray wobble,
// blinking eyes that glance toward the aim, throw anticipation → whip → follow-through, dash stretch + afterimages,
// hurt flinch, Frenzy aura, footstep dust. Hats/outfits still come from Chars.look/Chars.hat (head centre (0,-23), r≈13).
(function(){
const OL='#2a1a12',SKIN='#f6d2b5',SKIN_D='#e3b293',STK='#f6ece4',STK_D='#d9cbbf',SHOE='#1c1c1c';
const clamp=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,k)=>a+(b-a)*k;
const shade=(hex,f)=>{if(hex[0]!=='#'||hex.length<7)return hex;const n=parseInt(hex.slice(1,7),16);let r=n>>16,g=n>>8&255,b=n&255;
 if(f<0){r*=1+f;g*=1+f;b*=1+f}else{r+=(255-r)*f;g+=(255-g)*f;b+=(255-b)*f}return'rgb('+(r|0)+','+(g|0)+','+(b|0)+')'};
const easeBack=k=>{const c=1.9;return 1+(c+1)*Math.pow(k-1,3)+c*Math.pow(k-1,2)};

function state(p,t){let a=p._a;if(!a){a=p._a={lt:t,ph:0,turn:Math.cos(p.face||0)<0?-1:1,lean:0,sq:1,tray:0,trayV:0,blink:0,nextBlink:t+1+Math.random()*3,hurt:0,pif:0,gh:[],ghT:0,step:0,hair:null,thr:0,look:0}}
 let dt=t-a.lt;a.lt=t;if(!(dt>0)||dt>.1)dt=dt>.1?.1:0;a.dt=dt;return a}

// ── ponytail: verlet chain anchored at the back of the head (world space) ──
function hairPhys(a,ax,ay,dir,dt,scale){const N=7,L=3.5*scale;
 if(!a.hair){a.hair=[];for(let i=0;i<N;i++)a.hair.push({x:ax-dir*i*L*.5,y:ay+i*L*.9,px:ax-dir*i*L*.5,py:ay+i*L*.9})}
 const h=a.hair;h[0].x=h[0].px=ax;h[0].y=h[0].py=ay;
 if(dt>0){const g=330*scale*dt*dt,damp=.9;
  for(let i=1;i<N;i++){const n=h[i],vx=(n.x-n.px)*damp,vy=(n.y-n.py)*damp;n.px=n.x;n.py=n.y;n.x+=vx-dir*g*.35;n.y+=vy+g}
  // rest-shape spring: a high ponytail sticks out backwards and droops, instead of hanging inside the head
  for(let i=1;i<N;i++){const u=i/(N-1),tx=ax-dir*L*i*(1-.35*u),ty=ay+L*i*(.15+.75*u);h[i].x+=(tx-h[i].x)*.10;h[i].y+=(ty-h[i].y)*.10}
  for(let it=0;it<3;it++)for(let i=1;i<N;i++){const A=h[i-1],B=h[i],dx=B.x-A.x,dy=B.y-A.y,d=Math.hypot(dx,dy)||1,k=(d-L)/d;B.x-=dx*k;B.y-=dy*k}}
 return h}

function drawHair(x,h,col,w){if(!h)return;x.lineCap='round';x.lineJoin='round';
 const path=()=>{x.beginPath();x.moveTo(h[0].x,h[0].y);for(let i=1;i<h.length-1;i++){const mx=(h[i].x+h[i+1].x)/2,my=(h[i].y+h[i+1].y)/2;x.quadraticCurveTo(h[i].x,h[i].y,mx,my)}x.lineTo(h[h.length-1].x,h[h.length-1].y)};
 // tapered: draw thick→thin passes
 for(const [lw,c] of [[w+2.6,OL],[w,col]]){x.strokeStyle=c;x.lineWidth=lw;path();x.stroke()}
 const n=h.length,tip=h[n-1],pre=h[n-2];x.fillStyle=col;x.strokeStyle=OL;x.lineWidth=1.3;x.beginPath();x.ellipse(tip.x,tip.y,w*.42,w*.62,Math.atan2(tip.y-pre.y,tip.x-pre.x)-Math.PI/2,0,TAU);x.fill();x.stroke();
 x.strokeStyle='rgba(255,255,255,.28)';x.lineWidth=w*.28;x.beginPath();x.moveTo(h[0].x,h[0].y);x.quadraticCurveTo(h[1].x,h[1].y,(h[1].x+h[2].x)/2,(h[1].y+h[2].y)/2);x.stroke()}

// 2-bone IK: hip (hx,hy) → foot (fx,fy), knee bends toward +x (forward)
function ik(hx,hy,fx,fy,l1,l2){const dx=fx-hx,dy=fy-hy,d=clamp(Math.hypot(dx,dy),.01,l1+l2-.01),a0=Math.atan2(dy,dx),c=Math.acos(clamp((l1*l1+d*d-l2*l2)/(2*l1*d),-1,1)),k=a0-c;return[hx+Math.cos(k)*l1,hy+Math.sin(k)*l1]}

function limb(x,pts,w,col){x.lineCap='round';x.lineJoin='round';for(const [lw,c] of [[w+2.4,OL],[w,col]]){x.strokeStyle=c;x.lineWidth=lw;x.beginPath();x.moveTo(pts[0],pts[1]);for(let i=2;i<pts.length;i+=2)x.lineTo(pts[i],pts[i+1]);x.stroke()}}
function blob(x,fn,fill,lw){x.beginPath();fn();x.fillStyle=fill;x.fill();x.strokeStyle=OL;x.lineWidth=lw||1.6;x.stroke()}

function body(x,p,a,P,t,ghost){
 const sp=Math.hypot(p.vx||0,p.vy||0),run=clamp(sp/220,0,1.25),dash=(p.dashT||0)>0,thr=(p.throwT||0)>0,hurt=a.hurt>0,fren=(p.odBoost||0)>0;
 const hair=P.hair||'#5a3220',dress=fren?'#c0392b':(P.dress||'#2b2d42'),acc=P.acc||'#ff6b9d',dressD=shade(dress,-.35),hairL=shade(hair,.25);
 const ph=a.ph,breathe=Math.sin(t*2.3)*.5,bob=run>.05?Math.abs(Math.sin(ph))*2.6*Math.min(run,1):breathe*.4;
 x.save();x.translate(0,-bob);x.rotate(a.lean);x.scale(a.turn*(2-a.sq),a.sq);
 // ── legs (far leg first, darker) ──
 const stride=Math.min(7.5,sp/30),lift=Math.min(5,sp/45);
 const legs=[[-1,ph+Math.PI],[1,ph]];
 for(const [s,c] of legs){const hx=s*2.6,hy=8;let fx=hx+Math.sin(c)*stride,fy=24.5-Math.max(0,-Math.cos(c))*lift;
  if(dash){fx=hx+(s>0?6:-7);fy=s>0?23:21}if(hurt){fx=hx+s*3-2;fy=24}
  if(!run&&!dash&&!hurt){fx=hx+s*1.2;fy=24.5}
  const [kx,ky]=ik(hx,hy,fx,fy,8.6,8.6),far=s<0;
  limb(x,[hx,hy,kx,ky,fx,fy],4.6,far?STK_D:STK);
  const toe=dash?.25:(run?Math.cos(c)*.25:0);
  blob(x,()=>{x.ellipse(fx+2,fy+1.6,4.8,2.9,toe,0,TAU)},far?'#111':SHOE,1.4);
  if(!far){x.fillStyle='rgba(255,255,255,.35)';x.beginPath();x.ellipse(fx+3,fy+.6,1.8,.8,toe,0,TAU);x.fill()}}
 // ── back arm + tray (spring-lagged) ──
 const tw=a.tray,tr=clamp(a.trayV*.004,-.35,.35);
 const bsx=-6,bsy=-8,thx=-14+tw*.4,thy=-15+tw*.6;
 limb(x,[bsx,bsy,(bsx+thx)/2-2,(bsy+thy)/2+2,thx,thy],3.8,SKIN_D);
 x.save();x.translate(thx-2,thy-2);x.rotate(tr);
 blob(x,()=>x.ellipse(0,0,13,4,0,0,TAU),'#cfd5dc');x.fillStyle='rgba(255,255,255,.55)';x.beginPath();x.ellipse(-3,-1.3,7,1.2,0,0,TAU);x.fill();
 if(!p.carry){blob(x,()=>{x.moveTo(-7,-2);x.quadraticCurveTo(-7,-12,0,-12);x.quadraticCurveTo(7,-12,7,-2);x.closePath()},'#eef1f4');x.fillStyle='rgba(255,255,255,.8)';x.beginPath();x.ellipse(-2.5,-8,1.6,2.6,-.5,0,TAU);x.fill();x.fillStyle=OL;x.beginPath();x.arc(0,-13,1.6,0,TAU);x.fill()}
 x.restore();
 // ── skirt (sways against motion) ──
 const sway=clamp(-a.vxs*.012,-4,4)+(run?Math.sin(ph*2)*.8:Math.sin(t*1.7)*.3),flare=dash?3:0;
 const sk=()=>{x.moveTo(-7.5,-3);x.lineTo(7.5,-3);x.quadraticCurveTo(10+flare*.5,5,13.5+sway+flare,14);
  for(let i=0;i<=6;i++){const u=i/6,hx=lerp(13.5+sway+flare,-13.5+sway*.6-flare,u),hy=14+Math.sin(u*Math.PI)*2.6;x.quadraticCurveTo(hx+2.2,hy+2.4,hx,hy)}
  x.quadraticCurveTo(-10,5,-7.5,-3)};
 const g=x.createLinearGradient(-12,0,12,0);g.addColorStop(0,dressD);g.addColorStop(.55,dress);g.addColorStop(1,shade(dress,.12));
 blob(x,sk,g);
 // petticoat frill peeking at the hem
 x.strokeStyle='#fff';x.lineWidth=1.6;x.beginPath();for(let i=0;i<=8;i++){const u=i/8,hx=lerp(12.6+sway+flare,-12.6+sway*.6-flare,u),hy=15.6+Math.sin(u*Math.PI)*2.6;i?x.lineTo(hx,hy):x.moveTo(hx,hy)}x.stroke();
 // ── apron ──
 const as=sway*.7;
 blob(x,()=>{x.moveTo(-5,-2);x.lineTo(5,-2);x.quadraticCurveTo(8,5,8.5+as,12);x.quadraticCurveTo(4+as,14.5,0+as,13.6);x.quadraticCurveTo(-4+as,14.5,-8.5+as,12);x.quadraticCurveTo(-8,5,-5,-2)},'#fff');
 x.strokeStyle='rgba(0,0,0,.08)';x.lineWidth=1.2;x.beginPath();x.moveTo(-2+as*.4,0);x.lineTo(-3+as,12);x.moveTo(3+as*.4,0);x.lineTo(4+as,12);x.stroke();
 // pocket
 x.strokeStyle='rgba(0,0,0,.18)';x.lineWidth=1;x.beginPath();x.moveTo(-3.5+as*.5,6);x.quadraticCurveTo(0+as*.5,8,3.5+as*.5,6);x.stroke();
 // ── bodice ──
 const by=breathe*.3;
 blob(x,()=>{x.moveTo(-7,-10+by);x.quadraticCurveTo(0,-12+by,7,-10+by);x.lineTo(7.5,-2);x.quadraticCurveTo(0,0,-7.5,-2);x.closePath()},dress);
 blob(x,()=>{x.moveTo(-4.5,-10+by);x.lineTo(4.5,-10+by);x.lineTo(4.2,-2.5);x.lineTo(-4.2,-2.5);x.closePath()},'#fff',1.3);
 // waist ribbon + bow at the back
 x.fillStyle=acc;x.strokeStyle=OL;x.lineWidth=1.2;x.beginPath();x.rect(-8,-4,16,2.8);x.fill();x.stroke();
 const bw=Math.sin(t*6+ph)*.6*Math.min(1,run+.2);
 blob(x,()=>{x.moveTo(-8,-2.6);x.lineTo(-13,-6+bw);x.lineTo(-13.5,.5+bw);x.closePath();x.moveTo(-8,-2.6);x.lineTo(-11,4+bw);x.lineTo(-8.5,4.6+bw);x.closePath()},acc,1.2);
 // collar
 blob(x,()=>{x.moveTo(-4.5,-10.5+by);x.quadraticCurveTo(-2,-7+by,0,-9.6+by);x.quadraticCurveTo(2,-7+by,4.5,-10.5+by);x.quadraticCurveTo(0,-12+by,-4.5,-10.5+by)},'#fff',1.2);
 // ── front arm: swing / throw wind-up → whip → follow-through ──
 const fsx=6.5,fsy=-8+by;let ang;
 if(thr){const k=clamp(1-(p.throwT||0)/.15,0,1);ang=k<.3?lerp(.3,-2.5,k/.3):lerp(-2.5,1.15,easeBack(clamp((k-.3)/.7,0,1)))}
 else if(dash)ang=-.9;else if(hurt)ang=-2.2;else ang=.25+Math.sin(ph+Math.PI)*.75*Math.min(run,1)+breathe*.05;
 const ex=fsx+Math.sin(ang)*6.2,ey=fsy+Math.cos(ang)*6.2,ang2=ang+(thr?.5:.35),hx2=ex+Math.sin(ang2)*6,hy2=ey+Math.cos(ang2)*6;
 limb(x,[fsx,fsy,ex,ey,hx2,hy2],3.9,SKIN);
 blob(x,()=>x.arc(hx2,hy2,2.3,0,TAU),SKIN,1.2);
 if(thr&&(p.throwT||0)>.06){x.save();x.translate(hx2,hy2);x.rotate(-ang+Math.PI);x.strokeStyle='#cfd3d8';x.lineWidth=2;x.lineCap='round';x.beginPath();x.moveTo(0,0);x.lineTo(0,9);x.stroke();for(const o of[-1.5,0,1.5]){x.beginPath();x.moveTo(o,9);x.lineTo(o,13);x.stroke()}x.restore()}
 // puff sleeves
 for(const [sx,c] of [[-6.6,dressD],[6.6,dress]]){blob(x,()=>x.ellipse(sx,-8.4+by,4.1,3.6,0,0,TAU),c,1.4);x.fillStyle='#fff';x.strokeStyle=OL;x.lineWidth=1;x.beginPath();x.ellipse(sx+(sx>0?.6:-.6),-5.4+by,3.4,1.2,0,0,TAU);x.fill();x.stroke()}
 // ponytail: physics runs in world space (see draw) — undo this rig's transform to draw it between tray and head
 if(!ghost&&a.hpts){x.save();x.scale(1/(a.turn*(2-a.sq)),1/a.sq);x.rotate(-a.lean);x.translate(0,bob);x.translate(-p.x,-p.y);drawHair(x,a.hpts,hair,5.6);
  const h0=a.hpts[0];x.fillStyle=acc;x.strokeStyle=OL;x.lineWidth=1.2;x.beginPath();x.ellipse(h0.x,h0.y,2.8,2.2,0,0,TAU);x.fill();x.stroke();x.restore()}
 // ── head ──
 const hb=(run?Math.sin(ph*2+.6)*.7:breathe*.5)-(hurt?1.5:0),tilt=(hurt?-.28:0)+(thr?.08:0)+Math.sin(t*1.3)*.02*(1-Math.min(run,1));
 x.save();x.translate(0,-23+hb);x.rotate(tilt);x.translate(0,23);
 blob(x,()=>x.ellipse(-.5,-23,13,12.6,0,0,TAU),hair);
 blob(x,()=>x.ellipse(1.6,-21,10.4,10.6,0,0,TAU),SKIN);
 // ear
 blob(x,()=>x.ellipse(-6.5,-19.5,2.2,3,0,0,TAU),SKIN_D,1.2);
 // bangs
 x.beginPath();x.moveTo(-12.6,-19);x.quadraticCurveTo(-13.4,-36.5,.5,-36);x.quadraticCurveTo(13.6,-36,12.8,-22);
 x.quadraticCurveTo(11.4,-25,10.4,-26.4);x.quadraticCurveTo(9,-22.5,6.8,-23);x.quadraticCurveTo(5.2,-26.6,3.4,-27.4);x.quadraticCurveTo(1.6,-23.6,-1,-24);x.quadraticCurveTo(-2.6,-27,-4.2,-27.8);x.quadraticCurveTo(-6.4,-23.4,-8.6,-24.2);x.quadraticCurveTo(-9.6,-21.5,-12.6,-19);
 x.fillStyle=hair;x.fill();x.strokeStyle=OL;x.lineWidth=1.6;x.stroke();
 x.strokeStyle=hairL;x.lineWidth=1.6;x.lineCap='round';x.beginPath();x.arc(-1,-27,8.6,-2.6,-1.6);x.stroke();
 // headband in accent colour (under hats it is hidden anyway)
 if(P.hat==='band'){x.strokeStyle=OL;x.lineWidth=4.6;x.beginPath();x.arc(-.5,-23,12.4,-2.75,-.45);x.stroke();x.strokeStyle=acc;x.lineWidth=2.6;x.stroke()}
 Chars.hat(x,P,(fn,f)=>blob(x,fn,f));
 // face
 const look=clamp(a.look,-1,1),blink=a.blink>0||hurt;
 for(const ex2 of[2.6,8.6]){const pxo=look*.7;
  if(blink){x.strokeStyle=OL;x.lineWidth=1.5;x.lineCap='round';x.beginPath();if(hurt){x.moveTo(ex2-1.8,-21.6);x.lineTo(ex2+1.2,-20);x.lineTo(ex2-1.8,-18.6)}else{x.moveTo(ex2-2,-20);x.quadraticCurveTo(ex2,-18.6,ex2+2,-20)}x.stroke()}
  else{x.fillStyle='#fff';x.beginPath();x.ellipse(ex2,-20,2.3,3.1,0,0,TAU);x.fill();x.fillStyle=fren?'#c0392b':'#5a3220';x.beginPath();x.ellipse(ex2+pxo,-19.8,1.75,2.6,0,0,TAU);x.fill();x.fillStyle=OL;x.beginPath();x.ellipse(ex2+pxo,-19.6,1,1.6,0,0,TAU);x.fill();x.fillStyle='#fff';x.beginPath();x.arc(ex2+pxo+.7,-21,.8,0,TAU);x.arc(ex2+pxo-.5,-18.6,.4,0,TAU);x.fill();
   x.strokeStyle=OL;x.lineWidth=1.3;x.beginPath();x.ellipse(ex2,-20,2.3,3.1,0,-2.9,-.25);x.stroke()}}
 // brows react to state
 const bra=dash||thr||fren?.22:hurt?-.3:0;x.strokeStyle=shade(hair,-.3);x.lineWidth=1.3;x.lineCap='round';
 for(const [bx,s] of [[2.6,1],[8.6,-1]]){x.beginPath();x.moveTo(bx-2,-24.3+s*bra*2.5);x.lineTo(bx+2,-24.3-s*bra*2.5);x.stroke()}
 x.fillStyle='rgba(255,120,140,.42)';x.beginPath();x.ellipse(.6,-15.6,2.5,1.4,0,0,TAU);x.ellipse(11,-15.6,2,1.3,0,0,TAU);x.fill();
 if(P.chef){x.fillStyle=hair;x.beginPath();x.ellipse(4,-14.8,3,1.4,.2,0,TAU);x.ellipse(8.5,-14.8,3,1.4,-.2,0,TAU);x.fill()}
 else{x.strokeStyle=OL;x.lineWidth=1.2;x.lineCap='round';x.beginPath();
  if(hurt){x.ellipse(6.2,-14.4,1.6,1.9,0,0,TAU);x.fillStyle='#7a2b2b';x.fill();x.stroke()}
  else if(thr){x.ellipse(6.4,-14.6,1.5,1.3,0,0,TAU);x.fillStyle='#7a2b2b';x.fill();x.stroke()}
  else if(dash||fren){x.moveTo(4.2,-15.2);x.quadraticCurveTo(6.4,-13.4,8.6,-15.4);x.stroke()}
  else{x.arc(6,-15.6,1.9,.25,Math.PI-.25);x.stroke()}}
 x.restore();
 x.restore()}

Object.assign(Chars,{
draw(x,p,t){const P=p.look||Chars.look(p.pilot,Save.d.outfit),a=state(p,t),dt=a.dt;
 const vx=p.vx||0,vy=p.vy||0,sp=Math.hypot(vx,vy),dash=(p.dashT||0)>0,live=typeof Game!=='undefined'&&p===Game.p;
 // ── update animation state ──
 const dir=Math.cos(p.face||0)<0?-1:1;
 a.turn=dt?lerp(a.turn,dir,1-Math.exp(-dt*22)):dir;
 a.vxs=dt?lerp(a.vxs||0,vx,1-Math.exp(-dt*8)):vx;
 a.ph+=sp*dt*.052;
 const tl=clamp(vx/520,-1,1)*.16+(dash?.28*dir:0);a.lean=dt?lerp(a.lean,tl,1-Math.exp(-dt*12)):tl;
 const ts=dash?.86:1;a.sq=dt?lerp(a.sq,ts,1-Math.exp(-dt*18)):ts;
 if(dt){const acc=(vx-(a.pvx||0))/dt;a.pvx=vx;a.trayV=lerp(a.trayV,acc,.2);a.tray+=(clamp(-a.trayV*.0016,-3,3)-a.tray)*Math.min(1,dt*14)}
 if((p.iframe||0)>a.pif+.2)a.hurt=.38;a.pif=p.iframe||0;if(a.hurt>0)a.hurt-=dt;
 if(t>=a.nextBlink){a.blink=.12;a.nextBlink=t+1.6+Math.random()*3.4}if(a.blink>0)a.blink-=dt;
 a.look=lerp(a.look,(p.throwT||0)>0?1:clamp(Math.abs(vx)/300,0,1)*.6,.15);
 // footstep dust
 if(live&&dt&&sp>140&&!dash){const s=Math.sign(Math.cos(a.ph));if(s!==a.step&&s<0&&FX.burst)FX.burst(p.x-dir*4,p.y+25,2,'#d9c3a5',36,3,.35);a.step=s}
 // dash afterimages
 if(dt){if(dash&&!Shift.reduced&&(a.ghT-=dt)<=0){a.ghT=.095;a.gh.push({x:p.x,y:p.y,l:.095})}for(const g of a.gh)g.l-=dt;a.gh=a.gh.filter(g=>g.l>0)}
 // ── draw ──
 const shadowK=1-clamp(Math.abs(Math.sin(a.ph))*.15*Math.min(1,sp/220),0,.2);
 x.save();x.translate(p.x,p.y);x.fillStyle='rgba(0,0,0,.28)';x.beginPath();x.ellipse(0,27,16*shadowK,5.5*shadowK,0,0,TAU);x.fill();x.restore();
 for(const g of a.gh){x.save();const al=x.globalAlpha;x.globalAlpha=al*g.l*1.4;x.translate(g.x,g.y);x.globalCompositeOperation='lighter';body(x,p,a,Object.assign({},P,{dress:'#ff9e5e'}),t,true);x.restore()}
 // Frenzy aura
 if((p.odBoost||0)>0){x.save();x.globalCompositeOperation='lighter';const r=34+Math.sin(t*12)*3,gr=x.createRadialGradient(p.x,p.y-6,4,p.x,p.y-6,r);gr.addColorStop(0,'rgba(255,120,60,.45)');gr.addColorStop(1,'rgba(255,60,40,0)');x.fillStyle=gr;x.beginPath();x.arc(p.x,p.y-6,r,0,TAU);x.fill();x.restore()}
 // ponytail (world space physics), anchor = back of head
 a.hpts=null;
 if(!P.chef&&P.hat!=='toque'){const sx=a.turn*(2-a.sq),sy=a.sq,lx=-11.5,ly=-31,c=Math.cos(a.lean),s=Math.sin(a.lean);
  const run=sp/220,bob=run>.05?Math.abs(Math.sin(a.ph))*2.6*Math.min(run,1):Math.sin(t*2.3)*.2;
  const wx=p.x+(lx*sx)*c-(ly*sy)*s,wy=p.y-bob+(lx*sx)*s+(ly*sy)*c;
  a.hpts=hairPhys(a,wx,wy,dir,dt,1)}
 x.save();x.translate(p.x,p.y);body(x,p,a,P,t,false);x.restore()}});
})();
