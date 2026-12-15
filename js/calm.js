'use strict';
// ═══════════ CALM: keeps the play screen readable (mostly for phones) ═══════════
// • Feed cards (left): at most 2 on phones / 3 on desktop, identical lines within 2 s are merged.
// • Centre text: one banner at a time; feed cards fade while it plays (body.calm-ban)
// • (a second one waits); small praise is skipped while a banner shows.
// • No confetti while a shift is running (it covered mice); it still plays on the end screen and menus.
// • Damage numbers are capped so big fights don't turn into a wall of digits.
// • The "new order" toast is dropped: the HUD line, the counter marker and the edge arrow already say it.
// Phone sizes for the weapon/relic row, praise and banners live at the end of style.css (CALM block).
const Calm={banT:0,banQ:null,banTo:0,lastFeed:'',lastFeedT:0,
phone(){return innerWidth<700},
// while a centre banner or praise word plays, the feed cards fade out of its way (they overlapped boss names on phones)
hush(ms){document.body.classList.add('calm-ban');clearTimeout(this.hushTo);this.hushTo=setTimeout(()=>document.body.classList.remove('calm-ban'),ms)},
install(){const C=this,H=Hype;
 const fd=H.feed;H.feed=function(txt){const now=performance.now();if(txt===C.lastFeed&&now-C.lastFeedT<2000)return;C.lastFeed=txt;C.lastFeedT=now;
  const r=fd.apply(this,arguments);const f=$('feed'),max=C.phone()?2:3;if(f)while(f.children.length>max)f.lastChild.remove();return r};
 const sh=H.show;H.show=function(txt,col,big){if(!big&&performance.now()-C.banT<1700)return;if(big)C.hush(1300);return sh.apply(this,arguments)};
 const bn=UI.banner;UI.banner=function(txt,col){const now=performance.now(),wait=1400-(now-C.banT);
  if(wait>0){C.banQ=[txt,col];clearTimeout(C.banTo);C.banTo=setTimeout(()=>{const q=C.banQ;C.banQ=null;if(q)UI.banner(q[0],q[1])},wait);return}
  C.banT=now;C.hush(1800);return bn.apply(this,arguments)};
 const cb=Confetti.burst;Confetti.burst=function(){if(Game.state==='playing'||Game.state==='paused'||Game.state==='draft'||Game.state==='relic')return;return cb.apply(this,arguments)};
 const tx=FX.text;FX.text=function(x,y,t,c,size){if(size<22&&this.texts.live.length>(C.phone()?26:45))return;return tx.apply(this,arguments)};
 const ap=Controls.apply;Controls.apply=function(){const r=ap.apply(this,arguments);document.body.classList.toggle('g-ctl',this.mode()==='gesture');return r};Controls.apply();
 const to=UI.toast;UI.toast=function(m){if(typeof m==='string'&&m.startsWith('🔔 NEW ORDER'))return;return to.apply(this,arguments)}}};
