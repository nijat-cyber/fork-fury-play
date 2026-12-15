'use strict';
// ═══════════ STORY: comic scenes between levels, regulars' stories, guided first shift ═══════════
const WHO={col:['👩‍💼','MADAME COLETTE'],you:['🙋‍♀️','YOU'],baron:['🧀','THE CHEESE BARON'],timmy:['👦','LITTLE TIMMY'],duke:['👮','OFFICER DUKE']};
const bossW=k=>['🐀',BOSSES[k].name];
const STORY={
1:{intro:[['col','Welcome to Le Petit Bistro, chérie! First day, no pressure.'],['col','...except the mice. Every night they raid my kitchen.'],['you','Mice? I have a tray and a LOT of forks.'],['col','That\'s the spirit! Serve the customers, protect the cheese.']],
 outro:[[bossW('squeaks'),'You haven\'t seen the last of us! The Baron will hear of this!'],['you','The... Baron?'],['col','Never mind that. My cousin\'s diner needs help. Pack your forks!']]},
2:{intro:[['col','Cherry Diner! Best milkshakes in town, and the WORST rat problem.'],[bossW('profiterole'),'Zis pastry chef does not lose to a waitress!']],
 outro:[['timmy','WOW! You forked a pastry chef!'],['col','The mice are organized, chérie. Somebody is giving them orders.']]},
3:{intro:[['col','Sakura Sushi Bar. Quiet, elegant... and overrun with nibblers.'],['col','Little ones that eat orders right off the table. Don\'t let them!']],
 outro:[[bossW('ratsu'),'The Baron... pays well... in brie...'],['you','So there IS a Cheese Baron.'],['duke','I\'ve been tracking him for years. Watch the greasy ones next.']]},
4:{intro:[['duke','The Smoky Grill is his supply depot. Greasers everywhere.'],['col','Greasy floors, greasy mice. Bring a mop, chérie.']],
 outro:[[bossW('gnaw'),'You\'re too hot to handle...'],['col','Halfway there! Buy more equipment — the next places are rough.']]},
5:{intro:[['col','Pizzeria Topolino. Don Formaggio runs this place with his pack leaders.'],['duke','The golden ones rally the others. Take them out first.']],
 outro:[[bossW('formaggio'),'This isn\'t over! The Baron has a palace!'],['you','Of course he does.']]},
6:{intro:[['col','Le Grand Palais. The fanciest restaurant in the city.'],[bossW('creme'),'Waitresses use ze service entrance, darling.']],
 outro:[['col','Magnifique! Only two places left — and they only open at night.']]},
7:{intro:[['duke','The Midnight Diner. The Baron\'s mice don\'t sleep. Neither do we.'],[bossW('nibbles'),'You can\'t fork what you can\'t see...']],
 outro:[[bossW('nibbles'),'The Baron is... hosting a feast... tomorrow...'],['col','Then we crash it. Together.']]},
8:{intro:[['baron','So. The famous waitress. You\'ve ruined EVERYTHING.'],['baron','Every crumb in this town belongs to ME!'],['you','Table for one? Right this way.']],
 outro:[['baron','My cheese... my beautiful cheese...'],['col','You did it! Every restaurant in town is safe!'],['col','I\'m making you head waitress. Forever. With a raise!'],['you','Now try the HARD shifts. The mice are still out there...']]}};

