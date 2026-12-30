'use strict';
// ═══════════ PEOPLE: regulars, inspector, owner, janitor + HOT COFFEE ═══════════
Object.assign(WEAPONS,{coffee:{name:'HOT COFFEE',icon:'☕',color:'#a0522d',rarity:'RARE',desc:'Lobs pots of scalding coffee that splash, burn and slow mice.',max:8,stats:l=>({cd:2.3-l*.13,dmg:18+l*6,rad:90+l*8,dps:10+l*4,count:1+Math.floor(l/4)})}});
EVO.coffee=['haste','TRIPLE ESPRESSO'];
Object.assign(EQUIP,{janitor:{cat:'DEFENSE',icon:'🧽',name:'JANITOR',costs:[300,800,1800],fx:r=>r?'cleans messes · '+['slow','quick','lightning-fast'][r-1]:'—',desc:'Mops up mouse messes so customers keep tipping and inspectors stay happy.'}});

const VIPS={
bellini:{n:'NONNA BELLINI',e:'👵',dish:'🍝',lv:1,perk:'meal healing',val:[.03,.06,.1],k:'heal',fmt:v=>'+'+Math.round(v*100)+'% heal',hi:'Grazie, cara! Just like my mamma made!'},
timmy:{n:'LITTLE TIMMY',e:'👦',dish:'🍦',lv:1,perk:'Fury gain',val:[.1,.2,.3],k:'flux',fmt:v=>'+'+Math.round(v*100)+'% Fury',hi:'Ice cream!! You\'re the best!'},
duke:{n:'OFFICER DUKE',e:'👮',dish:'🍩',lv:2,perk:'damage',val:[.04,.08,.12],k:'dmg',fmt:v=>'+'+Math.round(v*100)+'% damage',hi:'Keep the peace, ma\'am. Fine donut.'},
pierre:{n:'CRITIC PIERRE',e:'🧐',dish:'🍷',lv:3,perk:'XP',val:[.05,.1,.15],k:'xp',fmt:v=>'+'+Math.round(v*100)+'% XP',hi:'Hmm... five stars. Magnifique.'},
fifi:{n:'MADAME FIFI',e:'💃',dish:'🧁',lv:4,perk:'move speed',val:[.03,.06,.09],k:'spd',fmt:v=>'+'+Math.round(v*100)+'% speed',hi:'Darling, you serve like you dance!'},
moneybags:{n:'MR. MONEYBAGS',e:'🤑',dish:'🦞',lv:5,perk:'all tips',val:[.05,.1,.2],k:'tips',fmt:v=>'+'+Math.round(v*100)+'% tips',hi:'Keep the change. ALL of it.'}};
const HEART_T=[3,6,10];
const vipH=k=>(Save.d.vip&&Save.d.vip[k])||0;
const vipTier=k=>HEART_T.filter(h=>vipH(k)>=h).length;
const vipPerk=key=>{let v=0;for(const k in VIPS)if(VIPS[k].k===key){const t=vipTier(k);if(t)v+=VIPS[k].val[t-1]}return v};

const OWNER={n:'MADAME COLETTE',e:'👩‍💼',lines:['Keep it up, chérie — the customers adore you!','Those mice are bad for business. Fork them!','I believe in you. Now go get them!','Best waitress I\'ve ever hired!']};
const MISSIONS={
kills:{d:n=>'Catch '+n+' mice in one shift',n:[150,300,500,800]},
orders:{d:n=>'Serve '+n+' orders in one shift',n:[3,5,8,12]},
gradeA:{d:()=>'Pass a health inspection with grade A',n:[1]},
vip:{d:n=>'Serve '+(n>1?n+' regular customers':'a regular customer')+' in one shift',n:[1,2]},
combo:{d:n=>'Reach a ×'+n+' combo',n:[25,50,100,150]},
clear:{d:()=>'Clear any restaurant level',n:[1]},
thieves:{d:n=>'Catch '+n+' cheese thieves in one shift',n:[5,10,20]},
kitchen:{d:n=>'Clear a level with the kitchen above '+n+'%',n:[60,80,95]},
clean:{d:n=>'Clean '+n+' messes in one shift',n:[3,6,10]},
frenzy:{d:n=>'Use Frenzy '+n+' times in one shift',n:[2,4,6]},
nohit:{d:n=>'Go '+n+'s without getting hit',n:[30,60,90]}};

