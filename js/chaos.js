'use strict';
// Restaurant damage lives for one shift. Keep the original table references for orders.
const Chaos=(()=>{
 const G=Game,A=Restaurant,near=(a,b,r)=>U.dist2(a.x,a.y,b.x,b.y)<r*r;
 const tr=(en,az,tu)=>I18N.lang==='az'?az:I18N.lang==='tr'?tu:en;
 let tables=[],ovens=[],breach,heat,hot,pressure,clock,tick,flips,fires,blasts,finale,bar,receipt,embers=[];
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 function reset(){
  heat=hot=clock=tick=flips=fires=blasts=0;breach=finale=knockout=null;$('boss-bar').classList.remove('arrival');embers=[];
  for(const t of A.tables)t.closed=false;
  G.chaosHint=false;pressure=0;
  tables=A.tables.map((t,i)=>({x:t.x,y:t.y,t,i,down:false,panic:0,burn:0,spent:false,trap:0,oil:0}));
  ovens=A.stoves.map(s=>({x:(s.x0+s.x1)/2,y:s.y1,lit:0,spent:false}));
  receipt.textContent='';meter();
 }
 function meter(){
  const a=hot>0,n=a?Math.ceil(hot):Math.floor(heat);
  bar.firstChild.style.width=(a?hot*10:heat)+'%';
  bar.lastChild.textContent=a?'🔥 '+n+'s':tr('CHAOS','XAOS','KAOS')+' '+n+'%';
 }
 function stir(v){
  if(hot>0)return;
  heat+=v;if(heat<100)return;
  hot=10;heat=0;
  if(!G.boss)UI.banner(tr("HELL’S KITCHEN","CƏHƏNNƏM MƏTBƏXİ","CEHENNEM MUTFAĞI"),'#ff8736');
  AudioSys.play('boss');FX.ring(G.p.x,G.p.y,35,430,.6,'#ff943d',7);
 }
 function light(q){
  if(!q||q.spent)return;
  q.burn=6;q.spent=true;fires++;q.panic=3;stir(4);
 }
 // Reserve enough settings for concurrent orders. Only direct impacts can displace a party.
 function closeTable(q,impact){
  const t=q.t,o=t.order;
  if(G.t-q.served<3||tables.length-flips<=8)return false;
  if(o){
   if(!impact||o.reseated||near(t,G.p,160))return false;
   let target=null,best=Infinity;
   for(const z of tables){
    if(z===q||z.down||z.burn>0||z.t.closed||z.t.order||G.towers?.some(w=>w.table===z.t))continue;
    if(G.boss&&near(z,G.boss,G.boss.r+175))continue;
    const d=U.dist2(t.x,t.y,z.x,z.y);
    if(d<best){best=d;target=z.t}
   }
   if(!target)return false;
   t.order=null;target.order=o;o.reseated=true;
   o.t=Math.min(o.max,o.t+Math.sqrt(best)/Math.max(1,G.p.spd)+3);
   if(G.p.carry?.table===t){
    G.p.carry.table=target;
    UI.toast(tr('Guests moved — follow the new marker','Müştərilər yerini dəyişdi — yeni işarəni izlə','Müşteriler taşındı — yeni işareti takip et'));
   }
  }
  t.closed=true;return true;
 }
 function flip(q,flame,impact=false,from=G.p){
  if(!q.down){
   if(!closeTable(q,impact))return;
   Rooms.scatter(q);prepareFall(q,from);q.down=true;q.when=G.t;q.trap=9;q.oil=14;q.panic=3;flips++;
   // A low, broad barricade replaces the dining spot.
   const b=A.obs.find(o=>o.c&&o.x===q.x&&o.y===q.y);
   const w=q.vertical?17:63,h=q.vertical?63:17;
   if(b)Object.assign(b,{c:0,x0:q.x-w,x1:q.x+w,y0:q.y-h,y1:q.y+h});
   FX.burst(q.x,q.y,14,'#ffdda1',210,5,.55);
   if(near(q,G.p,570))AudioSys.play('card');
   stir(10);
  }
  if(flame)light(q);
 }
 function igniteOven(o){
  if(!o||o.spent)return;
  o.spent=true;o.lit=4;stir(7);
 }
 function hit(e,d,o,k){
  if(G.state!=='playing'||e.dead)return;
  const prev=G.src;G.src='chaos';G.damage(e,d,o.x,o.y,k,true);G.src=prev;
 }
 function update(dt){
  Rooms.move(dt);clock+=dt;hot=Math.max(0,hot-dt);
  const p=G.p;
  if(!G.boss&&G.t>=6&&!G.chaosHint&&!Tut.on){
   G.chaosHint=true;
   UI.toast(tr('Dash into a table to flip it!','Masanı aşırmaq üçün ona doğru atıl!','Masayı devirmek için üzerine atıl!'));
  }
  for(let i=embers.length-1;i>=0;i--){
   const f=embers[i];f.k+=dt/.85;
   if(f.k>=1){
    if(!f.to.spent&&!f.to.t.order&&fires<7)flip(f.to,true,false,f.from);
    embers.splice(i,1)
   }
  }
  for(const o of ovens)if(!o.spent&&G.boss&&near(o,G.boss,170))igniteOven(o);
  for(const q of tables){
   if(!q.down&&p.dashT>0&&near(q,p,81)&&
    (q.x-p.x)*Math.cos(p.dashDir)+(q.y-p.y)*Math.sin(p.dashDir)>25)
      flip(q,hot>0,false,{angle:p.dashDir});
   if(G.boss&&near(q,G.boss,G.boss.r+61))flip(q,true,true,G.boss);
   if(q.panic>0)q.panic-=dt;
   if(q.trap>0)q.trap-=dt;
   if(q.oil>0)q.oil-=dt;
   if(q.burn>0){
    q.burn-=dt;
    if(q.burn<=2.5&&!q.spread){
     q.spread=true;
     const to=tables.find(z=>!z.spent&&!z.t.order&&near(z,q,490));
     if(to&&fires<7)embers.push({from:q,to,k:0})
    }
   }
  }
  for(const o of ovens)if(o.lit>0){
   o.lit-=dt;
   if(o.lit<=0){
    blasts++;FX.ring(o.x,o.y,28,565,.7,'#ffae44',12);FX.burst(o.x,o.y,36,'#ff8424',430,7,.65);
    if(near(o,p,850)){AudioSys.play('boom');FX.shake(.28)}
    for(const q of tables)if(near(o,q,625))flip(q,true,false,o);
    for(const e of G.enemies)if(near(o,e,565))hit(e,215,o,460);
   }
  }
  if(clock<.125)return;
  clock%=.125;tick++;meter();
  let n=0;for(const e of G.enemies)if(!e.dead&&near(e,p,350))n+=e.boss?7:1;
  pressure+=.38*(Math.min(1,n/12)-pressure);
  if(tick%55===0&&!G.boss&&!hot&&tables.some(q=>!q.down&&near(q,p,360)))china(.009);
  for(const q of tables){
   if(q.down&&q.burn<=0&&q.trap<=0&&q.oil<=0&&q.panic<=0&&tick%4)continue;
   let count=0,cx=0,cy=0;
   for(const e of G.grid.query(q.x,q.y,168,[])){
    if(e.dead||!near(q,e,151))continue;
    if(!q.down&&!e.boss&&near(q,e,e.r+70)){count++;cx+=e.x;cy+=e.y}
    if(near(q,e,e.r+119)){
     q.lookUntil=G.t+1.6;q.threat=e.x;
     if(near(q,e,e.r+83)){q.alert=G.t+.68;q.relief=G.t+1.6}
    }
    if(!q.down&&!q.spent&&near(q,e,90)&&G.t>8&&!q.scared){q.scared=true;q.panic=1.5;stir(2)}
    if(!e.boss&&q.panic>0&&near(q,e,107)&&(e.shoved||0)<G.t){
     e.shoved=G.t+2;hit(e,7,q,310);
    }
    if(q.burn>0&&tick%2===0&&near(q,e,122))hit(e,9,q,0);
    if(q.trap>0&&G.t-q.when>.49&&near(e,q.glass,44)&&(e.cut||0)<G.t){e.cut=G.t+1;hit(e,22,q,80)}
    if(!e.boss&&q.oil>0&&G.t-q.when>.36&&near(e,q.slick,44)&&(e.slip||0)<G.t){
     e.slip=G.t+1.4;e.kx=(e.vx<0?-1:1)*480;e.ky=e.vy*2;
     FX.burst(e.x,e.y,4,'#a9cbd0',70,3,.25);
    }
   }
   if(!q.down){
    q.strain=!q.t.order&&count>=3?Math.min(1,(q.strain||0)+.125):0;
    if(q.strain>=1)flip(q,false,false,{x:cx/count,y:cy/count})
   }
  }
 }
 function oval(c,x,y,w,h,col){
  c.fillStyle=col;c.beginPath();c.ellipse(x,y,w,h,0,0,TAU);c.fill();
 }
 function fire(c,x,y,s,t){
  if(reduced)t=.4;
  c.save();c.translate(x,y);c.scale(s,s);
  c.globalCompositeOperation='lighter';c.globalAlpha=.18;
  c.drawImage(Sprites.puff('#ff711d',64),-85,-116,170,170);
  c.globalAlpha=.84-.21*pressure;c.globalCompositeOperation='source-over';
  for(let j=-2;j<=2;j++){
   const w=j*14,h=49-7*Math.abs(j)+12*Math.sin(t*6+j*4+x)+6*Math.cos(j+t*9);
   for(const k of [1,.67,.34]){
    c.fillStyle=k===1?'#9e391b':k>.5?'#e36b21':'#ffbe58';
    c.beginPath();c.moveTo(w-15*k,0);
    c.bezierCurveTo(w-18*k,-h*.52*k,w+6,-h*.48*k,w+Math.sin(j+t*6)*12,-h*k);
    c.bezierCurveTo(w+22*k,-h*.28*k,w+21*k,15*k,w-15*k,0);c.fill();
   }
   oval(c,w+Math.sin(t+j)*9,-((t*54+j*37+130)%93),1.6,2.5,'#ffca5b');
  }c.restore();
 }
 // Dining room actors use the shift clock and never consume combat RNG.
 const ink='#2a1a12',paper='#fff3d6';
 const uniforms={bistro:'#953645',diner:'#198c94',sushi:'#464a82',grill:'#973a23',pizza:'#347053',palais:'#753970',midnight:'#375374',baron:'#b57919'};
 function line(c,x,y,u,v,w,col){
  c.strokeStyle=col;c.lineWidth=w;c.lineCap='round';c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.stroke();
 }
 function steam(c,x,y,t){
  if(reduced)return;
  c.save();
  for(let i=0;i<3;i++){
   const k=(t*.72+i/3)%1,dx=x+i*7-7+Math.sin(k*7+i)*3;
   c.globalAlpha*=.48*(1-k);line(c,dx,y-k*26,dx+2,y-k*26-5,2.5,'#fff7e4');c.restore();c.save();
  }c.restore();
 }
 function dish(c,x,y,key,t){
  oval(c,x,y+2,18,8,ink);oval(c,x,y,17,7,paper);oval(c,x,y,13,5,'#e1bb82');
  if(!Art.fit(c,ArtUI.dishArt(key),x,y-5,24)){
   oval(c,x,y-3,11,6,'#db692c');oval(c,x-4,y-6,5,3,'#ffd160');oval(c,x+5,y-6,4,2,'#6b994b');
  }
  steam(c,x,y-10,t);
 }
 // Ink contours, warm reflected light and cel shadows follow the waitress rig.
 function cover(c,x,y,size){
  c.save();c.translate(x,y);c.scale(size/32,size/32);
  shape(c,'M-13 5 A13 13 0 0 1 13 5Z',wash(c,'#fff4c4','#c58e4f',-8,5));
  line(c,-14,7,14,7,3,ink);oval(c,0,-10,3,2,ink);line(c,-7,-2,-4,-5,2,paper);c.restore();
 }
 const paths=new Map();
 function shape(c,d,color,stroke=ink,width=1.65){
  let path=paths.get(d);
  if(!path){path=new Path2D(d);paths.set(d,path)}
  if(color){c.fillStyle=color;c.fill(path)}
  if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke(path)}
 }
 function wash(c,top,bottom,a,b){
  const g=c.createLinearGradient(0,a,0,b);g.addColorStop(0,top);g.addColorStop(1,bottom);return g
 }
 function portrait(c,n,t,look,staff,skin,hair,coat,mood){
  const {fear,happy,sad,chat,b}=mood;
  c.save();c.lineJoin='round';c.lineCap='round';
  const style=n%5,shade='#401d2644',fringe=wash(c,hair,'#372124',-17,10);
  if(style===0||style===3){
   for(const d of style===0?[-1]:[-1,1]){
    oval(c,13*d,-9,7.8,8.3,ink);oval(c,13*d,-9,6.2,6.7,fringe);oval(c,d*13-1,-13,3.1,1.6,'#fff0ba55');
    line(c,d*10,-13,d*15,-6,2.4,coat);
   }
  }
  shape(c,'M-15 6 Q-21 -16 -3 -17 Q13 -20 16 -6 Q19 2 14 10 L10 8 L8 13 L-12 11Z',fringe);
  for(const x of [-13,13]){oval(c,x,4,4.3,4.6,ink);oval(c,x,4,3,3.1,skin)}
  shape(c,'M-13 0 Q-11 -13 1 -12 Q13 -12 14 1 Q15 11 2 14 Q-13 14 -13 0Z',skin);
  shape(c,'M-13 -1 Q-8 2 3 -6 Q10 0 14 0 L14 -5 L5 -13 L-12 -9Z',shade,null);
  shape(c,'M-13 3 Q-16 -13 -2 -15 Q15 -15 15 3 Q7 0 5 -8 Q3 -4 -4 -2 L-1 -7 Q-7 -1 -13 3Z',fringe,ink,1.25);
  shape(c,'M-11 -7 Q-5 -15 5 -12 Q-4 -12 -8 -6Z','#fff0cc55',null);
  if(style===4&&!staff){
   shape(c,'M-15 -10 Q-14 -23 4 -20 Q14 -19 14 -10 Q1 -14 -15 -10Z',coat);
   shape(c,'M-18 -9 Q-3 -15 16 -10 L19 -7 Q1 -10 -18 -6Z',coat);
  }
  if(style===1&&!staff){line(c,-13,-10,11,-12,2.6,coat);oval(c,10,-11,3.2,3.2,'#f9be59')}
  if(staff==='chef'){
   shape(c,'M-14 -9 L-15 -15 C-27 -24 -16 -32 -9 -28 Q-1 -40 8 -29 C19 -33 24 -22 15 -17 L14 -9 Q0 -13 -14 -9Z',wash(c,'#fffdfa','#dcc9b6',-28,-10));
   shape(c,'M-14 -14 Q0 -17 14 -14 M-6 -16 L-8 -22 M6 -16 L8 -22',null,'#bca294',1.25)
  }
  for(const d of [-1,1]){
   const x=d*5.8+look*.65;
   oval(c,d*9,6.2,3.2,1.55,'#cd584957');
   if(style===2&&!staff){oval(c,x,2,6,6,ink);oval(c,x,2,4.9,4.9,'#fff6dba8')}
   const blink=!reduced&&(t+.67*n)%4.5<.12;
   if(happy||blink){
    c.beginPath();c.moveTo(x-2.6,3);c.quadraticCurveTo(x,blink?4.5:-1,x+2.6,3);c.lineWidth=1.7;c.strokeStyle=ink;c.stroke()
   }else{
    oval(c,x,2.1,3.35,fear?4.7:3.85,'#fff9ed');
    const u=x+look*.9;oval(c,u,2.2,2.65,fear?3.25:3.7,ink);oval(c,u,3.8,1.85,1.35,'#985130');
    oval(c,u-.8,.65,1.05,1.1,'white');
    line(c,x-2.4,-1,x+2.4,-1.3,1.25,ink);
   }
   if(fear||sad)line(c,x-2,-4-d,x+2,-4+d,1.45,ink);
  }
  if(fear||happy||chat){oval(c,0,8.7,3.2,fear?3.5:2.4+b*.8,ink);oval(c,0,10,1.9,1,'#ff9386')}
  else shape(c,sad?'M-3 9 Q0 6 3 9':'M-3 8 Q0 11 3 8',null,ink,1.3);
  c.restore();
 }
 function outfit(c,staff,coat){
  c.lineJoin='round';
  shape(c,'M-8 -14 Q-15 -11 -13 -6 L-10 1 L-13 9 Q0 13 13 9 L10 1 L13 -6 Q14 -11 7 -14Z',coat,ink,2.1);
  shape(c,'M-13 -6 L-8 -9 L-4 7 L10 5 L13 9 Q0 13 -13 9 L-10 1Z','#37132852',null);
  shape(c,'M-9 -11 L0 -4 L8 -11 L5 -3 L0 -5 L-5 -2Z',paper,ink,1);
  if(staff){
   shape(c,'M-9 -1 Q0 2 9 -1 L10 9 Q0 13 -10 9Z',wash(c,'#fff6e0','#dbbc9f',0,11));
   shape(c,'M-5 -9 L0 -7 L5 -9 L5 -4 L0 -6 L-5 -4Z','#b63146',ink,1);
   line(c,-8,1,8,1,1.4,coat);
  }else for(const y of [-1,4])oval(c,0,y,1.1,1.1,'#ffcf77');
 }
 function guest(c,n,t,pose,look,staff){
  const skin=['#ffcf96','#bb7450','#f2aa7f','#8e513a','#ffddb1'][n%5],
   hair=['#4a2630','#33212b','#a04b29','#eed4b9','#563327','#e1a240'][n%6],
   coat=staff?uniforms[ArtWorld.key()]||'#804359':['#247c81','#a13d48','#4f66a0','#be7331','#825582','#3c836a'][n%6],
   fear=pose==='fear',happy=pose==='happy',sad=pose==='sad',chat=pose==='chat',sip=pose==='sip',wave=pose==='wave',
   moving=pose==='walk'||pose==='run',fast=pose==='run',b=reduced?0:Math.sin(t*3+n),s=reduced?0:Math.sin(t*(fast?20:12)),
   jump=reduced?0:fear?Math.abs(Math.sin(t*10))*8:happy?Math.abs(Math.sin(t*8))*4:moving?Math.abs(s)*3:b*1.1;
  c.save();c.translate(0,-jump);c.scale(.93,1.04);
  for(const d of [-1,1]){
   const u=moving?s*d*7:d*6;
   line(c,d*6,1,u,14,8,ink);oval(c,u,15,5,3,'#311c1a');
  }
  outfit(c,staff,coat);
  for(const d of [-1,1]){
   let x=16*d,y=3;
   if(pose==='relief'){x=d*7;y=-6}
   else if(fear||happy){x=21*d;y=-22+b*5*d}
   else if(wave&&d===1){x=21+b*4;y=-25}
   else if(sip&&d===1){x=7;y=-13}
   else if(chat&&d===-1)y=-9+b*6;
   else if(pose==='eat'&&d===-1){x=-9;y=-6+b*7}
   else if(staff&&d===1){x=25;y=-7}
   else if(moving)x+=s*6;
   const ex=(x+d*10)*.5+d*2,ey=(y-6)*.5+3;
   for(const w of [8,5]){
    const col=w===8?ink:coat;
    line(c,d*10,-6,ex,ey,w,col);line(c,ex,ey,x,y,w,col)
   }
   oval(c,x,y,5,5,ink);oval(c,x,y,3.7,3.7,skin);
   if(pose==='eat'&&d===-1){line(c,x,y,x-5,y-12,2,paper);oval(c,x-5,y-12,3,3,'#ff962a')}
  }
  c.save();c.translate(fear?b*2:look*1.5,-22+(sad?5:0));c.rotate((chat?b*.14:0)+look*.065);
  portrait(c,n,t,look,staff,skin,hair,coat,{fear,happy,sad,chat,b});
  c.restore();
  if(sip){line(c,5,-11,14,-11,10,'#6bb9b3');oval(c,9,-15,7,2,paper);oval(c,9,-15,5,1.4,'#562d21')}
  if(pose==='relief'&&!reduced){const k=(t*2)%1;c.save();c.globalAlpha*=1-k;oval(c,16+k*11,-14-k*9,3+k*4,3+k*3,paper);c.restore()}
  if(fear){line(c,20,-40,24,-47,3,'#ffdc6c');line(c,24,-36,31,-39,3,'#ffdc6c')}
  if(happy){
   const h=-49-3*b;
   line(c,-4,h,0,h+5,6,'#ff5475');line(c,4,h,0,h+5,6,'#ff5475');
  }
  c.restore();
 }
 function diner(c,q,t){
  const order=q.t.order,age=t-(q.served??-100),afraid=q.panic>0||q.burn>0||q.alert>t;
  const pair=q.i%3!==1,side=q.i%2?1:-1,phase=(t+q.i*1.91)%11;
  for(let i=0;i<(pair?2:1);i++){
   const d=i?-side:side,n=(q.i*7+i*3)%29;
   const scared=afraid&&(!i||q.panic<1.32||q.alert>t);
   const pose=scared?'fear':age<1.85?'happy':q.missed>t?'sad':q.relief>t?'relief':
    order&&!i?(order.t<order.max*.25?'sad':order.cooking?'chat':'wave'):
    age<9?'eat':phase<3?(i?'eat':'chat'):phase<6?(i?'chat':'sip'):phase<8?'eat':i?'sip':'idle';
   c.save();c.translate(d*(q.down?85:72),q.down?-47:(i?17:4));
   if(near({x:q.x+d*76,y:q.y},G.p,65))c.globalAlpha*=.38;
   oval(c,0,17,22,8,'#220f1955');
   c.drawImage(A.chair(),-22,-14,44,44);
   if(scared&&!reduced){
    const away=q.threat>q.x?-1:1;
    c.translate(away*5,-12);c.rotate(away*.11)
   }else if(pose==='relief'&&!reduced)c.translate(0,3*Math.sin((q.relief-t)*Math.PI));
   const look=q.lookUntil>t&&q.threat?Math.sign(q.threat-q.x):order&&!i?Math.sign(G.p.x-q.x):-d;
   guest(c,n,t,pose,look);c.restore();
  }
  if(!q.down&&!order&&q.i%3!==2)candle(c,q,t);
  if(age<9&&!q.burn)dish(c,0,q.down?33:9,q.meal,t);
  else if(!q.down&&!order&&q.i%2===0)steam(c,0,-9,t);
 }
 // Quiet crockery sounds feed the same effects bus as the rest of the game.
 function china(strength){
  const ac=AudioSys.ctx;
  if(!ac||!AudioSys.gSfx||AudioSys.muted||ac.state!=='running')return;
  for(const [f,offset,decay] of [[1860,0,.10],[3290,.006,.065],[2210,.086,.14]]){
   const o=ac.createOscillator(),gain=ac.createGain(),at=ac.currentTime+offset;
   o.frequency.value=f;o.connect(gain);gain.connect(AudioSys.gSfx);
   gain.gain.setValueAtTime(.0001,at);gain.gain.linearRampToValueAtTime(strength,at+.003);
   gain.gain.exponentialRampToValueAtTime(.0001,at+decay);
   o.start(at);o.stop(at+decay+.01);
  }
 }
 function candle(c,q,t){
  const key=ArtWorld.key(),color=key==='midnight'?'#879bff':key==='sushi'?'#ff5741':'#ffb34b';
  const flicker=reduced?0:Math.sin(t*7+q.i)*1.2;
  c.save();c.translate(0,-32);
  c.globalCompositeOperation='lighter';c.globalAlpha=.22+flicker*.022;
  c.drawImage(Sprites.puff(color,64),-64,-77,128,128);c.restore();
  oval(c,0,-30,8,4,ink);line(c,0,-30,0,-40,8,paper);
  oval(c,0,-44,4,6+flicker,color);oval(c,0,-43,2,4,'#fff9cc');
 }
 function trolley(c,t){
  const rim='#d7a95c';
  oval(c,43,18,36,7,'#24111766');
  for(const x of [23,65]){
   oval(c,x,18,6,6,ink);oval(c,x,18,2.5,2.5,rim);
   line(c,x,13,x,-16,3,rim);
  }
  for(const y of [11,-13]){
   line(c,18,y,70,y,7,ink);line(c,18,y-1,70,y-1,3,rim);
  }
  for(let j=0;j<4;j++)oval(c,40,6-j*3,13,3,j%2?paper:'#b5aba1');
  oval(c,44,-17,21,4,paper);
  c.fillStyle='#a2b4bd';c.beginPath();c.arc(44,-18,17,Math.PI,2*Math.PI);c.fill();
  line(c,35,-28,39,-31,3,'#ecfcff');oval(c,44,-36,4,3,rim);steam(c,44,-38,t);
 }
 function staff(c,v,t){
  // The broad cross aisles are kept clear of the player's collision geometry.
  for(let j=2;!reduced&&j<5;j+=2){
   const y=j===2?64:1325;
   if(y<v.y0-65||y>v.y1+90)continue;
   const u=(t*(j===1?86:119)+[625,4590,1360,2880,4000][j])%6400,dir=u<3200?1:-1;
   const x=1600-Math.abs(u-3200);
   if(x<v.x0-85||x>v.x1+85||Math.abs(x)>1480)continue;
   const runner={x,y},danger=G.grid.query(x,y,145,[]).some(e=>!e.dead&&near(e,runner,128));
   c.save();c.translate(x,y);c.scale(dir,1);
   c.globalAlpha=near(G.p,runner,118)||danger ? .36 : .87;
   oval(c,0,16,26,8,'#24111766');
   guest(c,6+j,t,danger?'run':'walk',1,'server');
   if(j===4){trolley(c,t);c.restore();continue}
   c.translate(35,-12);if(danger&&!reduced)c.rotate(.23*Math.sin(t*16));
   line(c,-20,1,20,1,5,ink);line(c,-19,0,19,0,3,'#e3bea1');
   dish(c,0,-5,DISHES[(j*3+Math.floor(t/27))%DISHES.length],t);
   c.restore();
  }
  if(v.y0>-1190)return;
  const cook=Orders.cooking(),ready=A.tables.find(a=>a.order&&!a.order.taken);
  for(const d of [-1,1]){
   const x=d*(334+(reduced?0:Math.sin(t*.74)*91));
   if(x<v.x0-110||x>v.x1+110)continue;
   c.save();c.translate(x,-1360);
   const fear=ovens.some(o=>o.lit>0)||G.kitchen<G.kitchenMax*.25;
   guest(c,d+4,t,fear?'fear':ready?'wave':cook?'chat':'idle',-d,'chef');
   c.translate(0,38);line(c,-41,0,41,0,29,'#ad7046');line(c,-39,-1,39,-1,24,'#e7b978');
   if(ready) dish(c,0,0,ready.order.dish,t);
   else{
    for(let j=0;j<5;j++)oval(c,j*10-22,0,5,5,j%2?'#6c9236':'#c04523');
    const lift=cook&&!reduced?Math.abs(Math.sin(t*10))*14:0;
    line(c,2,-3-lift,22,-3-lift,6,paper);line(c,22,-3-lift,30,-3-lift,5,ink);
   }
   c.restore();
  }
 }
 function prepareFall(q,from){
  const a=from?.angle??Math.atan2(q.y-(from||G.p).y,q.x-(from||G.p).x);
  q.dx=Math.cos(a);q.dy=Math.sin(a);
  q.vertical=Math.abs(q.dx)>Math.abs(q.dy);
  q.kind=(q.i*7+flips+Math.floor(G.t*3))%5;
  q.salt=(q.i*19+Math.round(G.t*10))%31;
  const side=q.salt%2?1:-1;
  // Final landing points are shared by the floor drawing and enemy contacts.
  const point=(d,l)=>({x:q.x+q.dx*d-q.dy*l,y:q.y+q.dy*d+q.dx*l});
  q.glass=point(60+q.salt,side*(47+q.kind*6));
  q.slick=point(88+q.kind*6,-side*(35+q.salt));
  q.food=point(66+q.salt,side*6);
  q.chair=point(5,-side*112);
  q.color=['#9b3640','#37696a','#af6940','#765077','#426489'][q.kind];
 }
 function oil(c){
  shape(c,'M-45 -4 C-40 -18 -17 -8 -10 -20 C0 -34 15 -15 29 -18 Q54 -19 43 1 C30 9 42 23 9 19 Q-16 30 -23 14 Q-55 12 -45 -4Z',wash(c,'#33273bdd','#54636ac4',-21,21),'#291e2ca6',1.6);
  shape(c,'M-37 -4 Q-28 -9 -20 -8 M4 -17 Q12 -12 23 -13 M15 14 L23 12',null,'#bfe7e0ab',2.2);
  oval(c,-34,21,5,2.3,'#302d3caf');oval(c,34,-23,7,3,'#302d3caf');
 }
 function crumbs(c,q,k){
  for(let j=0;j<7;j++){
   const a=j*2.4+q.salt,d=(13+(j*13+q.salt)%26)*k;
   c.save();c.translate(Math.cos(a)*d,Math.sin(a)*d*.8);
   c.rotate(a+4*k);c.scale(.55+(j%3)*.23,.68);
   shape(c,'M-11 1 Q-5 -10 8 -9 L4 -3 L9 0 L-2 5 L-5 2Z',paper,'#443034',1.6);
   shape(c,'M-7 -1 Q-3 -6 5 -6',null,'#497283',1.7);c.restore();
  }
 }
 function supper(c,q){
  c.save();c.rotate(q.salt*.52);c.scale(.84,.84);
  oval(c,1,4,36,20,'#421f1e88');
  if(q.kind===0||ArtWorld.key()==='sushi'){
   for(let j=0;j<4;j++){
    c.save();c.translate(Math.sin(j*2.1)*24,Math.cos(j*3)*12);c.rotate(j);
    oval(c,0,3,11,7,ink);oval(c,0,0,10,7,paper);oval(c,0,0,6,4,'#d66b43');oval(c,-2,1,2,2,'#638649');c.restore()
   }
  }else if(q.kind===1||q.kind===4){
   shape(c,'M-38 -11 Q-10 -25 24 -16 L6 18Z','#d89042',ink);
   shape(c,'M-37 -10 Q-9 -25 26 -15',null,'#a1592f',7);
   for(const d of [-12,6,15])oval(c,d,d===6?3:-9,5,4,'#992b27');
   line(c,9,10,29,20,2,'#f8d78a');oval(c,28,20,6,5,'#b13931');
  }else{
   shape(c,'M-38 0 Q-19 -20 3 -13 Q24 -27 33 -8 Q54 6 19 12 Q5 25 -9 15 Q-40 20 -38 0Z','#872f1fc9',null);
   for(let j=0;j<13;j++){
    c.save();c.translate(Math.sin(j*2+q.salt)*19,Math.cos(j*3.8)*9);c.rotate(j*1.29);
    shape(c,'M-14 5 C-19 -8 9 -8 11 0 C12 11 -12 7 -3 -2 Q2 -5 20 3',null,j%2?'#e79e49':'#f2c87e',2);c.restore();
   }
   for(let j=0;j<3;j++){oval(c,j*15-17,6-j%2*13,6,5,'#743222');oval(c,j*15-19,4-j%2*13,2,1,'#d18750')}
  }
  oval(c,-27,4,6,3,'#608042');oval(c,-21,8,3,5,'#779147');c.restore();
 }
 function wreck(c,q,t){
  const age=t-q.when,k=reduced?1:Math.min(1,Math.max(0,age/.54));
  const fly=(p,h,draw)=>{
   const l=k*(2-k);c.save();c.translate((p.x-q.x)*l,(p.y-q.y)*l-h*4*k*(1-k));draw();c.restore();
  };
  if(q.oil>0)fly(q.slick,0,()=>{c.scale(.05+.95*k,.05+.95*k);c.globalAlpha*=Math.min(1,q.oil);oil(c)});
  if(q.trap>0)fly(q.glass,45,()=>{c.globalAlpha*=Math.min(1,q.trap);crumbs(c,q,k)});
  fly(q.food,32,()=>{c.rotate((1-k)*4);supper(c,q)});
  fly(q.chair,65,()=>{
   c.rotate(q.salt+5*k);c.scale(1,.7);
   c.drawImage(A.chair(),-32,-32,64,64);
   line(c,-11,9,-21,25,4,'#512b1a');line(c,10,9,2,25,4,'#512b1a')
  });
  c.save();if(q.vertical)c.rotate(Math.PI/2);
  const f=Math.min(1,k*1.7),bounce=Math.sin(f*Math.PI);
  oval(c,4,5,72,21,'#24131a6e');
  c.translate(0,-bounce*26);c.rotate(.07*(q.kind-2)+bounce*.24);
  c.scale(1,1+(1-f)*1.3);
  oval(c,0,0,65,20,ink);oval(c,0,-2,63,18,wash(c,'#eda669','#70341e',-20,15));
  oval(c,0,-4,56,13,'#713b23');oval(c,0,-4,51,11,'#aa6440');
  for(const d of [-1,1]){
   c.save();c.translate(d*34,0);c.rotate(d*(.2+q.kind*.08));
   shape(c,'M-5 1 L-6 -10 L-3 -13 L-5 -32 L-7 -36 L7 -36 L5 -31 L3 -14 L6 -10 L5 1Z','#844226');
   line(c,-2,-29,-1,-15,2,'#d69354');oval(c,0,-35,6,2,'#d79864');c.restore();
  }
  c.translate((q.kind-2)*10,0);
  shape(c,'M-21 -14 Q-8 -21 11 -17 L16 1 Q17 12 30 20 L5 27 L-13 23 Q-21 11 -21 -14Z',q.color);
  shape(c,'M-19 -10 Q-16 17 -8 22 L1 24 L-10 -14Z M4 -16 L11 21 L19 21Z','#ffe2bb42',null);
  shape(c,'M-14 16 L6 21 L20 16 M-13 19 L5 24 L23 18',null,'#fff1d4ab',1.4);
  c.restore();
 }
 function draw(c,v,t){
  c.save();
  if(breach){
   if(G.boss&&G.t-breach.at<1.6)landing(c,G.boss,G.t-breach.at);
   c.save();c.translate(breach.x,breach.y);c.rotate(breach.a);
   oval(c,0,0,118,62,'#170f12');
   for(let i=0;i<14;i++){
    const u=i/13*Math.PI;c.save();c.translate(Math.cos(u)*119,Math.sin(u)*61);
    c.rotate(i*1.8);c.fillStyle=i%2?'#91513c':'#d39664';c.fillRect(-13,-9,26,18);c.restore();
   }c.restore();
  }
  for(const q of tables){
   if(q.x<v.x0-235||q.x>v.x1+235||q.y<v.y0-235||q.y>v.y1+235)continue;
   c.save();c.translate(q.x,q.y);
   if(q.down)wreck(c,q,t);
   else if(q.strain>0){
    c.lineWidth=3;c.strokeStyle='#ffb255';c.beginPath();c.arc(0,0,66,-Math.PI/2,TAU*q.strain-Math.PI/2);c.stroke();
   }
   if(q.spent&&q.burn<=0){
    for(let j=0;j<8;j++)oval(c,Math.sin(j*3.7)*54,Math.cos(j*2.4)*14,14,7,'#23171869');
   }
   if(!q.t.closed)diner(c,q,t);
   if(q.burn>0)fire(c,0,3,(.88+.08*Math.cos(q.i))*(1-.35*pressure)*Math.min(1,q.burn*1.5,(6.01-q.burn)*5),t+q.salt);
   c.restore();
  }
  for(const o of ovens){
   if(o.lit>0)for(let j=-1;j<=1;j++)fire(c,o.x+j*87,o.y,1.6,t);
   else if(o.spent)oval(c,o.x,o.y,137,47,'#231314a8');
  }
  if(!finale)Rooms.people(c,v,t,guest);
  if(!finale&&R.cam.zoom>.48&&!reduced)staff(c,v,t);else if(!finale&&reduced&&v.y0<-1190)staff(c,v,t);
  for(const {k,from,to} of embers){
   for(let i=0;i<5;i++){
    const u=Math.max(0,k-i*.029);
    oval(c,from.x+(to.x-from.x)*u,from.y+(to.y-from.y)*u-76*4*u*(1-u),7-i,6-i,i?'#ff8835aa':'#ffe5a6')
   }
  }
  for(const b of G.pb.live)if(b.kind==='bolt'&&hot>0){
   c.save();c.translate(b.x,b.y);c.rotate(Math.atan2(b.vy,b.vx)-Math.PI/2);fire(c,0,-8,.45,t);c.restore();
  }
  c.restore();
 }
 // First show the actual landing point, then scatter each chef's signature dish.
 let knockout=null;
 const accent={squeaks:'#ffcb70',profiterole:'#ffadd8',ratsu:'#73f1db',gnaw:'#ff975c',formaggio:'#ffc159',creme:'#f8dfab',nibbles:'#a3bbff',baron:'#ffe269'};
 function emblem(b){
  const kind=BOSSES[b.bossKey].proj;
  return kind==='fire'||kind==='puff'?Sprites.puff(accent[b.bossKey],68):Sprites.proj(kind)
 }
 function scatterDish(c,b,k,size){
  const icon=emblem(b);
  for(let j=0;j<10;j++){
   const a=j*TAU/10+.31,d=(.4+k*(1.1+j%3*.37))*size;
   c.save();c.translate(Math.cos(a)*d,Math.sin(a)*d*.63-size*1.75*k*(1-k));
   c.rotate(a+k*(j%2?5:-5));const s=size*(.65-.31*k);
   if(j%2)c.drawImage(icon,-s/2,-s/2,s,s);
   else Anim.star(c,0,0,s*.44);
   c.restore()
  }
 }
 function landing(c,b,t){
  const k=U.clamp(t/1.05,0,1),color=accent[b.bossKey],r=b.r+28;
  c.save();c.translate(breach.endX,breach.endY);
  c.lineWidth=5;c.strokeStyle=color;c.fillStyle='#39121991';
  if(k<1){
   c.beginPath();c.arc(0,0,r,0,TAU);c.fill();c.stroke();
   const size=r*1.15;
   c.drawImage(emblem(b),-size/2,-size/2,size,size);
   c.save();if(!reduced)c.rotate(k*1.7);
   c.setLineDash([18,13]);c.beginPath();c.arc(0,0,r+10+(reduced?0:48*(1-k)),0,TAU);c.stroke();c.restore();
   const a=Math.atan2(breach.y-breach.endY,breach.x-breach.endX);
   c.rotate(a);c.lineJoin='round';
   for(let i=0;i<3;i++){
    const x=r+34+i*46-(reduced?0:t*128%46);
    c.beginPath();c.moveTo(x+20,-24);c.lineTo(x,0);c.lineTo(x+20,24);c.stroke()
   }
  }else if(!reduced){
   const f=U.clamp((t-1.05)/.54,0,1);c.globalAlpha=1-f;
   c.beginPath();c.arc(0,0,r*(1+1.5*f),0,TAU);c.stroke();
   c.fillStyle='#ffeabe';c.strokeStyle='#49231a';c.lineWidth=2;scatterDish(c,b,f,r)
  }
  c.restore()
 }
 function defeat(d){
  const k=U.clamp((performance.now()-d.at)/910,0,1);
  if(!G.L){
   const t=U.clamp((G.t-d.time)/.85,0,1);
   if(!reduced&&t<1&&G.state==='playing'){
    R.world();const c=R.x;c.save();c.translate(d.b.x,d.b.y);c.globalAlpha=1-t;
    c.fillStyle=accent[d.b.bossKey];c.strokeStyle='#421b19';c.lineWidth=2;
    scatterDish(c,d.b,t,1.6*d.b.r);c.restore();R.screen()
   }
   return
  }
  if(k>=1||G.state!=='end'||!G.won)return;
  const c=R.x,b=d.b,W=R.W,H=R.H,s=Math.min(W,H),col=accent[b.bossKey];
  R.screen();c.save();
  const f=reduced?0:k,fade=reduced?1:Math.min(1,(1-k)*6);
  c.globalAlpha=fade;c.fillStyle='#170c19a8';c.fillRect(0,0,W,H);
  const z=R.cam.z*R.cam.zoom,u=Math.min(1,f*4),r=Math.min(s*.19,132);
  const x=U.lerp(U.clamp(W/2+(b.x-R.cam.x)*z,r,W-r),W/2,1-(1-u)**3);
  const y=U.lerp(U.clamp(H/2+(b.y-R.cam.y)*z,r,H-r),H*.48,1-(1-u)**3);
  c.save();c.translate(x,y);c.fillStyle=col;c.globalAlpha*=.26;
  for(let i=0;i<16;i++){
   c.rotate(TAU/16);c.beginPath();c.moveTo(0,0);c.lineTo(r*2.3,-r*.16);c.lineTo(r*1.5,r*.14);c.fill()
  }
  c.globalAlpha=fade;oval(c,0,0,r,r,'#fbe8bc');oval(c,0,0,r*.93,r*.93,'#833a2a');oval(c,0,0,r*.89,r*.89,'#fff1d4');oval(c,0,0,r*.73,r*.73,'#f0ca99');
  c.fillStyle='#ffdc67';c.strokeStyle='#47231e';c.lineWidth=2;
  if(!reduced)scatterDish(c,b,f,r);
  const art=Anim.art(b),sp=art||Sprites.mouse(b.col,272,{big:true,toque:true});
  c.save();c.translate(0,-Math.sin(f*Math.PI)*r*.35);
  c.rotate(TAU*Math.min(1,f*1.55)+.16);const scale=reduced?1:1+.19*Math.sin(f*Math.PI)-Math.max(0,f-.75)*2;
  c.scale(scale,scale);Anim.blit(c,sp,r*1.8,!!art,true);c.restore();
  for(let i=0;i<3;i++)Anim.star(c,(i-1)*r*.61,-r*(.93+.19*(i===1))+.09*r*Math.sin(i+f*12),r*.15);
  c.restore();
  const label=tr('BOSS DEFEATED','BOSS MƏĞLUB OLDU','BOSS YENİLDİ');
  c.font='900 '+Math.min(34,Math.round(s*.065))+'px system-ui,sans-serif';c.textAlign='center';c.textBaseline='middle';
  c.strokeStyle='#33161c';c.lineWidth=8;c.lineJoin='round';c.fillStyle=col;
  c.strokeText(label,W/2,H*.48+1.28*r,W*.9);c.fillText(label,W/2,H*.48+1.28*r,W*.9);c.restore()
 }
 function entrance(){
  const b=G.boss,p=G.p;
  if(!b)return;
  const side=Math.abs(p.x)>p.y?Math.sign(p.x)||1:0;
  breach={x:side?side*1490:p.x,y:side?Math.max(-1100,p.y):1490,a:side?side*Math.PI/2:Math.PI,
   endX:b.x,endY:b.y,at:G.t};
  const d=Math.hypot(breach.x-p.x,breach.y-p.y);
  $('boss-bar').style.setProperty('--accent',accent[b.bossKey]);
  $('boss-bar').classList.add('arrival');
  if(d>520){
   const reach=Math.min(460,Math.min(R.W,R.H)*.41/R.cam.z);
   breach.endX=p.x+(breach.x-p.x)*reach/d;breach.endY=p.y+(breach.y-p.y)*reach/d;
   b.x=breach.x;b.y=breach.y;
  }
  // Aim for an open aisle even when the nearest wall is behind the player.
  const dir=Math.atan2(breach.endY-p.y,breach.endX-p.x),dist=Math.min(420,Math.min(R.W,R.H)*.36/R.cam.z);
  for(let i=0;i<24;i++){
   const a=dir+Math.ceil(i/2)*(i%2?1:-1)*TAU/24;
   const x=p.x+Math.cos(a)*dist,y=p.y+Math.sin(a)*dist;
   if(Math.abs(x)>1370||y>1370||y< -1130||A.obs.some(o=>o.r&&U.dist2(x,y,o.x,o.y)<(o.r+b.r+6)**2))continue;
   breach.endX=x;breach.endY=y;break
  }
  b.x=breach.x;b.y=breach.y;
  FX.burst(breach.x,breach.y,38,'#d99152',410,9,.8);

  if(R.W<=690||R.H<=510)$('toast').classList.remove('on');
  stir(100);
 }
 function finish(win){
  const damage=flips*18+fires*12+blasts*95+(breach?180:0);
  receipt.textContent=tr('Tables wrecked','Aşan masalar','Devrilen masalar')+' '+flips+' / '+tables.length+'   ·   '+
   tr('Repairs on the house','Təmir restoranın hesabına','Tamir bizden')+' $'+damage;
  if(!win)return;
  finale={at:performance.now(),x:R.cam.x,y:R.cam.y,z:R.cam.zoom};
  $('s-hud').style.visibility='hidden';
  const el=document.createElement('button');
  el.className='notr';el.style.cssText='position:fixed;bottom:6%;left:50%;transform:translate(-50%,110px);display:flex;gap:14px;align-items:center;background:#2b1711f5;border:2px solid #eda664;border-radius:18px;color:#fff4dd;padding:12px 20px;font:600 clamp(14px,2vw,21px) sans-serif;z-index:9999;max-width:94vw;width:max-content;text-align:left;cursor:pointer;opacity:0;transition:all '+(reduced?0:.5)+'s';
  const img=new Image();img.src=Art.url('owner_colette');img.style.cssText='width:66px;height:76px;object-fit:cover;border-radius:10px';img.onerror=()=>img.remove();
  const line=document.createElement('span');
  line.innerHTML='<small style="color:#ffbe76;letter-spacing:2px">MADAME COLETTE</small><br>'+tr('Well… at least there are no mice.','Nə isə… heç olmasa, siçan qalmadı.','Neyse… en azından fare kalmadı.')+' &nbsp; ›';
  el.append(img,line);document.body.append(el);
  let done=false;
  const end=()=>{if(done)return;done=true;el.remove();$('s-hud').style.visibility='';finale=null;if(G.state==='end')show.call(UI,true)};
  setTimeout(()=>{if(!done){el.style.transform='translate(-50%,0)';el.style.opacity='1';el.onclick=end}},reduced?50:1450);
  setTimeout(end,4200);
 }
 let show;
 function install(){
  SRC_N.chaos=tr('RESTAURANT DAMAGE','DAĞINTI','HASAR');
  bar=document.createElement('div');bar.className='bar notr';bar.style.cssText='min-height:11px;pointer-events:none';
  bar.innerHTML='<i style="background:linear-gradient(90deg,#db4224,#ffa326)"></i><span style="letter-spacing:.06em"></span>';
  document.querySelector('.bars').append(bar);
  receipt=document.createElement('div');receipt.className='notr';receipt.style.cssText='color:#ffcb8c;font:600 13px/1.4 sans-serif;text-align:center;margin:5px auto';
  document.querySelector('.e-stats').after(receipt);
  const served=Hype.served;
  Hype.served=function(table){
   const q=tables.find(a=>a.t===table);
   if(q){q.served=G.t;q.meal=table.order?.dish;q.missed=0;china(.032)}
   return served.apply(this,arguments);
  };
  const missed=People.missed;
  People.missed=function(table){
   const q=tables.find(a=>a.t===table);
   if(q)q.missed=G.t+3;
   return missed.apply(this,arguments);
  };
  const theme=A.setTheme;A.setTheme=function(){const r=theme.apply(this,arguments);reset();return r};
  const step=G.step;G.step=function(dt){
   const r=step.apply(this,arguments);if(this.state!=='playing')return r;
   if(breach&&!breach.landed&&G.boss&&G.t-breach.at>=1.05){
    breach.landed=true;$('boss-bar').classList.remove('arrival');
    if(!reduced){FX.shake(.23);FX.burst(G.boss.x,G.boss.y,15,accent[G.boss.bossKey],220,5,.35)}
   }
   if(breach&&G.boss&&G.t-breach.at<1.05){
    const k=1-(1-(G.t-breach.at)/1.05)**2;
    G.boss.x=U.lerp(breach.x,breach.endX,k);G.boss.y=U.lerp(breach.y,breach.endY,k);
   }
   for(const w of G.wheels||[])if(w.t>Sig.CW_WARN){
    const pos=w.hor?{x:w.pos,y:w.lane}:{x:w.lane,y:w.pos};
    for(const q of tables)if(!q.down&&near(q,pos,115))flip(q,false,true,{angle:Math.atan2(w.hor?0:w.dir,w.hor?w.dir:0)});
   }
   update(dt);return r;
  };
  const topple=Sig.topple;Sig.topple=function(w){const r=topple.apply(this,arguments);const q=tables.find(q=>q.t===w.table);if(q)flip(q,false);return r};
  const ai=G.bossAI;G.bossAI=function(b){
   if(breach&&G.t-breach.at<1.05){b.vx=b.vy=0;return}
   return ai.apply(this,arguments);
  };
  const spawn=G.spawnBoss;G.spawnBoss=function(){const r=spawn.apply(this,arguments);entrance();return r};
  const kill=G.kill;G.kill=function(e){
   if(e.boss&&!e.dead&&this.state==='playing')knockout={at:performance.now(),time:G.t,b:e};
   const add=!e.dead&&!e.boss&&this.state==='playing';
   const r=kill.apply(this,arguments);if(add&&e.dead)stir(.45);return r;
  };
  const weapons=G.weapons;G.weapons=function(dt){
   const w=this.p.w.bolt;if(hot>0&&w)w.t-=dt*this.p.rateMul*1.4;
   const r=weapons.apply(this,arguments);
   if(hot>0)for(const b of G.pb.live)if(b.kind==='bolt'){
    for(const q of tables)if(!q.spent&&near(q,b,65)){flip(q,true,false,{angle:Math.atan2(b.vy,b.vx)});break}
    for(const o of ovens)if(!o.spent&&near(o,b,160))igniteOven(o);
   }
   return r;
  };
  const dmg=G.damage;G.damage=function(e,amount){
   if(hot>0&&this.src==='bolt'&&!e.dead)Depth.status(e,'burn',amount);
   return dmg.apply(this,arguments);
  };
  const furniture=A.drawFurniture;A.drawFurniture=function(c,v,t){
   if(!tables.length||!['playing','draft','paused','end'].includes(G.state))return furniture.apply(this,arguments);
   Rooms.backdrop(c,v,t,tables);
   const original=this.tables;this.tables=tables.filter(q=>!q.down).map(q=>q.t);
   const shaking=[];
   if(!reduced)for(const q of tables)if(!q.down&&q.strain>0){
    shaking.push(q);q.t.x+=Math.sin(t*45)*q.strain*6;q.t.y+=Math.cos(t*36)*q.strain*3
   }
   try{furniture.apply(this,arguments)}finally{
    for(const q of shaking){q.t.x=q.x;q.t.y=q.y}
    this.tables=original
   }
   draw(c,v,t);
  };
  const render=G.render;G.render=function(dt){
   if(finale){
    const k=reduced?1:Math.min(1,(performance.now()-finale.at)/1700),f=k*k*(3-2*k);
    const z=Math.min(R.W,R.H)/(3180*R.cam.z);
    R.cam.x=finale.x*(1-f);R.cam.y=finale.y*(1-f);
    R.cam.zoom=R.cam.zoomTarget=U.lerp(finale.z,z,f);
    R.begin(dt);R.world();R.grid(G.t+k);
    Chars.draw(R.x,G.p,G.t+k);R.screen();return;
   }
   const r=render.apply(this,arguments);
   if(knockout)defeat(knockout);
   if(hot>0&&G.state==='playing'){
    R.screen();const c=R.x;c.save();
    const g=c.createRadialGradient(R.W/2,R.H/2,0,R.W/2,R.H/2,Math.hypot(R.W,R.H)/2);
    g.addColorStop(.43,'#ff660000');g.addColorStop(1,'#ce54253c');c.fillStyle=g;c.fillRect(0,0,R.W,R.H);c.restore();
   }return r;
  };
  show=UI.showEnd;UI.showEnd=function(win){finish(win);if(!win)return show.apply(this,arguments)};
 }
 function quiet(c,v){
  if(pressure<.03)return;
  c.save();c.fillStyle='rgba(30,18,24,'+(.26*pressure)+')';
  c.fillRect(v.x0-6,v.y0-6,v.x1-v.x0+12,v.y1-v.y0+12);c.restore()
 }
 return {install,quiet,cover};
})();
