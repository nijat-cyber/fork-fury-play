'use strict';
// Sig: one signature event per late level, readable and usable against the mice (Dec 2026).
// - L6 Le Grand Palais (theme 'palais'): CHAMPAGNE TOWERS appear on free tables (max Sig.TW_MAX, every TW_EVERY s).
//   Bump one (walk or dash into it) and it topples AWAY from you: a fizzy splash ahead of the table that damages,
//   stuns and slows mice and never hurts you. If mice jostle its table for TW_JOSTLE s (mouse-seconds, max 3 at once) it wobbles for TW_WOBBLE s (gold warning
//   circle), then spills all around the table: mice are still hit, and you take TW_PDMG if you stand inside.
//   Bumping a wobbling tower makes it fall away from you instead.
// - L8 The Cheese Baron's Feast (theme 'baron'): CHEESE WHEELS roll straight across the room along a lane near you.
//   The lane is shown as a striped warning strip for CW_WARN s first, then the wheel rolls at CW_SPD. It hits you
//   once for CW_PDMG (dash i-frames dodge it) and flattens every mouse in its way, so you can lead mice into it.
// Bots avoid wobbling towers and wheel lanes (tools/bot.js). Damage shows in the breakdown as CHAMPAGNE/CHEESE.
const Sig={
 TW_EVERY:13,TW_FIRST:12,TW_MAX:2,TW_WOBBLE:1.4,TW_JOSTLE:2.5,TW_R:205,TW_DMG:200,TW_PDMG:14,
 PC_EVERY:22,PC_FIRST:15,PC_WARN:1.6,PC_DARK:7,PC_SLOW:.65,PC_LAMP:290,
 CW_EVERY:11,CW_FIRST:18,CW_WARN:1.5,CW_SPD:1150,CW_R:54,CW_LANE:62,CW_DMG:520,CW_PDMG:22,
 kind(){const L=Game.L;return L&&L.th==='palais'?'tower':L&&L.th==='baron'?'wheel':L&&L.th==='midnight'?'night':null},
 reset(){const G=Game;this.stat={pc:0,tw:0,twP:0,twM:0,twHurt:0,cw:0,cwHurt:0};G.towers=[];G.wheels=[];this.twT=this.TW_FIRST;this.cwT=this.CW_FIRST;this.shown={};this.pcT=this.PC_FIRST;this.pc=0;this.pcK=0},
 hint(k,msg){if(this.shown[k]||Save.d.sigSeen[k]>=3)return;this.shown[k]=1;const s=Save.d.sigSeen;s[k]=(s[k]||0)+1;UI.toast(msg)},
 // ── champagne towers ──
 spawnTower(){const G=Game,p=G.p,used=new Set(G.towers.map(t=>t.table));
  const c=Restaurant.tables.filter(T=>!T.closed&&!used.has(T)&&!T.order&&U.dist2(T.x,T.y,p.x,p.y)>260*260&&U.dist2(T.x,T.y,p.x,p.y)<950*950);
  if(!c.length)return;const T=c[Math.random()*c.length|0];
  this.stat.tw++;G.towers.push({table:T,x:T.x,y:T.y,t:0,wob:0,fall:0,dir:0,byPlayer:0});
  FX.burst(T.x,T.y-30,18,'#ffe08a',200,5,.5);AudioSys.play('card');
  this.hint('tower','🍾 CHAMPAGNE TOWER! BUMP IT TO SPILL IT ON THE MICE')},
 topple(w,byPlayer,ang){if(w.fall)return;w.fall=.001;w.byPlayer=byPlayer;w.dir=ang;
  // where the splash lands: ahead of the table when you push it, centred on it when it falls by itself
  const off=byPlayer?130:0;w.sx=w.x+Math.cos(ang)*off;w.sy=w.y+Math.sin(ang)*off;AudioSys.play('dash')},
 splash(w){const G=Game,p=G.p,R2=this.TW_R;G.src='champagne';
  const list=G.grid.query(w.sx,w.sy,R2+30,[]);let n=0;
  for(const e of list){if(e.dead||U.dist2(w.sx,w.sy,e.x,e.y)>(R2+e.r)**2)continue;G.damage(e,e.boss?this.TW_DMG*.5:this.TW_DMG,w.x,w.y,320);if(!e.dead){Depth.status(e,'stun');n++}}
  this.stat[w.byPlayer?'twP':'twM']++;if(!w.byPlayer&&U.dist2(w.sx,w.sy,p.x,p.y)<(R2+p.r)**2){this.stat.twHurt++;G.hurtPlayer(this.TW_PDMG)}
  FX.ring(w.sx,w.sy,12,R2,.5,'#ffe08a',7);FX.burst(w.sx,w.sy,46,'#fff3c4',420,6,.8);FX.burst(w.sx,w.sy,20,'#f4c95d',260,8,.6);FX.shake(.22);AudioSys.play('boom');
  FX.text(w.sx,w.sy-40,w.byPlayer?'CHEERS! 🥂':'SPLASH!','#ffe08a',26)},
 towers(dt){const G=Game,p=G.p,W=G.towers;
  if(W.length<this.TW_MAX&&!G.boss){this.twT-=dt;if(this.twT<=0){this.twT=this.TW_EVERY;this.spawnTower()}}
  for(let i=W.length-1;i>=0;i--){const w=W[i];w.t+=dt;
   if(w.fall){w.fall+=dt;if(w.fall>=.35){W.splice(i,1);this.splash(w)}continue}
   const pd=Math.hypot(p.x-w.x,p.y-w.y);
   if(pd<54+p.r+14){this.topple(w,1,Math.atan2(w.y-p.y,w.x-p.x));continue}       // you bump it: falls away from you
   if(w.wob){w.wob+=dt;if(w.wob>=this.TW_WOBBLE)this.topple(w,0,0);continue}
   const near=G.grid.query(w.x,w.y,54+40,G.scratch);
   let n=0;for(const e of near)if(!e.dead&&!e.boss&&U.dist2(w.x,w.y,e.x,e.y)<(54+e.r+10)**2)n++;
   if(n){w.jos=(w.jos||0)+dt*Math.min(3,n);if(w.jos>=this.TW_JOSTLE){w.wob=.001;AudioSys.play('warn')}}}},      // mice jostling the table start the wobble
 drawTowers(x){const W=Game.towers;if(!W||!W.length)return;x.save();
  for(const w of W){
   if(w.wob&&!w.fall){const k=Math.min(1,w.wob/this.TW_WOBBLE),bl=Math.sin(w.wob*30)>0;     // danger circle fills up
    x.globalAlpha=.12+k*.2;x.fillStyle='#f4c95d';x.beginPath();x.arc(w.x,w.y,this.TW_R*k,0,TAU);x.fill();
    x.globalAlpha=bl?.95:.55;x.strokeStyle='#ffd166';x.lineWidth=4;x.setLineDash([12,8]);x.beginPath();x.arc(w.x,w.y,this.TW_R,0,TAU);x.stroke();x.setLineDash([])}
   x.globalAlpha=1;x.save();x.translate(w.x,w.y);
   const pop=Math.min(1,w.t*4),wob=w.wob?Math.sin(w.wob*26)*.16*(1+w.wob):w.jos?Math.sin(w.t*30)*.04*w.jos:0;
   let ang=wob;if(w.fall){const f=Math.min(1,w.fall/.35);ang=Math.sign(Math.cos(w.dir)||1)*f*1.2;x.translate(Math.cos(w.dir)*f*60,Math.sin(w.dir)*f*60);x.globalAlpha=1-f*.5}
   x.scale(pop*1.45,pop*1.45);x.rotate(ang);
   // glass pyramid of coupes, seen from above-front: 4-3-2-1
   x.fillStyle='rgba(0,0,0,.25)';x.beginPath();x.ellipse(0,26,40,12,0,0,TAU);x.fill();
   const ti=this.towerImg();if(ti){x.drawImage(ti,-ti.width/4,-6-ti.height/4,ti.width/2,ti.height/2);x.restore();this.label(x,w);continue}
   const rows=[4,3,2,1];for(let r=0;r<4;r++){const n=rows[r],y=18-r*15;for(let j=0;j<n;j++){const cx=(j-(n-1)/2)*17;
    x.fillStyle='#f6cf55';x.strokeStyle='#7a5512';x.lineWidth=1.8;x.beginPath();x.moveTo(cx-8,y-6);x.lineTo(cx+8,y-6);x.lineTo(cx+2,y+3);x.lineTo(cx-2,y+3);x.closePath();x.fill();x.stroke();
    x.strokeStyle='#7a5512';x.beginPath();x.moveTo(cx,y+3);x.lineTo(cx,y+7);x.stroke()}}
   x.fillStyle='#fff8dc';for(let k=0;k<5;k++){const a=w.t*3+k*1.3,rr=(w.t*40+k*13)%34;x.globalAlpha=.7;x.beginPath();x.arc(Math.cos(a)*6,-40-rr,2,0,TAU);x.fill()}
   x.restore();this.label(x,w)}
  x.restore()},
 // painted tower with a dark outline baked in once (pale glass vanished on white tablecloths)
 towerImg(){if(this._ti)return this._ti;const i=Art.get('prop_champagne');if(!i)return null;const H=148,k=H/i.naturalHeight,W=Math.round(i.naturalWidth*k),c=document.createElement('canvas');c.width=W+16;c.height=H+16;const g=c.getContext('2d');g.shadowColor='rgba(60,30,0,.95)';g.shadowBlur=9;g.drawImage(i,8,8,W,H);g.drawImage(i,8,8,W,H);g.shadowBlur=0;g.drawImage(i,8,8,W,H);return this._ti=c},
 label(x,w){{
   if(!w.wob&&!w.fall&&Math.sin(w.t*5)>-.2){x.save();x.globalAlpha=.9;x.font='900 16px system-ui,sans-serif';x.textAlign='center';x.fillStyle='#fff3c4';x.strokeStyle='rgba(40,20,0,.8)';x.lineWidth=4;x.strokeText('🍾 BUMP!',w.x,w.y-82);x.fillText('🍾 BUMP!',w.x,w.y-82);x.restore()}}},
 // ── cheese wheels ──
 spawnWheel(){const G=Game,p=G.p,hor=Math.random()<.5,off=(Math.random()*2-1)*220,dir=Math.random()<.5?1:-1,A=ARENA-60;
  const lane=hor?U.clamp(p.y+off,-1180,A):U.clamp(p.x+off,-A,A);
  this.stat.cw++;G.wheels.push({hor,lane,dir,t:0,pos:-dir*(A+80),hitP:0,spin:0});AudioSys.play('warn');
  this.hint('wheel','🧀 CHEESE WHEEL! STEP OFF THE STRIPED LANE — IT FLATTENS MICE TOO')},
 wheels(dt){const G=Game,p=G.p,V=G.wheels;
  this.cwT-=dt*(G.boss?1.25:1);if(this.cwT<=0){this.cwT=this.CW_EVERY*(.85+Math.random()*.3);this.spawnWheel()}
  for(let i=V.length-1;i>=0;i--){const v=V[i];v.t+=dt;if(v.t<this.CW_WARN)continue;
   if(!v.rolled){v.rolled=1;AudioSys.play('boss')}
   v.pos+=v.dir*this.CW_SPD*dt;v.spin+=dt*14*v.dir;if(Math.abs(v.pos)>ARENA+120){V.splice(i,1);continue}
   const wx=v.hor?v.pos:v.lane,wy=v.hor?v.lane:v.pos;if(Math.random()<.5)FX.p(wx,wy,0,0,.4,9,'#f4c95d',5);
   const list=G.grid.query(wx,wy,this.CW_R+30,G.scratch);G.src='cheese';
   for(const e of list){if(e.dead||e.cheesed===v||U.dist2(wx,wy,e.x,e.y)>(this.CW_R+e.r)**2)continue;e.cheesed=v;
    G.damage(e,e.boss?e.maxHp*.06:this.CW_DMG,wx-(v.hor?v.dir*40:0),wy-(v.hor?0:v.dir*40),420,true);if(!e.dead)Depth.status(e,'stun');else FX.text(e.x,e.y-20,'SQUISH!','#ffd166',18)}
   if(!v.hitP&&U.dist2(wx,wy,p.x,p.y)<(this.CW_R+p.r)**2){v.hitP=1;this.stat.cwHurt++;const hp0=p.hp;G.hurtPlayer(this.CW_PDMG);if(p.hp<hp0){p.vx+=(v.hor?0:1)*Math.sign(p.x-wx||1)*420;p.vy+=(v.hor?1:0)*Math.sign(p.y-wy||1)*420}}}},
 drawWheels(x){const V=Game.wheels;if(!V||!V.length)return;x.save();const A=ARENA,L=this.CW_LANE;
  for(const v of V){const warn=v.t<this.CW_WARN,k=Math.min(1,v.t/this.CW_WARN);
   x.save();if(!v.hor){x.translate(v.lane,0);x.rotate(Math.PI/2);x.translate(0,0)}else x.translate(0,v.lane);
   // lane strip (in lane space: along x, centred on y=0)
   const fade=warn?1:Math.max(0,1-(v.t-this.CW_WARN)*.8);
   if(fade>0){x.globalAlpha=(warn?.2+k*.18:.25)*fade;x.fillStyle='#f4c95d';x.fillRect(-A,-L,A*2,L*2);
    x.globalAlpha=(warn&&Math.sin(v.t*22)>0?.9:.55)*fade;x.strokeStyle='#ffd166';x.lineWidth=4;x.setLineDash([22,14]);x.lineDashOffset=-v.t*120*v.dir;
    x.beginPath();x.moveTo(-A,-L);x.lineTo(A,-L);x.moveTo(-A,L);x.lineTo(A,L);x.stroke();x.setLineDash([]);
    if(warn){x.globalAlpha=.85;x.fillStyle='#ffd166';x.strokeStyle='rgba(60,30,0,.85)';x.lineWidth=5;x.font='900 38px system-ui,sans-serif';x.textAlign='center';x.textBaseline='middle';
     for(let s=-A+150;s<A;s+=300){const ox=((v.t*260*v.dir)%300+300)%300-150;x.strokeText(v.dir>0?'▶':'◀',s+ox,0);x.fillText(v.dir>0?'▶':'◀',s+ox,0)}}}
   x.restore();
   if(!warn){const wx=v.hor?v.pos:v.lane,wy=v.hor?v.lane:v.pos,r=this.CW_R;x.save();x.translate(wx,wy);
    x.globalAlpha=.3;x.fillStyle='#000';x.beginPath();x.ellipse(4,r*.75,r*.95,r*.3,0,0,TAU);x.fill();x.globalAlpha=1;
    x.rotate(v.spin);if(Art.fit(x,'prop_cheesewheel',0,0,r*2.1)){x.restore();continue}x.fillStyle='#b8700f';x.beginPath();x.arc(0,0,r,0,TAU);x.fill();x.strokeStyle='#5a3405';x.lineWidth=4;x.stroke();               // rind
    x.fillStyle='#ffd34d';x.beginPath();x.arc(0,0,r*.8,0,TAU);x.fill();
    x.strokeStyle='rgba(150,95,10,.45)';x.lineWidth=2;for(let j=0;j<6;j++){const a=j/6*TAU;x.beginPath();x.moveTo(0,0);x.lineTo(Math.cos(a)*r*.82,Math.sin(a)*r*.82);x.stroke()}
    x.fillStyle='#d99a1c';for(const [a,d,s] of [[.5,.45,7],[2.2,.6,5],[3.9,.35,6],[5.1,.62,4]]){x.beginPath();x.arc(Math.cos(a)*r*d,Math.sin(a)*r*d,s,0,TAU);x.fill()}
    x.restore()}}
  x.restore()},
 // ── power cuts (L7 Midnight Diner) ──
 // the lights flicker for PC_WARN s, then the room is dark for PC_DARK s except a lamp glow around you. Mice can't see either:
 // they move at PC_SLOW speed (bosses don't) and their eyes glow. Bomb fuse circles stay visible on top of the dark.
 night(dt){const G=Game;if(this.pc){this.pc+=dt;if(this.pc>=this.PC_WARN+this.PC_DARK){this.pc=0;this.pcT=this.PC_EVERY;AudioSys.play('level');FX.flash=.25}return}
  this.pcT-=dt;if(this.pcT<=0){this.pc=.001;this.stat.pc=(this.stat.pc||0)+1;AudioSys.play('warn');this.hint('night','💡 POWER CUT! THE MICE ARE SLOW IN THE DARK')}},
 dark(){return this.pc>this.PC_WARN},
 // how dark the room is right now (0..1): flickers during the warning, fades in and out
 darkK(){const t=this.pc;if(!t)return 0;if(t<this.PC_WARN)return Math.sin(t*28)>.2?.55*t/this.PC_WARN:0;const e=this.PC_WARN+this.PC_DARK-t;return Math.min(1,(t-this.PC_WARN)*4,e*2)},
 darkImg(rad){const W=R.W,H=R.H,key=W+'x'+H+'x'+rad;if(this._dk===key)return this._dc;const c=this._dc||document.createElement('canvas');c.width=W*2;c.height=H*2;const g=c.getContext('2d'),gr=g.createRadialGradient(W,H,rad*.55,W,H,rad);
  gr.addColorStop(0,'rgba(4,6,20,0)');gr.addColorStop(1,'rgba(4,6,20,.9)');g.fillStyle=gr;g.fillRect(0,0,W*2,H*2);this._dk=key;return this._dc=c},
 drawNight(){const k=this.darkK();if(k<=0)return;const G=Game,x=R.x,c=R.cam,z=c.z*c.zoom,p=G.p,ox=R.W/2+c.sx,oy=R.H/2+c.sy;
  const px=ox+(p.x-c.x)*z,py=oy+(p.y-c.y)*z,rad=Math.round(this.PC_LAMP*z/10)*10,img=this.darkImg(rad);
  R.screen();x.globalAlpha=k;x.drawImage(img,px-R.W,py-R.H);x.globalAlpha=1;
  if(this.dark()){const v=R.viewRect(),ey=Math.sin(G.t*3)>-.9;           // glowing eyes (blink now and then)
   for(const e of G.enemies){if(e.dead||e.x<v.x0||e.x>v.x1||e.y<v.y0||e.y>v.y1||!ey)continue;const sx=ox+(e.x-c.x)*z,sy=oy+(e.y-c.y)*z,d=e.boss?5:2.4,w=(e.boss?11:5)*z;
    x.fillStyle=e.boss?'#ff3b3b':'#ffe66d';x.fillRect(sx-w-d/2,sy-d/2-3*z,d,d);x.fillRect(sx+w-d/2,sy-d/2-3*z,d,d)}}
  R.world();if(typeof Fair==='object')Fair.draw(x);R.screen()},
 update(dt){const k=this.kind();if(k==='tower')this.towers(dt);else if(k==='wheel')this.wheels(dt);else if(k==='night')this.night(dt)},
 install(){
  if(typeof SRC_N==='object'){SRC_N.champagne='CHAMPAGNE TOWER';SRC_N.cheese='CHEESE WHEEL'}
  const st=Game.start;Game.start=function(){Sig.reset();return st.apply(this,arguments)};
  const sp=Game.step;Game.step=function(dt){const slow=this.state==='playing'&&Sig.pc&&Sig.dark(),E=this.enemies;
   if(slow)for(const e of E){e._sx=e.x;e._sy=e.y}
   const r=sp.apply(this,arguments);
   if(slow){const k=Sig.PC_SLOW;for(const e of E)if(!e.boss&&e._sx!==undefined){e.x=e._sx+(e.x-e._sx)*k;e.y=e._sy+(e.y-e._sy)*k}for(const e of E)e._sx=undefined}   // mice grope in the dark
   if(this.state==='playing')Sig.update(dt);return r};
  const po=R.post;R.post=function(){if(Sig.pc&&/playing|draft|paused/.test(Game.state))try{Sig.drawNight()}catch(e){}return po.apply(this,arguments)};
  const hd=Hype.drawWorld;Hype.drawWorld=function(x){const r=hd.apply(this,arguments);try{const c=x||R.x;Sig.drawWheels(c);Sig.drawTowers(c)}catch(e){}return r};
  Sig.reset();
 }
};
