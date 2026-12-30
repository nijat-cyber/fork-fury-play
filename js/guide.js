'use strict';
// ═══════════ GUIDE: makes the order/delivery loop obvious ═══════════
// • First order ever → a paused, illustrated "HOW ORDERS WORK" card (Save.d.help.orders).
// • In the world: "PICK UP HERE" zone at the counter, "DELIVER HERE" ring over the ordering table,
//   and a dashed guide line from the waitress to where she must go (first 6 deliveries ever).
// • Clearer HUD line. The card can be reopened from the pause screen.
const Guide={hudTxt:'',
// Delayed help belongs to the shift that requested it. Retry after a pause.
scheduleHelp(key,delay,open){
 const player=Game.p;
 if(this.pendingHelp===player)return;
 this.pendingHelp=player;
 setTimeout(()=>{
  if(this.pendingHelp!==player)return;
  this.pendingHelp=null;
  if(Game.p!==player||Game.state!=='playing'||Save.d.help[key])return;
  if(key==='orders'?!this.need():!People.insp)return;
  Save.d.help[key]=1;Save.flush();open();
 },delay)
},
need(){const T=Restaurant.tables;return T.some(t=>t.order&&!t.order.taken)},
card(fromPause){const old=$('s-orderhelp');if(old)old.remove();const s=document.createElement('section');s.id='s-orderhelp';s.className='screen overlay show';s.style.zIndex=30;
 const th=(typeof ArtWorld!=='undefined'?ArtWorld.key():'bistro'),row=(img,n,t,d)=>'<div class="oh-row"><div class="oh-n">'+n+'</div><div class="oh-i">'+img+'</div><div><b>'+t+'</b><span>'+d+'</span></div></div>';
 s.innerHTML='<div class="panel narrow oh"><h2 class="ph">HOW ORDERS WORK</h2><div class="e-sub">serving customers is how you earn money</div>'+
  row(ArtUI.img('dish_pasta','ohimg','🍝'),1,'A customer orders','A bubble with a dish pops up over their table.')+
  row(ArtUI.img('counter_items','ohimg wide','🛎️'),2,'Grab it at the COUNTER','Run to the long counter at the top of the room (the kitchen). Just touch it: you pick up the dish automatically.')+
  row(ArtUI.img('table_'+th,'ohimg','🍽️'),3,'Bring it to the table','Follow the arrow to the table with the bubble and walk up to it.')+
  row(ArtUI.img('pickup_coin','ohimg','💰'),4,'Get rewarded','TIPS 💰 to buy upgrades after the shift, plus healing ❤️ and XP ⭐.')+
  '<div class="oh-warn">⏱ Hurry! The ring around the bubble is a timer. If it runs out, the order is lost.</div>'+
  '<button class="btn btn-gold" id="oh-ok">GOT IT!</button></div>';
 document.body.appendChild(s);const was=Game.state;if(!fromPause&&was==='playing'){Game.state='paused';AudioSys.suspend&&AudioSys.suspend()}
 $('oh-ok').onclick=()=>{s.remove();AudioSys.play('ui');if(!fromPause&&Game.state==='paused'&&!$('s-pause').classList.contains('show')){Game.state='playing';AudioSys.resume&&AudioSys.resume()}};AudioSys.play('open')},
// first health inspection ever → paused card explaining it (Save.d.help.insp)
inspCard(){const old=$('s-inshelp');if(old)old.remove();const s=document.createElement('section');s.id='s-inshelp';s.className='screen overlay show';s.style.zIndex=30;
 const row=(ico,n,t,d)=>'<div class="oh-row"><div class="oh-n">'+n+'</div><div class="oh-i" style="font-size:38px;display:grid;place-items:center">'+ico+'</div><div><b>'+t+'</b><span>'+d+'</span></div></div>';
 s.innerHTML='<div class="panel narrow oh"><h2 class="ph">HEALTH INSPECTION!</h2><div class="e-sub">the inspector is walking through your restaurant</div>'+
  row('🕵️',1,'The inspector visits','He walks from table to table, holding a clipboard. The arrow at the screen edge shows where he is.')+
  row('⭕',2,'Watch the circle','Mice and messes inside the dashed circle around him are violations.')+
  row('🍴',3,'Keep it clean','Fork the mice near him and stand on messes to clean them.')+
  row('🅰️',4,'Get a grade','The letter over his head is your grade right now. Grade A pays big, F gets you fined.')+
  '<button class="btn btn-gold" id="ih-ok">GOT IT!</button></div>';
 document.body.appendChild(s);const paused=Game.state==='playing';if(paused){Game.state='paused';AudioSys.suspend&&AudioSys.suspend()}
 $('ih-ok').onclick=()=>{s.remove();AudioSys.play('ui');if(paused&&Game.state==='paused'&&!$('s-pause').classList.contains('show')){Game.state='playing';AudioSys.resume&&AudioSys.resume()}};AudioSys.play('open')},
// one-time hints the first time a thief (and a thief carrying cheese) shows up
tip(m){UI.toast(m);clearTimeout(UI._tt);UI._tt=setTimeout(()=>$('toast').classList.remove('on'),4500)},
arrowTips(){const G=this,h=Save.d.help;if(h.thief&&h.loot)return;if(Game.state!=='playing')return;
 for(const e of Game.enemies){if(e.dead||e.kind!=='thief')continue;
  if(!h.thief){h.thief=1;Save.flush&&Save.flush();G.tip('🐭 Red arrow = cheese thief! Catch it before it robs the kitchen');return}
  if(e.loot&&!h.loot){h.loot=1;Save.flush&&Save.flush();G.tip('🧀 A thief has your cheese! Catch it to get it back');return}}},
// world-space markers (drawn after the world, before screen-space UI)
draw(x){const G=Game,p=G.p;if(!p||G.state==='menu')return;const t=G.t,pulse=.5+Math.sin(t*6)*.5;let tx=null,ty=null;
 const label=(lx,ly,txt,col)=>{x.font='900 17px system-ui,sans-serif';x.textAlign='center';x.textBaseline='middle';const w=x.measureText(txt).width+22;
  x.fillStyle='rgba(20,10,6,.82)';x.beginPath();x.roundRect?x.roundRect(lx-w/2,ly-15,w,30,15):x.rect(lx-w/2,ly-15,w,30);x.fill();x.strokeStyle=col;x.lineWidth=2.5;x.stroke();x.fillStyle=col;x.fillText(txt,lx,ly+1)};
 if(p.carry&&p.carry.table&&p.carry.table.order){const T=p.carry.table;tx=T.x;ty=T.y;
  x.strokeStyle='rgba(42,157,143,'+(.45+pulse*.45)+')';x.lineWidth=5;x.setLineDash([14,10]);x.lineDashOffset=-t*40;x.beginPath();x.arc(T.x,T.y,99+pulse*2,-1.22,Math.PI+1.22);x.strokeStyle="#19362fc4";x.lineWidth=5;x.stroke();x.strokeStyle="#76efcd";x.lineWidth=2.6;x.stroke();x.setLineDash([]);
  if(Tut.on&&G.delivered===0)label(T.x,T.y-128-pulse*4,'DELIVER HERE ⬇','#5fd4c4')}
 else if(this.need()){const cx=U.clamp(p.x,-840,840);tx=cx;ty=-1250;
  x.fillStyle='rgba(255,209,102,'+(.10+pulse*.12)+')';x.fillRect(-900,-1272,1800,46);x.strokeStyle='rgba(255,209,102,'+(.4+pulse*.4)+')';x.lineWidth=3;x.setLineDash([16,10]);x.lineDashOffset=-t*40;x.strokeRect(-900,-1272,1800,46);x.setLineDash([]);
  if(Tut.on&&G.delivered===0)label(cx,-1185-pulse*5,'⬆ PICK UP ORDER HERE','#ffd166')}
 const I=People.insp;if(I)label(I.x,I.y-96-pulse*4,'🕵️ INSPECTOR · KEEP IT CLEAN','#bde0fe');
 // guide line for new players
 if(tx!=null&&(p.carry||(Save.d.served||0)<6)){const d=Math.hypot(tx-p.x,ty-p.y);if(d>110){const path=Rooms.guide(p,tx,ty);
  x.strokeStyle=p.carry?'rgba(95,212,196,.75)':'rgba(255,209,102,.75)';x.lineWidth=5;x.lineCap='round';x.setLineDash([2,16]);x.lineDashOffset=-t*60;x.beginPath();let a=p,travel=0;
  for(const b of path){
   const dx=b.x-a.x,dy=b.y-a.y,len=Math.hypot(dx,dy);
   const start=Math.max(0,40-travel),stop=Math.min(900-travel,len-(b===path[path.length-1]?70:0));
   if(stop>start){x.moveTo(a.x+dx*start/len,a.y+dy*start/len);x.lineTo(a.x+dx*stop/len,a.y+dy*stop/len)}
   travel+=len;a=b;if(travel>=900)break
  }
  x.stroke();x.setLineDash([])}}},
hud(){const p=Game.p;if(!p)return;const I=People.insp,g=I?(Fair.grade(I.viol)):'';const s=I&&!p.carry?'🕵️ Inspector: keep his circle clean · Grade '+g:p.carry?'🍽️ Take '+p.carry.dish+' to the table with the bubble → TIPS 💰 + heal ❤️':this.need()?'🔔 Order ready! Touch the COUNTER at the top to pick it up':'';
 if(s!==this.hudTxt){this.hudTxt=s;$('h-carry').textContent=s}},
install(){const G=this;
 const sv=Game.service;Game.service=function(dt){const r=sv.apply(this,arguments);if(!Save.d.help.orders&&this.state==='playing'&&G.need()){G.scheduleHelp('orders',350,()=>G.card(false))}return r};
 const pu=People.update;People.update=function(){const r=pu.apply(this,arguments);G.arrowTips();if(this.insp&&!Save.d.help.insp&&Game.state==='playing'){G.scheduleHelp('insp',300,()=>G.inspCard())}return r};
 const hs=Hype.served;Hype.served=function(){Save.d.served=(Save.d.served||0)+1;return hs.apply(this,arguments)};
 const hd=Hype.drawWorld;Hype.drawWorld=function(x){const r=hd.apply(this,arguments);try{G.draw(x||R.x)}catch(e){}return r};
 // "how do orders work?" button on the pause screen
 const pb=$('s-pause');if(pb){const b=document.createElement('button');b.className='btn btn-ghost';b.textContent='❓ HOW DO ORDERS WORK?';b.onclick=()=>G.card(true);const box=pb.querySelector('.panel')||pb;box.appendChild(b)}}};
