'use strict';
// ═══════════ MODES: daily special mods, hard mode, night shift board, new mice, holiday events, expansion, playtest log ═══════════

// ── shift modifiers (daily special picks one; hard mode uses one per level) ──
const MODS={
thieves:{n:'CHEESE HEIST',e:'🧀',d:'Twice as many cheese thieves',on:G=>{G.diff.thief*=2}},
giant:{n:'BIG CHEESE',e:'🐘',d:'Mice are bigger and tougher (+40% HP), +40% XP'},
rush:{n:'RUSH HOUR ALL DAY',e:'⏰',d:'+35% mice and orders arrive much faster',on:G=>{G.diff.rate*=1.35}},
speedy:{n:'ESPRESSO DAY',e:'☕',d:'Everyone moves 20% faster'},
glass:{n:'GLASS PLATES',e:'🍽️',d:'You take double damage, but +60% tips',on:G=>{G.tipMul*=1.6}},
noheal:{n:'DIET DAY',e:'🥗',d:'Meals don\'t heal, but +30% XP',on:G=>{G.p.xpMul*=1.3}},
fury:{n:'FURY FRIDAY',e:'🔥',d:'Fury charges 2× faster, mice +25% HP'}};
const HARD_MODS=['thieves','giant','rush','speedy','glass','noheal','fury','giant'];
// painted twist badge (assets/art/mod_<key>.webp), emoji when art is off or missing
const modIco=k=>ArtUI.img('mod_'+k,'ico mod-ico',MODS[k].e);
const dailyMod=()=>{const k=Object.keys(MODS);return k[U.hash('mod-'+U.today())%k.length]};

// ── new mice ──
Object.assign(ENEMIES,{
nibbler:{hp:26,spd:128,dmg:7,r:14,xp:2,sh:4,col:'#c9a06b',ai:'eat',score:2},
greaser:{hp:62,spd:70,dmg:11,r:20,xp:4,sh:6,col:'#7a8450',ai:'grease',score:3},
leader:{hp:150,spd:78,dmg:14,r:24,xp:12,sh:20,col:'#d4a017',ai:'lead',score:5},
ghost:{hp:40,spd:118,dmg:12,r:16,xp:4,sh:8,col:'#d8e0ff',ai:'blink',score:3}});
// custom AI, called from Game.step with this=Game
const MAI={
eat(e,dt,nx,ny){let t=e.tgt;if(!t||!t.order){t=e.tgt=null;let bd=1e12;for(const o of Restaurant.tables)if(o.order){const dd=U.dist2(e.x,e.y,o.x,o.y);if(dd<bd){bd=dd;t=o}}e.tgt=t}
 if(!t){e.vx=nx*e.spd;e.vy=ny*e.spd;return}const dx=t.x-e.x,dy=t.y-e.y,dl=Math.hypot(dx,dy)||1;e.ang=Math.atan2(dy,dx);
 if(dl>78){e.vx=dx/dl*e.spd;e.vy=dy/dl*e.spd}else{e.vx=e.vy=0;t.order.t-=dt*2.2;e.fire-=dt;if(e.fire<=0){e.fire=.8;FX.text(t.x,t.y-50,'NOM!','#c9a06b',16);FX.burst(t.x,t.y,5,'#e9c46a',90,3,.3)}if(!Modes.nomWarn){Modes.nomWarn=1;UI.toast('🐭 A NIBBLER IS EATING AN ORDER — STOP IT!')}}},
grease(e,dt,nx,ny){e.vx=nx*e.spd;e.vy=ny*e.spd;e.fire-=dt;if(e.fire<=0){e.fire=2.8;if(People.mess.length<40)People.mess.push({x:e.x,y:e.y,r:18+Math.random()*8,a:Math.random()*TAU,c:0,s:Math.floor(Math.random()*1e4)})}},
lead(e,dt,nx,ny){e.vx=nx*e.spd;e.vy=ny*e.spd;e.fire-=dt;if(e.fire<=0){e.fire=.6;for(const o of this.grid.query(e.x,e.y,240,[])){if(o===e||o.led||o.boss||o.dead)continue;o.led=1;o.spd*=1.3;o.dmg*=1.25}}}};

// ── holiday events ──
const EVENTS={
winter:{n:'WINTER FESTIVAL',e:'🎄',on:d=>d.getMonth()===11||(d.getMonth()===0&&d.getDate()<=6),tips:.25,fx:'snow',deco:['🎄','⛄','🔔'],outfit:'snow',col:'#e8f4ff',d:'+25% order tips · snow in the dining room'},
halloween:{n:'SPOOKY NIGHT',e:'🎃',on:d=>d.getMonth()===9,tips:.2,fx:'leaf',deco:['🎃','🕸️','🕯️'],outfit:'pumpkin',col:'#ff9e00',d:'+20% order tips · ghost mice haunt the floor'},
valentine:{n:'VALENTINE\'S WEEK',e:'💘',on:d=>d.getMonth()===1&&d.getDate()<=21,tips:1,fx:'heart',deco:['🌹','💕','💐'],outfit:'cupid',col:'#ff6b9d',d:'DOUBLE order tips · love is in the air'}};
const EV_GOAL=15;

