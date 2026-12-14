'use strict';
// ═══════════ THE RESTAURANT (floor, walls, kitchen, tables, chairs, plants) ═══════════
const Restaurant={obs:[],tables:[],plants:[],holes:[],ready:false,pat:null,kpat:null,
init(){if(this.ready)return;this.ready=true;const th=this.th||(this.th=THEMES.bistro),rng=new RNG(th.seed),T=this.tables,O=this.obs;T.length=0;O.length=0;this.plants.length=0;this.holes.length=0;this.pat=null;
for(let gx=-1050;gx<=1050;gx+=420)for(let gy=-880;gy<=1220;gy+=400){if(Math.abs(gx)<300&&Math.abs(gy)<320)continue;const x=gx+rng.range(-45,45),y=gy+rng.range(-35,35);T.push({x,y,rot:rng.range(0,TAU),chairs:rng.pick([2,3,4,4]),cloth:rng.pick(th.cloths),food:rng.int(0,2)});O.push({c:1,x,y,r:54})}
for(const [x,y] of [[-1420,1420],[1420,1420],[-1420,-1230],[1420,-1230],[-1420,160],[1420,160],[-560,1430],[560,1430]]){this.plants.push({x,y,rot:rng.range(0,TAU)});O.push({c:1,x,y,r:30})}
this.counter={x0:-900,y0:-1325,x1:900,y1:-1275};O.push(Object.assign({c:0},this.counter));
this.stoves=[{x0:-1380,y0:-1490,x1:-1060,y1:-1420},{x0:1060,y0:-1490,x1:1380,y1:-1420}];for(const s of this.stoves)O.push(Object.assign({c:0},s));
for(let i=0;i<5;i++){this.holes.push(['b',-1200+i*600]);this.holes.push(['l',-900+i*550]);this.holes.push(['r',-700+i*500])}
this.wood=this.makeFloor(th,rng);
// kitchen tiles
const k=document.createElement('canvas');k.width=k.height=64;const kg=k.getContext('2d');kg.fillStyle=th.kit[0];kg.fillRect(0,0,64,64);kg.fillStyle=th.kit[1];kg.fillRect(0,0,32,32);kg.fillRect(32,32,32,32);this.kit=k;
// service counter (top-down) with food on it
const c=document.createElement('canvas');c.width=3600;c.height=100;const cx=c.getContext('2d');cx.scale(2,2);
cx.fillStyle='#6b3f22';cx.fillRect(0,0,1800,50);cx.fillStyle='#ebe6dc';cx.fillRect(0,0,1800,42);cx.strokeStyle='rgba(120,110,100,.25)';cx.lineWidth=1;for(let i=0;i<40;i++){const sx=rng.range(0,1800);cx.beginPath();cx.moveTo(sx,0);cx.quadraticCurveTo(sx+rng.range(-30,30),20,sx+rng.range(-40,40),42);cx.stroke()}cx.strokeStyle='#3d2414';cx.lineWidth=3;cx.strokeRect(1.5,1.5,1797,47);
const circ=(x,y,r,f,s)=>{cx.beginPath();cx.arc(x,y,r,0,TAU);cx.fillStyle=f;cx.fill();if(s){cx.strokeStyle=s;cx.lineWidth=2;cx.stroke()}};
circ(300,21,19,'#fff','#bbb');circ(300,21,14,'#f4a6c0','#d17a9a');for(let i=0;i<5;i++)circ(300+Math.cos(i*1.26)*8,21+Math.sin(i*1.26)*8,2.5,'#c0392b');
cx.fillStyle='#8b5a2b';cx.beginPath();cx.ellipse(700,21,36,15,0,0,TAU);cx.fill();for(let i=-1;i<=1;i++){cx.fillStyle='#d4a373';cx.beginPath();cx.ellipse(700+i*20,21,11,8,.4*i,0,TAU);cx.fill()}
circ(1000,21,18,'#d4a373','#9c6644');cx.strokeStyle='#9c6644';for(let i=-2;i<=2;i++){cx.beginPath();cx.moveTo(1000+i*6,6);cx.lineTo(1000+i*6,36);cx.moveTo(985,21+i*6);cx.lineTo(1015,21+i*6);cx.stroke()}
circ(880,21,7,'#e9c46a','#a07c2a');
cx.fillStyle='#3d3d3d';cx.fillRect(1230,5,62,32);cx.fillStyle='#7a7a7a';for(let i=0;i<3;i++)for(let j=0;j<2;j++)cx.fillRect(1236+i*14,10+j*12,10,8);cx.fillStyle='#2a9d8f';cx.fillRect(1278,9,10,22);
cx.fillStyle='#9aa0a6';cx.fillRect(1520,4,74,34);cx.fillStyle='#3d3d3d';cx.fillRect(1530,10,24,22);circ(1575,20,6,'#e63946');
for(const jx of[130,160,190])circ(jx,21,9,'rgba(200,230,240,.8)','#8aa');
this.counterImg=c},
collide(o){for(const b of this.obs){if(b.c){const dx=o.x-b.x,dy=o.y-b.y,rr=b.r+o.r;if(dx>rr||dx<-rr||dy>rr||dy<-rr)continue;const d2=dx*dx+dy*dy;if(d2<rr*rr){const d=Math.sqrt(d2)||.01;o.x=b.x+dx/d*rr;o.y=b.y+dy/d*rr}}else{if(o.x<b.x0-o.r||o.x>b.x1+o.r||o.y<b.y0-o.r||o.y>b.y1+o.r)continue;const cx=U.clamp(o.x,b.x0,b.x1),cy=U.clamp(o.y,b.y0,b.y1),dx=o.x-cx,dy=o.y-cy,d2=dx*dx+dy*dy;if(d2>1e-4){if(d2<o.r*o.r){const d=Math.sqrt(d2);o.x=cx+dx/d*o.r;o.y=cy+dy/d*o.r}}else{const up=o.y-b.y0,dn=b.y1-o.y,lf=o.x-b.x0,rt=b.x1-o.x,m=Math.min(up,dn,lf,rt);if(m===up)o.y=b.y0-o.r;else if(m===dn)o.y=b.y1+o.r;else if(m===lf)o.x=b.x0-o.r;else o.x=b.x1+o.r}}}},
table(cloth,food){return Sprites.get('tb'+cloth+food,240,(x)=>{x.fillStyle='rgba(0,0,0,.28)';x.beginPath();x.arc(6,9,98,0,TAU);x.fill();x.save();x.beginPath();x.arc(0,0,96,0,TAU);x.clip();x.fillStyle='#fbf7ee';x.fillRect(-100,-100,200,200);x.fillStyle=cloth;x.globalAlpha=.42;for(let i=-100;i<100;i+=24){x.fillRect(i,-100,12,200);x.fillRect(-100,i,200,12)}x.restore();x.globalAlpha=1;x.strokeStyle='rgba(60,20,10,.75)';x.lineWidth=3;x.beginPath();x.arc(0,0,96,0,TAU);x.stroke();
const foods=[['#e9c46a','#d62828'],['#6a994e','#f4a261'],['#7f4f24','#e9c46a']];
for(const s of[-1,1]){const px=s*46;x.fillStyle='#fff';x.beginPath();x.arc(px,0,26,0,TAU);x.fill();x.strokeStyle='#b9b9b9';x.lineWidth=2.5;x.stroke();x.beginPath();x.arc(px,0,18,0,TAU);x.stroke();const f=foods[(food+(s>0?1:0))%3];x.fillStyle=f[0];x.beginPath();x.ellipse(px,0,13,10,s,0,TAU);x.fill();x.fillStyle=f[1];for(let k=0;k<3;k++){x.beginPath();x.arc(px+Math.cos(k*2.1+s)*6,Math.sin(k*2.1+s)*5,3.5,0,TAU);x.fill()}
x.strokeStyle='#8f969c';x.lineWidth=3;x.lineCap='round';x.beginPath();x.moveTo(px-14,36);x.lineTo(px+14,36);x.moveTo(px-14,-36);x.lineTo(px+14,-36);x.stroke();
x.fillStyle='rgba(180,220,235,.85)';x.beginPath();x.arc(s*24,-56,8,0,TAU);x.fill();x.strokeStyle='#7aa';x.lineWidth=1.5;x.stroke()}
x.fillStyle='#5a7d9a';x.beginPath();x.arc(0,0,10,0,TAU);x.fill();x.fillStyle='#3a7d44';for(let i=0;i<3;i++){x.beginPath();x.ellipse(Math.cos(i*2.1)*9,Math.sin(i*2.1)*9,7,3.5,i*2.1,0,TAU);x.fill()}x.fillStyle='#e63946';x.beginPath();x.arc(0,0,6,0,TAU);x.fill();x.fillStyle='#ffd166';x.beginPath();x.arc(0,0,2.2,0,TAU);x.fill()})},
chair(){return Sprites.get('chair',64,(x)=>{x.fillStyle='rgba(0,0,0,.25)';x.fillRect(-11,-9,26,26);x.fillStyle='#8b5a2b';x.strokeStyle='#3d2414';x.lineWidth=2;x.beginPath();x.roundRect?x.roundRect(-13,-11,26,25,5):x.rect(-13,-11,26,25);x.fill();x.stroke();x.fillStyle='#5e3a1a';x.fillRect(-15,-17,30,7);x.strokeRect(-15,-17,30,7)})},
plant(){return Sprites.get('plant',144,(x)=>{x.fillStyle='rgba(0,0,0,.25)';x.beginPath();x.arc(5,7,34,0,TAU);x.fill();x.fillStyle='#b5651d';x.beginPath();x.arc(0,0,32,0,TAU);x.fill();x.strokeStyle='#6e3a12';x.lineWidth=3;x.stroke();x.fillStyle='#3b2a1a';x.beginPath();x.arc(0,0,26,0,TAU);x.fill();for(let i=0;i<11;i++){const a=i/11*TAU+(i%2)*.2,l=i%2?40:52;x.fillStyle=i%2?'#52a35c':'#3a7d44';x.save();x.rotate(a);x.beginPath();x.ellipse(l/2,0,l/2,9,0,0,TAU);x.fill();x.strokeStyle='rgba(20,60,25,.6)';x.lineWidth=1.5;x.beginPath();x.moveTo(4,0);x.lineTo(l-4,0);x.stroke();x.restore()}})},
drawFloor(x,v){this.init();const A=ARENA;if(!this.pat){this.pat=x.createPattern(this.wood,'repeat');this.kpat=x.createPattern(this.kit,'repeat')}
x.fillStyle=this.th.wall;x.fillRect(v.x0-80,v.y0-80,v.x1-v.x0+160,v.y1-v.y0+160);
x.globalAlpha=.25;x.fillStyle=this.th.wall2;for(let sx=Math.floor((v.x0-80)/40)*40;sx<v.x1+80;sx+=40)x.fillRect(sx,v.y0-80,16,v.y1-v.y0+160);x.globalAlpha=1;
const x0=Math.max(v.x0-40,-A),y0=Math.max(v.y0-40,-A),x1=Math.min(v.x1+40,A),y1=Math.min(v.y1+40,A);
if(x1>x0&&y1>y0){x.fillStyle=this.pat;x.fillRect(x0,y0,x1-x0,y1-y0);const ky=Math.min(y1,-1300);if(ky>y0){x.fillStyle=this.kpat;x.fillRect(x0,y0,x1-x0,ky-y0);x.fillStyle='rgba(0,0,0,.18)';x.fillRect(x0,ky-6,x1-x0,6)}}
// centre rug
if(v.x0<300&&v.x1>-300&&v.y0<220&&v.y1>-220){x.fillStyle=this.th.rug;x.fillRect(-280,-200,560,400);x.strokeStyle=this.th.trim;x.lineWidth=8;x.strokeRect(-262,-182,524,364);x.lineWidth=2;x.strokeRect(-246,-166,492,332);x.globalAlpha=.35;x.fillStyle=this.th.trim;for(let i=-3;i<=3;i++){x.beginPath();x.moveTo(i*70,-26);x.lineTo(i*70+22,0);x.lineTo(i*70,26);x.lineTo(i*70-22,0);x.closePath();x.fill()}x.globalAlpha=1}
// baseboard, gold trim and mouse holes
x.strokeStyle='#3a2414';x.lineWidth=16;x.strokeRect(-A-8,-A-8,2*A+16,2*A+16);x.strokeStyle='#c9a24a';x.lineWidth=3;x.strokeRect(-A-19,-A-19,2*A+38,2*A+38);
x.fillStyle='#0d0705';for(const [w,p] of this.holes){x.beginPath();if(w==='b')x.arc(p,A,15,0,Math.PI);else if(w==='l')x.arc(-A,p,15,Math.PI/2,Math.PI*1.5);else x.arc(A,p,15,-Math.PI/2,Math.PI/2);x.fill()}},
drawFurniture(x,v,t){const vis=(px,py,r)=>px>v.x0-r&&px<v.x1+r&&py>v.y0-r&&py<v.y1+r;
for(const s of this.stoves){if(!vis((s.x0+s.x1)/2,(s.y0+s.y1)/2,220))continue;x.fillStyle='#3a3a3e';x.fillRect(s.x0,s.y0,s.x1-s.x0,s.y1-s.y0);x.strokeStyle='#151515';x.lineWidth=3;x.strokeRect(s.x0,s.y0,s.x1-s.x0,s.y1-s.y0);for(let i=0;i<4;i++){const bx=s.x0+40+i*80,by=(s.y0+s.y1)/2;x.strokeStyle='#111';x.lineWidth=5;x.beginPath();x.arc(bx,by,22,0,TAU);x.stroke();x.strokeStyle='rgba(232,93,42,'+(.45+Math.sin(t*3+i)*.2)+')';x.lineWidth=3;x.beginPath();x.arc(bx,by,13,0,TAU);x.stroke()}}
if(vis(0,-1300,950)){x.drawImage(this.counterImg,-900,-1325,1800,50);if(this.kitFlash>0){x.fillStyle='rgba(230,57,70,'+this.kitFlash+')';x.fillRect(-900,-1325,1800,50);this.kitFlash=Math.max(0,this.kitFlash-.02)}}
x.globalCompositeOperation='lighter';x.globalAlpha=.07;for(const T of this.tables)if(vis(T.x,T.y,160))x.drawImage(Sprites.puff('#ffcf8a',68),T.x-160,T.y-160,320,320);x.globalAlpha=1;x.globalCompositeOperation='source-over';
const ch=this.chair();for(const T of this.tables){if(!vis(T.x,T.y,100))continue;for(let i=0;i<T.chairs;i++){const a=T.rot+i/T.chairs*TAU;x.save();x.translate(T.x+Math.cos(a)*62,T.y+Math.sin(a)*62);x.rotate(a+Math.PI/2);x.drawImage(ch,-16,-16,32,32);x.restore()}x.save();x.translate(T.x,T.y);x.rotate(T.rot);x.drawImage(this.table(T.cloth,T.food),-60,-60,120,120);x.restore()}
const pl=this.plant();for(const P of this.plants){if(!vis(P.x,P.y,60))continue;x.save();x.translate(P.x,P.y);x.rotate(P.rot);x.drawImage(pl,-36,-36,72,72);x.restore()}}};
