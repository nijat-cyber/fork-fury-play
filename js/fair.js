'use strict';
// Fair: things a human player can see coming and react to.
// - Bomber mice no longer blow up the instant they die (they rush you, so they died next to you and the
//   blast was unavoidable: 90%+ of the damage a good player took). A dying bomber leaves a fuse: a red
//   warning circle of the real blast area fills up for Fair.FUSE s, then explodes (Game.explosion).
//   Blast radius ×Fair.BOOM_R. Bots dodge fuses like bullets (tools/bot.js).
// - Health inspection: smaller circle (Fair.INSP_R, also drawn), bosses don't count, at most 2 mice + 1 mess
//   per second, gentler grade bands (Fair.grade). Before, nobody (not even the expert bot) got better than C.
// Edge arrows are capped at 3 by priority in Game.drawArrows (game-ext.js).
const Fair={
 FUSE:.6,BOOM_R:.9,INSP_R:200,
 grade(v){return v<=6?'A':v<=14?'B':v<=24?'C':'F'},
 fuse(x,y,rad,dmg,col){const G=Game;(G.fuses||(G.fuses=[])).push({x,y,rad:rad*this.BOOM_R,dmg,col,t:0});AudioSys.play('warn')},
 update(dt){const G=Game,F=G.fuses;if(!F||!F.length)return;
  for(let i=F.length-1;i>=0;i--){const f=F[i];f.t+=dt;if(f.t>=this.FUSE){F.splice(i,1);G.src='fuse';G.explosion(f.x,f.y,f.rad,f.dmg,f.col,true)}}},
 draw(x){const F=Game.fuses;if(!F||!F.length)return;x.save();
  for(const f of F){const k=Math.min(1,f.t/this.FUSE),blink=Math.sin(f.t*40)>0;
   x.globalAlpha=.16+k*.22;x.fillStyle='#e63946';x.beginPath();x.arc(f.x,f.y,f.rad*k,0,TAU);x.fill();      // filling danger zone
   x.globalAlpha=blink?.95:.6;x.strokeStyle='#ff4d5a';x.lineWidth=4;x.setLineDash([12,8]);x.beginPath();x.arc(f.x,f.y,f.rad,0,TAU);x.stroke();x.setLineDash([]);
   x.globalAlpha=1;x.font='900 22px system-ui,sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText('💣',f.x,f.y)}
  x.restore()},
 install(){
  if(typeof SRC_N==='object')SRC_N.fuse='MOUSE BOMBS';
  const st=Game.start;Game.start=function(){this.fuses=[];return st.apply(this,arguments)};
  const sp=Game.step;Game.step=function(dt){const r=sp.apply(this,arguments);if(this.state==='playing')Fair.update(dt);return r};
  const hd=Hype.drawWorld;Hype.drawWorld=function(x){const r=hd.apply(this,arguments);try{Fair.draw(x||R.x)}catch(e){}return r};
 }
};