// ── dining expansion ──
Object.assign(EQUIP,{patio:{cat:'EXPANSION',icon:'🏗️',name:'DINING EXPANSION',costs:[2500,6000,12000],fx:r=>r?['2 new center booths','+ gold VIP booths (+50% tips)','grand hall: +1 order at a time'][r-1]:'—',desc:'Open up more of the dining room: more tables, more orders, more tips.'}});

const Modes={nomWarn:0,flakes:[],
event(){const q=(location.search.match(/[?&]event=(\w+)/)||[])[1];if(q)return EVENTS[q]?q:null;if(Save.d.set.events===0)return null;const d=new Date();for(const k in EVENTS)if(EVENTS[k].on(d))return k;return null},
install(){
 const st=Game.start;Game.start=function(o){st.call(this,o);Modes.start(o||{})};
 const se=Game.spawnEnemy;Game.spawnEnemy=function(k,x,y){const G=this;if(G.evt==='halloween'&&k==='grunt'&&G.rng.next()<.1)k='ghost';const e=se.call(G,k,x,y);if(!e)return e;
  if(k==='ghost')e.ghost=1;if(G.mod==='giant'){e.hp*=1.4;e.maxHp*=1.4;e.r*=1.2;e.xp*=1.4}if(G.mod==='speedy')e.spd*=1.2;if(G.mod==='fury'){e.hp*=1.25;e.maxHp*=1.25}if(G.hard){e.dmg*=1.15}return e};
 const rc=Game.recalc;Game.recalc=function(){rc.call(this);const p=this.p;if(!p)return;if(this.mod==='speedy')p.spd*=1.2;if(this.mod==='fury')p.fluxMul*=2};
 const hp=Game.hurtPlayer;Game.hurtPlayer=function(a){return hp.call(this,this.mod==='glass'?a*2:a)};
 const h=Equip.heal;Equip.heal=function(){return Game.mod==='noheal'?0:h.call(Equip)};
 const tm=People.tipMod;People.tipMod=function(){let m=tm.call(People);const ev=EVENTS[Game.evt];if(ev)m*=1+ev.tips;return m*(1+Story.recipes()*.04)};
 const sv=People.served;People.served=function(t){Modes.served(t);sv.call(People,t)};
 const up=People.update;People.update=function(dt){up.call(People,dt);Modes.update(dt)};
 const dw=People.drawWorld;People.drawWorld=function(x){dw.call(People,x);Modes.drawWorld(x)};
 const pl=Director.pool;Director.pool=function(){const p=pl.call(this),t=this.t;if(t>45)p.push('nibbler');if(t>90)p.push('greaser');if(t>150)p.push('leader');if(Game.evt==='halloween'&&t>30)p.push('ghost');return p};
 const ri=Restaurant.init;Restaurant.init=function(){const was=this.ready;ri.call(this);if(!was)Modes.expand()};
 const rs=Game.result;Game.result=function(win){rs.call(this,win);Modes.result(win)};
 // new mice in the later levels
 [[2,['nibbler']],[3,['nibbler','greaser']],[4,['nibbler','greaser','leader']],[5,['nibbler','greaser','leader']],[6,['nibbler','greaser','leader']],[7,['nibbler','greaser','leader']]].forEach(([i,a])=>LEVELS[i].pool.push(...a))},
expand(){const r=typeof Save!=='undefined'&&Save.d?eqRank('patio'):0;if(!r)return;const T=this.tables||Restaurant.tables,th=Restaurant.th;for(const s of[-1,1]){const t={x:s*210,y:-80,rot:s,chairs:4,cloth:r>=2?'#d9a441':th.cloths[0],food:1,gold:r>=2};Restaurant.tables.push(t);Restaurant.obs.push({c:1,x:t.x,y:t.y,r:54})}},
start(o){const G=Game,d=Save.d;G.diff=Object.assign({},G.diff);G.hard=!!(o.hard&&G.L);G.mod=G.daily?dailyMod():G.hard?HARD_MODS[G.lvIdx-1]:null;G.evt=this.event();this.nomWarn=0;this.flakes.length=0;this.evServed=0;
 if(G.hard){G.diff.hp*=1.45;G.diff.rate*=1.2;G.diff.thief*=1.3;UI.banner('🔥 HARD · LEVEL '+G.lvIdx,'#e63946')}
 const M=MODS[G.mod];if(M){M.on&&M.on(G);G.recalc();setTimeout(()=>Game.state==='playing'&&UI.toast(M.e+' '+M.n+' — '+M.d.toUpperCase()),1600)}
 const ev=EVENTS[G.evt];if(ev)setTimeout(()=>Game.state==='playing'&&UI.toast(ev.e+' '+ev.n+' — '+ev.d.toUpperCase()),3400);
 Polish.music();Tut.start()},
served(t){const G=Game;if(t.gold){const b=Math.round((12+(G.lvIdx||3)*5)*G.tipMul*.5);G.shardsRun+=b;FX.text(t.x,t.y-100,'★ VIP BOOTH +$'+b,'#ffd166',20)}
 const ev=EVENTS[G.evt];if(ev){const d=Save.d,c=d.evs[G.evt]=(d.evs[G.evt]||0)+1;if(c===EV_GOAL&&!d.outfits[ev.outfit]){d.outfits[ev.outfit]=1;UI.banner(ev.e+' '+OUTFITS[ev.outfit].name+' UNLOCKED!','#ffd166');Confetti.burst(80);Save.flush()}}},
update(dt){const G=Game;if(G.mod==='rush')G.orderT-=dt*.8;AudioSys.bossOn=!!G.boss;Tut.update(dt);Polish.update(dt)},
result(win){const G=Game,d=Save.d;G.boardRank=0;G.goldNew=false;
 if(G.hard&&win){const x=Math.round(G.earned*.5);G.earned+=x;d.shards+=x;if(!d.gold[G.lvIdx]){d.gold[G.lvIdx]=1;G.goldNew=true;const n=Object.keys(d.gold).length;for(const [k,need] of[['ember',1],['gold',4],['inferno',8]])if(n>=need&&!d.outfits[k]){d.outfits[k]=1;G.goldOutfit=k}}}
 if(G.mode==='endless'){const b=d.board;b.push({t:Math.round(G.t),k:G.kills,$:G.earned,l:G.p.lvl,d:U.today()});b.sort((a,c)=>c.t-a.t);if(b.length>10)b.length=10;const i=b.findIndex(e=>e.t===Math.round(G.t)&&e.k===G.kills);G.boardRank=i>=0?i+1:0}
 if(G.daily){const r=d.dayRec;if(!r||r.d!==U.today())d.dayRec={d:U.today(),t:0};d.dayRec.t=Math.max(d.dayRec.t,Math.round(G.t))}
 d.log.push({m:G.mode+(G.hard?'-hard':''),lv:G.lvIdx,t:Math.round(G.t),win:win?1:0,why:win?'':G.loseReason||'hp',pl:G.p.lvl,kit:Math.round(G.kitchen/G.kitchenMax*100),$:G.earned,inv:Math.round(upgValue()),d:Date.now()});if(d.log.length>60)d.log.splice(0,d.log.length-60);Save.flush()},
drawWorld(x){const G=Game,t=G.t;
 for(const e of G.enemies){if(e.dead)continue;if(e.kind==='leader'){x.globalAlpha=.16+Math.sin(t*4)*.06;x.strokeStyle='#ffd166';x.lineWidth=3;x.setLineDash([10,12]);x.beginPath();x.arc(e.x,e.y,240,0,TAU);x.stroke();x.setLineDash([]);x.globalAlpha=1}else if(e.led&&!e.ghost){x.fillStyle='#ffd166';x.beginPath();x.arc(e.x,e.y-e.r-6,3.5,0,TAU);x.fill()}
  if(e.kind==='nibbler'){x.font='16px sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText('🍴',e.x+e.r,e.y-e.r)}}
 for(const tb of Restaurant.tables)if(tb.gold){x.globalAlpha=.5+Math.sin(t*2)*.2;x.strokeStyle='#ffd166';x.lineWidth=4;x.beginPath();x.arc(tb.x,tb.y,84,0,TAU);x.stroke();x.globalAlpha=1}
 const ev=EVENTS[G.evt];if(!ev)return;x.font='44px sans-serif';x.textAlign='center';x.textBaseline='middle';
 for(const [i,p] of Restaurant.plants.entries())x.fillText(ev.deco[i%3],p.x+(p.x<0?60:-60),p.y+(p.y<0?60:-60));
 // weather particles around the camera
 const c=R.cam,z=c.z*c.zoom,w=R.W/z,h=R.H/z,F=this.flakes;while(F.length<55)F.push({x:Math.random(),y:Math.random(),s:.4+Math.random()*.8,o:Math.random()*TAU});
 x.globalAlpha=.6;for(const f of F){f.y+=.0016*f.s;f.x+=Math.sin(t+f.o)*.0006;if(f.y>1)f.y-=1;const px=c.x-w/2+((f.x%1+1)%1)*w,py=c.y-h/2+f.y*h;
  if(ev.fx==='snow'){x.fillStyle='#fff';x.beginPath();x.arc(px,py,1.2+f.s*2.2,0,TAU);x.fill()}else{x.font=(10+f.s*10|0)+'px sans-serif';x.fillText(ev.fx==='heart'?'💗':'🍂',px,py)}}x.globalAlpha=1}};
