'use strict';
// ═══════════ LOOKS: outfits + hats ═══════════
Object.assign(Chars,{
look(pk,ok){const P=PILOTS[pk]||PILOTS.rosa,O=OUTFITS[ok]||OUTFITS.classic;return{hair:O.hair||P.hair,dress:O.dress||P.dress,acc:O.acc||P.acc,hat:P.chef?'toque':O.hat,chef:!!P.chef}},
hat(x,L,blob){const acc=L.acc;switch(L.hat){
case'toque':blob(()=>x.rect(-9,-41,18,7),'#fff');blob(()=>{x.arc(-6,-44,5,0,TAU);x.moveTo(6,-46);x.arc(0,-46,6,0,TAU);x.moveTo(11,-44);x.arc(6,-44,5,0,TAU)},'#fff');break;
case'cap':blob(()=>{x.moveTo(-11,-31);x.lineTo(11,-31);x.lineTo(7,-40);x.lineTo(-7,-40);x.closePath()},'#fff');x.fillStyle=L.dress;x.fillRect(-9,-35,18,2.2);break;
case'bow':blob(()=>{x.moveTo(0,-35);x.lineTo(-10,-41);x.lineTo(-10,-29);x.closePath();x.moveTo(0,-35);x.lineTo(10,-41);x.lineTo(10,-29);x.closePath()},acc);blob(()=>x.arc(0,-35,2.8,0,TAU),acc);break;
case'flower':for(let i=0;i<5;i++)blob(()=>x.arc(-8+Math.cos(i*1.256)*3.6,-31+Math.sin(i*1.256)*3.6,2.9,0,TAU),'#ffc2d6');blob(()=>x.arc(-8,-31,1.9,0,TAU),'#ffd166');break;
case'witch':blob(()=>x.ellipse(0,-33,16,3.5,0,0,TAU),'#240046');blob(()=>{x.moveTo(-9,-34);x.lineTo(9,-34);x.quadraticCurveTo(4,-44,-3,-55);x.quadraticCurveTo(-4,-44,-9,-34)},'#240046');x.fillStyle=acc;x.fillRect(-8,-37.5,16,2.6);break;
case'santa':blob(()=>{x.moveTo(-11,-32);x.quadraticCurveTo(0,-50,13,-44);x.lineTo(9,-32);x.closePath()},'#d00000');blob(()=>x.ellipse(0,-32,12,3.2,0,0,TAU),'#fff');blob(()=>x.arc(13,-44,3.3,0,TAU),'#fff');break;
case'crown':blob(()=>{x.moveTo(-8,-32);x.lineTo(-9,-42);x.lineTo(-4.5,-37);x.lineTo(0,-44);x.lineTo(4.5,-37);x.lineTo(9,-42);x.lineTo(8,-32);x.closePath()},'#ffd166');x.fillStyle='#e63946';x.beginPath();x.arc(0,-36,1.6,0,TAU);x.fill();break;
default:blob(()=>x.ellipse(0,-34.5,8.5,3.2,0,0,TAU),'#fff');x.fillStyle=acc;x.fillRect(-6,-35,12,1.4)}}});

