'use strict';
// ═══════════ POLISH: per-theme music, haptics, colorblind palette, reduce motion, extra settings, records, hard-mode cards ═══════════
// music style per theme: bpm, bass roots (Hz, 4 bars), lead scale (semitones), lead wave
const MUSIC={
bistro:{bpm:116,root:[65.4,87.3,98,65.4],sc:[0,2,4,7,9,12,14],lead:'triangle'},
diner:{bpm:150,root:[73.4,73.4,98,110],sc:[0,3,5,6,7,10,12],lead:'square'},
sushi:{bpm:108,root:[55,55,61.7,49],sc:[0,1,5,7,8,12,13],lead:'triangle'},
grill:{bpm:128,root:[49,49,55,43.7],sc:[0,3,5,7,10,12,15],lead:'sawtooth'},
pizza:{bpm:142,root:[65.4,98,87.3,98],sc:[0,2,4,5,7,9,12],lead:'square'},
palais:{bpm:102,root:[58.3,77.8,87.3,65.4],sc:[0,2,3,5,7,8,12],lead:'triangle'},
midnight:{bpm:124,root:[55,55,65.4,49],sc:[0,3,5,7,10,12,15],lead:'square'},
baron:{bpm:136,root:[61.7,61.7,69.3,55],sc:[0,1,4,5,7,8,12],lead:'sawtooth'},
winter:{bpm:120,root:[65.4,87.3,98,65.4],sc:[0,4,7,12,16,19,24],lead:'sine'},
halloween:{bpm:112,root:[55,51.9,49,46.2],sc:[0,1,3,6,7,10,12],lead:'triangle'},
valentine:{bpm:110,root:[87.3,73.4,65.4,98],sc:[0,2,4,7,9,12,16],lead:'sine'}};

// Okabe–Ito colorblind-safe swaps for the key gameplay colors
const CB_MAP={'#e63946':'#d55e00','#2a9d8f':'#56b4e9','#ff6b9d':'#cc79a7','#93b46c':'#f0e442'};
const Pal=c=>(Save.d&&Save.d.set.cb&&CB_MAP[c])||c;
const vib=p=>{try{if(Save.d.set.vib&&navigator.vibrate)navigator.vibrate(p)}catch(e){}};

