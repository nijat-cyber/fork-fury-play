'use strict';
// ═══════════ ART UI: painted icons, portraits, level cards and screen backdrops in the menus ═══════════
// ArtUI.ico(dataObject) → <img> for any WEAPONS/PASSIVES/EQUIP/RELICS/VIPS/BOSSES/PILOTS/OWNER entry, else its emoji.
const ArtUI={map:new Map(),
build(){const M=this.map,add=(o,n)=>{if(o)M.set(o,n)};
 for(const k in WEAPONS)add(WEAPONS[k],'icon_'+k);for(const k in PASSIVES)add(PASSIVES[k],'icon_'+k);
 for(const k in EQUIP)add(EQUIP[k],k==='traps'?'icon_traps':'equip_'+k);for(const k in RELICS)add(RELICS[k],'relic_'+k);
 for(const k in VIPS)add(VIPS[k],'vip_'+k);for(const k in BOSSES)add(BOSSES[k],'boss_'+k);add(OWNER,'owner_colette');
 for(const k in PILOTS)add(PILOTS[k],'staff_'+(k==='chef'?'marco':k))},
name(o){return this.map.get(o)},
ico(o,cls){const e=o&&(o.icon||o.e)||'';const n=this.map.get(o);return n&&Art.on()?Art.tag(n,cls||'ico',e):e},
img(n,cls,alt){return Art.on()?Art.tag(n,cls||'ico',alt||''):(alt||'')},
dishArt(e){const i=DISHES.indexOf(e);return i<0?null:this.dish(i)},
dish(i){const N=['pasta','pizza','cake','burger','sushi','salad','ramen','pancakes','stew','cupcake'];return N[i%N.length]?'dish_'+N[i%N.length]:null},
// story speaker → portrait (key in WHO, or a [emoji,name] pair matched against bosses / regulars)
face(el,key,w){let n=null;if(key==='you')n=this.map.get(PILOTS[Save.d.pilot]||PILOTS.rosa);else if(key==='col')n='owner_colette';else if(key==='baron')n='boss_baron';else if(VIPS[key])n='vip_'+key;
 else if(w){for(const k in BOSSES)if(BOSSES[k].name===w[1])n='boss_'+k;for(const k in VIPS)if(VIPS[k].n===w[1])n='vip_'+k}
 if(n&&Art.on()){el.innerHTML=Art.tag(n,'face',w[0]);el.classList.add('has-art')}else{el.textContent=w[0];el.classList.remove('has-art')}},
// painted circle portrait on the canvas (VIPs at their table, the owner's visit)
disc(x,o,cx,cy,r){const n=this.map.get(o),i=Art.get(n);if(!i)return false;x.save();x.beginPath();x.arc(cx,cy,r,0,TAU);x.fillStyle='#2a1a12';x.fill();x.clip();
 const k=r*2.3/Math.min(i.naturalWidth,i.naturalHeight);x.drawImage(i,cx-i.naturalWidth*k/2,cy-r*1.05,i.naturalWidth*k,i.naturalHeight*k);x.restore();
 x.strokeStyle='#ffd166';x.lineWidth=3;x.beginPath();x.arc(cx,cy,r,0,TAU);x.stroke();return true},
screens(){if(!Art.on())return;const r=document.documentElement.style,u=n=>'url("'+new URL(Art.url(n),location.href).href+'")';
 r.setProperty('--art-menu',u('menu_bg'));r.setProperty('--art-win',u('end_win'));r.setProperty('--art-lose',u('end_lose'));r.setProperty('--art-title',u('title'));
 document.body.classList.add('painted')},
install(){this.build();this.screens();const bs=UI.bossShow;UI.bossShow=function(name){bs.apply(this,arguments);const el=$('boss-bar');let im=el.querySelector('.boss-face');const k=Object.keys(BOSSES).find(k=>BOSSES[k].name===name);
  if(!im){im=document.createElement('img');im.className='boss-face';im.alt='';el.prepend(im)}if(k&&Art.on()){im.src=Art.url('boss_'+k);im.style.display=''}else im.style.display='none'}}};
