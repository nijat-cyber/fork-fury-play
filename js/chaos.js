'use strict';
// Restaurant damage lives for one shift. Keep the original table references for orders.
const Chaos=(()=>{
 const G=Game,A=Restaurant,near=(a,b,r)=>U.dist2(a.x,a.y,b.x,b.y)<r*r;
 const tr=(en,az,tu)=>I18N.lang==='az'?az:I18N.lang==='tr'?tu:en;
 let tables=[],ovens=[],breach,heat,hot,next,period,clock,tick,flips,fires,blasts,finale,bar,receipt,flight=[];
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 function reset(){
  heat=hot=clock=tick=flips=fires=blasts=0;breach=finale=null;flight=[];
  G.chaosHint=false;period=G.L?G.L.dur:160;next=.13;
  tables=A.tables.map((t,i)=>({x:t.x,y:t.y,t,i,down:false,panic:0,burn:0,spent:false,trap:0,oil:0}));
  ovens=A.stoves.map(s=>({x:(s.x0+s.x1)/2,y:s.y1,lit:0,spent:false}));
  receipt.textContent='';meter();
 }
 function meter(){
  const a=hot>0,n=a?Math.ceil(hot):Math.floor(heat);
  bar.firstChild.style.width=(a?hot*10:heat)+'%';
  bar.lastChild.textContent=a?'🔥 '+n+'s':tr('CHAOS','XAOS','KAOS')+' '+n+'%';
 }
 function stir(v){
  if(hot>0)return;
  heat+=v;if(heat<100)return;
  hot=10;heat=0;
  UI.banner(tr("HELL’S KITCHEN","CƏHƏNNƏM MƏTBƏXİ","CEHENNEM MUTFAĞI"),'#ff8736');
  AudioSys.play('boss');FX.ring(G.p.x,G.p.y,35,430,.6,'#ff943d',7);
  for(const q of closest(2))flip(q,true);
 }
 function closest(n){
  return tables.filter(q=>!q.down&&!G.towers?.some(w=>w.table===q.t)).sort((a,b)=>U.dist2(a.x,a.y,G.p.x,G.p.y)-U.dist2(b.x,b.y,G.p.x,G.p.y)).slice(0,n);
 }
 function light(q){
  if(!q||q.spent)return;
  q.burn=6;q.spent=true;fires++;q.panic=3;stir(4);
 }
 function flip(q,flame){
  if(!q.down){
   q.down=true;q.when=G.t;q.trap=9;q.oil=14;q.panic=3;flips++;
   // A low, broad barricade with the original centre and a reachable service radius.
   const b=A.obs.find(o=>o.c&&o.x===q.x&&o.y===q.y);
   if(b)Object.assign(b,{c:0,x0:q.x-63,x1:q.x+63,y0:q.y-17,y1:q.y+17});
   FX.burst(q.x,q.y,14,'#ffdda1',210,5,.55);
   if(near(q,G.p,570))AudioSys.play('card');
   if(!reduced)flight.push({x:q.x,y:q.y,at:G.t,dir:q.i%2?1:-1});
   stir(10);
  }
  if(flame)light(q);
 }
 function igniteOven(o){
  if(!o||o.spent)return;
  o.spent=true;o.lit=4;stir(7);
 }
 function hit(e,d,o,k){
  if(G.state!=='playing'||e.dead)return;
  const prev=G.src;G.src='chaos';G.damage(e,d,o.x,o.y,k,true);G.src=prev;
 }
 function update(dt){
  clock+=dt;hot=Math.max(0,hot-dt);
  const p=G.p,phase=G.t/period;
  if(!G.boss&&G.t>=6&&!G.chaosHint&&!Tut.on){
   G.chaosHint=true;
   UI.toast(tr('Dash into a table to flip it!','Masanı aşırmaq üçün ona doğru atıl!','Masayı devirmek için üzerine atıl!'));
  }
  if(phase>=next){
   const q=closest(1)[0];
   if(q)flip(q,phase>=.56);
   if(phase>=.56)igniteOven(ovens.find(o=>!o.spent));
   next+=.115;
  }
  flight=flight.filter(f=>G.t-f.at<.82);
  for(const q of tables){
   if(!q.down&&p.dashT>0&&near(q,p,100))flip(q,hot>0);
   if(G.boss&&near(q,G.boss,G.boss.r+76))flip(q,true);
   if(q.panic>0)q.panic-=dt;
   if(q.trap>0)q.trap-=dt;
   if(q.oil>0)q.oil-=dt;
   if(q.burn>0){
    q.burn-=dt;
    if(q.burn<=2.5&&!q.spread){
     q.spread=true;
     const to=tables.find(z=>!z.spent&&near(z,q,490));
     if(to&&fires<12){flip(to,true);FX.burst(q.x,q.y,9,'#ff9834',180,4,.5)}
    }
   }
  }
  for(const o of ovens)if(o.lit>0){
   o.lit-=dt;
   if(o.lit<=0){
    blasts++;FX.ring(o.x,o.y,28,565,.7,'#ffae44',12);FX.burst(o.x,o.y,36,'#ff8424',430,7,.65);
    if(near(o,p,850)){AudioSys.play('boom');FX.shake(.28)}
    for(const q of tables)if(near(o,q,625))flip(q,true);
    for(const e of G.enemies)if(near(o,e,565))hit(e,215,o,460);
   }
  }
  if(clock<.125)return;
  clock%=.125;tick++;meter();
  for(const q of tables){
   if(q.down&&q.burn<=0&&q.trap<=0&&q.oil<=0&&q.panic<=0)continue;
   if(!q.down&&!q.burn&&q.panic<=0&&tick%4)continue;
   for(const e of G.grid.query(q.x,q.y,168,[])){
    if(e.dead||!near(q,e,151))continue;
    if(!q.down&&!q.spent&&near(q,e,90)&&G.t>8&&!q.scared){q.scared=true;q.panic=1.5;stir(2)}
    if(!e.boss&&q.panic>0&&near(q,e,107)&&(e.shoved||0)<G.t){
     e.shoved=G.t+2;hit(e,7,q,310);
    }
    if(q.burn>0&&tick%2===0&&near(q,e,122))hit(e,9,q,0);
    if(q.trap>0&&near(e,{x:q.x-78,y:q.y+48},48)&&(e.cut||0)<G.t){e.cut=G.t+1;hit(e,22,q,80)}
    if(!e.boss&&q.oil>0&&near(e,{x:q.x+80,y:q.y-32},52)&&(e.slip||0)<G.t){
     e.slip=G.t+1.4;e.kx=(e.vx<0?-1:1)*480;e.ky=e.vy*2;
     FX.burst(e.x,e.y,4,'#f5dc86',70,3,.25);
    }
   }
  }
 }
 function oval(c,x,y,w,h,col){
  c.fillStyle=col;c.beginPath();c.ellipse(x,y,w,h,0,0,TAU);c.fill();
 }
 function fire(c,x,y,s,t){
  c.save();c.translate(x,y);c.scale(s,s);
  c.globalCompositeOperation='lighter';c.globalAlpha=.36;
  c.drawImage(Sprites.puff('#ff711d',64),-85,-116,170,170);
  c.globalAlpha=.9;c.globalCompositeOperation='source-over';
  for(let j=-2;j<=2;j++){
   const w=j*13,h=55-8*Math.abs(j)+10*Math.sin(t*11+j*4+x);
   for(const k of [1,.67,.34]){
    c.fillStyle=k===1?'#d63814':k>.5?'#ff9820':'#fff4ac';
    c.beginPath();c.moveTo(w-15*k,0);
    c.bezierCurveTo(w-18*k,-h*.52*k,w+6,-h*.48*k,w+Math.sin(j+t*6)*12,-h*k);
    c.bezierCurveTo(w+22*k,-h*.28*k,w+21*k,15*k,w-15*k,0);c.fill();
   }
   oval(c,w+Math.sin(t+j)*9,-((t*54+j*37+130)%93),1.6,2.5,'#ffca5b');
  }c.restore();
 }
 function diner(c,q,t){
  const up=q.panic>0,dx=q.i%2?-1:1;
  c.save();c.translate(dx*62,q.down?-51:-39);
  c.drawImage(A.chair(),-32,-32,64,64);
  c.translate(0,up?-19-Math.abs(Math.sin(t*11))*9:-4);
  const skin=['#f7bf88','#b87350','#ffd4a6'][q.i%3],ink='#392029';
  c.lineCap='round';
  for(const d of [-1,1]){
   if(up)oval(c,d*6,15,5,9,ink);
   c.strokeStyle=ink;c.lineWidth=8;c.beginPath();c.moveTo(d*7,2);c.lineTo(d*17,up?-15:7);c.stroke();
   oval(c,d*17,up?-15:7,4,4,skin);
  }
  oval(c,0,0,14,13,ink);oval(c,0,0,12,11,['#258a90','#be483d','#6989bd','#d99d34'][q.i%4]);
  oval(c,0,-14,14,15,ink);oval(c,0,-12,11,11,skin);
  oval(c,-2,-21,12,6,q.i%2?'#63362b':'#362638');
  for(const d of [-1,1])oval(c,d*4,-12,1.5,2.2,ink);
  oval(c,0,-6,3,up?3:1,ink);
  if(up){c.fillStyle='#ffe17d';c.font='bold 20px sans-serif';c.fillText('!',-3,-32)}
  c.restore();
 }
 function wreck(c,q,t){
  const k=Math.min(1,(t-q.when)*3.5);
  oval(c,5,10,85,26,'#1e0a0866');
  if(q.i%3!==1){
   c.save();c.rotate(q.i*2.4);
   for(let j=0;j<12;j++)oval(c,55+j*8,Math.sin(j*4)*23,13-j*.9,9-j*.62,'#91281893');
   c.restore();
  }
  if(q.oil>0){
   oval(c,80,-32,48,31,'#73551ead');oval(c,77,-35,43,27,'#dbac3988');
   oval(c,67,-49,17,3,'#ffea9b');
  }
  if(q.trap>0)for(let i=0;i<8;i++){
   c.save();c.translate(-78+Math.cos(i*4)*31,48+Math.sin(i*4)*24);c.rotate(i*4);
   c.fillStyle='#fff6df';c.beginPath();c.moveTo(-8,6);c.lineTo(9,1);c.lineTo(1,-7);c.fill();c.restore();
  }
  c.save();c.rotate((q.i%3-1)*.13);
  c.translate(0,-20*Math.sin(k*Math.PI));
  const wood=c.createLinearGradient(0,-24,0,24);wood.addColorStop(0,'#f7b974');wood.addColorStop(.45,'#985130');wood.addColorStop(1,'#532716');
  oval(c,0,0,76,23+32*(1-k),'#351e17');oval(c,0,-3,73,20+32*(1-k),wood);
  for(const d of [-1,1]){
   c.fillStyle='#482014';c.fillRect(d*41-6,-44,12,42);c.fillStyle='#b26635';c.fillRect(d*41-4,-42,6,37);
   oval(c,d*41,-42,7,4,'#e4aa66');
  }
  c.fillStyle=q.i%2?'#b64335':'#287671';c.beginPath();c.moveTo(-34,-14);c.lineTo(6,-19);c.lineTo(26,29);c.lineTo(-15,22);c.fill();
  c.strokeStyle='#fff0c483';c.lineWidth=3;
  for(let j=0;j<4;j++){c.beginPath();c.moveTo(-30+j*10,-12);c.lineTo(-12+j*10,22);c.stroke()}
  c.restore();
  oval(c,12,49,46,16,'#922e17ae');
  for(let i=0;i<9;i++){
   c.strokeStyle=i%2?'#ffba51':'#ea742b';c.lineWidth=2.6;c.beginPath();c.moveTo(-34+i*5,39+i*3);
   c.bezierCurveTo(-52+i*10,90,70-i*8,4,68-i*3,58+i*2);c.stroke();
  }
  for(let i=0;i<3;i++)oval(c,-10+i*19,48+i%2*10,6,5,'#762b1a');
  c.save();c.translate(-104,4);c.rotate(1.1);c.scale(1,.57);c.drawImage(A.chair(),-36,-36,72,72);c.restore();
 }
 function draw(c,v,t){
  c.save();
  if(breach){
   c.save();c.translate(breach.x,breach.y);c.rotate(breach.a);
   oval(c,0,0,118,62,'#170f12');
   for(let i=0;i<14;i++){
    const u=i/13*Math.PI;c.save();c.translate(Math.cos(u)*119,Math.sin(u)*61);
    c.rotate(i*1.8);c.fillStyle=i%2?'#91513c':'#d39664';c.fillRect(-13,-9,26,18);c.restore();
   }c.restore();
  }
  for(const q of tables){
   if(q.x<v.x0-155||q.x>v.x1+155||q.y<v.y0-155||q.y>v.y1+155)continue;
   c.save();c.translate(q.x,q.y);
   if(q.down)wreck(c,q,t);
   if(q.spent&&q.burn<=0){
    for(let j=0;j<8;j++)oval(c,Math.sin(j*3.7)*54,Math.cos(j*2.4)*14,14,7,'#23171869');
   }
   if(q.i%3!==0||q.panic>0||q.t.order)diner(c,q,t);
   if(q.burn>0)fire(c,0,3,1.32,t);
   c.restore();
  }
  for(const o of ovens){
   if(o.lit>0||breach&&o.spent)for(let j=-1;j<=1;j++)fire(c,o.x+j*87,o.y,1.6,t);
   else if(o.spent)oval(c,o.x,o.y,137,47,'#231314a8');
  }
  for(const f of flight){
   const k=(t-f.at)/.82;c.save();c.translate(f.x+f.dir*153*k,f.y-130*Math.sin(k*Math.PI));c.rotate(k*8);
   c.globalAlpha=Math.min(1,4*(1-k));c.drawImage(A.chair(),-37,-37,74,74);c.restore();
  }
  for(const b of G.pb.live)if(b.kind==='bolt'&&hot>0){
   c.save();c.translate(b.x,b.y);c.rotate(Math.atan2(b.vy,b.vx)-Math.PI/2);fire(c,0,-8,.45,t);c.restore();
  }
  c.restore();
 }
 function entrance(){
  const b=G.boss,p=G.p;
  if(!b)return;
  const side=Math.abs(p.x)>p.y?Math.sign(p.x)||1:0;
  breach={x:side?side*1490:p.x,y:side?Math.max(-1100,p.y):1490,a:side?side*Math.PI/2:Math.PI,
   endX:b.x,endY:b.y,at:G.t};
  const d=Math.hypot(breach.x-p.x,breach.y-p.y);
  if(d>520){
   const reach=Math.min(460,Math.min(R.W,R.H)*.41/R.cam.z);
   breach.endX=p.x+(breach.x-p.x)*reach/d;breach.endY=p.y+(breach.y-p.y)*reach/d;
   b.x=breach.x;b.y=breach.y;
  }else breach.at-=2;
  FX.burst(breach.x,breach.y,38,'#d99152',410,9,.8);
  for(const q of closest(3))flip(q,true);
  stir(100);
 }
 function finish(win){
  const damage=flips*18+fires*12+blasts*95+(breach?180:0);
  receipt.textContent=tr('Tables wrecked','Aşan masalar','Devrilen masalar')+' '+flips+' / '+tables.length+'   ·   '+
   tr('Repairs on the house','Təmir restoranın hesabına','Tamir bizden')+' $'+damage;
  if(!win)return;
  finale={at:performance.now(),x:R.cam.x,y:R.cam.y,z:R.cam.zoom};
  $('s-hud').style.visibility='hidden';
  const el=document.createElement('button');
  el.className='notr';el.style.cssText='position:fixed;bottom:6%;left:50%;transform:translate(-50%,110px);display:flex;gap:14px;align-items:center;background:#2b1711f5;border:2px solid #eda664;border-radius:18px;color:#fff4dd;padding:12px 20px;font:600 clamp(14px,2vw,21px) sans-serif;z-index:9999;max-width:94vw;width:max-content;text-align:left;cursor:pointer;opacity:0;transition:all '+(reduced?0:.5)+'s';
  const img=new Image();img.src=Art.url('owner_colette');img.style.cssText='width:66px;height:76px;object-fit:cover;border-radius:10px';img.onerror=()=>img.remove();
  const line=document.createElement('span');
  line.innerHTML='<small style="color:#ffbe76;letter-spacing:2px">MADAME COLETTE</small><br>'+tr('Well… at least there are no mice.','Nə isə… heç olmasa, siçan qalmadı.','Neyse… en azından fare kalmadı.')+' &nbsp; ›';
  el.append(img,line);document.body.append(el);
  let done=false;
  const end=()=>{if(done)return;done=true;el.remove();$('s-hud').style.visibility='';finale=null;if(G.state==='end')show.call(UI,true)};
  setTimeout(()=>{if(!done){el.style.transform='translate(-50%,0)';el.style.opacity='1';el.onclick=end}},reduced?50:1450);
  setTimeout(end,4200);
 }
 let show;
 function install(){
  SRC_N.chaos=tr('RESTAURANT DAMAGE','DAĞINTI','HASAR');
  bar=document.createElement('div');bar.className='bar notr';bar.style.cssText='min-height:11px;pointer-events:none';
  bar.innerHTML='<i style="background:linear-gradient(90deg,#db4224,#ffa326)"></i><span style="letter-spacing:.06em"></span>';
  document.querySelector('.bars').append(bar);
  receipt=document.createElement('div');receipt.className='notr';receipt.style.cssText='color:#ffcb8c;font:600 13px/1.4 sans-serif;text-align:center;margin:5px auto';
  document.querySelector('.e-stats').after(receipt);
  const theme=A.setTheme;A.setTheme=function(){const r=theme.apply(this,arguments);reset();return r};
  const step=G.step;G.step=function(dt){
   const r=step.apply(this,arguments);if(this.state!=='playing')return r;
   if(breach&&G.boss&&G.t-breach.at<1.05){
    const k=1-(1-(G.t-breach.at)/1.05)**2;
    G.boss.x=U.lerp(breach.x,breach.endX,k);G.boss.y=U.lerp(breach.y,breach.endY,k);
   }
   for(const w of G.wheels||[])if(w.t>Sig.CW_WARN){
    const pos=w.hor?{x:w.pos,y:w.lane}:{x:w.lane,y:w.pos};
    for(const q of tables)if(!q.down&&near(q,pos,115))flip(q,false);
   }
   update(dt);return r;
  };
  const topple=Sig.topple;Sig.topple=function(w){const r=topple.apply(this,arguments);const q=tables.find(q=>q.t===w.table);if(q)flip(q,false);return r};
  const ai=G.bossAI;G.bossAI=function(b){
   if(breach&&G.t-breach.at<1.05){b.vx=b.vy=0;return}
   return ai.apply(this,arguments);
  };
  const spawn=G.spawnBoss;G.spawnBoss=function(){const r=spawn.apply(this,arguments);entrance();return r};
  const kill=G.kill;G.kill=function(e){
   const add=!e.dead&&!e.boss&&this.state==='playing';
   const r=kill.apply(this,arguments);if(add&&e.dead)stir(.45);return r;
  };
  const weapons=G.weapons;G.weapons=function(dt){
   const w=this.p.w.bolt;if(hot>0&&w)w.t-=dt*this.p.rateMul*1.4;
   const r=weapons.apply(this,arguments);
   if(hot>0)for(const b of G.pb.live)if(b.kind==='bolt'){
    for(const q of tables)if(!q.spent&&near(q,b,65)){flip(q,true);break}
    for(const o of ovens)if(!o.spent&&near(o,b,160))igniteOven(o);
   }
   return r;
  };
  const dmg=G.damage;G.damage=function(e,amount){
   if(hot>0&&this.src==='bolt'&&!e.dead)Depth.status(e,'burn',amount);
   return dmg.apply(this,arguments);
  };
  const furniture=A.drawFurniture;A.drawFurniture=function(c,v,t){
   if(!tables.length||!['playing','draft','paused','end'].includes(G.state))return furniture.apply(this,arguments);
   const original=this.tables;this.tables=tables.filter(q=>!q.down).map(q=>q.t);
   try{furniture.apply(this,arguments)}finally{this.tables=original}
   draw(c,v,t);
  };
  const render=G.render;G.render=function(dt){
   if(finale){
    const k=reduced?1:Math.min(1,(performance.now()-finale.at)/1700),f=k*k*(3-2*k);
    const z=Math.min(R.W,R.H)/(3180*R.cam.z);
    R.cam.x=finale.x*(1-f);R.cam.y=finale.y*(1-f);
    R.cam.zoom=R.cam.zoomTarget=U.lerp(finale.z,z,f);
    R.begin(dt);R.world();R.grid(G.t+k);
    Chars.draw(R.x,G.p,G.t+k);R.screen();return;
   }
   const r=render.apply(this,arguments);
   if(hot>0&&G.state==='playing'){
    R.screen();const c=R.x;c.save();
    const g=c.createRadialGradient(R.W/2,R.H/2,0,R.W/2,R.H/2,Math.hypot(R.W,R.H)/2);
    g.addColorStop(.43,'#ff660000');g.addColorStop(1,'#f0380066');c.fillStyle=g;c.fillRect(0,0,R.W,R.H);c.restore();
   }return r;
  };
  show=UI.showEnd;UI.showEnd=function(win){finish(win);if(!win)return show.apply(this,arguments)};
 }
 return {install};
})();
