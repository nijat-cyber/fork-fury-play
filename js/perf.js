'use strict';
// ═══════════ PERF: keeps the game smooth on laptops ═══════════
// 1. Floor tile cache: walls, floor pattern, rug and holes are static, so they are pre-rendered (with the background
//    calming already applied) into 256-world-unit tiles and blitted. This removes the per-frame full-screen
//    'saturation' blend (very slow on many GPUs) plus ~4 other full-screen passes.
// 2. Painted furniture is pre-dimmed once instead of dimmed every frame.
// 3. Dynamic resolution (QUALITY: AUTO): drops render scale in .25 steps when the frame rate sags, raises it back
//    when there is headroom.
const Perf={TS:256,tiles:new Map(),sig:'',sc:1,max:110,dim:new Map(),
calm(){const b=U.clamp(((Save.d&&Save.d.set&&Save.d.set.bg!=null)?Save.d.set.bg:60)/100,0,1),th=Restaurant.th||{},busy=th.floor==='checker'?.2:th.floor==='tile'?.1:th.floor==='marble'?.05:0;
 return{sat:b<1?Math.min(1,(1-b)*.9+busy):0,dk:Math.min(.85,(1-b)*.75+busy)}},
signature(){const k=typeof ArtWorld!=='undefined'?ArtWorld.key():'';const a=Art.on()?(Art.get('floor_'+k)?1:0)+(Art.get('floor_kitchen')?2:0)+(Art.get('mouse_hole')?4:0)+(ArtWorld.rugs.includes(k)&&Art.get('rug_'+k)?8:0):0;
 return [k,Restaurant.th&&Restaurant.th.seed,a,Save.d&&Save.d.set.bg,this.ver||0].join('|')},
reset(){this.tiles.clear();this.dim.clear()},
tile(tx,ty){const id=tx+','+ty;let c=this.tiles.get(id);if(c){this.tiles.delete(id);this.tiles.set(id,c);return c}
 const TS=this.TS,sc=this.sc,W=Math.ceil((TS+2/sc)*sc);c=document.createElement('canvas');c.width=c.height=W;const g=c.getContext('2d');
 const x0=tx*TS,y0=ty*TS,v={x0,y0,x1:x0+W/sc,y1:y0+W/sc};v.hw=(v.x1-v.x0)/2;v.hh=(v.y1-v.y0)/2;
 g.setTransform(sc,0,0,sc,-x0*sc,-y0*sc);Restaurant.drawFloor(g,v);
 const m=this.calm(),rx=x0-4,ry=y0-4,rw=W/sc+8;if(m.sat>0){g.globalCompositeOperation='saturation';g.fillStyle='rgba(128,128,128,'+m.sat+')';g.fillRect(rx,ry,rw,rw);g.globalCompositeOperation='source-over'}
 if(m.dk>0){g.fillStyle='rgba(22,12,6,'+m.dk+')';g.fillRect(rx,ry,rw,rw)}
 c._w=W/sc;this.tiles.set(id,c);if(this.tiles.size>this.max)this.tiles.delete(this.tiles.keys().next().value);return c},
floor(x,v){const s=this.signature();const want=Math.min(2,Math.max(.5,R.dpr*R.cam.z*R.cam.zoom));
 if(Math.abs(want-this.sc)/this.sc>.28){this.sc=Math.round(want*4)/4;this.tiles.clear()}
 if(s!==this.sig){this.sig=s;this.reset();Restaurant._art=undefined}
 const TS=this.TS,tx0=Math.floor((v.x0-40)/TS),ty0=Math.floor((v.y0-40)/TS),tx1=Math.floor((v.x1+40)/TS),ty1=Math.floor((v.y1+40)/TS);
 for(let ty=ty0;ty<=ty1;ty++)for(let tx=tx0;tx<=tx1;tx++){const c=this.tile(tx,ty);x.drawImage(c,tx*TS,ty*TS,c._w,c._w)}
 // prefetch one tile of the ring around the view per frame so walking never hitches
 for(let ty=ty0-1;ty<=ty1+1;ty++)for(let tx=tx0-1;tx<=tx1+1;tx++){if(tx>=tx0&&tx<=tx1&&ty>=ty0&&ty<=ty1)continue;if(!this.tiles.has(tx+','+ty)){this.tile(tx,ty);return}}},
// pre-dimmed copy of a furniture image (same calming as the floor)
dimmed(src,id){if(!src)return null;const m0=this.calm(),m={sat:+(m0.sat*.3).toFixed(3),dk:+(m0.dk*.22).toFixed(3)},k=id+'|'+m.sat+'|'+m.dk;let c=this.dim.get(k);if(c)return c;
 const w=src.naturalWidth||src.width,h=src.naturalHeight||src.height;c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');
 if(m.sat>0&&'filter' in g)g.filter='saturate('+(1-m.sat).toFixed(3)+')';g.drawImage(src,0,0);g.filter='none';
 if(m.dk>0){g.globalCompositeOperation='source-atop';g.fillStyle='rgba(22,12,6,'+m.dk+')';g.fillRect(0,0,w,h)}
 c.naturalWidth=w;c.naturalHeight=h;this.dim.set(k,c);return c},
// ── dynamic resolution ──
dyn:{acc:0,n:0,good:0,cap:9},
tick(dt){const d=this.dyn;if(!R.autoQ||Game.state==='menu'&&!Game.p)return;d.acc+=dt;d.n++;if(d.acc<1)return;const fps=d.n/d.acc;d.acc=0;d.n=0;
 const full=Math.min(devicePixelRatio||1,2),cur=R.dpr;
 const lo=Math.min(1,full);if(fps<54&&cur>lo){d.cap=Math.max(lo,cur-.25);d.good=0;R.resize()}
 else if(fps>58.5&&cur<full){if(++d.good>=4){d.cap=Math.min(full,cur+.25);d.good=0;R.resize()}}else d.good=0},
install(){const P=this;
 // vignette as a CSS overlay: composited by the browser instead of blended into every frame
 R._vignette=function(){this.vig=null;let d=document.getElementById('vig');if(!d&&this.cv){d=document.createElement('div');d.id='vig';this.cv.after(d)}if(d)d.style.display=this.quality>0?'':'none'};
 // the floor tiles cover the whole view, so the per-frame clear is skipped
 const bg=R.begin;R.begin=function(dt){const x=this.x,f=x.fillRect;x.fillRect=function(){};try{bg.call(this,dt)}finally{x.fillRect=f}};
 R.grid=function(t){const v=this.viewRect(),x=this.x;P.floor(x,v);Restaurant.drawFurniture(x,v,t);if(typeof People!=='undefined')People.drawFloor(x,v)};
 const rs=R.resize;R.resize=function(){rs.apply(this,arguments);if(this.autoQ&&P.dyn.cap<this.dpr){this.dpr=P.dyn.cap;this.cv.width=Math.floor(this.W*this.dpr);this.cv.height=Math.floor(this.H*this.dpr);this.x.setTransform(this.dpr,0,0,this.dpr,0,0)}this.x.imageSmoothingEnabled=true;this.x.imageSmoothingQuality='high'};
 const sq=R.setQuality;R.setQuality=function(q){P.dyn.cap=9;return sq.apply(this,arguments)};
 // the old auto-quality only ever stepped down a whole level; the dynamic scaler replaces it
 R.tickPerf=function(dt){this.fpsAvg=this.fpsAvg*.95+(1/Math.max(dt,.001))*.05;P.tick(dt)};
 const st=Restaurant.setTheme;Restaurant.setTheme=function(){P.ver=(P.ver||0)+1;return st.apply(this,arguments)}}};
