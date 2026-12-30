'use strict';
// ═══════════ I18N: English / Azərbaycan dili / Türkçe ═══════════
// The game is written in English; text is translated where it reaches the screen, so game code stays English:
//  • DOM: a MutationObserver translates text the UI writes. A sentence with inline <b>/<i>/<span> parts is
//    translated as one template ("touch <a>anywhere</a> and drag") so word order can change; plain text nodes
//    one by one. The English original is kept (n.__en / el.__richEn) so switching language re-translates in place.
//  • Canvas: fillText/strokeText/measureText translate their string argument (Map cache, no allocation on hits).
// Lookup (I18N.t): split on " · " / " — " / newlines, strip decoration (emoji, bullets) around the core text,
// numbers → {0},{1}… and lower-case → key in I18N_DICT[lang]; if missing, "LABEL: text" is split in two, then known names (weapons, outfits,
// levels…) → {n0},{n1}… (each translated on its own). Dictionary values are written in sentence case and
// re-cased to match the source (ALL CAPS / Capitalised / lower) with Turkish/Azerbaijani rules (i → İ).
// Dictionaries: js/i18n-az.js, js/i18n-tr.js. Missing keys stay English; set I18N.miss=new Map() to collect them.
const I18N_DICT={};
const I18N_FLAG={
uk:'<svg class="flag" viewBox="0 0 60 30" aria-hidden="true"><clipPath id="fl-uk-t"><path d="M30 15h30v15zv15H0zH0V0zV0h30z"/></clipPath><path d="M0 0h60v30H0z" fill="#012169"/><path d="M0 0l60 30m0-30L0 30" stroke="#fff" stroke-width="6"/><path d="M0 0l60 30m0-30L0 30" clip-path="url(#fl-uk-t)" stroke="#C8102E" stroke-width="4"/><path d="M30 0v30M0 15h60" stroke="#fff" stroke-width="10"/><path d="M30 0v30M0 15h60" stroke="#C8102E" stroke-width="6"/></svg>',
az:'',tr:''};
(()=>{const star=(cx,cy,n,ro,ri,rot)=>{let d='';for(let i=0;i<n*2;i++){const r=i%2?ri:ro,a=rot+i*Math.PI/n;d+=(i?'L':'M')+(cx+r*Math.cos(a)).toFixed(2)+' '+(cy+r*Math.sin(a)).toFixed(2)}return d+'z'};
 I18N_FLAG.az='<svg class="flag" viewBox="0 0 60 30" aria-hidden="true"><path d="M0 0h60v10H0z" fill="#00B5E2"/><path d="M0 10h60v10H0z" fill="#EF3340"/><path d="M0 20h60v10H0z" fill="#509E2F"/><circle cx="28.4" cy="15" r="4.5" fill="#fff"/><circle cx="29.6" cy="15" r="3.75" fill="#EF3340"/><path d="'+star(33.2,15,8,2.15,.95,0)+'" fill="#fff"/></svg>';
 I18N_FLAG.tr='<svg class="flag" viewBox="0 0 30 20" aria-hidden="true"><path d="M0 0h30v20H0z" fill="#E30A17"/><circle cx="10" cy="10" r="5" fill="#fff"/><circle cx="11.25" cy="10" r="4" fill="#E30A17"/><path d="'+star(16.4,10,5,2.5,1,Math.PI)+'" fill="#fff"/></svg>'})();
