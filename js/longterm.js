'use strict';
// ═══════════ LONG-TERM: pricier top equipment tiers, FRANCHISE (prestige branches) and WEEKLY challenges ═══════════
// Equipment: the upper half of each item's tiers climbs steeply (same curve as metaCost in data.js).
for(const k in EQUIP){const c=EQUIP[k].costs,n=c.length;EQUIP[k].costs=c.map((v,r)=>{const m=topCost(r,n,2.5);return m>1?niceCost(v*m):v})}

// Unlock-only outfits for franchise stars and weekly crowns.
Object.assign(OUTFITS,{
michelin:{name:'MICHELIN STAR',cost:0,lock:'★ open your 2nd branch',dress:'#f8f9fa',acc:'#d00000',hat:'toque',perk:{tips:.1},perkTxt:'+10% tips'},
regional:{name:'FRANCHISE BOSS',cost:0,lock:'★★★ open your 4th branch',dress:'#14213d',acc:'#fca311',hat:'crown',perk:{dmg:.08},perkTxt:'+8% damage'},
brunch:{name:'BRUNCH BELLE',cost:0,lock:'📅 1 weekly crown',dress:'#ffb703',acc:'#fb8500',hat:'flower',perk:{xp:.08},perkTxt:'+8% XP'},
weekend:{name:'WEEKEND WARRIOR',cost:0,lock:'📅 3 weekly crowns',dress:'#3a0ca3',acc:'#4cc9f0',hat:'cap',perk:{spd:.06},perkTxt:'+6% move speed'},
diamond:{name:'DIAMOND SERVICE',cost:0,lock:'📅 6 weekly crowns',dress:'#caf0f8',acc:'#0077b6',hat:'crown',hair:'#f8f9fa',perk:{crit:.06},perkTxt:'+6% crit chance'}});

// ─── FRANCHISE ───
// Clearing the last level lets you open a new branch (+1 Michelin star): levels restart at L1 and restaurant
// equipment is sold for 30%; upgrades, staff, outfits, regulars, goals and hard-mode gold are kept.
// Per star (level shifts only): mice +40% HP, +8% spawn rate, tips +25%; you: +3% damage and max HP, and the
// core upgrades get one more (expensive) rank.
const FR={hp:.4,rate:.08,tips:.25,pow:.03,refund:.3,keys:['power','vital','swift','flux','greed','wisdom','fortify','sharp','apron'],
 outfits:[[1,'michelin'],[3,'regional']]};
