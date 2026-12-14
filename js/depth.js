'use strict';
// ═══════════ DEPTH: damage attribution, status effects, weapon techniques, relics, elite affixes, mouse captains, special orders, weapon mastery, codex ═══════════
// Game.src = which weapon is dealing damage right now (set at each damage site); BK maps projectile kinds to weapons.
const BK={bolt:'bolt',plate:'plates',drone:'drones'};
const SRC_N={frenzy:'FRENZY',bomb:'BOMBS',burn:'BURN',bleed:'BLEED',equip:'RESTAURANT',dash:'CLEAVER DASH',nova:'SECOND PLATE',other:'OTHER'};
const srcName=k=>WEAPONS[k]?WEAPONS[k].name:SRC_N[k]||k.toUpperCase();
const srcIcon=k=>WEAPONS[k]?WEAPONS[k].icon:{frenzy:'💥',bomb:'💣',burn:'🔥',bleed:'🩸',equip:'🏠',dash:'🔪',nova:'🍽️'}[k]||'✨';

// ── weapon techniques: at LV 4 every weapon branches into one of two techniques ──
// mod(s) changes the weapon's stats; hit = status applied on hit {k:burn|chill|bleed|mark|stun, c:chance}
const TECHS={
bolt:[{n:'SKEWER',d:'+3 pierce, +25% damage. Forks punch through whole lines of mice.',mod:s=>{s.pierce+=3;s.dmg*=1.25}},{n:'HOT FORKS',d:'+1 fork. Every fork sets mice on fire.',mod:s=>{s.count+=1},hit:{k:'burn',c:1}}],
blades:[{n:'CAST IRON',d:'+60% damage, heavier spin (−20% speed).',mod:s=>{s.dmg*=1.6;s.spin*=.8}},{n:'SERRATED',d:'+1 spatula. Hits make mice bleed (stacks).',mod:s=>{s.count+=1},hit:{k:'bleed',c:1}}],
chain:[{n:'OVERCHARGE',d:'+3 jumps, +15% range.',mod:s=>{s.jumps+=3;s.range*=1.15}},{n:'STATIC',d:'+10% damage. Every zap chills mice (−40% speed).',mod:s=>{s.dmg*=1.1},hit:{k:'chill',c:1}}],
mines:[{n:'CLUSTER',d:'+2 bombs per drop, −15% damage.',mod:s=>{s.count+=2;s.dmg*=.85}},{n:'FREEZER BURN',d:'+30% blast radius. Blasts chill mice.',mod:s=>{s.rad*=1.3},hit:{k:'chill',c:1}}],
laser:[{n:'EXTRA LONG',d:'+1 beam, +35% length.',mod:s=>{s.beams+=1;s.len*=1.35}},{n:'SEARING',d:'+25% damage. Beams set mice on fire.',mod:s=>{s.dps*=1.25},hit:{k:'burn',c:.35}}],
drones:[{n:'SWARM',d:'+2 muffins, −20% damage.',mod:s=>{s.count+=2;s.dmg*=.8}},{n:'SPRINKLES',d:'Shots mark mice: they take +25% damage from everything.',mod:s=>{s.dmg*=1.05},hit:{k:'mark',c:1}}],
plates:[{n:'DINNER SET',d:'+2 plates per throw.',mod:s=>{s.count+=2}},{n:'HEAVY PLATTER',d:'+70% damage, slower throws. Plates stun mice.',mod:s=>{s.dmg*=1.7;s.cd*=1.2},hit:{k:'stun',c:1}}],
pepper:[{n:'GHOST CHILI',d:'+55% puddle damage.',mod:s=>{s.dps*=1.55}},{n:'STICKY SPILL',d:'+45% puddle size, lasts longer, puddles slow mice.',mod:s=>{s.rad*=1.45;s.life*=1.3},hit:{k:'chill',c:1}}],
soup:[{n:'BIG POT',d:'+40% splash radius.',mod:s=>{s.rad*=1.4}},{n:'BONE BROTH',d:'+20% damage. Splashes mark mice (+25% damage taken).',mod:s=>{s.dmg*=1.2},hit:{k:'mark',c:1}}],
traps:[{n:'BEAR TRAPS',d:'+60% damage. Traps stun what they catch.',mod:s=>{s.dmg*=1.6},hit:{k:'stun',c:1}}, {n:'MINEFIELD',d:'+3 traps at once, 30% faster setup.',mod:s=>{s.max+=3;s.cd*=.7}}],
coffee:[{n:'SCALDING',d:'+50% burn damage, +20% splash damage.',mod:s=>{s.dps*=1.5;s.dmg*=1.2}},{n:'ICED COFFEE',d:'+1 pot. Splashes chill mice.',mod:s=>{s.count+=1},hit:{k:'chill',c:1}}]};

