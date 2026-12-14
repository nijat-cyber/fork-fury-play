'use strict';
// Spot: keeps the waitress easy to find and gives her more presence.
// Game.render wraps the live player's drawing (fury ring, body, carried dish, dash ring) in
// Spot.begin/Spot.end: everything is scaled by Spot.K around her feet (hitbox p.r unchanged),
// and a marker is drawn under her first: a soft dark patch that mutes busy floors behind her
// + a two-tone ring outside the fury/dash rings (dark edge for light floors, mint core for dark).
// Chars.draw for the live player also gets a body drop shadow + cool rim light so she reads as
// a lifted, rounded figure. Marker off with Save.d.set.mark=0 (settings: PLAYER MARKER).
const Spot={
 K:1.3,patch:null,depth:true,
 sprite(){const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d'),r=g.createRadialGradient(64,64,0,64,64,64);
  r.addColorStop(0,'rgba(12,8,6,.62)');r.addColorStop(.55,'rgba(12,8,6,.42)');r.addColorStop(1,'rgba(12,8,6,0)');g.fillStyle=r;g.fillRect(0,0,128,128);return c},
 begin(x,p,t){const k=this.K,fy=p.y+27;x.save();x.translate(p.x,fy);x.scale(k,k);x.translate(-p.x,-fy);
  if(Save.d.set.mark===0)return;
  const P=this.patch||(this.patch=this.sprite()),pulse=1+Math.sin(t*3.2)*.05,a=x.globalAlpha;
  x.globalAlpha=1;x.drawImage(P,p.x-40,p.y-52,80,92);
  x.lineWidth=5.5;x.strokeStyle='rgba(10,6,4,.6)';x.beginPath();x.ellipse(p.x,fy,28*pulse,10.5*pulse,0,0,TAU);x.stroke();
  x.lineWidth=2.6;x.strokeStyle='#5ef2c9';x.beginPath();x.ellipse(p.x,fy,28*pulse,10.5*pulse,0,0,TAU);x.stroke();
  x.globalAlpha=a},
 end(x){x.restore()},
 install(){
  const d=Chars.draw;
  Chars.draw=function(x,p,t){
   if(!Spot.depth||typeof Game==='undefined'||p!==Game.p||Game.state==='menu')return d.apply(this,arguments);
   // every shape casts a short shadow down-right: soft cel-style depth on the vector rig
   const m=x.getTransform(),s=Math.hypot(m.a,m.b);x.save();
   x.shadowColor='rgba(18,8,4,.3)';x.shadowBlur=1.5*s;x.shadowOffsetX=.9*s;x.shadowOffsetY=1.8*s;
   try{return d.apply(this,arguments)}finally{x.restore()}};
  const st=Polish.settings;Polish.settings=function(){st.apply(this,arguments);const el=$('set-mark');if(!el)return;const s=Save.d.set;el.checked=s.mark!==0;el.onchange=()=>{s.mark=el.checked?1:0;Save.flush();AudioSys.play('ui')}};
 }
};
