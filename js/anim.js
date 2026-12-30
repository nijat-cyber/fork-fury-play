'use strict';
// ═══════════ ANIM: procedural motion for mice & bosses (works for vector sprites and painted art alike) ═══════════
// Anim.enemy  – draws one enemy sprite with spawn pop, scurry squash/stretch, hit squish + recoil, boss breathing/wind-up
// Anim.dead   – short death tumbles (spin, flatten, fade, dizzy stars) spawned from Game.kill
const Anim={dead:[],
pop(k){const c=1.7;k=Math.min(1,Math.max(0,k));return 1+(c+1)*Math.pow(k-1,3)+c*Math.pow(k-1,2)},
// painted sprite for an enemy (head up, body centre ~1/3 from the top), or null → vector sprite
art(e){return Art.get(e.boss?'boss_'+(e.bossKey||e.kind)+'_top':'mouse_'+e.kind)},
blit(x,i,sz,art,boss){if(!art){x.drawImage(i,-sz/2,-sz/2,sz,sz);return}const h=sz*(boss?1.12:1.4),w=h*i.naturalWidth/i.naturalHeight;x.drawImage(i,-w/2,-h*.33,w,h)},
enemy(x,e,sp,sz,isBoss){const t=e.t||0,spd=Math.hypot(e.vx||0,e.vy||0),mv=Math.min(1,spd/110);
 const A=Anim.art(e);if(A)sp=A;e._sp=sp;e._sz=sz;e._art=!!A;
 // spawn: pop out of the ground with overshoot
 const sc=t<.3?Math.max(.05,Anim.pop(t/.3)):1;
 // scurry: quick squash/stretch along the body axis + side-to-side waddle
 const f=isBoss?7:16+(e.r<12?6:0),osc=Math.sin(t*f+(e.id||e.x)*.13)*(isBoss?.05:.09)*mv;
 let sx=1-osc*.7,sy=1+osc;
 // bosses breathe when idle, squash down during a telegraphed attack
 if(isBoss){sx*=1+Math.sin(t*2.4)*.025;sy*=1-Math.sin(t*2.4)*.025;if(e.tell>0){const k=Math.min(1,e.tell*3);sx*=1+.12*k;sy*=1-.1*k}}
 // hit: squish + tiny recoil shake
 const fl=Math.max(0,e.flash||0);if(fl>0){const k=Math.min(1,fl*7);sx*=1+.22*k;sy*=1-.18*k}
 const waddle=isBoss?Math.sin(e.spin*3||0)*.12:Math.sin(t*f*.5)*.1*mv+Math.sin(t*14)*.03;
 const impulse=fl>0&&!Shift.reduced&&Number.isFinite(e.hitDir)?Math.sin(Math.min(1,Math.max(0,(Game.t-e.hitAt)/.12))*Math.PI)*(isBoss?2:5):0;
 x.translate(e.x+impulse*Math.cos(e.hitDir||0),e.y+impulse*Math.sin(e.hitDir||0));x.rotate((e.ang||0)+Math.PI/2+waddle);x.scale(sx*sc,sy*sc);
 Anim.blit(x,sp,sz,A,isBoss);
 if(fl>0){x.globalCompositeOperation='lighter';x.globalAlpha=Math.min(1,fl*6);Anim.blit(x,sp,sz,A,isBoss);x.globalAlpha=1;x.globalCompositeOperation='source-over'}},
shadows(x,list,vis){const sh=Sprites.get('eshadow',64,(g,S)=>{const r=S/2,q=g.createRadialGradient(0,0,0,0,0,r);q.addColorStop(0,'rgba(0,0,0,.34)');q.addColorStop(.6,'rgba(0,0,0,.2)');q.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=q;g.fillRect(-r,-r,S,S)});for(const e of list){if(!vis(e,e.r+22))continue;const t=e.t||0,sc=t<.3?Math.max(.05,Anim.pop(t/.3)):1,mv=Math.min(1,Math.hypot(e.vx||0,e.vy||0)/110),b=1+Math.sin(t*(e.boss?7:18))*.06*mv;
 const rx=e.r*1.05*sc*b,ry=e.r*.5*sc*b,cy=e.y+e.r*.55;x.drawImage(sh,e.x+3-rx,cy-ry,rx*2,ry*2)}},
onKill(e){if(!e._sp||this.dead.length>70)return;const p=Game.p,a=p?Math.atan2(e.y-p.y,e.x-p.x):0,kb=e.boss?60:140+Math.random()*90;
 this.dead.push({x:e.x,y:e.y,sp:e._sp,sz:e._sz,art:e._art,ang:(e.ang||0)+Math.PI/2,vx:Math.cos(a)*kb,vy:Math.sin(a)*kb,spin:(Math.random()<.5?-1:1)*(7+Math.random()*6),t:0,life:e.boss?1.1:.55,boss:!!e.boss})},
update(dt){for(const d of this.dead){d.t+=dt;d.x+=d.vx*dt;d.y+=d.vy*dt;d.vx*=Math.pow(.02,dt);d.vy*=Math.pow(.02,dt);d.ang+=d.spin*dt*Math.max(0,1-d.t/d.life)}this.dead=this.dead.filter(d=>d.t<d.life)},
drawDead(x){if(!this.dead.length)return;for(const d of this.dead){const k=d.t/d.life,pop=k<.12?1+k*2.5:1.3-(k-.12)*.7;x.save();x.globalAlpha=Math.max(0,1-k*k);
 x.translate(d.x,d.y);x.fillStyle='rgba(0,0,0,.22)';x.beginPath();x.ellipse(2,d.sz*.18,d.sz*.3*(1-k*.5),d.sz*.14*(1-k*.5),0,0,TAU);x.fill();
 x.translate(0,-4*k*(1-k)*(d.boss?12:23));x.rotate(d.ang);x.scale(pop*(1+k*.35),pop*(1-k*.55));Anim.blit(x,d.sp,d.sz,d.art,d.boss);
 // dizzy stars orbit over the tumbling mouse
 x.restore();if(!d.boss&&d.life<.5)continue;x.save();x.globalAlpha=Math.max(0,1-k*1.4);x.fillStyle='#ffd166';x.strokeStyle='#5a3a10';x.lineWidth=1;
 for(let i=0;i<3;i++){const a=d.t*9+i*TAU/3,sx=d.x+Math.cos(a)*d.sz*.28,sy=d.y-d.sz*.32+Math.sin(a)*d.sz*.1;Anim.star(x,sx,sy,3.4+(d.boss?3:0))}x.restore()}},
star(x,cx,cy,r){x.beginPath();for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,rr=i%2?r*.45:r;x.lineTo(cx+Math.cos(a)*rr,cy+Math.sin(a)*rr)}x.closePath();x.fill();x.stroke()},
install(){const k=Game.kill;Game.kill=function(e){const was=e.dead;const r=k.apply(this,arguments);if(!was&&e.dead)Anim.onKill(e);return r};
 const sp=Game.step;Game.step=function(dt){const r=sp.apply(this,arguments);Anim.update(dt);return r};
 const st=Game.start;Game.start=function(){Anim.dead.length=0;return st.apply(this,arguments)}}};
