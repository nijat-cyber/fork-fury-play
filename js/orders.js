'use strict';
// Orders: clearer, calmer table service.
// - A new order first COOKS in the kitchen (Orders.COOK s) before it can be picked up. While cooking it is
//   marked taken (so Game.service's pickup, Guide.need() and the edge arrow skip it) and its patience
//   timer o.t is frozen. Ready times are spaced at least Orders.GAP s apart and at least Orders.REST s after
//   the last delivery, so there is always fighting time between orders.
// - When it is ready: bell + toast + ring at the counter. While only cooking orders exist, the counter
//   shows "COOKING… Ns" with a progress bar and the HUD line says to fight the mice.
// - The dotted guide line to the delivery table now shows on every delivery (guide.js), not just the first 6.
const Orders={
 COOK:8,GAP:12,REST:8,lastReady:-99,lastServe:-99,
 cooking(){let best=null;for(const t of Restaurant.tables){const o=t.order;if(o&&o.cooking&&(!best||o.readyAt<best.readyAt))best=o}return best},
 ready(t){const G=Game;UI.toast('🔔 ORDER READY! PICK IT UP AT THE COUNTER');AudioSys.play('coin');FX.ring(U.clamp(G.p.x,-840,840),-1250,30,260,.7,'#ffd166',6);FX.text(U.clamp(G.p.x,-840,840),-1215,'🔔 ORDER UP!','#ffd166',26)},
 draw(x){const G=Game,p=G.p;if(!p||G.state==='menu'||p.carry)return;if(Restaurant.tables.some(t=>t.order&&!t.order.taken))return;const o=this.cooking();if(!o)return;
  const s=Math.max(0,o.readyAt-G.t),k=1-Math.min(1,s/Math.max(.1,o.cookMax||this.COOK)),cx=U.clamp(p.x,-840,840),ly=-1185;
  const txt='🍳 COOKING… '+Math.ceil(s)+'s';x.save();x.font='900 17px system-ui,sans-serif';x.textAlign='center';x.textBaseline='middle';const w=Math.max(150,x.measureText(txt).width+22);
  x.fillStyle='rgba(20,10,6,.82)';x.beginPath();x.roundRect?x.roundRect(cx-w/2,ly-15,w,30,15):x.rect(cx-w/2,ly-15,w,30);x.fill();x.strokeStyle='#f4a261';x.lineWidth=2.5;x.stroke();x.fillStyle='#f4a261';x.fillText(txt,cx,ly+1);
  x.fillStyle='rgba(0,0,0,.55)';x.fillRect(cx-w/2+10,ly+19,w-20,6);x.fillStyle='#ffd166';x.fillRect(cx-w/2+10,ly+19,(w-20)*k,6);x.restore()},
 install(){
  const st=Game.start;Game.start=function(){Orders.lastReady=-99;Orders.lastServe=-99;return st.apply(this,arguments)};
  const sv=Game.service;Game.service=function(dt){const T=Restaurant.tables,now=this.t;
   for(const t of T){const o=t.order;if(o&&o.cooking)o.t+=dt}                       // patience frozen while cooking
   const r=sv.apply(this,arguments);
   for(const t of T){const o=t.order;if(!o)continue;
    if(!o._ord){o._ord=1;const ready=Math.max(now+(Tut.on?4:Orders.COOK),Orders.lastReady+Orders.GAP,Orders.lastServe+Orders.REST);
     o.readyAt=ready;o.cookMax=ready-now;Orders.lastReady=ready;o.cooking=1;o.taken=1}
    else if(o.cooking&&now>=o.readyAt){o.cooking=0;o.taken=0;Orders.ready(t)}}
   return r};
  const hs=Hype.served;Hype.served=function(){Orders.lastServe=Game.t;return hs.apply(this,arguments)};
  const hd=Hype.drawWorld;Hype.drawWorld=function(x){const r=hd.apply(this,arguments);try{Orders.draw(x||R.x)}catch(e){}return r};
  const gh=Guide.hud;Guide.hud=function(){gh.apply(this,arguments);const p=Game.p;if(!p||p.carry||People.insp||this.need())return;const o=Orders.cooking();if(!o)return;
   const s='🍳 Kitchen is cooking — fight the mice! Next order in '+Math.ceil(Math.max(0,o.readyAt-Game.t))+'s';if(s!==this.hudTxt){this.hudTxt=s;$('h-carry').textContent=s}};
 }
};
