'use strict';
// ═══════════ ART: painted image loader ═══════════
// Art.get(name) → loaded <img> or null (callers fall back to the vector drawing while it loads / if it is missing).
// Art.url(name) → src for <img>/CSS. In the single-file bundle, tools/bundle.js inlines every image as ARTDATA.
// set.art===0 (settings) turns the painted art off and restores the original vector look.
const Art={im:{},bad:{},
on(){return !(Save.d&&Save.d.set&&Save.d.set.art===0)},
url(n){return (typeof ARTDATA!=='undefined'&&ARTDATA[n])||'assets/art/'+n+'.webp'},
get(n){if(!n||!this.on()||this.bad[n])return null;let i=this.im[n];
 if(!i){i=this.im[n]=new Image();i.decoding='async';i.onerror=()=>{this.bad[n]=1};i.src=this.url(n)}
 return i.complete&&i.naturalWidth?i:null},
preload(list){for(const n of list)this.get(n)},
// draw an image centred at (cx,cy), fitting the longer side to `size`
fit(x,n,cx,cy,size,rot){const i=this.get(n);if(!i)return false;const k=size/Math.max(i.naturalWidth,i.naturalHeight),w=i.naturalWidth*k,h=i.naturalHeight*k;
 if(rot){x.save();x.translate(cx,cy);x.rotate(rot);x.drawImage(i,-w/2,-h/2,w,h);x.restore()}else x.drawImage(i,cx-w/2,cy-h/2,w,h);return true},
// <img> HTML for UI (falls back to the emoji/text if the file fails)
tag(n,cls,alt){return '<img class="art '+(cls||'')+'" src="'+this.url(n)+'" alt="'+(alt||'')+'" draggable="false" onerror="this.replaceWith(document.createTextNode(this.alt))">'}};