const I18N={lang:'en',miss:null,cache:new Map(),nameRe:null,
LANGS:[['en','English','uk'],['az','Azərbaycan dili','az'],['tr','Türkçe','tr']],
NUM:/[+−-]?\$?\d+(?:[.,:]\d+)*(?:k(?![a-z])|%)?/g,
SEP:/( · | — |\n)/,
CORE:/^([^A-Za-z0-9+$À-ɏ−-]*)([\s\S]*?)([^A-Za-z0-9!?.,)%$'"…À-ɏ]*)$/,
LET:/[A-Za-zÀ-ɏ]/,
MARK:/\u0001([A-Za-z])\u0002/g,
TAG:/<\/?[a-z]>/gi,
t(s){if(this.lang==='en'||typeof s!=='string'||!/[A-Za-z]/.test(s))return s;let r=this.cache.get(s);if(r!==undefined)return r;
 r=this.tr(s);if(this.cache.size>8000)this.cache.clear();this.cache.set(s,r);if(r!==s)this.cache.set(r,r);return r},
tr(s){if(/<[a-z]>/.test(s))return s.split('\n').map(l=>this.richLine(l)).join('\n');
 if(this.SEP.test(s))return s.split(this.SEP).map(p=>this.SEP.test(p)||!/[A-Za-z]/.test(p)?p:this.tr(p)).join('');
 const m=s.match(this.CORE);if(!m||!m[2])return s;const v=this.look(m[2]);return v==null?s:m[1]+v+m[3]},
// rich line → pieces split (outside markers only) on " · " / " — " and at sentence ends, each translated on its own
richLine(l){return this.splitTop(l,/ · | — /g).map(p=>p.sep?p.s:this.splitTop(p.s,/(?<=[.!?](?:<\/[a-z]>)?)\s+(?=<[a-z]>|[A-Z])/g).map(q=>q.sep?q.s:this.richSeg(q.s)).join('')).join('')},
splitTop(s,re){const r=[];let last=0,m;re.lastIndex=0;while((m=re.exec(s))){if(!m[0].length){re.lastIndex++;continue}const pre=s.slice(0,m.index);
 if((pre.match(/<[a-z]>/gi)||[]).length!==(pre.match(/<\/[a-z]>/gi)||[]).length)continue;r.push({s:s.slice(last,m.index)},{s:m[0],sep:1});last=m.index+m[0].length}r.push({s:s.slice(last)});return r},
// one line/segment of a rich template: markers renumbered from <a> so keys don't depend on position
RCORE:/^([^A-Za-z0-9+$<\u00C0-\u024F\u2212-]*)([\s\S]*?)([^A-Za-z0-9!?.,)%$'"…>\u00C0-\u024F]*)$/,
richSeg(p){if(!/[A-Za-z]/.test(p))return p;if(!/<[a-z]>/.test(p))return this.tr(p);
 const w=p.match(/^(\s*)<([a-z])>([^<]*)<\/\2>(\s*)$/);if(w)return w[1]+'<'+w[2]+'>'+this.t(w[3])+'</'+w[2]+'>'+w[4];
 const map=[],loc=p.replace(/<(\/?)([a-z])>/g,(m,sl,l)=>{let i=map.indexOf(l);if(i<0)i=map.push(l)-1;return'<'+sl+String.fromCharCode(97+i)+'>'});
 const m=loc.match(this.RCORE);if(!m||!m[2])return p;const v=this.look(m[2]);if(v==null)return p;
 return (m[1]+v+m[3]).replace(/<(\/?)([a-z])>/gi,(x,sl,l)=>'<'+sl+(map[l.toLowerCase().charCodeAt(0)-97]||l)+'>')},
// numbers → {i}; returns [key, nums]
nk(c){const nums=[];const k=c.replace(this.NUM,x=>'{'+(nums.push(x)-1)+'}').toLowerCase();return[k,nums]},
// known names → \u0001A\u0002 markers (letters, so the number pass leaves them alone); null if no name or nothing else
names(c){if(this.nameRe===null)this.buildNames();if(!this.nameRe)return null;const names=[];
 const x=c.replace(this.nameRe,m=>{names.push(m);return'\u0001'+String.fromCharCode(65+names.length-1)+'\u0002'});
 if(!names.length||!x.replace(this.MARK,'').replace(this.TAG,'').replace(/[^A-Za-zÀ-ɏ]/g,''))return null;return[x,names]},
look(c){const D=I18N_DICT[this.lang];if(!D)return null;let[k,nums]=this.nk(c),tp=D[k],names=null;
 if(tp==null){const cm=c.match(/^([^:<>\n]{2,40}): ([\s\S]+)$/);if(cm)return this.t(cm[1])+': '+this.t(cm[2]);
  const n=this.names(c);if(!n){if(this.miss)this.miss.set(k,c);return null}names=n[1];[k,nums]=this.nk(n[0]);
  k=k.replace(this.MARK,(_,l)=>'{n'+(l.toLowerCase().charCodeAt(0)-97)+'}');tp=D[k];
  if(tp==null){if(this.miss){this.miss.set(k,c);names.forEach(x=>this.t(x))}return null}}
 tp=this.casing(c,tp);return tp.replace(/\{(n?)(\d+)\}/gi,(_,n,i)=>n?this.t(names[+i]):nums[+i])},
casing(src,tp){const s=src.replace(this.TAG,''),L=s.replace(/[^A-Za-zÀ-ɏ]/g,'');if(!L)return tp;const loc=this.lang;
 if(L.length>1&&L===L.toUpperCase())return tp.replace(/\{n?\d+\}|<\/?[a-z]>|[^{<]+|[{<]/gi,p=>/^(\{n?\d+\}|<\/?[a-z]>)$/i.test(p)?p:p.toLocaleUpperCase(loc));
 const f=s.match(this.LET)[0];let i=-1;for(let j=0,d=0;j<tp.length;j++){const ch=tp[j];if(ch==='{'||ch==='<')d++;else if(ch==='}'||ch==='>')d--;else if(!d&&this.LET.test(ch)){i=j;break}}
 if(i<0)return tp;const ch=f===f.toUpperCase()?tp[i].toLocaleUpperCase(loc):tp[i].toLocaleLowerCase(loc);return tp.slice(0,i)+ch+tp.slice(i+1)},
buildNames(){const N=new Set(),add=v=>{if(typeof v==='string'&&v.replace(/[^A-Za-z]/g,'').length>=4)N.add(v.trim())},each=(O,f)=>{if(O)for(const k in O)f(O[k])};
 try{each(WEAPONS,o=>add(o.name));each(PASSIVES,o=>add(o.name));each(META,o=>add(o.name));each(EQUIP,o=>add(o.name));each(RELICS,o=>add(o.n));each(VIPS,o=>add(o.n));
  each(OUTFITS,o=>add(o.name));each(PILOTS,o=>add(o.name));each(BOSSES,o=>add(o.name));each(MODS,o=>add(o.n));each(EVENTS,o=>add(o.n));each(AFFIX,o=>add(o.n));
  each(TECHS,a=>a.forEach(o=>add(o.n)));LEVELS.forEach(o=>add(o.n));add(OWNER.n)}catch(e){}
 const a=[...N].sort((x,y)=>y.length-x.length).map(s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&'));
 this.nameRe=a.length?new RegExp('(?<![A-Za-z\\u00C0-\\u024F])(?:'+a.join('|')+')(?![A-Za-z\\u00C0-\\u024F])','gi'):false},
// ─── DOM ───
INL:/^(B|I|EM|STRONG|SPAN|U|SMALL|A|BR)$/,
skip(el){return !el||el.closest&&el.closest('.notr,script,style')},
// element whose children are text + simple inline elements (each holding only text) → one template
richOk(el){if(!el||el.nodeType!==1||!el.firstChild||el.__richBusy)return false;let inl=0,txt=0;for(let c=el.firstChild;c;c=c.nextSibling){if(c.nodeType===3){if(/[A-Za-z]{2}/.test(c.nodeValue))txt++}
 else if(c.nodeType===1){if(!this.INL.test(c.tagName)||c.firstElementChild||c.classList.contains('notr'))return false;if(c.tagName!=='BR')inl++}else return false}return inl>0&&txt>0},
rich(el){if(el.__richOut===el.innerHTML&&el.__richLang===this.lang)return;const en=el.__richEn!=null&&el.__richOut===el.innerHTML?el.__richEn:el.innerHTML;el.__richEn=en;
 const kids=[];let tpl='';for(let c=el.firstChild;c;c=c.nextSibling){if(c.nodeType===3)tpl+=c.nodeValue;else if(c.tagName==='BR')tpl+='\n';else{const L=String.fromCharCode(97+kids.length);tpl+='<'+L+'>'+c.textContent+'</'+L+'>';kids.push(c)}}
 const out=this.t(tpl);if(out!==tpl){el.__richBusy=1;const frag=document.createDocumentFragment();
  out.split(/(<[a-z]>[\s\S]*?<\/[a-z]>|\n)/i).forEach(p=>{if(!p)return;const m=p.match(/^<([a-z])>([\s\S]*)<\/[a-z]>$/i),ki=m?m[1].toLowerCase().charCodeAt(0)-97:-1;
   if(m&&kids[ki]){const k=kids[ki].cloneNode(false);k.textContent=m[2];frag.appendChild(k)}else if(p==='\n')frag.appendChild(document.createElement('br'));else frag.appendChild(document.createTextNode(p))});
  el.textContent='';el.appendChild(frag);el.__richBusy=0}
 el.__richOut=el.innerHTML;el.__richLang=this.lang},
node(n){const v=n.nodeValue;if(n.__tr===v)return;const p=n.parentElement;if(this.skip(p))return;if(this.richOk(p)){this.rich(p);return}
 const t=this.t(v);n.__en=v;n.__tr=t;if(t!==v)n.nodeValue=t},
attr(el){if(this.skip(el))return;for(const a of['title','placeholder','aria-label']){const v=el.getAttribute(a);if(!v)continue;el.__ea=el.__ea||{};if(el.__ea['_'+a]===v)continue;
 el.__ea[a]=v;const t=this.t(v);el.__ea['_'+a]=t;if(t!==v)el.setAttribute(a,t)}},
walk(n){if(n.nodeType===3)this.node(n);else if(n.nodeType===1){if(n.hasAttributes())this.attr(n);if(!this.skip(n)&&this.richOk(n)){this.rich(n);return}for(let c=n.firstChild;c;c=c.nextSibling)this.walk(c)}},
retranslate(n){if(n.nodeType===1&&n.__richEn!=null&&n.__richOut===n.innerHTML){n.__richBusy=1;n.innerHTML=n.__richEn;n.__richBusy=0;n.__richOut=null;n.__richEn=null;this.walk(n);return}
 if(n.nodeType===3){if(n.__en!=null){n.nodeValue=n.__en;n.__tr=undefined}this.node(n)}
 else if(n.nodeType===1){if(n.__ea)for(const a in n.__ea)if(a[0]!=='_'){n.setAttribute(a,n.__ea[a]);delete n.__ea['_'+a]}
  if(n.hasAttributes())this.attr(n);if(!this.skip(n)&&this.richOk(n)){this.rich(n);return}for(let c=n.firstChild;c;c=c.nextSibling)this.retranslate(c)}},
set(l){if(!I18N_DICT[l]&&l!=='en')l='en';this.lang=l;this.cache.clear();document.documentElement.lang=l;
 if(document.body)this.retranslate(document.body);if(typeof Save!=='undefined'&&Save.d){Save.d.set.lang=l;Save.flush()}},
guess(){const n=(navigator.language||'').toLowerCase();return n.startsWith('az')?'az':n.startsWith('tr')?'tr':'en'},
install(){const P=CanvasRenderingContext2D.prototype;for(const f of['fillText','strokeText','measureText'])(o=>{P[f]=function(t){if(I18N.lang!=='en'&&typeof t==='string'){const a=arguments;a[0]=I18N.t(t);return o.apply(this,a)}return o.apply(this,arguments)}})(P[f]);
 new MutationObserver(ms=>{if(this.lang==='en')return;for(const m of ms){const t=m.target;if(m.type==='characterData')this.node(t);else if(m.type==='attributes')this.attr(t);
  else if(!t.__richBusy){if(!this.skip(t)&&this.richOk(t))this.rich(t);else for(const n of m.addedNodes)this.walk(n)}}})
  .observe(document.body,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['title','placeholder','aria-label']});
 document.getElementById('quick-lang').onclick=()=>this.picker();
 const l=Save.d&&Save.d.set.lang;if(l)this.set(l);else this.picker()},
// ─── language choice: first-launch picker + settings row ───
buttons(cls){return this.LANGS.map(([k,n,f])=>'<button class="btn lang-b '+(cls||'')+(k===this.lang?' on':'')+'" data-lang="'+k+'">'+I18N_FLAG[f]+'<span>'+n+'</span></button>').join('')},
picker(){const el=document.createElement('section');el.id='s-lang';el.className='screen overlay show notr';
 el.innerHTML='<div class="panel lang-p"><div class="lang-h">Choose your language</div><div class="lang-s">Dilinizi seçin · Dil seçin</div><div class="lang-list">'+this.buttons()+'</div></div>';
 document.body.appendChild(el);el.querySelectorAll('.lang-b').forEach(b=>b.classList.toggle('on',b.dataset.lang===(Save.d.set.lang||this.guess())));
 el.querySelectorAll('.lang-b').forEach(b=>b.onclick=()=>{if(typeof AudioSys!=='undefined'){AudioSys.unlock();AudioSys.play('ui')}this.set(b.dataset.lang);el.remove();this.row();if(Game.state==='menu')UI.showMenu()})},
row(){const pane=document.getElementById('t-settings');if(!pane)return;let r=document.getElementById('set-lang');
 if(!r){r=document.createElement('div');r.id='set-lang';r.className='set-lang';pane.prepend(r)}
 r.innerHTML='<div class="sec-h">LANGUAGE</div><div class="lang-list row notr">'+this.buttons('sm')+'</div>';
 r.querySelectorAll('.lang-b').forEach(b=>b.onclick=()=>{AudioSys.play('ui');this.set(b.dataset.lang);this.row();if(Game.state!=='playing'&&Game.state!=='paused')UI.showMenu()})}};