const disc=(x,px,py,c)=>{x.fillStyle=c||'rgba(254,250,224,.9)';x.beginPath();x.arc(px,py,27,0,TAU);x.fill();x.strokeStyle='#1a120c';x.lineWidth=2.5;x.stroke()};
const People={mess:[],vipsServed:0,cleaned:0,
own(){const d=Save.d;if(!d.owner||!d.owner.ms)d.owner={trust:0,done:0,ms:[]};while(d.owner.ms.length<3)d.owner.ms.push(this.newMission(d.owner));return d.owner},
newMission(o){const have=o.ms.map(m=>m.k);const keys=Object.keys(MISSIONS).filter(k=>!have.includes(k));const k=keys[Math.floor(Math.random()*keys.length)],M=MISSIONS[k];const idx=Math.min(M.n.length-1,Math.floor(o.trust/3)+(Math.random()<.4?1:0));return{k,n:M.n[idx],r:60+idx*60+o.trust*10}},
install(){const rc=Game.recalc;Game.recalc=function(){rc.call(this);const p=this.p;if(!p)return;p.dmgMul*=(1+vipPerk('dmg'))*(p.pepT>0?1.2:1);p.spd*=(1+vipPerk('spd'))*(p.pepT>0?1.1:1);p.fluxMul*=1+vipPerk('flux')};
 const h=Equip.heal;Equip.heal=function(){return h.call(Equip)+vipPerk('heal')};
 const wp=Game.weapons;Game.weapons=function(dt){wp.call(this,dt);const p=this.p,w=p.w.coffee;if(w&&w.t<=0){const tgt=this.nearest(p.x,p.y,560);if(tgt){const s=w.s;w.t=s.cd;p.throwT=.15;for(let i=0;i<s.count;i++){const a=Math.random()*TAU,r=i?60+Math.random()*90:0;People.cups.push({x0:p.x,y0:p.y,tx:tgt.x+Math.cos(a)*r,ty:tgt.y+Math.sin(a)*r,t:0,d:.42+i*.06,s})}AudioSys.play('shoot')}}}},
cups:[],scald:[],
start(){const G=Game,p=G.p,L=G.L;this.mess.length=0;this.cups.length=0;this.scald.length=0;this.vipsServed=0;this.cleaned=0;this.grade=null;this.insp=null;this.ownerV=null;this.pepDone=false;
 this.vipT=G.rng.range(22,36);this.vipVisits=0;
 this.inspAt=L?(G.lvIdx>=2?L.dur*(.3+G.rng.next()*.3):1e9):90;
 this.ownerAt=G.rng.range(45,85);
 const o=this.own();G.tipMul+=o.trust*.03+vipPerk('tips');p.xpMul*=1+vipPerk('xp');p.pepT=0;G.recalc();
 this.jan=eqRank('janitor')?{x:-1300,y:-1200,vx:0,vy:0,c:0}:null},
unlockedVips(){const lv=Save.d.lv||1;return Object.keys(VIPS).filter(k=>VIPS[k].lv<=lv)},
onKill(e){if(!e.boss&&e.kind!=='thief'&&Math.random()<.05&&this.mess.length<30)this.mess.push({x:e.x,y:e.y,r:15+Math.random()*10,a:Math.random()*TAU,c:0,s:Math.floor(Math.random()*1e4)})},
tipMod(){return 1-Math.min(.3,this.mess.length*.015)},
served(t){const o=t.order;if(!o||!o.vip)return;const V=VIPS[o.vip],G=Game,d=Save.d;d.vip[o.vip]=Math.min(10,(d.vip[o.vip]||0)+1);const h=d.vip[o.vip];this.vipsServed++;const tip=Math.round((40+G.lvIdx*15)*G.tipMul);G.shardsRun+=tip;
 Hype.praise(V.e+' '+V.n+' ♥'+h,'#ff6b9d',true);Hype.feed('REGULAR SERVED!','#ff6b9d','+$'+tip+' · friendship '+h+'/10');Hype.speak(V.hi,true);for(let i=0;i<14;i++)FX.text(t.x+(Math.random()-.5)*140,t.y-30-Math.random()*80,'♥','#ff6b9d',18+Math.random()*14);
 if(HEART_T.includes(h)){setTimeout(()=>{UI.banner('FRIENDSHIP UP!','#ff6b9d');UI.toast(V.e+' '+V.n+': '+V.fmt(V.val[vipTier(o.vip)-1])+' permanently!')},900);Confetti.burst(90)}Save.flush()},
missed(t){const o=t.order;if(!o||!o.vip)return;const V=VIPS[o.vip];Save.d.vip[o.vip]=Math.max(0,vipH(o.vip)-1);UI.toast(V.e+' '+V.n+' left disappointed… (♥ -1)')},
update(dt){const G=Game,p=G.p,L=G.L;
 if(p.pepT>0){p.pepT-=dt;if(p.pepT<=0)G.recalc()}
 // regulars
 this.vipT-=dt;if(this.vipT<=0){this.vipT=G.rng.range(50,70);const pool=this.unlockedVips();const free=Restaurant.tables.filter(t=>!t.closed&&!t.order&&!G.towers?.some(w=>w.table===t));if(pool.length&&free.length&&this.vipVisits<2&&!G.boss){const k=G.rng.pick(pool),V=VIPS[k],t=G.rng.pick(free);t.order={dish:V.dish,t:60*(1+eqRank('tables')*.2),max:60*(1+eqRank('tables')*.2),taken:0,vip:k};this.vipVisits++;UI.banner(V.e+' '+V.n+'!','#ff6b9d');UI.toast('💖 A REGULAR IS HERE — favorite: '+V.dish+' (♥ '+vipH(k)+'/10)');AudioSys.play('card')}}
 // messes: slow + player cleans by standing on them
 for(let i=this.mess.length-1;i>=0;i--){const m=this.mess[i];if(U.dist2(p.x,p.y,m.x,m.y)<(m.r+p.r)*(m.r+p.r)){p.x-=p.vx*dt*.35;p.y-=p.vy*dt*.35;m.c+=dt;if(m.c>=1){this.mess.splice(i,1);this.cleaned++;FX.text(m.x,m.y-20,'✨ CLEAN!','#4cc9f0',18);FX.burst(m.x,m.y,10,'#bde0fe',160,4,.35);AudioSys.play('gem')}}}
 const j=this.jan;if(j){const r=eqRank('janitor'),sp=[140,200,270][r-1],ct=[1.3,.8,.45][r-1];let tg=null,bd=1e12;for(const m of this.mess){const d=U.dist2(j.x,j.y,m.x,m.y);if(d<bd){bd=d;tg=m}}if(tg){const dx=tg.x-j.x,dy=tg.y-j.y,dd=Math.hypot(dx,dy)||1;if(dd>12){j.vx=dx/dd*sp;j.vy=dy/dd*sp;j.x+=j.vx*dt;j.y+=j.vy*dt}else{j.vx=j.vy=0;tg.c+=dt/ct;if(tg.c>=1){this.mess.splice(this.mess.indexOf(tg),1);this.cleaned++;FX.text(tg.x,tg.y-20,'✨','#4cc9f0',18)}}}else{j.vx*=.9;j.vy*=.9}}
 // hot coffee pots + scald
 for(let i=this.cups.length-1;i>=0;i--){const c=this.cups[i];c.t+=dt;if(c.t>=c.d){this.cups.splice(i,1);const s=c.s,rad=s.rad*p.areaMul;FX.ring(c.tx,c.ty,8,rad,.4,'#a0522d',6);FX.burst(c.tx,c.ty,22,'#6f3b1d',300,6,.5);FX.burst(c.tx,c.ty,8,'#ffffff',120,4,.6);AudioSys.play('mine');for(const e of G.grid.query(c.tx,c.ty,rad,[])){if(e.dead)continue;if(U.dist2(c.tx,c.ty,e.x,e.y)<(rad+e.r)**2){G.src='coffee';G.damage(e,s.dmg,c.tx,c.ty,120);if(!e.dead){if(!e._scT){e._spd0=e.spd;e.spd*=e.boss?.85:.6;this.scald.push(e)}e._scT=2.2;e._scD=s.dps}}}}}
 for(let i=this.scald.length-1;i>=0;i--){const e=this.scald[i];e._scT-=dt;if(e.dead||e._scT<=0){if(!e.dead)e.spd=e._spd0;e._scT=0;this.scald.splice(i,1);continue}e._scA=(e._scA||0)+dt;if(e._scA>=.25){e._scA=0;G.src='coffee';G.damage(e,e._scD*.25,e.x,e.y,0,true)}}
 // health inspection
 const now=L?Director.t:G.t;if(!this.insp&&!this.grade&&now>=this.inspAt&&!G.boss){const T=[...Restaurant.tables].sort(()=>Math.random()-.5).slice(0,4);this.insp={x:-ARENA+40,y:200,path:[...T.map(t=>({x:t.x+90,y:t.y+60})),{x:ARENA-40,y:200}],i:0,viol:0,tick:1,t:0};UI.banner('HEALTH INSPECTION!','#4cc9f0');UI.toast('🕵️ KEEP MICE & MESSES AWAY FROM THE INSPECTOR');AudioSys.play('warn')}
 const I=this.insp;if(I){I.t+=dt;const w=I.path[I.i];const dx=w.x-I.x,dy=w.y-I.y,dd=Math.hypot(dx,dy);if(dd<10){I.i++;if(I.i>=I.path.length){this.finishInsp();}}else{I.x+=dx/dd*165*dt;I.y+=dy/dd*165*dt}
  I.tick-=dt;if(I.tick<=0&&this.insp){I.tick=1;const R2=Fair.INSP_R,n=G.grid.query(I.x,I.y,R2,[]).filter(e=>!e.dead&&!e.boss&&U.dist2(I.x,I.y,e.x,e.y)<R2*R2).length;let mv=0;for(const m of this.mess)if(U.dist2(I.x,I.y,m.x,m.y)<R2*R2)mv++;const add=Math.min(2,n)+Math.min(1,mv);if(add){I.viol+=add;FX.text(I.x,I.y-70,'✗ VIOLATION','#e63946',15)}}}
 if(!L&&this.grade&&now>this.inspAt+150){this.grade=null;this.inspAt=now+20}
 // owner visit + pep talk
 if(!this.ownerV&&!this.pepDone&&G.t>=this.ownerAt&&!G.boss){this.ownerV={x:G.rng.range(-600,600),y:-1215,t:14};UI.toast('👩‍💼 THE OWNER DROPPED BY — GO SAY HI FOR A PEP TALK!');AudioSys.play('card')}
 const O=this.ownerV;if(O){O.t-=dt;if(U.dist2(p.x,p.y,O.x,O.y)<95*95){this.pepDone=true;this.ownerV=null;const was=p.pepT>0;p.pepT=15;if(!was)G.recalc();Hype.praise('PEP TALK! +20% DMG','#e9c46a');Hype.speak('Thanks, boss!',true);UI.toast('👩‍💼 "'+OWNER.lines[Math.floor(Math.random()*OWNER.lines.length)]+'"');Confetti.burst(40)}else if(O.t<=0){this.ownerV=null;this.pepDone=true}}},
finishInsp(){const G=Game,I=this.insp,v=I.viol;this.insp=null;const g=Fair.grade(v);this.grade=g;const lv=G.lvIdx||0;
 if(g==='A'){const b=50+lv*25;G.shardsRun+=b;G.tipMul+=.1;Hype.praise('HEALTH GRADE A!','#2a9d8f',true);Hype.feed('INSPECTION PASSED','#2a9d8f','+$'+b+' · +10% tips this shift');Confetti.burst(120);Hype.sfx('fan')}
 else if(g==='B'){const b=20+lv*10;G.shardsRun+=b;Hype.praise('GRADE B — NOT BAD','#4cc9f0');Hype.feed('INSPECTION: B','#4cc9f0','+$'+b)}
 else if(g==='C'){Hype.praise('GRADE C…','#f4a261');Hype.feed('INSPECTION: C','#f4a261','the owner frowns')}
 else{G.tipMul=Math.max(.5,G.tipMul-.15);G.kitchen=Math.max(1,G.kitchen-G.kitchenMax*.1);Restaurant.kitFlash=.8;UI.kitHit();Hype.praise('GRADE F — FINED!','#e63946',true);Hype.feed('FAILED INSPECTION','#e63946','-15% tips · kitchen fined')}
 if(G.L){const gr=Save.d.grades||(Save.d.grades={}),old=gr[lv];if(!old||g<old)gr[lv]=g}},
endShift(win){const G=Game,o=this.own(),L=G.L,stat={kills:G.kills,orders:G.delivered,gradeA:this.grade==='A'?1:0,vip:this.vipsServed,combo:G.bestCombo,clear:win&&L?1:0,thieves:G.thiefKills,kitchen:win&&L?Math.round(G.kitchen/G.kitchenMax*100):0,clean:this.cleaned,frenzy:G.frenzies,nohit:Math.floor(Hype.bestNoHit||0)};const done=[];
 o.ms=o.ms.filter(m=>{if((stat[m.k]||0)>=m.n){done.push(m);return false}return true});let pay=0;for(const m of done){pay+=m.r;o.done++;if(o.done%3===0&&o.trust<10){o.trust++;this.trustUp=true}}Save.d.shards+=pay;G.earned+=pay;this.endDone=done;this.own();Save.flush()},
drawFloor(x,v){if(!Game.p)return;for(const m of this.mess){if(m.x<v.x0-60||m.x>v.x1+60||m.y<v.y0-60||m.y>v.y1+60)continue;x.save();x.translate(m.x,m.y);x.rotate(m.a);x.globalAlpha=.6*(1-m.c*.7);x.fillStyle='#6b4423';x.beginPath();for(let i=0;i<9;i++){const a=i/9*TAU,r=m.r*(.7+((m.s*(i+3))%7)/14);i?x.lineTo(Math.cos(a)*r,Math.sin(a)*r):x.moveTo(Math.cos(a)*r,Math.sin(a)*r)}x.closePath();x.fill();x.fillStyle='#3b2412';for(let i=0;i<4;i++){x.beginPath();x.ellipse(Math.cos(i*1.7)*m.r*.45,Math.sin(i*2.3)*m.r*.4,3.5,2.2,i,0,TAU);x.fill()}x.restore()}x.globalAlpha=1},
drawWorld(x){const G=Game,t=G.t;x.textAlign='center';x.textBaseline='middle';
 for(const c of this.cups){const k=c.t/c.d,px=U.lerp(c.x0,c.tx,k),py=U.lerp(c.y0,c.ty,k)-Math.sin(k*Math.PI)*120;x.save();x.translate(px,py);x.rotate(k*10);x.font='26px serif';x.fillText('☕',0,0);x.restore();x.globalAlpha=.4;x.fillStyle='#fff';x.beginPath();x.arc(px-6,py-18,4,0,TAU);x.arc(px+5,py-24,3,0,TAU);x.fill();x.globalAlpha=1}
 for(const e of this.scald){if(e.dead)continue;x.globalAlpha=.5;x.fillStyle='#fff';const o=(t*40+e.x)%24;x.beginPath();x.arc(e.x-6,e.y-e.r-6-o,3,0,TAU);x.arc(e.x+6,e.y-e.r-12-o*.7,2.5,0,TAU);x.fill();x.globalAlpha=1}
 for(const T of Restaurant.tables){const o=T.order;if(!o||!o.vip)continue;const V=VIPS[o.vip],a=T.rot;const sx=T.x+Math.cos(a)*62,sy=T.y+Math.sin(a)*62;if(!ArtUI.disc(x,V,sx,sy,22)){x.font='34px serif';x.fillText(V.e,sx,sy)}x.font='bold 12px system-ui';x.fillStyle='#ff6b9d';x.fillText('♥ '+V.n+' ♥',T.x,T.y+80);x.globalAlpha=.5+Math.sin(t*5)*.3;x.strokeStyle='#ff6b9d';x.lineWidth=4;x.beginPath();x.arc(T.x,T.y,72,0,TAU);x.stroke();x.globalAlpha=1}
 const j=this.jan;if(j&&ArtWorld.actor(x,j,'top_janitor',70,t,j.c>0?Math.sin(t*16)*.25:0)){x.font='bold 10px system-ui';x.textAlign='center';x.fillStyle='#bde0fe';x.fillText('JANITOR',j.x,j.y-40)}else if(j){x.fillStyle='rgba(0,0,0,.25)';x.beginPath();x.ellipse(j.x,j.y+18,16,5,0,0,TAU);x.fill();disc(x,j.x,j.y);x.font='30px serif';x.fillText('🧑‍🔧',j.x,j.y+2);x.font='20px serif';x.fillText('🧽',j.x+16+Math.sin(t*14)*4,j.y+12);x.font='bold 10px system-ui';x.fillStyle='#bde0fe';x.fillText('JANITOR',j.x,j.y-28)}
 const I=this.insp;if(I){const v=I.viol,g=Fair.grade(v),col={A:'#2a9d8f',B:'#4cc9f0',C:'#f4a261',F:'#e63946'}[g];x.globalAlpha=.55;x.strokeStyle=col;x.lineWidth=5;x.setLineDash([14,10]);x.beginPath();x.arc(I.x,I.y,Fair.INSP_R,0,TAU);x.stroke();x.setLineDash([]);x.globalAlpha=1;x.fillStyle='rgba(0,0,0,.3)';x.beginPath();x.ellipse(I.x,I.y+22,18,6,0,0,TAU);x.fill();disc(x,I.x,I.y,'rgba(189,224,254,.95)');x.font='36px serif';x.fillText('🕵️',I.x,I.y+2);x.font='22px serif';x.fillText('📋',I.x+22,I.y+10);x.font='900 30px system-ui';x.fillStyle=col;x.strokeStyle='#1a120c';x.lineWidth=5;x.strokeText(g,I.x,I.y-52);x.fillText(g,I.x,I.y-52);x.font='bold 10px system-ui';x.fillStyle='#fefae0';x.fillText('INSPECTOR',I.x,I.y+36)}
 const O=this.ownerV;if(O){x.fillStyle='rgba(0,0,0,.3)';x.beginPath();x.ellipse(O.x,O.y+22,18,6,0,0,TAU);x.fill();disc(x,O.x,O.y,'rgba(255,209,102,.95)');if(!ArtUI.disc(x,OWNER,O.x,O.y,26)){x.font='36px serif';x.fillText(OWNER.e,O.x,O.y+2)}x.font='900 26px system-ui';x.fillStyle='#ffd166';x.fillText('!',O.x+24,O.y-34+Math.sin(t*8)*4);x.font='bold 10px system-ui';x.fillStyle='#fefae0';x.fillText('OWNER',O.x,O.y+36);x.globalAlpha=.3+Math.sin(t*6)*.15;x.strokeStyle='#ffd166';x.lineWidth=3;x.beginPath();x.arc(O.x,O.y,95,0,TAU);x.stroke();x.globalAlpha=1}
 x.textAlign='start';x.textBaseline='alphabetic'}};

