'use strict';
// ═══════════ CONTENT: themes, levels, chef bosses, outfits, goals ═══════════
const THEMES={
bistro:{seed:4242,floor:'wood',wood:['#8a5a3a','#80532f','#946240','#7b4f2f'],rug:'#7d2330',trim:'#d9a441',wall:'#5c2424',wall2:'#7a3535',kit:['#e8e4da','#2f2f33'],cloths:['#c0392b','#2a6f97','#2d6a4f']},
diner:{seed:777,floor:'checker',tiles:['#efe9dc','#b8262f'],rug:'#1f6f78',trim:'#efe9dc',wall:'#1f6f78',wall2:'#2a8f9a',kit:['#d8d8d8','#8d949a'],cloths:['#b8262f','#1f6f78']},
sushi:{seed:31337,floor:'wood',wood:['#c9a27a','#bf9670','#d1ab83','#b88d66'],rug:'#2b2d42',trim:'#e63946',wall:'#3a2222',wall2:'#8c1c1c',kit:['#f4efe6','#c9b79c'],cloths:['#e63946','#2b2d42','#f4a6c0']},
grill:{seed:9001,floor:'wood',wood:['#5a3a26','#4f3220','#63412b','#47301f'],rug:'#3d2b1f',trim:'#e85d2a',wall:'#2b1d14',wall2:'#4a2f1f',kit:['#4a4a50','#1f1f22'],cloths:['#8c2f1c','#3d5a3d','#6b4f2a']},
pizza:{seed:1234,floor:'tile',tiles:['#c56b3d','#7d3f22'],rug:'#2d6a4f',trim:'#f1ece2',wall:'#c9b48e',wall2:'#b39a70',kit:['#f1ece2','#2d6a4f'],cloths:['#c0392b','#2d6a4f']},
palais:{seed:2024,floor:'marble',tiles:['#e9e4dc','#a99f92'],rug:'#5b2a86',trim:'#d9a441',wall:'#3a2350',wall2:'#4c2f69',kit:['#e9e4dc','#7a6a5a'],cloths:['#f1ece2','#d9a441','#5b2a86']},
midnight:{seed:666,floor:'checker',tiles:['#2b2d42','#3d405b'],rug:'#e63946',trim:'#ffd166',wall:'#14141f',wall2:'#22223a',kit:['#3d405b','#22223a'],cloths:['#e63946','#ffd166','#4cc9f0']},
baron:{seed:4040,floor:'wood',wood:['#a0703a','#94652f','#ab7a42','#8a5c2a'],rug:'#d9a441',trim:'#7d2330',wall:'#4a3010',wall2:'#6b4a1a',kit:['#f4e3b5','#c9a24a'],cloths:['#ffd166','#e9c46a','#c0392b']}};

const BOSSES={
squeaks:{name:'SOUS-CHEF SQUEAKS',ai:'cleaver',proj:'cleaver',hp:1500,r:58,spd:72,dmg:22,col:'#b8aea4',xp:120,shards:120,quote:'"Your forks are dull, waitress!"'},
profiterole:{name:'PÂTISSIÈRE PROFITEROLE',ai:'pastry',proj:'puff',hp:1900,r:60,spd:55,dmg:24,col:'#e8b4c8',xp:150,shards:160,quote:'"Zis kitchen needs more... CREAM!"'},
ratsu:{name:'SUSHI MASTER RATSU',ai:'sushi',proj:'plate',hp:2300,r:58,spd:68,dmg:26,col:'#9a9ab2',xp:180,shards:200,quote:'"Fresh plates, coming right at you!"'},
gnaw:{name:'GRILL MASTER GNAW',ai:'grill',proj:'fire',hp:2700,r:70,spd:50,dmg:30,col:'#b07a62',xp:210,shards:240,quote:'"Things are about to get HOT."'},
formaggio:{name:'DON FORMAGGIO',ai:'pizza',proj:'pizza',hp:3100,r:72,spd:50,dmg:32,col:'#c9b28f',xp:240,shards:280,quote:'"Nobody refuses the Don\'s pizza."'},
creme:{name:'MADAME CRÈME',ai:'creme',proj:'puff',hp:3500,r:64,spd:60,dmg:34,col:'#f1e3d3',xp:270,shards:320,quote:'"Bon appétit, ma chérie."'},
nibbles:{name:'NIGHT COOK NIBBLES',ai:'night',proj:'cleaver',hp:3900,r:60,spd:78,dmg:36,col:'#8a8aa8',xp:300,shards:360,quote:'"You can\'t see me in the dark..."'},
baron:{name:'THE CHEESE BARON',ai:'baron',proj:'cheese',hp:5200,r:86,spd:46,dmg:38,col:'#e9c46a',xp:400,shards:600,quote:'"Every crumb in this town belongs to ME!"'}};