// ── relics: run items found in gift chests (elites, captains, bosses, tip-jar events) ──
const RAR={common:{n:'COMMON',c:'#b8956a',w:60},rare:{n:'RARE',c:'#4cc9f0',w:30},legend:{n:'LEGENDARY',c:'#ffd166',w:8},cursed:{n:'CURSED',c:'#b5179e',w:7}};
const RELICS={
pan:{r:'common',e:'🍳',n:'CAST IRON PAN',d:'+25% damage, −8% move speed'},
shoes:{r:'common',e:'👟',n:'RUNNING SHOES',d:'+15% move speed, dash recharges 20% faster'},
cup:{r:'common',e:'🥤',n:'TIP CUP',d:'+25% tips from orders'},
apron:{r:'common',e:'🦺',n:'SPARE APRON',d:'+30 max HP'},
mitts:{r:'common',e:'🧤',n:'OVEN MITTS',d:'Take 12% less damage'},
spoon:{r:'common',e:'🥄',n:'MAGNET SPOON',d:'+60% pickup radius'},
shot:{r:'common',e:'☕',n:'ESPRESSO SHOT',d:'+15% fire rate'},
salt:{r:'common',e:'🧂',n:'SALT SHAKER',d:'+10% crit chance'},
sauce:{r:'rare',e:'🌶️',n:'HOT SAUCE BOTTLE',d:'Every hit has a 15% chance to burn'},
ice:{r:'rare',e:'🧊',n:'ICE BUCKET',d:'Every hit has a 12% chance to chill'},
knife:{r:'rare',e:'🔪',n:'BUTCHER\'S KNIFE',d:'Instantly finish mice below 12% HP (not bosses)'},
cat:{r:'rare',e:'🐱',n:'LUCKY CAT',d:'Kills have a 10% chance to drop a bonus tip'},
ladle:{r:'rare',e:'🥣',n:'GOLDEN LADLE',d:'Heal 1 HP for every 6 mice caught'},
dough:{r:'rare',e:'🍞',n:'SOURDOUGH STARTER',d:'+3% damage for every minute of the shift (keeps rising)'},
plate2:{r:'rare',e:'🍽️',n:'SECOND PLATE',d:'Every delivery fires a ring of 12 forks'},
cleaver:{r:'rare',e:'🪓',n:'CLEAVER CHARM',d:'Dashing through mice slices them for heavy damage'},
grinder:{r:'rare',e:'🫙',n:'PEPPER GRINDER',d:'+40% Fury gain, +30% Frenzy damage'},
michelin:{r:'legend',e:'⭐',n:'MICHELIN STAR',d:'+30% damage, +20% XP'},
kiss:{r:'legend',e:'💋',n:'CHEF\'S KISS',d:'Critical hits deal ×3 damage'},
pot:{r:'legend',e:'♨️',n:'BOTTOMLESS POT',d:'Every 20s: 6s of CAFFEINE RUSH (+60% fire rate)'},
cake:{r:'legend',e:'🎂',n:'GUARDIAN CAKE',d:'Survive a deadly hit once with 50% HP'},
cheese:{r:'legend',e:'🧀',n:'THE BIG CHEESE',d:'+40 kitchen, thief kills pay $15'},
crown:{r:'cursed',e:'👑',n:'RAT KING\'S CROWN',d:'+60% tips this shift — but mice are 20% faster'},
glass:{r:'cursed',e:'🍷',n:'GLASS TRAY',d:'+45% damage — but −40% max HP'}};

// ── elite affixes ──
const AFFIX={
armored:{n:'ARMORED',c:'#a8b2c1',d:'Takes 40% less damage',on:e=>{e.armor=Math.min(.65,(e.armor||0)+.4)}},
swift:{n:'SWIFT',c:'#4cc9f0',d:'Moves 55% faster',on:e=>{e.spd*=1.55}},
vampiric:{n:'VAMPIRIC',c:'#e63946',d:'Regenerates health'},
splitter:{n:'SPLITTER',c:'#d0a070',d:'Bursts into mice when caught'},
volatile:{n:'VOLATILE',c:'#ff9e00',d:'Explodes shortly after dying — run!'},
shielded:{n:'SHIELDED',c:'#ffd166',d:'Blocks the first 6 hits',on:e=>{e.shield=6}},
frost:{n:'FROSTBITE',c:'#a9d6e5',d:'Its touch chills you (−35% speed)'},
greedy:{n:'GREEDY',c:'#2a9d8f',d:'Steals your tips on touch — catch it to get them back ×2'}};

// ── weapon mastery: permanent, from lifetime damage per weapon ──
const MASTERY=[15000,60000,200000,600000],MEDAL=['','🥉','🥈','🥇','💎'];
const mastRank=k=>{const v=(Save.d.mastery||{})[k]||0;let r=0;for(const t of MASTERY)if(v>=t)r++;return r};