const Story={q:null,cb:null,
el(){let s=$('s-story');if(s)return s;s=document.createElement('section');s.id='s-story';s.className='screen overlay story';s.innerHTML='<div class="st-box"><div class="st-face" id="st-face"></div><div class="st-txt"><div class="st-who" id="st-who"></div><div class="st-line" id="st-line"></div></div><div class="st-row"><button class="btn btn-ghost sm" id="st-skip">SKIP</button><button class="btn btn-gold sm" id="st-next">NEXT ▸</button></div></div>';document.body.appendChild(s);
 $('st-next').onclick=e=>{e.stopPropagation();this.next()};$('st-skip').onclick=e=>{e.stopPropagation();this.q=[];this.next()};s.onclick=()=>this.next();return s},
play(lines,cb){if(!lines||!lines.length||Save.d.set.story===0){cb&&cb();return}this.q=lines.slice();this.cb=cb;this.el().classList.add('show');this.next()},
next(){const l=this.q&&this.q.shift();if(!l){const s=$('s-story');if(s)s.classList.remove('show');const c=this.cb;this.cb=null;c&&c();return}
 const w=Array.isArray(l[0])?l[0]:WHO[l[0]];ArtUI.face($('st-face'),l[0],w);$('st-who').textContent=w[1];$('st-line').textContent=l[1];const b=$('st-face');b.classList.remove('pop');void b.offsetWidth;b.classList.add('pop');AudioSys.play('ui')},
install(){
 const st=Game.start;Game.start=function(o){o=o||{};if(o.mode==='level'&&!o.hard&&!o._s&&!Save.d.seen[o.lv]&&STORY[o.lv]){const self=this;Story.play(STORY[o.lv].intro,()=>{Save.d.seen[o.lv]=1;Save.flush();st.call(self,Object.assign({},o,{_s:1}))});return}return st.call(this,o)};
 const se=UI.showEnd;UI.showEnd=function(win){const G=Game;if(win&&G.L&&G.firstClear&&!G.hard&&STORY[G.lvIdx]){Story.play(STORY[G.lvIdx].outro,()=>{se.call(UI,win);Story.endExtra(win)});return}se.call(UI,win);Story.endExtra(win)};
 const es=People.endShift;People.endShift=function(win){es.call(People,win);Story.vipEnd()};
 const sv=People.served;People.served=function(t){if(t.order&&t.order.vip)Story.vs[t.order.vip]=(Story.vs[t.order.vip]||0)+1;sv.call(People,t)};
 const ow=UI.owner;UI.owner=function(){ow.call(UI);Story.vipUI()};
 const st2=Game.start;Game.start=function(o){Story.vs={};return st2.call(this,o)}},
// ── end screen extras: hard mode, night shift board, regulars' chapters ──
endExtra(win){const G=Game;let el=$('e-extra');if(!el){el=document.createElement('div');el.id='e-extra';el.className='e-extra';$('e-stars').after(el)}const h=[];
 if(G.hard&&win)h.push('<b style="color:#e63946">🔥 HARD CLEAR'+(G.goldNew?' · GOLD ★ EARNED':'')+'</b> +50% tips');if(G.goldOutfit){h.push('👗 NEW OUTFIT: <b>'+OUTFITS[G.goldOutfit].name+'</b>');G.goldOutfit=null}
 if(G.mode==='endless'&&G.boardRank)h.push('🌙 NIGHT SHIFT BOARD: <b>#'+G.boardRank+'</b>'+(G.boardRank===1?' — NEW RECORD!':''));
 if(G.daily){const M=MODS[G.mod];h.push('🎲 '+M.n+' · today\'s best <b>'+U.time(Save.d.dayRec.t)+'</b>')}
 for(const s of this.done||[])h.push('💖 '+s);this.done=[];el.innerHTML=h.join('<br>');el.style.display=h.length?'':'none'},
// ── regulars' stories: unlock at 10 hearts, 3 chapters each, final reward = outfit + recipe (+4% order tips) ──
vs:{},done:[],
recipes(){let n=0;for(const k in VSTORY)if(((Save.d.vq||{})[k]||{}).c>=3)n++;return n},
vipEnd(){const G=Game,d=Save.d,S={vip:0,orders:G.delivered,kills:G.kills,thieves:G.thiefKills,boss:G.bossKills,clean:People.cleaned,frenzy:G.frenzies,gradeA:People.grade==='A'?1:0,combo:G.bestCombo,tips:G.earned};this.done=[];
 for(const k in VSTORY){if(vipH(k)<10)continue;const q=d.vq[k]=d.vq[k]||{c:0,n:0};if(q.c>=3)continue;const [ty,need,,fin]=VSTORY[k].ch[q.c];const v=ty==='vip'?(this.vs[k]||0):S[ty];q.n=ty==='combo'||ty==='gradeA'?Math.max(q.n,v):q.n+v;
  if(q.n>=need){q.c++;q.n=0;const V=VIPS[k];let r=V.e+' '+V.n+': '+fin;if(q.c>=3){d.outfits[VSTORY[k].o]=1;r+=' — <b>'+OUTFITS[VSTORY[k].o].name+'</b> outfit + secret recipe (+4% tips)!'}else{const $$=150*q.c;d.shards+=$$;r+=' <b>+$'+$$+'</b>'}this.done.push(r)}}Save.flush()},
vipUI(){const box=$('owner-box'),d=Save.d;let h='<div class="sec-h">REGULARS\' STORIES <span style="opacity:.6">· reach ♥10 to start</span></div><div class="vq-list">';
 for(const k in VSTORY){const V=VIPS[k],q=d.vq[k]||{c:0,n:0},S=VSTORY[k],open=vipH(k)>=10;h+='<div class="vq'+(open?'':' lock')+(q.c>=3?' done':'')+'"><span class="vq-e">'+ArtUI.ico(V,'face')+'</span><div><b>'+V.n+'</b> · CHAPTER '+Math.min(3,q.c+(q.c<3?1:0))+'/3<br>';
  if(!open)h+='<i>Locked — ♥ '+vipH(k)+'/10</i>';else if(q.c>=3)h+='<i>Story complete ✓ outfit + recipe unlocked</i>';else{const c=S.ch[q.c];h+=c[2]+' <b>('+U.num(q.n)+'/'+U.num(c[1])+')</b>'}h+='</div></div>'}box.insertAdjacentHTML('beforeend',h+'</div>')}};