const LEVELS=[
{n:'Le Petit Bistro',th:'bistro',dur:100,boss:'squeaks',pool:['grunt','grunt','swarm'],diff:{hp:.8,rate:.72,thief:.6,bdmg:.7}},
{n:'Cherry Diner',th:'diner',dur:115,boss:'profiterole',pool:['grunt','grunt','swarm','spitter'],diff:{hp:.95,rate:.88,thief:.75,bdmg:.85}},
{n:'Sakura Sushi Bar',th:'sushi',dur:125,boss:'ratsu',pool:['grunt','swarm','spitter','split','bomber'],diff:{hp:1.05,rate:.94,thief:.85,bdmg:.92}},
{n:'Smoky Grill House',th:'grill',dur:135,boss:'gnaw',pool:['grunt','swarm','spitter','split','bomber','tank'],diff:{hp:1.55,rate:1.15,thief:1.1}},
{n:'Pizzeria Topolino',th:'pizza',dur:145,boss:'formaggio',pool:['grunt','swarm','spitter','split','bomber','tank','wraith'],diff:{hp:2.45,rate:1.4,thief:1.35}},
{n:'Le Grand Palais',th:'palais',dur:155,boss:'creme',pool:['grunt','swarm','spitter','split','bomber','tank','wraith'],diff:{hp:2.9,rate:1.55,thief:1.5}},
{n:'Midnight Diner',th:'midnight',dur:165,boss:'nibbles',pool:['grunt','grunt','swarm','spitter','split','bomber','tank','wraith','wraith'],diff:{hp:3.4,rate:1.7,thief:1.65}},
{n:"The Cheese Baron's Feast",th:'baron',dur:165,boss:'baron',pool:['grunt','swarm','spitter','split','bomber','bomber','tank','tank','wraith','wraith'],diff:{hp:3.5,rate:1.7,thief:1.8}}];

// warm: seconds the spawn rate ramps up from 35% (and no swarms / ring swarms / thieves early) — gentle start, harder later levels.
[60,45,35,25,20,20,20,20].forEach((w,i)=>LEVELS[i].warm=w);
const LV_REC=[0,0,2000,4500,19500,28000,37000,70000];
const lvRec=i=>Math.round((LV_REC[i]||0)*(1+.3*(Save.d.fr||0))/500)*500;
const upgValue=()=>{let v=0;for(const k in META)for(let r=0;r<metaRank(k);r++)v+=metaCost(k,r);return v+Equip.value()};
const OUTFITS={
classic:{name:'CLASSIC UNIFORM',cost:0,hat:'band',perkTxt:'No perk — a timeless look'},
cherry:{name:'CHERRY DINER',cost:250,dress:'#c1121f',acc:'#ffffff',hat:'cap',perk:{spd:.05},perkTxt:'+5% move speed'},
mint:{name:'MINT CAFÉ',cost:350,dress:'#2a9d8f',acc:'#ffb3c6',hat:'bow',perk:{mag:.15},perkTxt:'+15% tip pickup radius'},
sakura:{name:'SAKURA',cost:500,dress:'#f4a6c0',acc:'#c9184a',hat:'flower',perk:{xp:.08},perkTxt:'+8% XP'},
midnight:{name:'MIDNIGHT',cost:700,dress:'#14213d',acc:'#4cc9f0',hat:'bow',hair:'#1b1b2f',perk:{crit:.05},perkTxt:'+5% crit chance'},
witch:{name:'WITCHY WAITRESS',cost:900,dress:'#3c096c',acc:'#ff9e00',hat:'witch',perk:{flux:.12},perkTxt:'+12% Fury gain'},
santa:{name:'HOLIDAY HELPER',cost:1100,dress:'#d00000',acc:'#ffffff',hat:'santa',perk:{hp:20},perkTxt:'+20 max HP'},
chefw:{name:'HEAD CHEF WHITES',cost:1500,dress:'#f2efe8',acc:'#e63946',hat:'toque',perk:{dmg:.06},perkTxt:'+6% damage'},
royal:{name:'ROYAL GOLD',cost:2000,dress:'#5a189a',acc:'#ffd166',hat:'crown',hair:'#f2c14e',perk:{tips:.15},perkTxt:'+15% tips'}};

const DISHES=['🍝','🍕','🍰','🍔','🍣','🥗','🍜','🥞','🍲','🧁'];

Object.assign(ENEMIES,{thief:{hp:30,spd:118,dmg:10,r:14,xp:3,sh:0,col:'#8d99ae',ai:'steal',score:2}});

Object.assign(WEAPONS,{
plates:{name:'PLATE FRISBEE',icon:'🍽️',color:'#e9ecef',rarity:'RARE',desc:'Hurls dinner plates that slice through mice and fly back to you.',max:8,stats:l=>({cd:1.5-l*.09,dmg:16+l*4.5,count:1+Math.floor(l/3),spd:520,life:1.9})},
pepper:{name:'HOT SAUCE',icon:'🌶️',color:'#e85d2a',rarity:'RARE',desc:'Leaves burning hot-sauce puddles in your footsteps.',max:8,stats:l=>({cd:.55-l*.03,dps:22+l*7,rad:38+l*4,life:2.6+l*.15})},
soup:{name:'SOUP SPLASH',icon:'🍲',color:'#e9c46a',rarity:'CORE',desc:'A scalding splash of soup knocks back everything around you.',max:8,stats:l=>({cd:3.2-l*.2,dmg:22+l*7,rad:150+l*14})},
traps:{name:'MOUSETRAPS',icon:'🪤',color:'#c77a3a',rarity:'EPIC',desc:'Sets snap traps around you. Huge single-target hits.',max:8,stats:l=>({cd:2.6-l*.15,dmg:90+l*30,max:3+l,life:22})}});

