'use strict';
// ═══════════ FIRST: the first two minutes of a brand-new player (portal reviewers judge these) ═══════════
// A "new player" = tutorial not finished yet (!Save.d.tut).
// • Menu: only the title, START SHIFT and the mode buttons (stats, shop tabs hidden: nothing to spend yet). The day-1 streak pop-up, owner requests, festival
//   and weekly cards wait until after the first shift (body.ff-new hides them; Hype.daily is held back).
// • Tutorial: mice arrive from the start (a ring of slow grunts for "catch 8 mice" instead of a 20 s
//   one-at-a-time trickle; spawn rate ×.8 instead of ×.55).
// • Less noise in the first shift: no MOUSE CAPTAIN on a first Level 1, no "NO-HIT RUN ENDED" feed card,
//   no paused HOW ORDERS WORK card while the tutorial is already explaining orders (reopen it from pause).
const First={
 isNew(){return !Save.d.tut},
 ring(n,rad){const G=Game,p=G.p,a0=Math.random()*TAU;for(let i=0;i<n;i++){const a=a0+i/n*TAU;const e=G.spawnEnemy('grunt',p.x+Math.cos(a)*rad,p.y+Math.sin(a)*rad);if(e){e.spd*=.75}}},
 install(){const F=this;
  // menu: hide the extra cards for a brand-new player
  const sm=UI.showMenu;UI.showMenu=function(){const r=sm.apply(this,arguments);document.body.classList.toggle('ff-new',F.isNew());return r};
  const dl=Hype.daily;Hype.daily=function(){if(F.isNew())return;return dl.apply(this,arguments)};
  // tutorial: something to fight right away
  const ts=Tut.start;Tut.start=function(){const r=ts.apply(this,arguments);if(this.on){const G=Game;G.diff.rate=G.L.diff.rate*.8;setTimeout(()=>{if(Tut.on&&Game.state==='playing')F.ring(3,430)},2500)}return r};
  const s2=Tut.steps[1],in2=s2.in;s2.in=function(G,T){in2&&in2(G,T);F.ring(7,420)};
  // quieter first shift
  const cp=Depth.captain;Depth.captain=function(){const G=Game;if(Tut.on||(G.lvIdx===1&&!(Save.d.stars||{})[1]))return;return cp.apply(this,arguments)};
  const fd=Hype.feed;Hype.feed=function(t){if(t==='NO-HIT RUN ENDED')return;return fd.apply(this,arguments)};
  const cd=Guide.card;Guide.card=function(fromPause){if(Tut.on&&!fromPause)return;return cd.apply(this,arguments)};
 }};