// ═══════════ RESTAURANT THEMES ═══════════
Object.assign(Restaurant,{kitFlash:0,
setTheme(th){this.th=th;this.ready=false;this.init()},
makeFloor(th,rng){const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d'),t=th.floor;
if(t==='wood'){const cols=th.wood;for(let r=0;r<8;r++){const off=(r*96)%256;for(let k=-2;k<3;k++){const x0=off+k*128;g.fillStyle=cols[(r+k+4)%4];g.fillRect(x0,r*32,128,32);g.strokeStyle='rgba(40,20,8,.5)';g.lineWidth=2;g.strokeRect(x0+1,r*32+1,126,30)}g.strokeStyle='rgba(50,25,10,.22)';g.lineWidth=1;for(let i=0;i<3;i++){const yy=r*32+7+i*8;g.beginPath();g.moveTo(0,yy);for(let xx=0;xx<=256;xx+=16)g.lineTo(xx,yy+Math.sin(xx*TAU/128+r+i)*1.4);g.stroke()}}}
else if(t==='checker'){const s=64;for(let i=0;i<4;i++)for(let j=0;j<4;j++){g.fillStyle=th.tiles[(i+j)%2];g.fillRect(i*s,j*s,s,s)}g.strokeStyle='rgba(0,0,0,.14)';g.lineWidth=1;for(let i=0;i<=256;i+=s){g.beginPath();g.moveTo(i,0);g.lineTo(i,256);g.moveTo(0,i);g.lineTo(256,i);g.stroke()}}
else if(t==='tile'){const s=64;g.fillStyle=th.tiles[1];g.fillRect(0,0,256,256);for(let i=0;i<4;i++)for(let j=0;j<4;j++){g.fillStyle=th.tiles[0];g.globalAlpha=.82+((i*7+j*3)%5)*.04;g.fillRect(i*s+3,j*s+3,s-6,s-6)}g.globalAlpha=1}
else{g.fillStyle=th.tiles[0];g.fillRect(0,0,256,256);g.strokeStyle=th.tiles[1];g.globalAlpha=.4;g.lineWidth=1.2;for(let i=0;i<9;i++){let sx=rng.range(0,256),sy=rng.range(0,256);g.beginPath();g.moveTo(sx,sy);for(let k=0;k<6;k++){sx+=rng.range(-30,40);sy+=rng.range(-10,40);g.lineTo(sx,sy)}g.stroke()}g.globalAlpha=.5;g.lineWidth=2;for(const [a,b] of [[0,0],[128,0],[0,128],[128,128]])g.strokeRect(a,b,128,128);g.globalAlpha=1}
return c}});

// ═══════════ PROJECTILE SPRITES ═══════════
Object.assign(Sprites,{proj(k){return this.get('pj'+k,64,(x)=>{const ol='#2a1a12';x.lineWidth=2;x.strokeStyle=ol;x.lineJoin='round';
if(k==='cleaver'){x.fillStyle='#d5d9de';x.beginPath();x.moveTo(-16,-12);x.lineTo(8,-12);x.lineTo(8,10);x.lineTo(-16,10);x.quadraticCurveTo(-20,-1,-16,-12);x.fill();x.stroke();x.fillStyle='#fff';x.globalAlpha=.6;x.fillRect(-14,-10,18,4);x.globalAlpha=1;x.fillStyle=ol;x.beginPath();x.arc(2,-6,2,0,TAU);x.fill();x.fillStyle='#7a4a2a';x.fillRect(8,-4,16,8);x.strokeRect(8,-4,16,8)}
else if(k==='plate'||k==='dish'){x.fillStyle='#fff';x.beginPath();x.arc(0,0,20,0,TAU);x.fill();x.stroke();x.strokeStyle='#c9ced4';x.beginPath();x.arc(0,0,13,0,TAU);x.stroke();if(k==='plate'){x.fillStyle='#f4f1ea';x.fillRect(-9,-5,18,10);x.fillStyle='#f28c5b';x.fillRect(-9,-5,18,5);x.strokeStyle=ol;x.lineWidth=1;x.strokeRect(-9,-5,18,10)}else{x.strokeStyle='#2a9d8f';x.lineWidth=2;x.beginPath();x.arc(0,0,17,0,TAU);x.stroke()}}
else if(k==='pizza'){x.fillStyle='#f4c95d';x.beginPath();x.moveTo(-14,-14);x.lineTo(18,0);x.lineTo(-14,14);x.closePath();x.fill();x.stroke();x.fillStyle='#c98b3a';x.fillRect(-17,-15,5,30);x.fillStyle='#c0392b';for(const [a,c] of [[-6,-4],[2,2],[-7,6]]){x.beginPath();x.arc(a,c,3,0,TAU);x.fill()}}
else if(k==='cheese'){x.fillStyle='#ffd166';x.beginPath();x.moveTo(-16,10);x.lineTo(16,10);x.lineTo(16,-2);x.lineTo(-16,-12);x.closePath();x.fill();x.stroke();x.fillStyle='#e0a800';for(const [a,c,r] of [[-6,3,3],[6,4,2.5],[10,-1,2]]){x.beginPath();x.arc(a,c,r,0,TAU);x.fill()}}})}});
