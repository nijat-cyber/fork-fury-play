'use strict';
// Render combat accents in world coordinates before the waitress and order guides.
const Shift=(()=>{
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const tr=(en,az,tu)=>I18N.lang==='az'?az:I18N.lang==='tr'?tu:en;
 const hits=[],trail=[];
 let lastStop=-1,previousPlayer=null,lastNotice=-1,priority=0,lastCrit=-1;
 function reset(){
  previousPlayer=Game.p;hits.length=trail.length=0;
  lastStop=lastNotice=lastCrit=-1;priority=0;
  clearTimeout(Calm.banTo);Calm.banQ=null;
  $('toast').classList.remove('on');
 }
 function ticket(){
  const g=Game,p=g.p,el=$('h-carry'),ins=People.insp;
  if(!p)return;
  let kind='',s='';
  if(p.carry?.table.order){
   const sec=Math.ceil(p.carry.table.order.t);
   kind=sec<=8?'urgent':'serve';
   s=p.carry.dish+'  '+tr('Deliver','Çatdır','Teslim et')+'  ·  '+sec+'s';
  }else if(Guide.need()){
   kind='pickup';s=tr('↑ Pick up at counter','↑ Sifarişi piştaxtadan götür','↑ Siparişi tezgahtan al');
  }else if(ins){
   s=tr('Inspection','Yoxlama','Denetim')+' · '+Fair.grade(ins.viol);
  }else{
   const o=Orders.cooking();
   if(o)s=tr('Cooking','Hazırlanır','Hazırlanıyor')+'  ·  '+Math.max(0,Math.ceil(o.readyAt-g.t))+'s';
  }
  if(s!==el.textContent)el.textContent=s;
  if(el.dataset.kind!==kind)el.dataset.kind=kind;
 }
 function hud(){
  const say=UI.toast;
  function notice(text,rank){
   if(!text)return;
   const now=Game.t;
   if(now-lastNotice<1.65&&rank<=priority&&lastNotice>=0)return;
   lastNotice=now;priority=rank;say.call(UI,text);
  }
  UI.toast=function(text){
   if(Game.state!=='playing')return say.apply(this,arguments);
   if(/NEW ORDER|ORDER READY|WINTER FESTIVAL|A REGULAR IS HERE/.test(text))return;
   notice(text,/⚠|thief|THIEF|Guests moved|Müştərilər|Müşteriler/.test(text)?3:1);
  };
  UI.banner=function(text){
   if(/^(LEVEL |SHIFT START|DAILY SPECIAL|🌙 NIGHT SHIFT|FRENZY READY|TIP JAR)/.test(text))return;
   if(Game.boss&&BOSSES[Game.boss.bossKey]?.name===text)return;
   notice(text,/PHASE|CAPTAIN|SWARM|REINFORCEMENTS|⚠/.test(text)?3:2);
  };
  Hype.feed=function(txt,col,sub){
   if(/INSPECTION|REGULAR SERVED/.test(txt))notice(txt+(sub?' · '+sub:''),2);
  };
  Hype.speak=()=>{};Hype.show=()=>{};
  const pause=UI.pause;
  UI.pause=function(){
   const result=pause.apply(this,arguments);
   $('shift-counts').textContent=tr('Mice','Siçanlar','Fareler')+' '+Game.kills+'   ·   '+tr('Tips','Bəxşiş','Bahşiş')+' $'+Math.round(Game.shardsRun)+'   ·   '+tr('Orders','Sifarişlər','Siparişler')+' '+Game.delivered;
   return result;
  };
  Guide.hud=ticket;
  // The ticket already counts down cooking time, even outside the kitchen.
  Orders.draw=()=>{};
  $('h-carry').classList.add('notr');
  const a=UI.hud;
  UI.hud=function(){
   const r=a.apply(this,arguments);
   const duel=!!Game.boss;
   $('s-hud').classList.toggle('duel',duel);
   if(Game.L&&!duel&&(R.W<=690||R.H<=510)){
    const short=tr('Level','Səviyyə','Bölüm')+' '+Game.lvIdx;
    if($('h-wave').textContent!==short)$('h-wave').textContent=short;
   }
   if(Game.p?.flux>=Game.p?.fluxMax){
    const label=Input.touch?tr('TAP ⚡','TOXUN ⚡','DOKUN ⚡'):tr('E · FURY','E · QƏZƏB','E · ÖFKE');
    if($('h-flux-t').textContent!==label)$('h-flux-t').textContent=label;
   }
   return r;
  };
  Tut.steps[3].x=()=>tr('Follow the dotted line to serve and heal.','Sifarişi çatdırmaq və can toplamaq üçün nöqtəli xətti izlə.','Servis yapıp iyileşmek için noktalı çizgiyi takip et.');
  const text=FX.text;
  FX.text=function(x,y,t,col,size){
   if(typeof t==='number'||t==='NICE!'||/^(QUICK SERVICE|×\d+ COMBO)/.test(t))return;
   if(/^\d+!$/.test(t)){
    if(Game.t-lastCrit<.32||this.texts.live.length>4)return;
    lastCrit=Game.t;
   }
   return text.apply(this,arguments);
  };
 }
 // Add a short metallic transient through the existing effects volume control.
 let lastSound=-1;
 function clank(finisher){
  const ac=AudioSys.ctx;
  if(!ac||!AudioSys.gSfx||ac.state!=='running'||AudioSys.muted||ac.currentTime-lastSound<.135)return;
  const now=lastSound=ac.currentTime;
  for(const [hz,v,d] of [[finisher?165:370,.09,.082],[finisher?1340:1960,.04,.067],[3020,.019,.044]]){
   const o=ac.createOscillator(),gain=ac.createGain();
   o.frequency.setValueAtTime(hz,now);o.frequency.exponentialRampToValueAtTime(hz*(hz<500?.38:.94),now+d);
   gain.gain.setValueAtTime(0,now);gain.gain.linearRampToValueAtTime(v,now+.002);
   gain.gain.exponentialRampToValueAtTime(.0001,now+d);
   o.connect(gain);gain.connect(AudioSys.gSfx);o.start(now);o.stop(now+d+.002);
  }
 }
 function impact(e,crit,sx,sy){
  const g=Game,dead=e.hp<=0,big=e.boss||e.elite;
  const dir=Number.isFinite(sx)&&Number.isFinite(sy)?Math.atan2(e.y-sy,e.x-sx):Math.atan2(e.y-g.p.y,e.x-g.p.x);
  e.hitDir=dir;e.hitAt=g.t;
  if(!dead&&!crit&&(g.src==='burn'||g.src==='bleed'||g.src==='chaos'))return;
  const v=R.viewRect();
  if(e.x<v.x0-80||e.x>v.x1+80||e.y<v.y0-80||e.y>v.y1+80)return;
  if(crit||dead&&big)clank(dead);
  if(!reduced&&!e.boss&&(dead&&big||crit&&dead)&&g.t-lastStop>.45){
   lastStop=g.t;g.hitstop=Math.max(g.hitstop,big?.048:.028);
  }
  const limit=R.quality===0?8:20;
  if(hits.length>=limit)hits.shift();
  hits.push({x:e.x-Math.cos(dir)*e.r*.55,y:e.y-Math.sin(dir)*e.r*.55,
   at:g.t,dir,r:Math.min(39,e.r),crit,dead,big,life:reduced?.09:dead?.29:crit?.22:.14});
 }
 function drawHit(c,h,k){
  const force=h.crit||h.big,reach=(force?30:17)+h.r*.35;
  const col=h.crit?'#ffb235':h.dead?'#67e6cf':'#ffedbd';
  c.save();c.translate(h.x,h.y);c.rotate(h.dir);
  c.globalAlpha=Math.min(1,(1-k)*1.6);c.lineCap='round';
  if(h.dead&&!reduced){
   c.lineWidth=3*(1-k)+.5;c.strokeStyle=col;c.beginPath();
   c.arc(0,0,5+(reach+10)*(1-(1-k)**3),-1.28,1.28);c.stroke();
  }
  if(!reduced){
   for(let i=0,n=force?7:h.dead?5:3;i<n;i++){
    const a=-1.18+i*2.36/(n-1),len=reach*(i%2?.79:1.28);
    const d=3+k*len,tip=d+len*.54*(1-k);
    c.beginPath();c.moveTo(d*Math.cos(a),d*Math.sin(a)+k*k*10);
    c.lineTo(tip*Math.cos(a),tip*Math.sin(a)+k*k*10);
    c.strokeStyle=col;c.lineWidth=(force?3.7:2.6)*(1-k)+.2;c.stroke();
   }
  }
  if(k<.68){
   c.rotate(.24);const s=(force?13:8)*(1-k);
   c.beginPath();for(let i=0;i<8;i++){
    const a=i*Math.PI/4,r=i%2?s*.29:s;
    c.lineTo(r*Math.cos(a),1.28*r*Math.sin(a));
   }
   c.closePath();c.fillStyle='#fffce7';c.strokeStyle=col;c.lineWidth=2;c.stroke();c.fill();
  }
  c.restore();
 }
 function update(){
  const p=Game.p,t=Game.t;
  if(p!==previousPlayer)reset();
  for(let i=hits.length-1;i>=0;i--)if(t-hits[i].at>=hits[i].life)hits.splice(i,1);
  while(trail.length&&t-trail[0].at>.18)trail.shift();
  if(!reduced&&p.dashT>0)trail.push({x:p.x,y:p.y+16,at:t,a:p.dashDir});
 }
 function draw(c){
  const t=Game.t;
  if(trail.length>1){
   c.save();c.lineCap='round';
   for(let j=1;j<trail.length;j++){
    const a=trail[j-1],b=trail[j],w=Math.max(0,1-(t-a.at)/.18);
    for(const d of [-10,0,10]){
     const x=Math.sin(a.a)*d,y=-Math.cos(a.a)*d;
     c.globalAlpha=w*(d?.7:.36);c.strokeStyle=d?'#fff5ce':'#54ffdb';c.lineWidth=(d?3:19)*w;
     c.beginPath();c.moveTo(a.x+x,a.y+y);c.lineTo(b.x+x,b.y+y);c.stroke();
    }
   }c.restore();
  }
  for(const h of hits)drawHit(c,h,Math.max(0,Math.min(1,(t-h.at)/h.life)));
 }
 function install(){
  hud();
  const enter=UI.enterGame;
  UI.enterGame=function(){reset();return enter.apply(this,arguments)};
  const step=Game.step;
  Game.step=function(){const r=step.apply(this,arguments);update();return r};
  const dead=Anim.onKill;
  Anim.onKill=function(e){
   if((e.boss&&Game.L)||reduced||this.dead.length>=(R.quality===0?6:14))return;
   const n=this.dead.length;dead.call(this,e);
   if(this.dead.length===n)return;
   const a=e.hitDir,d=this.dead[n];
   if(Number.isFinite(a)){const speed=e.boss?60:e.elite?250:190;d.vx=speed*Math.cos(a);d.vy=speed*Math.sin(a)}
   d.life=e.boss?.92:e.elite?.55:.37;
  };
 }
 return {install,impact,draw,reduced};
})();
