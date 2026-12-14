'use strict';
// ═══════════ CONTROLS: gesture touch controls (no big buttons), safety polyfills, on-screen error reporter ═══════════
// Touch (default "gestures" mode):
//   drag ANYWHERE  → floating stick appears under your thumb
//   quick flick / double-tap / tap with a 2nd finger → dash
//   tap the FURY bar (or turn on AUTO FRENZY) → frenzy
// Settings → TOUCH CONTROLS can switch back to (smaller) on-screen buttons.

// old browsers / in-app viewers
if(typeof CanvasRenderingContext2D!=='undefined'&&!CanvasRenderingContext2D.prototype.roundRect)CanvasRenderingContext2D.prototype.roundRect=function(x,y,w,h,r){r=Math.min(typeof r==='number'?r:(r&&r[0])||0,Math.abs(w)/2,Math.abs(h)/2);this.moveTo(x+r,y);this.arcTo(x+w,y,x+w,y+h,r);this.arcTo(x+w,y+h,x,y+h,r);this.arcTo(x,y+h,x,y,r);this.arcTo(x,y,x+w,y,r);this.closePath()};

const Err={n:0,shown:false,
report(where,e){this.n++;console.error(where,e);if(this.shown||this.n<3)return;this.shown=true;try{const d=document.createElement('div');d.className='err-box';const st=(e&&e.stack||'').split('\n').slice(0,3).join(' | ');d.innerHTML='<b>⚠ Something went wrong ('+where+')</b><span>'+String(e&&e.message||e).replace(/</g,'&lt;')+'</span><small>'+st.replace(/</g,'&lt;').slice(0,300)+'</small><button>OK</button>';d.querySelector('button').onclick=()=>d.remove();document.body.appendChild(d)}catch(_){}}};
addEventListener('error',e=>{Err.n+=2;Err.report('script',e.error||e.message)});

const Controls={tap:{t:0,x:0,y:0},down:{},
mode(){return(Save.d&&Save.d.set.ctl)||'gesture'},
install(){const I=Input;
 // a blocked Gamepad API (some Android viewers throw a SecurityError) must never stop the game
 const gp=navigator.getGamepads;if(gp){navigator.getGamepads=function(){try{return gp.call(navigator)||[]}catch(e){return[]}}}
 const pl=I.poll;I.poll=function(){try{pl.call(I)}catch(e){Err.report('input',e);I.ax=I.ay=0}const f=Controls.flick;if(f&&performance.now()-f.t<180){I.ax=f.x;I.ay=f.y}};
 // sound must never crash a frame
 for(const k of['play','tone','burst'])if(AudioSys[k]){const o=AudioSys[k];AudioSys[k]=function(){try{return o.apply(AudioSys,arguments)}catch(e){}}}
 // anywhere-stick + gestures
 I._stickStart=function(e){const r=this.cv.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top,now=performance.now(),C=Controls;C.down[e.pointerId]={x,y,t:now};
  if(this.stick.on){if(C.mode()==='gesture')this._dash=true;return}
  if(C.mode()==='buttons'&&x>r.width*.55)return;
  if(C.mode()==='gesture'&&now-C.tap.t<300&&Math.hypot(x-C.tap.x,y-C.tap.y)<60)this._dash=true;
  this.stick.on=true;this.stick.id=e.pointerId;this.stick.cx=x;this.stick.cy=y;this.stick.x=this.stick.y=0;UI.stickPlace(x,y)};
 addEventListener('pointerup',e=>{const cv=I.cv;if(!cv)return;if(e.pointerType!=='touch')return;const C=Controls,d=C.down[e.pointerId];delete C.down[e.pointerId];if(!d||C.mode()!=='gesture')return;const r=cv.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top,dt=performance.now()-d.t,dx=x-d.x,dy=y-d.y,dist=Math.hypot(dx,dy);
  if(dt<260&&dist>38){I._dash=true;C.flick={x:dx/dist,y:dy/dist,t:performance.now()}}else if(dt<220&&dist<20)C.tap={t:performance.now(),x,y}});
 // tap the fury bar → frenzy
 const fb=document.querySelector('.bar.flux');if(fb)fb.addEventListener('pointerdown',e=>{e.preventDefault();I.overBtn()});
 const hu=UI.hud;UI.hud=function(dt,force){hu.call(UI,dt,force);const p=Game.p;if(!p)return;const full=p.flux>=p.fluxMax;if(full&&Save.d.set.autofury&&Game.state==='playing')I._over=true;if(I.touch&&full){const t=$('h-flux-t');if(t)t.textContent='⚡ TAP HERE: FRENZY!'}const b=document.querySelector('.bar.flux');if(b)b.classList.toggle('ready',full)};
 UI.stickPlace=function(x,y){const s=$('stick'),h=(s.offsetWidth||144)/2;s.style.left=(x-h)+'px';s.style.top=(y-h)+'px';s.style.bottom='auto';s.style.opacity=Controls.mode()==='gesture'?'.75':'.88'};
 UI.stickKnob=function(dx,dy){const s=$('stick'),k=(s.offsetWidth||144)/144;s.firstElementChild.style.transform='translate('+dx*k+'px,'+dy*k+'px)'};
 this.apply()},
apply(){const ui=$('touch-ui');if(!ui)return;ui.classList.toggle('gesture',this.mode()==='gesture');ui.classList.toggle('buttons',this.mode()==='buttons')},
settings(){const s=Save.d.set,sel=$('set-ctl');if(sel){sel.value=this.mode();sel.onchange=()=>{s.ctl=sel.value;Save.flush();this.apply();AudioSys.play('ui')}}const af=$('set-autofury');if(af){af.checked=!!s.autofury;af.onchange=()=>{s.autofury=af.checked?1:0;Save.flush();AudioSys.play('ui')}}}};