Object.assign(UI,{owner(){const o=People.own(),box=$('owner-box');let h='<div class="ow-card"><span class="ow-e">'+ArtUI.ico(OWNER,'face')+'</span><div><div class="ow-n">'+OWNER.n+' · THE OWNER</div><div class="ow-s">"'+OWNER.lines[o.done%OWNER.lines.length]+'"</div><div class="ow-t">TRUST '+'♥'.repeat(o.trust)+'<span style="opacity:.25">'+'♥'.repeat(10-o.trust)+'</span> · +'+o.trust*3+'% tips · next ♥ in '+(3-o.done%3)+' request'+(3-o.done%3>1?'s':'')+'</div></div></div>';
h+='<div class="sec-h" style="color:#e9c46a;border-color:rgba(233,196,106,.25)">TODAY\'S REQUESTS</div>'+o.ms.map(m=>'<div class="ms"><span>📋 '+MISSIONS[m.k].d(m.n)+'</span><b>+$'+m.r+'</b></div>').join('');
h+='<div class="sec-h">OUR FAVORITE CUSTOMERS</div><div class="shop">';const lv=Save.d.lv||1;for(const k in VIPS){const V=VIPS[k],hh=vipH(k),tr=vipTier(k),lock=V.lv>lv;h+='<div class="shop-item'+(lock?' poor':'')+'" style="cursor:default"><span class="vip-e">'+(lock?'❔':ArtUI.ico(V,'face'))+'</span><div class="si-n">'+(lock?'???':V.n)+'</div><div class="si-d">'+(lock?'Visits from level '+V.lv:'Favorite: '+V.dish+' · boosts '+V.perk)+'</div><div class="vip-h">'+'♥'.repeat(hh)+'<i>'+'♥'.repeat(10-hh)+'</i></div><div class="eq-fx">'+(tr?'NOW: '+V.fmt(V.val[tr-1]):'NO PERK YET')+'</div>'+(tr<3&&!lock?'<div class="eq-nx">AT ♥'+HEART_T[tr]+': '+V.fmt(V.val[tr])+'</div>':'')+'</div>'}h+='</div>';box.innerHTML=h;
const mo=$('m-owner');mo.innerHTML='<span>'+OWNER.e+'</span><span><b>'+OWNER.n+'</b> has '+o.ms.length+' requests for you · up to $'+o.ms.reduce((a,m)=>a+m.r,0)+'</span>';mo.onclick=()=>{document.querySelector('[data-tab=owner]').click()}},
ownerEnd(){
 const el=$('e-owner'),done=People.endDone||[];
 // Keep the reward outside the translated sentence, regardless of its value.
 const request=m=>'<span>'+MISSIONS[m.k].d(m.n)+'</span> <b class="notr">+$'+m.r+'</b>';
 if(done.length){
  el.innerHTML=done.map(m=>'👩‍💼 ✓ '+request(m)).join('<br>')+(People.trustUp?'<br><b style="color:#ff6b9d">♥ THE OWNER TRUSTS YOU MORE — +3% TIPS FOREVER</b>':'');
  Confetti.burst(60);
 }else{
  el.innerHTML='👩‍💼 <span style="opacity:.75"><span>Owner\'s next request</span>: '+request(People.own().ms[0])+'</span>';
 }
 People.endDone=[];People.trustUp=false}});
