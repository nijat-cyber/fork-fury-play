'use strict';
// The same plan drives collision, seating, light placement and evacuation.
const Rooms=(()=>{
 const styles={
  bistro:  ['#682736','#efbc75','#ffbd68','#291220',.15],
  diner:   ['#763341','#f4ead0','#ff7665','#311c3a',.16],
  sushi:   ['#244138','#dba45a','#ff9761','#1d2135',.18],
  grill:   ['#45312b','#d08445','#ff812e','#23141a',.24],
  pizza:   ['#375440','#f4cb93','#ffbd64','#43212a',.14],
  palais:  ['#303459','#e7c268','#ffe2a2','#27203d',.15],
  midnight:['#1a233f','#78b9dc','#78a7ff','#101235',.25],
  baron:   ['#52263b','#e8b853','#ffc450','#311729',.19]
 };
 const exits=[[-1460,0],[1460,0],[-800,1460],[800,1460]];
 let key,pal,props=[],lights=[],evac=[],motion;
 const sees=(o,v,r)=>o.x>v.x0-r&&o.x<v.x1+r&&o.y>v.y0-r&&o.y<v.y1+r;
 function plan(th,T,O,rng){
  key=Object.keys(THEMES).find(k=>THEMES[k]===th)||'bistro';pal=styles[key];props=[];lights=[];evac=[];field=null;
  motion=!matchMedia('(prefers-reduced-motion: reduce)').matches;
  const row=(y,...xs)=>{for(const x of xs)for(const d of [-1,1]){
   T.push({x:x*d,y,rot:rng.range(0,TAU),chairs:rng.pick([2,3,4]),cloth:rng.pick(th.cloths),food:rng.int(0,2)});
   O.push({c:1,x:x*d,y,r:54});
  }};
  const island=(x,y,r=65)=>props.push({x,y,r});
  switch(key){
   case 'bistro':
    row(-975,240,700,1140);row(-610,440,920);row(-235,260,730,1140);
    row(235,265,730,1140);row(605,445,920);row(990,230,700,1140);
    island(0,-260);island(0,630);break;
   case 'diner':
    for(const y of [-970,-600,-215,215,590,1050])row(y,375,795,1190);
    for(const y of [-850,-230,460,1120])island(0,y,74);break;
   case 'sushi':
    for(const y of [-990,-635,-255,240,640,1070])row(y,350,820,1180);
    for(const y of [-815,-285,350,1050])island(0,y,74);break;
   case 'grill':
    row(-1010,200,620,1110);row(-640,435,1050);row(-265,355,725,1140);
    row(220,390,880);row(555,190,610,1110);row(1020,410,930);
    island(0,-266,85);for(const d of [-1,1]){island(d*742,-628);island(d*670,1010)}break;
   case 'pizza':
    row(-965,330,730,1150);row(-580,220,1050);row(-196,290,685,1110);
    row(228,250,710,1120);row(590,530,990);row(1030,305,740,1150);
    island(0,240,76);island(0,-965,76);for(const d of [-1,1])island(d*635,-590,81);break;
   case 'palais':
    for(const y of [-970,-550,-195,210,605,1080])row(y,345,878,1220);
    for(const y of [-820,-225,420,1010])for(const d of [-1,1])island(d*608,y,50);
    island(0,-270,76);break;
   case 'midnight':
    row(-1010,220,725,1180);row(-615,335,890);row(-205,430,840,1190);
    row(215,245,710,1150);row(560,430,930);row(1020,300,760,1160);
    island(0,-245,70);for(const d of [-1,1]){island(d*610,-630);island(d*670,610)}break;
   case 'baron':
    for(const y of [-975,-620,-210,205,590,1050])row(y,360,820,1210);
    for(const y of [-980,-610,-240,295,655,1030])island(0,y,80);
    for(const d of [-1,1])island(585*d,300,52);break;
  }
  for(const p of props)O.push({c:1,...p});
  lights=props.map(p=>({...p,color:pal[2]}));
  for(const d of [-1,1])for(const y of [-945,-325,350,1040])lights.push({x:d*1270,y,color:pal[2]});
 }
 function box(c,x,y,w,h,r,col,edge,sw=2){
  c.beginPath();c.roundRect(x,y,w,h,r);c.fillStyle=col;c.fill();
  if(edge){c.lineWidth=sw;c.strokeStyle=edge;c.stroke()}
 }
 function dot(c,x,y,r,col,ry=r){
  c.beginPath();c.ellipse(x,y,r,ry,0,0,TAU);c.fillStyle=col;c.fill()
 }
 function line(c,x,y,u,v,col,w=2){
  c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.lineWidth=w;c.strokeStyle=col;c.stroke()
 }
 function floor(c,v){
  c.save();const [base,gold]=pal;
  // Insets and runners are baked into the floor tiles once per room.
  const path=(x,y,w,h)=>{
   box(c,x,y,w,h,15,base,'#291927',5);box(c,x+7,y+7,w-14,h-14,10,base,gold,2);
  };
  if(['bistro','palais','baron'].includes(key)){
   path(-121,-1240,242,2570);
   if(key!=='bistro')path(-1390,-92,2780,184);
   for(let j=-6;j<7;j++){
    c.save();c.translate(0,j*190);c.rotate(Math.PI/4);c.globalAlpha=.34;
    box(c,-28,-28,56,56,3,base,gold,3);dot(c,0,0,9,gold);c.restore()
   }
  }
  if(key==='palais'||key==='pizza'||key==='grill'){
   c.save();c.globalAlpha=.55;
   const rad=key==='palais'?185:153;
   for(let j=0;j<24;j++){
    c.rotate(TAU/24);box(c,-12,rad,24,14,2,j%2?base:gold,'#5b3424');
    if(j%3===0){c.beginPath();c.moveTo(0,rad-4);c.lineTo(-16,55);c.lineTo(16,55);c.fillStyle=gold;c.fill()}
   }c.restore()
  }
  if(key==='diner'||key==='midnight'){
   for(const d of [-1,1]){
    const color=key==='midnight'?'#61c0e2':'#f7997b';
    for(const offset of [0,7])line(c,-1470,d*(100+offset),1470,d*(100+offset),color,2);
    for(let y=-1050;y<=1230;y+=380){
     c.save();c.translate(d*1425,y);c.scale(d,1);
     box(c,-59,-128,92,256,22,'#331d30',gold,4);
     for(let i=0;i<7;i++)box(c,-49,-118+34*i,68,31,8,base,'#200e25',2);
     line(c,-39,-112,-39,112,color,3);c.restore()
    }
   }
  }
  if(key==='sushi'){
   for(let i=-9;i<10;i++)for(const d of [-1,1]){
    c.beginPath();c.arc(i*160,d*90,72,Math.PI,TAU);c.strokeStyle='#6a39355c';c.lineWidth=3;c.stroke()
   }
  }
  for(const [x,y] of exits){
   c.save();c.translate(x,y);if(x< -1400)c.rotate(Math.PI/2);else if(x>1400)c.rotate(-Math.PI/2);else c.rotate(Math.PI);
   box(c,-85,-40,170,90,6,'#171828',gold,6);
   for(const d of [-1,1]){box(c,d*81-6,-45,12,104,2,'#875039',gold);line(c,d*76,-30,d*35,46,gold,3)}
   for(const h of [14,30]){line(c,-16,h,0,h-10,'#c9e8d4',4);line(c,16,h,0,h-10,'#c9e8d4',4)}
   c.restore()
  }
  c.restore();
 }
 const dark='#2d1920',cream='#fff0c4';
 function fixture(c,p,t){
  c.save();c.translate(p.x,p.y);c.scale(p.r/70,p.r/70);
  const [base,gold]=pal;
  dot(c,6,14,81,'#1b10165e',58);
  if(key==='bistro'){
   box(c,-73,-48,146,98,12,'#382528',gold,4);
   for(let j=-3;j<=3;j++)box(c,j*20-10,-62,20,61,6,j%2?'#f6deb1':'#a33b47',dark,1);
   box(c,-63,9,126,31,4,'#89442f',dark);
   for(let j=0;j<23;j++){const u=Math.cos(j*24)*52,v=Math.sin(j*7)*14+4;dot(c,u,v,10,j%2?'#385538':'#668346',6);if(j%3===0){dot(c,u,v-6,7,'#d56469');dot(c,u,v-6,3,cream)}}
  }else if(key==='diner'){
   box(c,-54,-84,108,143,42,'#742733',dark,5);
   for(let i=0;i<3;i++)box(c,-47+i*6,-77+i*6,94-i*12,130-i*12,34-i*4,i===2?'#381d27':'#be514b',i===1?'#60dfcc':cream,4);
   dot(c,0,-30,24,'#131a26');dot(c,0,-30,10,'#ff9b56');dot(c,0,-30,3,cream);
   for(let j=-3;j<=3;j++)line(c,j*8,24,j*8,7+6*Math.sin(j+t*5),'#f8a85e',4);
   box(c,-63,-6,126,11,5,'#a6d7d5',dark)
  }else if(key==='sushi'){
   box(c,-69,-58,138,116,48,'#3a2420',gold,5);
   box(c,-60,-49,120,98,44,'#65504a',dark);
   for(let j=0;j<8;j++){const a=j*TAU/8+t*.32,u=49*Math.cos(a),v=37*Math.sin(a);
    dot(c,u,v,14,cream,10);dot(c,u,v,10,'#201c23',7);dot(c,u,v,7,'#eddca7',5);dot(c,u,v,4,'#da6439',3)}
   dot(c,0,-5,19,'#c23827',24);
   for(let j=-2;j<=2;j++)line(c,-14,-5+j*7,14,-5+j*7,'#f9ae68',2);
   line(c,-9,-29,9,-29,dark,5);line(c,-9,19,9,19,dark,5);
  }else if(key==='grill'||key==='pizza'){
   box(c,-66,-41,132,96,18,'#5f3330',dark,5);
   for(let j=0;j<3;j++)for(let i=-2;i<=2;i++)box(c,i*25-12,7+j*14,24,13,2,(i+j)%2?'#9f4c31':'#c27042',dark,1);
   if(key==='pizza'){dot(c,0,0,64,'#bc6740',69);dot(c,0,-5,46,'#efd19e',43)}
   box(c,-40,-42,80,65,23,dark,'#643423',4);
   for(let i=0;i<16;i++)dot(c,(i%4)*17-25,(i>>2)*12-27,8,i%3?'#d75e29':'#863422',6+Math.sin(t*4+i)*2);
   if(key==='grill')for(let j=-3;j<=3;j++)line(c,j*10,-38,j*10,20,dark,4);
   else{dot(c,0,9,27,'#d58f36',13);dot(c,0,8,24,'#f1c06e',10);for(let j=-1;j<=1;j++)dot(c,j*12,7+4*Math.cos(j*3),4,'#96382c',3)}
  }else if(key==='palais'){
   for(let i=0;i<4;i++)dot(c,0,24-i*7,70-i*6,i%2?cream:'#b28a54',47-i*4);
   if(p.x){box(c,-31,-86,62,96,9,'#ebddbd',dark);for(let j=-2;j<=2;j++)line(c,j*12,-75,j*12,1,'#bcaa8b',4);
    box(c,-46,-99,92,26,7,'#f0d9a2','#8f642a',4)}
   else{dot(c,0,3,48,'#477982',24);for(let j=0;j<4;j++)dot(c,0,-j*14,33-j*8,j%2?gold:cream,9);
    for(const d of [-1,1]){c.beginPath();c.moveTo(0,-45);c.quadraticCurveTo(d*28,-66,d*38,0);c.strokeStyle='#bdeae8';c.lineWidth=3;c.stroke()}}
  }else if(key==='midnight'){
   box(c,-66,-80,132,139,46,'#152038','#54639a',5);
   dot(c,-16,-30,28,'#c9edf3');dot(c,-6,-40,27,'#152038');
   for(let i=0;i<14;i++){const x=(i*31)%94-45,y=(i*57+t*69)%91-53;line(c,x,y,x-4,y+11,'#b4d4fe7c',1.7)}
   for(const d of [-1,1])line(c,d*24,-70,d*24,41,'#42406e',5);
   box(c,-73,32,146,15,5,'#493b69','#7fceeb')
  }else{
   box(c,-75,-52,150,111,14,'#643625',gold,5);box(c,-69,-45,138,94,8,base,gold);
   for(let j=-1;j<=1;j++){const x=40*j,y=j?8:-9;dot(c,x,y,26,'#bd7624',21);dot(c,x,y-8,25,'#f8c457',17);
    for(let h=0;h<3;h++)dot(c,x+12*Math.sin(h*2.3),y-8+8*Math.cos(h*2.3),4,'#c28230',3)}
   for(const d of [-1,1]){line(c,d*58,-37,d*58,-59,cream,6);dot(c,d*58,-64,4,'#ffb135',7)}
  }
  c.restore()
 }
 // Reusable distance field from the four doors. Treat every table as a
 // 72-unit obstacle so routes also clear an overturned barricade.
 let field;
 function navigation(){
  const N=73,step=40,at=(x,y)=>Math.trunc(x/step)+36+(Math.trunc(y/step)+36)*N;
  const cells=Array.from({length:N*N},(_,i)=>({x:(i%N-36)*step,y:((i/N|0)-36)*step,i,cost:Infinity}));
  const obstacles=Restaurant.obs.filter(o=>o.r);
  for(const a of cells){
   a.wall=a.y< -1150||obstacles.some(o=>U.dist2(a.x,a.y,o.x,o.y)<(Math.max(o.r,69)+29)**2)
  }
  const todo=[];
  for(const [x,y] of exits){const a=cells[at(x,y)];a.cost=0;a.exit={x,y};todo.push(a)}
  for(let j=0;j<todo.length;j++){
   const a=todo[j];
   for(const d of [-1,1,-N,N]){
    const b=cells[a.i+d];
    if(!b||b.wall||b.cost!==Infinity||Math.abs(a.x-b.x)>step)continue;
    b.cost=a.cost+1;b.next=a;todo.push(b)
   }
  }
  field=cells;
 }
 function route(x,y,start){
  if(!field)navigation();
  let a,best=Infinity;
  for(const v of field){
   if(!isFinite(v.cost)||Math.abs(v.x-x)>120||Math.abs(v.y-y)>120)continue;
   const d=U.dist2(x,y,v.x,v.y)+v.cost*160;
   if(d<best&&(v.x-start.x)*(x-start.x)>=0){best=d;a=v}
  }
  const pts=[];
  while(a){
   if(!a.next||!pts.length||a.x!==a.next.x&&a.y!==pts[pts.length-1].y||a.y!==a.next.y&&a.x!==pts[pts.length-1].x)pts.push({x:a.x,y:a.y});
   if(a.exit){pts.push(a.exit);break}a=a.next
  }
  return pts
 }
 function scatter(q){
  for(let i=0;i<(q.i%3===1?1:2);i++){
   const d=(q.i%2?1:-1)*(i?-1:1),x=q.x+d*72,y=q.y+(i?17:4);
   const path=route(x,y,q);
   if(path.length)evac.push({x,y,n:(q.i*7+i*3)%29,wait:.18+i*.23,speed:257+(q.i%5)*15,path,d})
  }
 }
 function move(dt){
  for(let j=evac.length-1;j>=0;j--){
   const e=evac[j];e.wait-=dt;if(e.wait>0)continue;
   const b=e.path[0],dx=b.x-e.x,dy=b.y-e.y,len=Math.hypot(dx,dy),dist=e.speed*dt;
   if(len<=dist){e.x=b.x;e.y=b.y;e.path.shift();if(!e.path.length)evac.splice(j,1)}
   else{e.x+=dx/len*dist;e.y+=dy/len*dist;if(Math.abs(dx)>3)e.d=Math.sign(dx)}
  }
 }
 function people(c,v,t,guest){
  if(!motion)return;
  for(const e of evac)if(sees(e,v,65)){
   c.save();c.translate(e.x,e.y);
   const last=e.path[e.path.length-1],close=Math.hypot(last.x-e.x,last.y-e.y);
   const threat=Game.grid.query(e.x,e.y,85,[]).some(m=>!m.dead&&U.dist2(m.x,m.y,e.x,e.y)<6500);
   c.globalAlpha=Math.min(1,close/65)*(threat||U.dist2(e.x,e.y,Game.p.x,Game.p.y)<8500?.27:.87);
   dot(c,0,15,19,'#150a1866',7);
   guest(c,e.n,t+e.n*.3,e.wait>0?'fear':'run',e.d);c.restore()
  }
 }
 function halo(c,x,y,r,col,strength){
  c.save();c.globalCompositeOperation='lighter';c.globalAlpha*=strength;
  const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col);g.addColorStop(.45,col+'77');g.addColorStop(1,col+'00');c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r);c.restore()
 }
 function shade(c,p,r){
  let best=Infinity,light=null;
  for(const l of lights){const d=U.dist2(p.x,p.y,l.x,l.y);if(d<best){best=d;light=l}}
  if(!light)return;
  const a=Math.atan2(p.y-light.y,p.x-light.x);
  c.save();c.translate(p.x,p.y);c.rotate(a);
  dot(c,r*.49,0,r*1.28,'#16091638',r*.82);dot(c,r*.2,0,r*.99,'#16091638',r*.79);
  c.restore()
 }
 function backdrop(c,v,t,tables){
  if(!motion)t=0;
  c.save();c.fillStyle=pal[3];c.globalAlpha=pal[4];c.fillRect(v.x0-2,v.y0-2,v.x1-v.x0+4,v.y1-v.y0+4);c.globalAlpha=1;
  for(const l of lights)if(sees(l,v,390)){
   const flick=key==='grill'||key==='pizza'?Math.sin(t*6+l.x)*.035:Math.sin(t*1.4+l.y)*.012;
   halo(c,l.x,l.y,380,l.color,.23+flick);
   if(key==='midnight'||key==='palais'){
    c.save();c.translate(l.x,l.y);c.rotate(-.52);c.transform(1,0,-.28,1,0,0);
    c.globalCompositeOperation='lighter';c.fillStyle=key==='midnight'?'#74c1ff15':'#ffe0a31c';
    for(let j=-1;j<=1;j++)for(let i=0;i<2;i++)c.fillRect(j*52,30+i*117,46,108);
    c.restore()
   }
  }
  for(const q of tables)if(sees(q,v,200)){
   if(!q.down){shade(c,q,62);if(q.i%3!==2&&!q.t.order)halo(c,q.x,q.y-30,146,'#ffb65c',.14)}
   if(q.burn>0)halo(c,q.x,q.y,178,'#fd7130',Math.min(1,q.burn)*(.19+.03*Math.sin(t*8+q.i)))
  }
  for(const a of props)if(sees(a,v,166)){shade(c,a,a.r);fixture(c,a,t)}
  for(const [x,y] of exits)if(sees({x,y},v,150))halo(c,x,y,124,'#90eac9',.21);
  c.restore()
 }
 
 // Route the existing dotted service line around the furniture.
 let cache;
 function guide(p,x,y){
  const goal={x,y},obs=Restaurant.obs.filter(o=>o.r&&(o.x!==x||o.y!==y));
  function clear(a,b){
   const dx=b.x-a.x,dy=b.y-a.y;
   for(const o of obs){
    const u=U.clamp(((o.x-a.x)*dx+(o.y-a.y)*dy)/(dx*dx+dy*dy||1),0,1);
    if(u>0&&U.dist2(a.x+dx*u,a.y+dy*u,o.x,o.y)<(Math.max(o.r,69)+24)**2)return false
   }
   return true
  }
  if(clear(p,goal))return [goal];
  if(!field)navigation();
  const id=[p.x,p.y,x,y].map(k=>Math.round(k/32)).join(',');
  if(!cache||cache.field!==field||cache.id!==id){
   let first,last,min=Infinity,end=Infinity;
   for(const a of field)if(!a.wall){
    const d=U.dist2(a.x,a.y,p.x,p.y),e=U.dist2(a.x,a.y,x,y)+.002*d;
    if(d<min){min=d;first=a}
    if(e<end){end=e;last=a}
   }
   const queue=[first],prev=new Map([[first,null]]);
   for(let i=0;i<queue.length&&!prev.has(last);i++){
    const a=queue[i];
    for(const d of [-1,1,-73,73]){
     const b=field[a.i+d];
     if(!b||b.wall||Math.abs(b.x-a.x)>40||prev.has(b))continue;
     prev.set(b,a);queue.push(b)
    }
   }
   const path=[];
   for(let a=last;a;a=prev.get(a))path.unshift(a);
   cache={id,field,path}
  }
  const nodes=[...cache.path,goal],result=[];
  for(let i=0,a=p;i<nodes.length;){
   let j=nodes.length-1;
   while(j>i&&!clear(a,nodes[j]))j--;
   a=nodes[j];result.push(a);i=j+1
  }
  return result
 }
 return {guide,plan,floor,backdrop,scatter,move,people,route};
})();