// chapter: [stat, amount, goal text, completion line]; stats are per shift and add up (combo/gradeA take the best)
const VSTORY={
bellini:{o:'nonna',ch:[['vip',2,'Nonna wants to see if you respect a good meal. Serve her 2 more times.','"Brava! You walk like a real cameriera."'],['orders',15,'Nonna is teaching you her secret sauce. Serve 15 orders to practice.','"Taste... perfetto!"'],['thieves',10,'Mice stole Nonna\'s recipe book! Catch 10 cheese thieves.','"My book! You are family now, cara."']]},
timmy:{o:'sundae',ch:[['vip',2,'Timmy wants to be a waiter someday. Serve him 2 more ice creams.','"I\'m gonna be just like you!"'],['kills',300,'Timmy is counting mice from his booth. Catch 300!','"THREE HUNDRED! That\'s a world record!"'],['combo',60,'Show Timmy a ×60 combo.','"Best. Birthday. EVER."']]},
duke:{o:'detective',ch:[['thieves',8,'Duke is on the cheese-heist case. Catch 8 thieves.','"Good work. The trail leads to a Baron..."'],['boss',2,'Duke needs evidence: defeat 2 chef bosses.','"That\'s enough to get a warrant."'],['clean',10,'Secure the scene — clean 10 messes.','"Case closed. You\'d make a fine detective."']]},
pierre:{o:'critic',ch:[['orders',12,'Pierre is writing a review. Serve 12 orders.','"The service... acceptable. Continue."'],['gradeA',1,'Pass a health inspection with grade A.','"Spotless. I am... impressed."'],['vip',3,'Serve Pierre 3 more times for the final tasting.','"FIVE STARS. Front page."']]},
fifi:{o:'dancer',ch:[['frenzy',4,'Fifi wants to see you dance — use Frenzy 4 times.','"Darling, what moves!"'],['kills',400,'Keep the dance floor clear: catch 400 mice.','"Not a whisker in sight!"'],['vip',2,'Serve Fifi 2 more cupcakes for her big show.','"You\'re coming on tour with me!"']]},
moneybags:{o:'tycoon',ch:[['tips',3000,'Moneybags wants to see your hustle. Earn $3,000 in tips.','"Now THAT\'s a return on investment."'],['boss',3,'Defeat 3 chef bosses — he hates competition.','"Hostile takeover complete."'],['vip',2,'Serve him 2 more lobsters to seal the deal.','"Partner! Take this — you earned it."']]}};

Object.assign(OUTFITS,{
ember:{name:'EMBER APRON',cost:0,lock:'1 HARD clear',dress:'#9d0208',acc:'#ffba08',hat:'band',perk:{dmg:.05},perkTxt:'+5% damage'},
gold:{name:'GOLDEN APRON',cost:0,lock:'4 HARD clears',dress:'#b8860b',acc:'#fff3b0',hat:'crown',hair:'#f2c14e',perk:{tips:.12},perkTxt:'+12% tips'},
inferno:{name:'INFERNO CHEF',cost:0,lock:'all 8 HARD clears',dress:'#1b1b1b',acc:'#ff4800',hat:'toque',perk:{dmg:.1},perkTxt:'+10% damage'},
snow:{name:'SNOW QUEEN',cost:0,lock:'🎄 Winter Festival: '+EV_GOAL+' orders',dress:'#a9d6e5',acc:'#ffffff',hat:'crown',hair:'#f8f9fa',perk:{flux:.1},perkTxt:'+10% Fury gain'},
pumpkin:{name:'PUMPKIN SPICE',cost:0,lock:'🎃 Spooky Night: '+EV_GOAL+' orders',dress:'#e36414',acc:'#2b2d42',hat:'witch',perk:{xp:.1},perkTxt:'+10% XP'},
cupid:{name:'CUPID',cost:0,lock:'💘 Valentine\'s Week: '+EV_GOAL+' orders',dress:'#ff8fab',acc:'#ffffff',hat:'flower',perk:{tips:.08},perkTxt:'+8% tips'},
nonna:{name:'NONNA\'S APRON',cost:0,lock:'💖 Nonna Bellini\'s story',dress:'#6a994e',acc:'#f2e8cf',hat:'band',perk:{hp:15},perkTxt:'+15 max HP'},
sundae:{name:'SUNDAE SUIT',cost:0,lock:'💖 Little Timmy\'s story',dress:'#ffc8dd',acc:'#bde0fe',hat:'cap',perk:{spd:.05},perkTxt:'+5% move speed'},
detective:{name:'DETECTIVE',cost:0,lock:'💖 Officer Duke\'s story',dress:'#1d3557',acc:'#a8dadc',hat:'cap',perk:{crit:.05},perkTxt:'+5% crit chance'},
critic:{name:'CRITIC\'S CHOICE',cost:0,lock:'💖 Critic Pierre\'s story',dress:'#2b2d42',acc:'#edf2f4',hat:'band',perk:{xp:.08},perkTxt:'+8% XP'},
dancer:{name:'TANGO',cost:0,lock:'💖 Madame Fifi\'s story',dress:'#c9184a',acc:'#ffd166',hat:'flower',perk:{flux:.1},perkTxt:'+10% Fury gain'},
tycoon:{name:'TYCOON',cost:0,lock:'💖 Mr. Moneybags\' story',dress:'#2d6a4f',acc:'#ffd166',hat:'crown',perk:{tips:.1},perkTxt:'+10% tips'}});