const Depth={
install(){const D=this;
 for(const k in TECHS){if(!WEAPONS[k])continue;const st=WEAPONS[k].stats;WEAPONS[k].stats=function(l){const s=st(l),w=Game.p&&Game.p.w[k];if(w&&w.tech!==undefined)TECHS[k][w.tech].mod(s);return s}}
 const ms=Modes.start;Modes.start=function(o){D.start();ms.call(Modes,o)};
 const dm=Game.damage;Game.damage=function(e,amount,sx,sy,kb,noCrit){if(e.dead)return 0;const src=this.src||'other';
  if(e.shield>0&&!e.boss){e.shield--;FX.text(e.x,e.y-e.r-10,'BLOCK','#ffd166',14);e.flash=.08;return 0}
  let a=amount*(1+mastRank(src)*.04);if(e.markT>0)a*=1.25;const hp0=e.hp;const r=dm.call(this,e,a,sx,sy,kb,noCrit);const dealt=Math.max(0,Math.min(r||0,hp0));
  const by=this.dmgBy;by[src]=(by[src]||0)+dealt;
  if(!e.dead&&src!=='burn'&&src!=='bleed'){const w=this.p.w[src],T=w&&w.tech!==undefined&&TECHS[src]&&TECHS[src][w.tech];if(T&&T.hit&&Math.random()<T.hit.c)D.status(e,T.hit.k,r);if(D.has('sauce')&&Math.random()<.15)D.status(e,'burn',r);if(D.has('ice')&&Math.random()<.12)D.status(e,'chill',r);
   if(D.has('knife')&&!e.boss&&e.hp>0&&e.hp<e.maxHp*.12){FX.text(e.x,e.y-e.r-12,'FINISHED!','#e63946',16);this.kill(e)}}
  return r};
 const kl=Game.kill;Game.kill=function(e){if(e.dead)return;kl.call(this,e);D.onKill(e)};
 const se=Game.spawnEnemy;Game.spawnEnemy=function(k,x,y){const e=se.call(this,k,x,y);if(!e)return e;if(D.has('crown'))e.spd*=1.2;
  if(!e.boss&&k!=='swarm'&&k!=='thief'&&this.state==='playing'&&this.t>30){const mins=this.t/60,ch=Math.min(.009,mins*.0024+(this.lvIdx||4)*.0004)*(this.hard?1.5:1);if(this.rng.next()<ch)D.elite(e,mins>2.2&&this.rng.next()<.3?2:1)}return e};
 const rc=Game.recalc;Game.recalc=function(){rc.call(this);D.stats(this.p)};
 const hp=Game.hurtPlayer;Game.hurtPlayer=function(a){const p=this.p;if(p&&D.has('cake')&&!this.cakeUsed&&p.iframe<=0&&p.dashT<=0&&this.state==='playing'&&a*(1-p.armor)>=p.hp){this.cakeUsed=true;p.hp=p.maxHp*.5;p.iframe=2;UI.banner('🎂 GUARDIAN CAKE!','#ffd166');FX.bang('#ffd166',.6);Confetti.burst(40);return}
  const h0=p&&p.hp;const r=hp.call(this,a);if(p&&p.hp<h0&&p.carry)p.carry.hit=1;return r};
 const wp=Game.weapons;Game.weapons=function(dt){wp.call(this,dt);this.src=null};
 const aw=Game.addWeapon;Game.addWeapon=function(id){aw.call(this,id);const w=this.p.w[id];if(w&&w.lvl>=4&&w.tech===undefined&&TECHS[id]&&!this.p.techQ.includes(id))this.p.techQ.push(id)};
 const cd=Game.closeDraft;Game.closeDraft=function(){cd.call(this);D.techDraft()};
 const pc=Game.pickCard;Game.pickCard=function(i){const c=this.cards&&this.cards[i];if(c&&c.t==='t'){const p=this.p;p.w[c.id].tech=c.k;p.techQ=p.techQ.filter(x=>x!==c.id);this.syncWeapon(c.id);Save.d.codex.tech[c.id+c.k]=1;UI.banner(TECHS[c.id][c.k].n+'!',WEAPONS[c.id].color);AudioSys.play('level');UI.loadout();this.closeDraft();return}return pc.call(this,i)};
 const sd=UI.showDraft;UI.showDraft=function(){sd.call(UI);D.draftUI()};
 const lo=UI.loadout;UI.loadout=function(){lo.call(UI);D.loadoutUI()};
 const rs=Game.result;Game.result=function(win){rs.call(this,win);D.result(win)};
 const up=People.update;People.update=function(dt){up.call(People,dt);D.update(dt)};
 const dw=People.drawWorld;People.drawWorld=function(x){dw.call(People,x);D.drawWorld(x)};
 const sv=People.served;People.served=function(t){sv.call(People,t);if(D.has('plate2'))D.nova()};
 const ps=UI.pause;UI.pause=function(){ps.call(UI);D.dmgUI($('pause-dmg'))};
 const sm=UI.showMenu;UI.showMenu=function(){sm.call(UI);D.book()};const sh=UI.showEnd;UI.showEnd=function(win){sh.call(UI,win);D.dmgUI($('e-dmg'))}},
has(k){return Game.relics&&Game.relics.includes(k)},
start(){const G=Game;G.relics=[];G.dmgBy={};G.cakeUsed=false;G.potT=20;G.capAt=G.L?G.L.dur*.55:75;G.capN=0;G.relicN=0;G.ladleN=0;G.p.techQ=[];G.p.chillT=0;G.p.cafT=0;this.doughT=0},
// ── statuses ──
status(e,k,hit){const G=Game;if(e.dead)return;if(k==='burn'){const d=Math.max(6,(hit||10)*.4);e.burnT=3;e.burnD=Math.max(e.burnD||0,d)}else if(k==='bleed'){e.bleedT=4;e.bleedD=Math.min((e.bleedD||0)+(hit||10)*.18,e.maxHp*.25)}else if(k==='mark'){e.markT=4}else if(k==='chill')this.slow(e,e.boss?.85:.6,2);else if(k==='stun')this.slow(e,e.boss?.75:.08,e.boss?.4:.9)},
slow(e,k,t){if(e.slowK){if(k<e.slowK){e.spd=e.spd/e.slowK*k;e.slowK=k}}else{e.slowK=k;e.spd*=k}e.slowT=Math.max(e.slowT||0,t)},
// ── elites / captains ──
elite(e,n,captain){const G=Game,keys=Object.keys(AFFIX),a=[];while(a.length<n){const k=keys[Math.floor(G.rng.next()*keys.length)];if(!a.includes(k))a.push(k)}e.elite=true;e.aff=a;const m=captain?14:4;e.hp*=m;e.maxHp*=m;e.r*=captain?1.9:1.35;e.xp*=captain?14:5;e.dmg*=captain?1.4:1.15;e.shardBonus=(captain?90:25)+(G.lvIdx||3)*(captain?20:5);e.captain=!!captain;for(const k of a)AFFIX[k].on&&AFFIX[k].on(e);return e},
captain(){const G=Game,e=G.spawnEnemy(G.rng.pick(['tank','split','spitter']));if(!e)return;this.elite(e,Math.min(3,2+Math.floor(G.capN/2)),true);G.capN++;UI.banner('⚠ MOUSE CAPTAIN!','#ff9e00');UI.toast('🎖 '+e.aff.map(k=>AFFIX[k].n).join(' · ')+' — DROPS A GIFT');AudioSys.play('warn')},
onKill(e){const G=Game,p=G.p;if(e.boss&&!G.L){G.night=(G.night||1)+1;G.diff.hp*=1.4;G.diff.rate*=1.15;G.diff.thief*=1.1;setTimeout(()=>G.state==='playing'&&UI.banner('🌙 NIGHT '+G.night+' — THE MICE GROW BOLDER','#b5179e'),1600)}if(e.aff){for(const k of e.aff)Save.d.codex.aff[k]=1;
  if(e.aff.includes('splitter'))for(let i=0;i<4;i++)G.spawnEnemy('swarm',e.x+(Math.random()-.5)*60,e.y+(Math.random()-.5)*60);
  if(e.aff.includes('volatile')){FX.ring(e.x,e.y,10,130,.55,'#ff9e00',4);const x=e.x,y=e.y,d=e.dmg*1.4;G.after(.55,()=>{G.src='other';G.explosion(x,y,130,d,'#ff9e00',true)})}
  if(e.stolen){G.shardsRun+=e.stolen*2;FX.text(e.x,e.y-40,'+$'+e.stolen*2+' RECOVERED','#2a9d8f',20)}
  if(e.captain){G.spawnPickup('chest',e.x,e.y);UI.banner('CAPTAIN DOWN!','#2a9d8f');Hype.feed&&Hype.feed('CAPTAIN DOWN!','#ff9e00','+gift')}}
 if(this.has('cat')&&Math.random()<.1){const v=3+(G.lvIdx||3);G.shardsRun+=v;FX.text(e.x,e.y-20,'🐱 +$'+v,'#ffd166',15)}
 if(this.has('ladle')&&++G.ladleN%6===0)p.hp=Math.min(p.maxHp,p.hp+1);
 if(this.has('cheese')&&e.kind==='thief'){G.shardsRun+=15}},
// ── relic chest ──
chest(){const G=Game;if(G.state!=='playing'||G.relicN>=Math.min(8,2+Math.floor(G.t/(G.L?55:80))))return false;const own=G.relics,pool=Object.keys(RELICS).filter(k=>!own.includes(k));if(pool.length<3)return false;
 const out=[];while(out.length<3){let tot=0;for(const k of pool)if(!out.includes(k))tot+=RAR[RELICS[k].r].w;let r=G.rng.next()*tot;for(const k of pool){if(out.includes(k))continue;r-=RAR[RELICS[k].r].w;if(r<=0){out.push(k);break}}}
 G.relicN++;this.offer=out;G.state='relic';SDK.playStop();this.relicUI();AudioSys.play('level');return true},
pickRelic(i){const G=Game,p=G.p;if(G.state!=='relic')return;const k=this.offer[i];$('s-relic').classList.remove('show');G.state='playing';SDK.playStart();
 if(k===undefined){const v=40+(G.lvIdx||3)*10;G.shardsRun+=v;FX.text(p.x,p.y-40,'+$'+v,'#ffd166',22);return}
 G.relics.push(k);Save.d.codex.relic[k]=1;if(k==='apron'){G.recalc();p.hp+=30}else G.recalc();if(k==='cheese'){G.kitchenMax+=40;G.kitchen+=40}if(k==='crown')G.tipMul*=1.6;if(k==='shoes')p.dashMax*=.8;if(k==='michelin')p.xpMul*=1.2;
 const R=RELICS[k];UI.banner(R.e+' '+R.n,RAR[R.r].c);FX.bang(RAR[R.r].c,.35);AudioSys.play('card');UI.loadout()},
relicUI(){let s=$('s-relic');if(!s){s=document.createElement('section');s.id='s-relic';s.className='screen overlay';s.innerHTML='<div class="draft-wrap"><div class="draft-head"><span class="dl">🎁 GIFT</span><span class="ds">CHOOSE A KITCHEN RELIC</span></div><div id="relic-cards" class="cards"></div><div class="draft-foot"><button id="btn-relic-skip" class="btn btn-ghost sm">TAKE THE TIPS INSTEAD</button></div></div>';document.body.appendChild(s);$('btn-relic-skip').onclick=()=>this.pickRelic(-1)}
 const w=$('relic-cards');w.innerHTML='';this.offer.forEach((k,i)=>{const R=RELICS[k],Q=RAR[R.r],seen=Save.d.codex.relic[k];const el=document.createElement('div');el.className='card relic r-'+R.r;el.style.setProperty('--c',Q.c);el.style.setProperty('--gl',Q.c+'55');el.innerHTML='<div class="c-rar">'+Q.n+(seen?'':' · NEW!')+'</div><div class="c-ico">'+ArtUI.ico(R,'cico')+'</div><div class="c-n">'+R.n+'</div><div class="c-lv">&nbsp;</div><div class="c-d">'+R.d+'</div>';el.onclick=()=>this.pickRelic(i);w.appendChild(el)});s.classList.add('show')},
// ── technique draft (opens right after a weapon reaches LV 4) ──
techDraft(){const G=Game,p=G.p;if(G.state!=='playing'||!p.techQ||!p.techQ.length)return;const id=p.techQ[0];G.state='draft';SDK.playStop();G.cards=[{t:'t',id,k:0},{t:'t',id,k:1}];G.techMode=true;UI.showDraft()},
draftUI(){const G=Game,tm=G.cards.some(c=>c.t==='t');document.querySelector('#s-draft .dl').innerHTML=tm?'⚔ '+WEAPONS[G.cards[0].id].name+'<b id="d-lvl" hidden></b>':'LEVEL <b id="d-lvl">'+G.p.lvl+'</b>';document.querySelector('#s-draft .ds').textContent=tm?'CHOOSE A TECHNIQUE — PERMANENT FOR THIS SHIFT':'CHOOSE AN UPGRADE';$('btn-reroll').style.display=tm?'none':'';$('btn-skip').style.display=tm?'none':'';
 [...$('cards').children].forEach((el,i)=>{const c=G.cards[i];if(c.t==='t'){const W=WEAPONS[c.id],T=TECHS[c.id][c.k];el.style.setProperty('--c',W.color);el.style.setProperty('--gl',W.color+'55');el.classList.add('tech');el.innerHTML='<div class="c-rar">⚔ '+W.name+' TECHNIQUE</div><div class="c-ico">'+ArtUI.ico(W,'cico')+'</div><div class="c-n">'+T.n+'</div><div class="c-lv">'+(T.hit?{burn:'🔥 BURN',chill:'❄ CHILL',bleed:'🩸 BLEED',mark:'🎯 MARK',stun:'💫 STUN'}[T.hit.k]:'⚙ STATS')+'</div><div class="c-d">'+T.d+'</div>'}else if(c.t==='w'&&G.p.w[c.id]&&G.p.w[c.id].lvl===3&&TECHS[c.id]){el.querySelector('.c-d').insertAdjacentHTML('beforeend',' <i style="color:#4cc9f0">LV 4 unlocks a technique!</i>')}})},
loadoutUI(){const G=Game,p=G.p;if(!p)return;let h='';for(const k in p.w){const w=p.w[k];if(w.tech!==undefined)h+='<div class="lo tech" title="'+TECHS[k][w.tech].n+': '+TECHS[k][w.tech].d+'">'+ArtUI.ico(WEAPONS[k])+'<b>'+TECHS[k][w.tech].n.split(' ')[0].slice(0,5)+'</b></div>'}
 for(const k of G.relics||[]){const R=RELICS[k];h+='<div class="lo relic" style="--c:'+RAR[R.r].c+'" title="'+R.n+': '+R.d+'">'+R.e+'</div>'}$('loadout').insertAdjacentHTML('beforeend',h);
 const pl=$('pause-loadout');pl.insertAdjacentHTML('beforeend',h);if(!$('pause-dmg'))pl.insertAdjacentHTML('afterend','<div id="pause-dmg" class="dmg-box"></div>')},
dmgUI(el){const G=Game;if(!el){const e2=$('e-extra')||$('e-stars');if(!e2)return;e2.insertAdjacentHTML('afterend','<div id="e-dmg" class="dmg-box"></div>');el=$('e-dmg')}const by=G.dmgBy||{},a=Object.entries(by).filter(e=>e[1]>0).sort((x,y)=>y[1]-x[1]).slice(0,6),tot=a.reduce((s,e)=>s+e[1],0)||1;
 let h='<div class="dmg-h">DAMAGE BREAKDOWN</div>'+a.map(([k,v])=>'<div class="dmg-r"><span>'+srcIcon(k)+' '+srcName(k)+'</span><i><b style="width:'+(v/a[0][1]*100).toFixed(1)+'%"></b></i><em>'+Math.round(v/tot*100)+'%</em></div>').join('');
 const rl=(G.relics||[]).map(k=>'<span title="'+RELICS[k].d+'">'+ArtUI.ico(RELICS[k])+' '+RELICS[k].n+'</span>').join('');if(rl)h+='<div class="dmg-h">RELICS</div><div class="dmg-rel">'+rl+'</div>';el.innerHTML=a.length?h:'';el.style.display=a.length?'':'none'},
stats(p){if(!p)return;const G=Game,h=k=>this.has(k);let dm=1,sp=1,rt=1;if(h('pan')){dm*=1.25;sp*=.92}if(h('shoes'))sp*=1.15;if(h('apron'))p.maxHp+=30;if(h('mitts'))p.armor=Math.min(.8,p.armor+.12);if(h('spoon'))p.magMul*=1.6;if(h('shot'))rt*=1.15;if(h('salt'))p.crit+=.1;
 if(h('dough'))dm*=1+.03*(G.t/60);if(h('grinder')){p.fluxMul*=1.4;p.odDmg*=1.3}if(h('michelin'))dm*=1.3;if(h('kiss'))p.critMul=Math.max(3,p.critMul);if(h('glass')){dm*=1.45;p.maxHp=Math.round(p.maxHp*.6)}
 if(p.cafT>0)rt*=1.6;if(p.chillT>0)sp*=.65;p.dmgMul*=dm;p.spd*=sp;p.rateMul*=rt;if(p.hp>p.maxHp)p.hp=p.maxHp},
nova(){const G=Game,p=G.p,s=p.w.bolt?p.w.bolt.s:WEAPONS.bolt.stats(3);for(let i=0;i<12;i++){const a=i/12*TAU,b=G.pb.spawn();b.x=p.x;b.y=p.y;b.vx=Math.cos(a)*620;b.vy=Math.sin(a)*620;b.r=8;b.dmg=s.dmg*.6;b.pierce=1;b.col='#ffd166';b.t=0;b.life=1.1;b.homing=0;b.tgt=null;b.hitSet=null;b.kind='bolt';b.src='nova';b.spin=0}FX.ring(p.x,p.y,10,160,.4,'#ffd166',4)},
// ── special orders (from level 2 / endless) ──
newOrder(o){const G=Game;if(G.lvIdx===1||!G.p)return;const r=G.rng.next();if(r<.17){o.type='rush';o.t=o.max=o.max*.6}else if(r<.31){o.type='party';o.need=2}else if(r<.43)o.type='picky'},
tipMul(t){const G=Game,o=t.order,p=G.p;if(!o)return 1;const pat=o.t/o.max;let m=.8+.5*pat,lbl=pat>.7?'QUICK SERVICE ×'+m.toFixed(1):'';
 if(o.type==='rush'){m*=1.8;lbl='⚡ RUSH ORDER ×'+m.toFixed(1)}else if(o.type==='party'){m*=1.35;lbl='🎉 PARTY '+(3-o.need)+'/2'}else if(o.type==='picky'){if(p.carry&&p.carry.hit)lbl='🧐 "It was bumped..." ×'+m.toFixed(1);else{m*=2.2;lbl='🧐 PERFECT DELIVERY ×'+m.toFixed(1)}}
 if(this.has('cup'))m*=1.25;if(lbl)FX.text(t.x,t.y-100,lbl,'#ffd166',18);return m},
more(t){const o=t.order;if(o&&o.type==='party'&&o.need>1){o.need--;o.taken=0;o.t=Math.max(o.t,o.max*.6);UI.toast('🎉 ONE MORE DISH FOR THE PARTY!');return true}if(o&&o.type==='party'){const G=Game,b=Math.round((25+(G.lvIdx||3)*8)*G.tipMul);G.shardsRun+=b;FX.text(t.x,t.y-130,'🎉 PARTY SERVED +$'+b,'#ff6b9d',22);Confetti.burst(30)}return false},
// ── per frame ──
update(dt){const G=Game,p=G.p;G.src=null;
 if(G.t>=G.capAt&&!G.boss){this.captain();G.capAt=G.L?1e9:G.t+100}
 if(this.has('pot')){G.potT-=dt;if(G.potT<=0){G.potT=20;p.cafT=6;G.recalc();UI.toast('♨️ CAFFEINE RUSH!')}}if(p.cafT>0){p.cafT-=dt;if(p.cafT<=0)G.recalc()}if(p.chillT>0){p.chillT-=dt;if(p.chillT<=0)G.recalc()}
 if(this.has('dough')){this.doughT-=dt;if(this.doughT<=0){this.doughT=10;G.recalc()}}
 const tick=(this._tk=(this._tk||0)+dt)>=.25;if(tick)this._tk=0;
 for(const e of G.enemies){if(e.dead)continue;
  if(e.slowT>0){e.slowT-=dt;if(e.slowT<=0){e.spd/=e.slowK;e.slowK=0}}if(e.markT>0)e.markT-=dt;
  if(tick){if(e.burnT>0){e.burnT-=.25;G.src='burn';G.damage(e,e.burnD*.25,undefined,undefined,0,true);if(Math.random()<.5)FX.burst(e.x,e.y-6,2,'#ff7b00',60,3,.35)}if(!e.dead&&e.bleedT>0){e.bleedT-=.25;G.src='bleed';G.damage(e,e.bleedD*.25,undefined,undefined,0,true);if(e.bleedT<=0)e.bleedD=0}G.src=null}
  if(e.dead||!e.aff)continue;if(e.aff.includes('vampiric'))e.hp=Math.min(e.maxHp,e.hp+e.maxHp*.035*dt);
  const near=U.dist2(e.x,e.y,p.x,p.y)<(e.r+p.r+6)**2;if(near&&p.iframe<=0&&p.dashT<=0){if(e.aff.includes('frost')&&p.chillT<=0){p.chillT=1.5;G.recalc();FX.text(p.x,p.y-40,'CHILLED','#a9d6e5',16)}if(e.aff.includes('greedy')&&(e.stealCd||0)<G.t){e.stealCd=G.t+1.5;const v=Math.min(G.shardsRun,15);G.shardsRun-=v;e.stolen=(e.stolen||0)+v;if(v)FX.text(p.x,p.y-40,'-$'+v,'#e63946',18)}}}
 if(this.has('cleaver')&&p.dashT>0){for(const e of G.grid.query(p.x,p.y,p.r+34,[])){if(e.dead||(e.cleaveT||0)>G.t)continue;e.cleaveT=G.t+.5;G.src='dash';G.damage(e,48+p.lvl*2.5,p.x,p.y,300)}G.src=null}},
drawWorld(x){const G=Game,t=G.t;x.textAlign='center';x.textBaseline='middle';
 for(const e of G.enemies){if(e.dead)continue;
  if(e.aff){const c=AFFIX[e.aff[0]].c;x.globalAlpha=.5+Math.sin(t*6+e.x)*.2;x.strokeStyle=c;x.lineWidth=e.captain?5:3;x.beginPath();x.arc(e.x,e.y,e.r*1.35,0,TAU);x.stroke();x.globalAlpha=1;
   x.font='900 '+(e.captain?12:10)+'px sans-serif';const lab=(e.captain?'🎖 ':'')+e.aff.map(k=>AFFIX[k].n).join(' · ');x.fillStyle='rgba(0,0,0,.55)';const w=x.measureText(lab).width+10;x.fillRect(e.x-w/2,e.y-e.r-30,w,15);x.fillStyle=c;x.fillText(lab,e.x,e.y-e.r-22);
   const hw=e.r*1.6;x.fillStyle='rgba(0,0,0,.6)';x.fillRect(e.x-hw/2,e.y-e.r-13,hw,4);x.fillStyle=c;x.fillRect(e.x-hw/2,e.y-e.r-13,hw*Math.max(0,e.hp/e.maxHp),4);
   if(e.shield>0){x.strokeStyle='#ffd166';x.lineWidth=2;for(let i=0;i<e.shield;i++){const a=t*2+i/e.shield*TAU;x.beginPath();x.arc(e.x+Math.cos(a)*(e.r+10),e.y+Math.sin(a)*(e.r+10),3.5,0,TAU);x.stroke()}}}
  if(e.burnT>0&&Math.sin(t*20+e.x)>.2){x.font='14px sans-serif';x.fillText('🔥',e.x+e.r*.6,e.y-e.r*.6)}
  if(e.slowK){x.globalAlpha=.45;x.fillStyle=e.slowK<.2?'#ffd166':'#a9d6e5';x.beginPath();x.arc(e.x,e.y,e.r*1.05,0,TAU);x.fill();x.globalAlpha=1;if(e.slowK<.2){x.font='12px sans-serif';x.fillText('💫',e.x,e.y-e.r-4)}}
  if(e.markT>0){x.strokeStyle='#ff6b9d';x.lineWidth=2;x.beginPath();x.arc(e.x,e.y,e.r+5,0,TAU);x.moveTo(e.x-e.r-9,e.y);x.lineTo(e.x-e.r+1,e.y);x.moveTo(e.x+e.r-1,e.y);x.lineTo(e.x+e.r+9,e.y);x.stroke()}
  if(e.bleedT>0&&Math.random()<.08)FX.burst(e.x,e.y,1,'#9d0208',40,3,.5)}
 for(const tb of Restaurant.tables){const o=tb.order;if(!o||!o.type)continue;x.font='22px sans-serif';x.fillText({rush:'⚡',party:'🎉',picky:'🧐'}[o.type]+(o.type==='party'?o.need:''),tb.x+52,tb.y-108)}
 const p=G.p;if(p.chillT>0){x.globalAlpha=.35;x.fillStyle='#a9d6e5';x.beginPath();x.arc(p.x,p.y,p.r+8,0,TAU);x.fill();x.globalAlpha=1}if(p.cafT>0){x.globalAlpha=.3+Math.sin(t*12)*.15;x.strokeStyle='#ffd166';x.lineWidth=3;x.beginPath();x.arc(p.x,p.y,p.r+12,0,TAU);x.stroke();x.globalAlpha=1}},
// ── end of shift: mastery + codex rewards ──
result(win){const G=Game,d=Save.d;G.mastUp=[];for(const k in G.dmgBy){if(!WEAPONS[k])continue;const r0=mastRank(k);d.mastery[k]=(d.mastery[k]||0)+Math.round(G.dmgBy[k]);const r1=mastRank(k);if(r1>r0)G.mastUp.push(k)}
 const n=Object.keys(d.codex.relic).length+Object.keys(d.codex.aff).length+Object.keys(d.codex.tech).length,ms=Math.floor(n/8);if(ms>(d.codex.paid||0)){const v=(ms-(d.codex.paid||0))*250;d.codex.paid=ms;d.shards+=v;G.earned+=v;G.codexPay=v}else G.codexPay=0;Save.flush()},
// ── COOKBOOK tab ──
book(){const d=Save.d,c=d.codex;let h='<div class="sec-h">WEAPON MASTERY · lifetime damage, +4% damage per medal</div><div class="mast">';
 for(const k in WEAPONS){const v=d.mastery[k]||0,r=mastRank(k),nx=MASTERY[r];h+='<div class="ms-w"><span class="ms-i">'+ArtUI.ico(WEAPONS[k])+'</span><div><b>'+WEAPONS[k].name+'</b> '+(MEDAL[r]||'')+'<div class="pb"><i style="width:'+(nx?Math.min(100,v/nx*100):100)+'%"></i></div><small>'+(nx?U.num(Math.round(v))+' / '+U.num(nx)+' dmg':'MAX MASTERY')+'</small>';
  if(TECHS[k])h+='<div class="ms-t">'+TECHS[k].map((T,i)=>'<span class="'+(c.tech[k+i]?'on':'')+'" title="'+T.d+'">'+(c.tech[k+i]?'⚔ ':'? ')+T.n+'</span>').join('')+'</div>';h+='</div></div>'}
 h+='</div>';const rk=Object.keys(RELICS),rf=rk.filter(k=>c.relic[k]).length;h+='<div class="sec-h">RELICS FOUND '+rf+' / '+rk.length+'</div><div class="book-g">';
 for(const k of rk){const R=RELICS[k],f=c.relic[k];h+='<div class="bk'+(f?'':' unk')+'" style="--c:'+RAR[R.r].c+'"><span>'+(f?R.e:'❔')+'</span><b>'+(f?R.n:'???')+'</b><small>'+(f?R.d:RAR[R.r].n+' relic — open gifts to find it')+'</small></div>'}
 h+='</div>';const ak=Object.keys(AFFIX);h+='<div class="sec-h">ELITE MICE CAUGHT '+ak.filter(k=>c.aff[k]).length+' / '+ak.length+'</div><div class="book-g">';for(const k of ak){const A=AFFIX[k],f=c.aff[k];h+='<div class="bk'+(f?'':' unk')+'" style="--c:'+A.c+'"><span>'+(f?'🐭':'❔')+'</span><b>'+(f?A.n:'???')+'</b><small>'+(f?A.d:'Catch an elite with this trait')+'</small></div>'}
 const n=rf+ak.filter(k=>c.aff[k]).length+Object.keys(c.tech).length;h+='</div><div class="rec-e">Every 8 discoveries (relics, elites, techniques) pays $250 — '+n+' found, next reward at '+(Math.floor(n/8)+1)*8+'.</div>';$('book-box').innerHTML=h}};