const Franchise={
s(){return (Save.d&&Save.d.fr)||0},
apply(){const s=this.s();for(const k of FR.keys){const M=META[k];if(!M)continue;if(M.max0==null)M.max0=M.max;M.max=M.max0+s}},
can(){return (Save.d.stars[LEVELS.length]||0)>0},
open(){const d=Save.d,ref=Math.round(Equip.value()*FR.refund);d.fr=this.s()+1;d.eq={};d.lv=1;d.stars={};d.shards+=ref;this.apply();
 for(const [n,o] of FR.outfits)if(d.fr>=n)d.outfits[o]=1;Save.flush();AudioSys.play('achieve');if(typeof Confetti!=='undefined')Confetti.burst(160);
 UI.showMenu();UI.toast('★ BRANCH #'+(d.fr+1)+' OPEN · +$'+U.num(ref)+' from the old equipment')},
card(){let el=$('m-fr');if(!el){el=document.createElement('div');el.id='m-fr';el.className='m-fr';$('btn-play').before(el)}
 const s=this.s(),can=this.can();if(!s&&!can){el.style.display='none';return}el.style.display='';
 const stars='★'.repeat(Math.min(s,5))+(s>5?'×'+s:'');let h=s?'<b>'+stars+' BRANCH #'+(s+1)+'</b> mice +'+Math.round(FR.hp*s*100)+'% tougher · tips +'+Math.round(FR.tips*s*100)+'%':'';
 if(can)h+='<button id="btn-fr" class="btn btn-ghost sm">'+(el.dataset.arm?'TAP AGAIN — sell equipment (+$'+U.num(Math.round(Equip.value()*FR.refund))+') and restart at Level 1':'★ OPEN A NEW BRANCH')+'</button><span class="fr-d">Next branch: mice +'+Math.round(FR.hp*(s+1)*100)+'% tougher, tips +'+Math.round(FR.tips*(s+1)*100)+'%, you +'+Math.round(FR.pow*(s+1)*100)+'% damage &amp; HP, upgrades +1 rank. Keeps upgrades, staff, outfits and goals; levels and restaurant equipment start over.</span>';
 el.innerHTML=h;const b=$('btn-fr');if(b)b.onclick=()=>{AudioSys.play('ui');if(el.dataset.arm){delete el.dataset.arm;this.open()}else{el.dataset.arm='1';this.card();setTimeout(()=>{if(el.dataset.arm){delete el.dataset.arm;this.card()}},5000)}}},
start(){const G=Game,s=this.s();if(!s||!G.L||G.state!=='playing'||G._frSeed===G.seed)return;G._frSeed=G.seed;
 G.diff.hp*=1+FR.hp*s;G.diff.rate*=1+FR.rate*s;G.tipMul*=1+FR.tips*s},
install(){this.apply();
 const st=Game.start;Game.start=function(){const r=st.apply(this,arguments);Franchise.start();return r};
 const rc=Game.recalc;Game.recalc=function(){const p=this.p;if(!p)return rc.apply(this,arguments);const h0=p.hp,m0=p.maxHp;const r=rc.apply(this,arguments);const s=Franchise.s();
  if(s){p.dmgMul*=1+FR.pow*s;p.maxHp=Math.round(p.maxHp*(1+FR.pow*s));if(m0)p.hp=Math.min(p.maxHp,h0+Math.max(0,p.maxHp-m0))}return r}}};