// Evolution: max a weapon + own its partner passive → evolution card
const EVO={bolt:['might','SILVER SERVICE'],blades:['swift','SPATULA STORM'],chain:['haste','ELECTRIC MIXER'],mines:['vital','FLOUR TORNADO'],laser:['focus','GOLDEN BAGUETTE'],drones:['magnet','MUFFIN SQUADRON'],plates:['aegis','FINE CHINA'],pepper:['flux','GHOST PEPPER'],soup:['vital',"GRANDMA'S SOUP"],traps:['focus','STEEL JAWS']};

Object.assign(META,{
fortify:{name:'STURDY KITCHEN',desc:'+20 kitchen HP per rank',max:5,base:80,mul:1.6},
dash:{name:'NON-SLIP SHOES',desc:'-8% dash cooldown per rank',max:4,base:120,mul:1.8},
sharp:{name:'POLISHED FORKS',desc:'+3% crit chance per rank',max:4,base:130,mul:1.8},
apron:{name:'THICK APRON',desc:'-4% damage taken per rank',max:4,base:140,mul:1.8},
tray:{name:'SILVER TRAY',desc:'+20% order tips per rank',max:3,base:150,mul:1.9},
choice:{name:'MENU OPTIONS',desc:'See 4 upgrade cards instead of 3',max:1,base:2500,mul:1}});

const _s=k=>(Save.d.st[k]||0),_stars=()=>Object.values(Save.d.stars);
const ACH=[
{id:'first',n:'FIRST SHIFT',d:'Clear Level 1',r:50,p:()=>[Save.d.stars[1]?1:0,1]},
{id:'mice500',n:'MOUSE CATCHER',d:'Catch 500 mice',r:100,p:()=>[Save.d.kills,500]},
{id:'mice5k',n:'EXTERMINATOR',d:'Catch 5,000 mice',r:400,p:()=>[Save.d.kills,5000]},
{id:'serve25',n:'TOP WAITRESS',d:'Serve 25 orders',r:150,p:()=>[_s('deliveries'),25]},
{id:'serve150',n:'EMPLOYEE OF THE MONTH',d:'Serve 150 orders',r:500,p:()=>[_s('deliveries'),150]},
{id:'thief100',n:'THIEF HUNTER',d:'Catch 100 cheese thieves',r:200,p:()=>[_s('thieves'),100]},
{id:'chef3',n:'CHEF SLAYER',d:'Defeat 3 chef bosses',r:200,p:()=>[_s('bosses'),3]},
{id:'chef12',n:'KITCHEN NIGHTMARE',d:'Defeat 12 chef bosses',r:500,p:()=>[_s('bosses'),12]},
{id:'star3',n:'MICHELIN STAR',d:'Get 3 stars on any level',r:150,p:()=>[Math.max(0,..._stars()),3]},
{id:'clear4',n:'FRANCHISE',d:'Clear 4 levels',r:300,p:()=>[_stars().filter(s=>s>0).length,4]},
{id:'clear8',n:'GRAND OPENING',d:'Clear all 8 levels',r:1000,p:()=>[_stars().filter(s=>s>0).length,8]},
{id:'all3',n:'FIVE-STAR RESTAURANT',d:'3 stars on every level',r:2000,p:()=>[_stars().filter(s=>s>=3).length,8]},
{id:'combo100',n:'ON FIRE',d:'Reach a 100 combo',r:150,p:()=>[_s('maxCombo'),100]},
{id:'frenzy50',n:'FRENZY FAN',d:'Use Frenzy 50 times',r:150,p:()=>[_s('frenzies'),50]},
{id:'owl',n:'NIGHT OWL',d:'Last 10 minutes in Endless',r:400,p:()=>[Math.floor(_s('endlessBest')),600]},
{id:'fashion',n:'FASHIONISTA',d:'Own 4 outfits',r:200,p:()=>[Object.keys(Save.d.outfits).length,4]},
{id:'staff',n:'FULL STAFF',d:'Hire every staff member',r:300,p:()=>[Object.keys(Save.d.pilots).length,4]}];
const Goals={check(){const got=[];for(const a of ACH){if(Save.d.ach[a.id])continue;const [c,t]=a.p();if(c>=t){Save.d.ach[a.id]=1;Save.d.shards+=a.r;got.push(a)}}if(got.length){Save.flush();got.forEach((a,i)=>setTimeout(()=>{UI.toast('🏆 '+a.n+'  +$'+a.r);AudioSys.play('level')},1300+i*2300))}return got}};
