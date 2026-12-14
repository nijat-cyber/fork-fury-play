'use strict';
// ═══════════ CHARACTERS (hand-drawn vector waitress, animated) ═══════════
const Chars={draw(x,p,t){const P=p.look||Chars.look(p.pilot,Save.d.outfit),mv=Math.hypot(p.vx,p.vy)>40,ph=mv?Math.sin(t*16):0,bob=mv?Math.abs(Math.cos(t*16))*2:0,thr=(p.throwT||0)>0;
const skin='#f6d2b5',hair=P.hair||'#5a3220',dress=p.odBoost>0?'#c0392b':(P.dress||'#2b2d42'),acc=P.acc||'#ff6b9d',ol='#2a1a12';
x.save();x.translate(p.x,p.y);
x.fillStyle='rgba(0,0,0,.28)';x.beginPath();x.ellipse(0,27,16,5.5,0,0,TAU);x.fill();
x.translate(0,-bob);if(Math.cos(p.face)<0)x.scale(-1,1);
x.lineJoin='round';x.lineCap='round';
const limb=(x0,y0,x1,y1,w,col)=>{x.strokeStyle=ol;x.lineWidth=w+2.4;x.beginPath();x.moveTo(x0,y0);x.lineTo(x1,y1);x.stroke();x.strokeStyle=col;x.lineWidth=w;x.beginPath();x.moveTo(x0,y0);x.lineTo(x1,y1);x.stroke()};
const blob=(fn,fill)=>{x.beginPath();fn();x.fillStyle=fill;x.fill();x.strokeStyle=ol;x.lineWidth=1.6;x.stroke()};
// legs + shoes (swing while walking)
for(const s of[-1,1]){const sw=ph*s*5;limb(s*4,10,s*4+sw,23,4.5,'#f3e6dc');blob(()=>x.ellipse(s*4+sw+1.5,25,4.6,3,0,0,TAU),'#1c1c1c')}
// back arm holding a serving tray with a cloche
limb(-8,-6,-14,-14,4,skin);
blob(()=>x.ellipse(-16,-17,13,4,0,0,TAU),'#d4d9df');
blob(()=>{x.moveTo(-23,-19);x.quadraticCurveTo(-23,-29,-16,-29);x.quadraticCurveTo(-9,-29,-9,-19);x.closePath()},'#eef1f4');
x.fillStyle=ol;x.beginPath();x.arc(-16,-30,1.6,0,TAU);x.fill();
// dress
blob(()=>{x.moveTo(-8,-9);x.lineTo(8,-9);x.quadraticCurveTo(11,2,14,14);x.quadraticCurveTo(0,18,-14,14);x.quadraticCurveTo(-11,2,-8,-9)},dress);
// white apron + coloured waist ribbon
blob(()=>{x.moveTo(-5,-7);x.lineTo(5,-7);x.lineTo(5,-1);x.lineTo(8,0);x.quadraticCurveTo(9,8,9,13);x.quadraticCurveTo(0,16,-9,13);x.quadraticCurveTo(-9,8,-8,0);x.lineTo(-5,-1);x.closePath()},'#ffffff');
x.fillStyle=acc;x.fillRect(-9,-2,18,2.6);
blob(()=>{x.moveTo(-5,-9);x.lineTo(0,-5);x.lineTo(5,-9);x.closePath()},'#ffffff');
// front arm: winds up and throws a fork, otherwise swings
if(thr){limb(7,-6,15,-15,4,skin);x.strokeStyle='#cfd3d8';x.lineWidth=2;x.beginPath();x.moveTo(15,-15);x.lineTo(21,-23);x.stroke();for(const o of[-1.6,0,1.6]){x.beginPath();x.moveTo(21+o,-23);x.lineTo(22+o,-27.5);x.stroke()}}else limb(7,-6,10,5+ph*1.5,4,skin);
blob(()=>x.arc(-7.5,-7,3.8,0,TAU),dress);blob(()=>x.arc(7.5,-7,3.8,0,TAU),dress);
// head
if(!P.chef)blob(()=>x.ellipse(-12,-22,5,8,-.4,0,TAU),hair);
blob(()=>x.arc(0,-23,13,0,TAU),hair);
blob(()=>x.arc(1.5,-21,10.5,0,TAU),skin);
x.beginPath();x.moveTo(-12.5,-20);x.quadraticCurveTo(-13,-36,0,-35.5);x.quadraticCurveTo(13,-36,12.5,-22);x.lineTo(10,-26);x.lineTo(6.5,-23);x.lineTo(3.5,-27);x.lineTo(-.5,-24);x.lineTo(-3,-27.5);x.lineTo(-7,-23.5);x.lineTo(-9,-26);x.closePath();x.fillStyle=hair;x.fill();x.strokeStyle=ol;x.lineWidth=1.6;x.stroke();
Chars.hat(x,P,blob);
// face
for(const ex of[2.5,8.5]){x.fillStyle=ol;x.beginPath();x.ellipse(ex,-20,1.9,2.7,0,0,TAU);x.fill();x.fillStyle='#fff';x.beginPath();x.arc(ex+.6,-21,.8,0,TAU);x.fill()}
x.fillStyle='rgba(255,120,140,.45)';x.beginPath();x.ellipse(.5,-15.5,2.4,1.4,0,0,TAU);x.ellipse(11,-15.5,2,1.3,0,0,TAU);x.fill();
if(P.chef){x.fillStyle=hair;x.beginPath();x.ellipse(4,-14.8,3,1.4,.2,0,TAU);x.ellipse(8.5,-14.8,3,1.4,-.2,0,TAU);x.fill()}
else{x.strokeStyle=ol;x.lineWidth=1.2;x.beginPath();x.arc(6,-15.5,1.8,.2,Math.PI-.2);x.stroke()}
x.restore()}};