const Polish={
music(){const G=Game,k=EVENTS[G.evt]?G.evt:Restaurant.th&&Object.keys(THEMES).find(t=>THEMES[t]===Restaurant.th);AudioSys.sty=MUSIC[k]||null},
update(){if(Save.d.set.calm)FX.hurt=Math.min(FX.hurt,.2)},
install(){
 const t=FX.text,b=FX.burst,r=FX.ring,sh=FX.shake;FX.text=function(x,y,s,c,...a){return t.call(this,x,y,s,Pal(c),...a)};FX.burst=function(x,y,n,c,...a){return b.call(this,x,y,n,Pal(c),...a)};FX.ring=function(x,y,r0,r1,l,c,w){return r.call(this,x,y,r0,r1,l,Pal(c),w)};FX.shake=function(v){if(!Save.d.set.calm)return sh.call(this,v)};
 const cb=Confetti.burst;Confetti.burst=function(n){return cb.call(this,Save.d.set.calm?Math.min(12,n|0):n)};
 const hp=Game.hurtPlayer;Game.hurtPlayer=function(a){const h=this.p&&this.p.hp;const r=hp.call(this,a);if(this.p&&this.p.hp<h)vib(this.p.hp<=0?[60,40,120]:25);return r};
 const k=Game.kill;Game.kill=function(e){const was=e.dead;k.call(this,e);if(!was&&e.boss)vib([40,30,40,30,90])};
 const od=Game.openDraft;Game.openDraft=function(){vib(15);return od.apply(this,arguments)};
 const sm=UI.showMenu;UI.showMenu=function(){sm.call(UI);Polish.menu()};
 const gl=UI.goals;UI.goals=function(){gl.call(UI);Polish.records()};
 const lv=UI.levels;UI.levels=function(){lv.call(UI);Polish.hardCards()};
 },
apply(){document.body.classList.toggle('cb',!!Save.d.set.cb);document.body.classList.toggle('calm',!!Save.d.set.calm)},
settings(){const s=Save.d.set;for(const [id,key] of[['set-vib','vib'],['set-art','art'],['set-cb','cb'],['set-calm','calm'],['set-story','story'],['set-events','events']]){const el=$(id);if(!el)continue;el.checked=s[key]!==0;el.onchange=()=>{s[key]=el.checked?1:0;Save.flush();this.apply();AudioSys.play('ui');if(key==='vib'&&el.checked)vib(30);if(key==='events')UI.showMenu();if(key==='art')setTimeout(()=>location.reload(),150)}}
 $('btn-tut').onclick=()=>{Save.d.tut=0;Save.d.seen={};Save.flush();UI.toast('TUTORIAL + STORY WILL REPLAY ON LEVEL 1');AudioSys.play('card')};
 $('btn-log').onclick=()=>{const L=Save.d.log,txt=JSON.stringify(L);const done=()=>UI.toast('PLAYTEST LOG COPIED ('+L.length+' SHIFTS)');try{navigator.clipboard.writeText(txt).then(done,()=>prompt('Copy the playtest log:',txt))}catch(e){prompt('Copy the playtest log:',txt)}};this.apply();Controls.settings()},
logSummary(){const L=Save.d.log;if(!L.length)return'No shifts recorded yet.';const lose=L.filter(e=>!e.win),by={};for(const e of lose){const k=e.lv?'L'+e.lv:e.m;by[k]=(by[k]||0)+1}const top=Object.entries(by).sort((a,b)=>b[1]-a[1])[0];
 return L.length+' shifts · '+L.filter(e=>e.win).length+' wins'+(top?' · most losses: '+top[0]+' ('+top[1]+'×, avg '+U.time(lose.filter(e=>(e.lv?'L'+e.lv:e.m)===top[0]).reduce((a,e)=>a+e.t,0)/top[1])+')':'')},
menu(){if(!this._s){this._s=1;this.settings()}const d=Save.d,M=MODS[dailyMod()],ev=EVENTS[Modes.event()],b=d.board[0];
 $('daily-lbl').innerHTML=modIco(dailyMod())+' '+M.n+(d.dayRec&&d.dayRec.d===U.today()?' · best '+U.time(d.dayRec.t):'');$('endless-lbl').textContent=b?'record '+U.time(b.t):'how long can you last?';
 const eb=$('m-event');eb.classList.toggle('has-art',!!(ev&&Art.on()));if(ev)eb.style.setProperty('--evbg','url("'+new URL(Art.url('event_'+Modes.event()),location.href).href+'")');if(ev){const c=d.evs[Modes.event()]||0;eb.innerHTML='<b style="color:'+ev.col+'">'+ev.e+' '+ev.n+'</b> '+ev.d+' · <span>'+(d.outfits[ev.outfit]?'outfit unlocked ✓':'serve '+Math.max(0,EV_GOAL-c)+' more orders for the '+OUTFITS[ev.outfit].name+' outfit')+'</span>';eb.style.display=''}else eb.style.display='none';
 const pl=$('log-sum');if(pl)pl.textContent=this.logSummary()},
records(){const d=Save.d;let h='<div class="rec"><div class="sec-h">🌙 NIGHT SHIFT RECORDS</div>';if(!d.board.length)h+='<div class="rec-e">Play a Night Shift to set a record.</div>';else{h+='<table>'+d.board.slice(0,5).map((e,i)=>'<tr><td>#'+(i+1)+'</td><td><b>'+U.time(e.t)+'</b></td><td>'+U.num(e.k)+' mice</td><td>$'+U.num(e.$)+'</td><td>'+e.d.slice(5)+'</td></tr>').join('')+'</table>'}
 const M=MODS[dailyMod()];h+='<div class="sec-h">🎲 TODAY\'S SPECIAL — '+modIco(dailyMod())+' '+M.n+'</div><div class="rec-e">'+M.d+(d.dayRec&&d.dayRec.d===U.today()?' · your best today: <b>'+U.time(d.dayRec.t)+'</b>':' · not played yet today')+'</div>';
 const g=Object.keys(d.gold).length;h+='<div class="sec-h">🔥 HARD MODE — '+g+'/'+LEVELS.length+' GOLD ★</div><div class="rec-e">Clear a level to unlock its HARD version (on the LEVELS screen). Rewards: +50% tips, gold stars, and outfits at 1, 4 and 8 gold stars.</div></div>';
 $('goal-list').insertAdjacentHTML('afterbegin',h)},
hardCards(){const d=Save.d;[...$('level-grid').children].forEach((c,i)=>{const n=i+1;if(!d.stars[n])return;const b=document.createElement('button');b.className='btn hard-btn sm'+(d.gold[n]?' won':'');b.innerHTML='🔥 HARD'+(d.gold[n]?' <b>★</b>':'')+'<i>'+modIco(HARD_MODS[i])+' '+MODS[HARD_MODS[i]].n+'</i>';b.title=MODS[HARD_MODS[i]].d;b.onclick=e=>{e.stopPropagation();AudioSys.unlock();AudioSys.play('ui');Game.start({mode:'level',lv:n,hard:true})};c.appendChild(b)})}};
