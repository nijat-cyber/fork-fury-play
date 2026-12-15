'use strict';
// ═══════════ ART WORLD: painted restaurant (floors, tables, counter, stoves, holes, messes, pickups) ═══════════
// Every piece falls back to the original vector drawing until its image has loaded (or if art is switched off).
const ArtWorld={
key(){const R=Restaurant;return Object.keys(THEMES).find(k=>THEMES[k]===R.th)||'bistro'},
pattern(x,n,world){const i=Art.get(n);if(!i)return null;const p=x.createPattern(i,'repeat');if(p&&p.setTransform&&typeof DOMMatrix!=='undefined'){const k=world/i.naturalWidth;p.setTransform(new DOMMatrix([k,0,0,k,0,0]))}return p},
// painted centre rug over the vector one (tassels overhang; baked into Perf floor tiles)
rugs:['bistro','diner','sushi','grill','pizza','palais','midnight','baron'],
rug(x,v,k){const r=this.rugs.includes(k)&&Art.get('rug_'+k);if(!r||!(v.x0<340&&v.x1>-340&&v.y0<220&&v.y1>-220))return;const w=660,h=w*r.height/r.width;x.drawImage(r,-w/2,-h/2,w,h)},
preload(){const k=this.key();Art.preload(['floor_'+k,'floor_kitchen','table_'+k,'counter_items','counter_plain','stove','mouse_hole','mess_soup','mess_crumbs','mess_plate','mess_wine','mess_syrup','pickup_coffee','pickup_medkit','pickup_coin','icon_magnet','icon_chest','top_cat','top_busboy','top_janitor','plant','prop_champagne','prop_cheesewheel'].concat(this.rugs.includes(k)?['rug_'+k]:[]).concat(Object.keys(ENEMIES).map(e=>'mouse_'+e),Object.keys(BOSSES).map(b=>'boss_'+b+'_top')))},
install(){const R=Restaurant,df=R.drawFloor,dfu=R.drawFurniture,st=R.setTheme;const W=this;
 R.setTheme=function(){const r=st.apply(this,arguments);this._art=null;W.preload();return r};
 // floors: swap the generated patterns for painted tiles once they are loaded
 R.drawFloor=function(x,v){this.init();const k=W.key(),want=Art.on()&&Art.get('floor_'+k)&&Art.get('floor_kitchen')?k:'';
  if(this._art!==want){this._art=want;if(want){this.pat=W.pattern(x,'floor_'+k,560);this.kpat=W.pattern(x,'floor_kitchen',420)}else this.pat=null}
  df.call(this,x,v);if(want)W.holes(x,v);W.rug(x,v,k)};
 R.drawFurniture=function(x,v,t){const k=W.key();if(!Art.get('table_'+k)||!Art.get('counter_plain'))return dfu.call(this,x,v,t);W.furniture(x,v,t,k)};
 const pd=People.drawFloor;People.drawFloor=function(x,v){if(!Game.p||!Art.get('mess_soup'))return pd.call(this,x,v);W.messes(x,v)};
 W.preload()},
holes(x,v){const A=ARENA,i=Art.get('mouse_hole');if(!i)return;const w=74,h=w*i.naturalHeight/i.naturalWidth;
 for(const [s,p] of Restaurant.holes){const hx=s==='b'?p:s==='l'?-A:A,hy=s==='b'?A:p;if(hx<v.x0-80||hx>v.x1+80||hy<v.y0-80||hy>v.y1+80)continue;
  x.save();x.translate(hx,hy);x.rotate(s==='b'?Math.PI:s==='l'?-Math.PI/2:Math.PI/2);x.drawImage(i,-w/2,-h*.82,w,h);x.restore()}},
furniture(x,v,t,k){const R=Restaurant,vis=(px,py,r)=>px>v.x0-r&&px<v.x1+r&&py>v.y0-r&&py<v.y1+r;
 // stoves: painted range, burners still flicker on top
 const sv=Perf.dimmed(Art.get('stove'),'stove');for(const s of R.stoves){if(!vis((s.x0+s.x1)/2,(s.y0+s.y1)/2,240))continue;const w=s.x1-s.x0;
  if(sv){const h=w*sv.naturalHeight/sv.naturalWidth;x.fillStyle='rgba(0,0,0,.3)';x.fillRect(s.x0+6,s.y1-h+10,w,h);x.drawImage(sv,s.x0,s.y1-h,w,h);
   x.globalCompositeOperation='lighter';for(let i=0;i<2;i++){const bx=s.x0+w*(.1+i*.12),by=s.y1-h*.55;x.globalAlpha=.25+Math.sin(t*5+i*2)*.12;x.drawImage(Sprites.puff('#ff8c42',48),bx-18,by-18,36,36)}x.globalAlpha=1;x.globalCompositeOperation='source-over'}}
 // service counter: tiled steel top with a dressed section where orders come out
 if(vis(0,-1300,1000)){const pl=Perf.dimmed(Art.get('counter_plain'),'cp'),it=Perf.dimmed(Art.get('counter_items'),'ci'),H=96,y0=-1325-30;
  x.fillStyle='rgba(0,0,0,.28)';x.fillRect(-896,y0+14,1800,H);
  const pw=pl.naturalWidth,ph=pl.naturalHeight,cap=pw*.12,cw=cap*H/ph;x.drawImage(pl,0,0,cap,ph,-900,y0,cw,H);x.drawImage(pl,cap,0,pw-2*cap,ph,-900+cw,y0,1800-2*cw,H);x.drawImage(pl,pw-cap,0,cap,ph,900-cw,y0,cw,H);
  if(it){const iw=it.naturalWidth*H/it.naturalHeight;x.drawImage(it,-iw/2,y0,iw,H)}
  if(R.kitFlash>0){x.fillStyle='rgba(230,57,70,'+R.kitFlash+')';x.fillRect(-900,y0,1800,H);R.kitFlash=Math.max(0,R.kitFlash-.02)}}
 // warm pools of light under tables
 x.globalCompositeOperation='lighter';x.globalAlpha=.035;for(const T of R.tables)if(vis(T.x,T.y,160))x.drawImage(Sprites.puff('#ffcf8a',68),T.x-160,T.y-160,320,320);x.globalAlpha=1;x.globalCompositeOperation='source-over';
 const ti=Perf.dimmed(Art.get('table_'+k),'t'+k),S=176;for(const T of R.tables){if(!vis(T.x,T.y,110))continue;
  x.fillStyle='rgba(0,0,0,.22)';x.beginPath();x.ellipse(T.x+7,T.y+10,S*.42,S*.4,0,0,TAU);x.fill();
  x.save();x.translate(T.x,T.y);x.rotate(Math.round(T.rot/(Math.PI/2))*(Math.PI/2)+((T.rot*7)%1-.5)*.35);x.drawImage(ti,-S/2,-S/2,S,S);x.restore()}
 const pa=Art.get('plant'),pl=pa?Perf.dimmed(pa,'plant_art'):Perf.dimmed(R.plant(),'plant'),ps=pa?88:72;for(const P of R.plants){if(!vis(P.x,P.y,60))continue;x.save();x.translate(P.x,P.y);x.rotate(P.rot);x.drawImage(pl,-ps/2,-ps/2,ps,ps);x.restore()}},
// top-down helper (cat / busboy / janitor): turns toward its motion, waddles while walking, swings on `swing`
actor(x,o,n,h,t,swing){const i=Art.get(n);if(!i)return false;const sp=Math.hypot(o.vx||0,o.vy||0),mv=Math.min(1,sp/60);
 if(sp>8){const a=Math.atan2(o.vy,o.vx)+Math.PI/2;o._ha=o._ha==null?a:U.angLerp(o._ha,a,.18)}const w=h*i.naturalWidth/i.naturalHeight;
 x.fillStyle='rgba(0,0,0,.25)';x.beginPath();x.ellipse(o.x+3,o.y+6,w*.42,h*.22,0,0,TAU);x.fill();
 x.save();x.translate(o.x,o.y);x.rotate((o._ha||0)+Math.sin(t*14)*.09*mv+(swing||0));const sq=1+Math.sin(t*28)*.04*mv;x.scale(1/sq,sq);x.drawImage(i,-w/2,-h/2,w,h);x.restore();return true},
messes(x,v){const N=['mess_soup','mess_crumbs','mess_plate','mess_wine','mess_syrup'];
 for(const m of People.mess){if(m.x<v.x0-70||m.x>v.x1+70||m.y<v.y0-70||m.y>v.y1+70)continue;const i=Art.get(N[m.s%5])||Art.get('mess_soup');
  x.save();x.translate(m.x,m.y);x.rotate(m.a);x.globalAlpha=.92*(1-m.c*.7);const s=m.r*3.1;x.drawImage(i,-s/2,-s/2,s,s);x.restore()}x.globalAlpha=1}};