// ─── WEEKLY CHALLENGES ───
// Three goals a week (Monday reset, same for everyone on that week), counted at the end of every shift.
// Each pays out once (more on higher franchise branches); all three = a weekly crown → exclusive outfits.
const WEEKLY=[
{id:'kills',n:'Catch {g} mice',g:2500,r:1500,f:G=>G.kills},
{id:'serve',n:'Serve {g} orders',g:50,r:1500,f:G=>G.delivered},
{id:'boss',n:'Defeat {g} chef bosses',g:6,r:1800,f:G=>G.bossKills},
{id:'thief',n:'Stop {g} cheese thieves',g:30,r:1500,f:G=>G.thiefKills||0},
{id:'vip',n:'Serve {g} regulars',g:12,r:1600,f:()=>People.vipsServed||0},
{id:'star3',n:'Win {g} level shifts with 3 stars',g:4,r:2000,f:(G,w)=>w&&G.stars===3?1:0},
{id:'hard',n:'Win {g} HARD shifts',g:2,r:2500,f:(G,w)=>w&&G.hard?1:0,need:()=>Object.keys(Save.d.stars).length>0},
{id:'daily',n:'Play the Daily Special {g} times',g:3,r:1500,f:G=>G.daily?1:0},
{id:'night',n:'Survive {g} minutes in Night Shift',g:15,r:1800,f:G=>!G.L&&!G.daily?G.t/60:0},
{id:'frenzy',n:'Unleash Frenzy {g} times',g:20,r:1500,f:G=>G.frenzies||0},
{id:'wins',n:'Win {g} level shifts',g:8,r:1500,f:(G,w)=>w&&G.L?1:0}];
const WK_CROWNS=[[1,'brunch'],[3,'weekend'],[6,'diamond']];
const Weekly={
day(){const d=new Date();return Math.floor((d.getTime()-d.getTimezoneOffset()*6e4)/864e5)},
id(){return Math.floor((this.day()+3)/7)},
left(){const ms=((this.id()+1)*7-3)*864e5-(Date.now()-new Date().getTimezoneOffset()*6e4);const h=Math.max(0,Math.floor(ms/36e5));return h>=24?Math.floor(h/24)+'d '+(h%24)+'h':h+'h'},
cur(){const d=Save.d,id=this.id();if(!d.wk||d.wk.id!==id){let x=U.hash('week-'+id)>>>0;const pool=WEEKLY.filter(w=>!w.need||w.need()),ks=[];
 while(ks.length<3&&pool.length){x=(Math.imul(x,1664525)+1013904223)>>>0;ks.push(pool.splice(x%pool.length,1)[0].id)}d.wk={id,ks,p:[0,0,0],done:[0,0,0],crown:0}}return d.wk},
reward(w){return Math.round(w.r*(1+.4*Franchise.s())/50)*50},
result(win){const G=Game,d=Save.d,wk=this.cur();G.wkDone=[];wk.ks.forEach((k,i)=>{const w=WEEKLY.find(o=>o.id===k);if(!w||wk.done[i])return;
 wk.p[i]+=w.f(G,win)||0;if(wk.p[i]>=w.g){wk.done[i]=1;const r=this.reward(w);d.shards+=r;G.earned+=r;G.wkDone.push('📅 WEEKLY DONE: '+w.n.replace('{g}',w.g)+' · +$'+U.num(r))}});
 if(!wk.crown&&wk.done.every(Boolean)){wk.crown=1;d.crowns=(d.crowns||0)+1;G.wkDone.push('👑 WEEKLY CROWN #'+d.crowns+'!');for(const [n,o] of WK_CROWNS)if(d.crowns>=n&&!d.outfits[o]){d.outfits[o]=1;G.wkDone.push('👗 '+OUTFITS[o].name+' outfit unlocked!')}}
 Save.flush()},
html(){const wk=this.cur(),d=Save.d,nx=WK_CROWNS.find(c=>(d.crowns||0)<c[0]);let h='<div class="rec wk"><div class="sec-h">📅 THIS WEEK — resets in '+this.left()+'</div>';
 wk.ks.forEach((k,i)=>{const w=WEEKLY.find(o=>o.id===k);if(!w)return;const c=Math.min(w.g,Math.floor(wk.p[i])),done=wk.done[i];
  h+='<div class="goal'+(done?' done':'')+'"><b>'+(done?'✔ ':'')+w.n.replace('{g}',U.num(w.g))+'</b><em>$'+U.num(this.reward(w))+'</em><span>weekly challenge</span><span style="text-align:right">'+U.num(c)+'/'+U.num(w.g)+'</span><div class="pb"><i style="width:'+Math.min(100,c/w.g*100)+'%"></i></div></div>'});
 h+='<div class="rec-e">Finish all three for a 👑 weekly crown ('+(d.crowns||0)+' so far)'+(nx?' · '+nx[0]+' crown'+(nx[0]>1?'s':'')+' unlock the '+OUTFITS[nx[1]].name+' outfit':'')+'.</div></div>';return h},
menuLine(){const wk=this.cur(),n=wk.done.filter(Boolean).length;return '📅 WEEKLY '+n+'/3'+(wk.crown?' 👑':'')},
install(){const rs=Game.result;Game.result=function(win){rs.apply(this,arguments);Weekly.result(win)};
 const se=UI.showEnd;UI.showEnd=function(){const r=se.apply(this,arguments);const l=Game.wkDone;if(l&&l.length)$('e-next').insertAdjacentHTML('afterbegin','<div class="wk-end">'+l.join('<br>')+'</div>');return r};
 const sm=UI.showMenu;UI.showMenu=function(){Franchise.apply();const r=sm.apply(this,arguments);Franchise.card();const gl=$('goal-list');if(gl){const o=gl.querySelector('.wk');if(o)o.remove();gl.insertAdjacentHTML('afterbegin',Weekly.html())}
  let w=$('m-wk');if(!w){w=document.createElement('div');w.id='m-wk';w.className='m-wk';$('btn-play').before(w);w.onclick=()=>{const t=document.querySelector('.tab[data-tab="goals"]');if(t){t.click();t.scrollIntoView({behavior:'smooth',block:'center'})}}}w.textContent=Weekly.menuLine()+' · resets in '+Weekly.left()+' ›';return r}}};