// ── guided first shift (level 1, first time) ──
const Tut={on:false,i:0,t:0,
steps:[
{x:()=>'👋 Welcome! '+(Input.touch?'Put your thumb down anywhere and drag':'Move with WASD or the arrow keys')+' to walk around.',ok:(G,T)=>T.moved>450},
{x:()=>'🍴 You throw forks at the nearest mouse automatically. Catch 8 mice!',in:(G,T)=>{T.k0=G.kills},ok:(G,T)=>G.kills-T.k0>=8},
{x:()=>'🔔 A customer is ordering! The kitchen cooks it first — when the bell rings, run to the COUNTER at the top to pick it up.',in:G=>{G.orderT=0},ok:G=>!!G.p.carry||G.delivered>0},
{x:()=>'🍝 Follow the arrow to the table with the bubble and deliver it for tips + healing!',ok:G=>G.delivered>0,back:G=>!G.p.carry&&!G.delivered?2:-1},
{x:()=>'💨 '+(Input.touch?(Controls.mode()==='buttons'?'Tap DASH':'Flick your thumb fast (or double-tap)'):'Press SPACE')+' to dash through mice and dodge.',ok:G=>G.p.dashT>0,max:12},
{x:()=>'🧀 Masked cheese thieves raid the kitchen! Catch them before the KITCHEN bar empties.',in:()=>{Director.thiefT=0},ok:G=>G.thiefKills>0,max:22},
{x:()=>'⭐ Level up → pick a card. Survive until the chef boss shows up, then fork him! Good luck!',ok:()=>false,max:8}],
el(){let c=$('coach');if(!c){c=document.createElement('div');c.id='coach';c.className='coach';c.innerHTML='<b id="co-n"></b><span id="co-t"></span><button id="co-skip" class="btn btn-ghost sm">SKIP</button>';$('s-hud').appendChild(c);$('co-skip').onclick=()=>this.finish(true)}return c},
start(){const G=Game;this.on=false;const c=$('coach');if(c)c.classList.remove('on');if(Save.d.tut||G.mode!=='level'||G.lvIdx!==1)return;this.on=true;this.moved=0;this.lx=G.p.x;this.ly=G.p.y;G.diff.rate*=.55;G.diff.thief*=.4;Director.thiefT=60;this.go(0)},
go(i){this.i=i;this.t=0;const s=this.steps[i];s.in&&s.in(Game,this);const c=this.el();$('co-n').textContent='TIP '+(i+1)+'/'+this.steps.length;$('co-t').textContent=s.x();c.classList.remove('on');void c.offsetWidth;c.classList.add('on');AudioSys.play('card')},
update(dt){if(!this.on)return;const G=Game,p=G.p,s=this.steps[this.i];this.moved+=Math.hypot(p.x-this.lx,p.y-this.ly);this.lx=p.x;this.ly=p.y;this.t+=dt;
 if(s.back){const b=s.back(G);if(b>=0){this.go(b);return}}if(s.ok(G,this)||(s.max&&this.t>s.max)){if(s.ok(G,this))FX.text(p.x,p.y-60,'NICE!','#2a9d8f',22);if(this.i+1<this.steps.length)this.go(this.i+1);else this.finish()}},
finish(skip){this.on=false;Save.d.tut=1;Save.flush();const c=$('coach');if(c)c.classList.remove('on');const G=Game;if(G.L){G.diff=Object.assign({},G.L.diff)}if(!skip)UI.toast('🎓 TRAINING COMPLETE — YOU\'RE A NATURAL!')}};
