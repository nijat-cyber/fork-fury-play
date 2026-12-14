'use strict';
// Poki platform adapter. Loaded right after platform.js; when the game runs as a Poki build
// (window.FF_PLATFORM==='poki', set by `node tools/build-poki.js`) or on a Poki domain, it swaps
// the CrazyGames SDK wrapper for the Poki SDK (https://sdk.poki.com/html5) and applies Poki's rules:
// no splash screen, Poki decides ad timing (no internal ad timer), no ad when quitting to the menu,
// audio muted + held keys cleared during ads, gameplayStart/Stop never fire twice in a row, and arrow/space/
// wheel never scroll the parent page. Everything else (save, menus) keeps using SDK.* unchanged.
const POKI=(typeof window!=='undefined')&&(window.FF_PLATFORM==='poki'||/(^|\.)poki(-gdn)?\.(com|dev|io)$/.test(location.hostname));
if(POKI){
 const sp=document.getElementById('nj-splash');if(sp)sp.remove();          // splash screens are not allowed
 // reward buttons stay gold; the continue buttons shown beside them use the standard green
 const st=document.createElement('style');st.textContent='#btn-next,#btn-again{background:linear-gradient(#63c96f,#2e8c3c)!important;color:#fff!important;border-color:#2a7a36!important}';document.head.appendChild(st);
 addEventListener('keydown',e=>{if([' ','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','PageUp','PageDown'].includes(e.key))e.preventDefault()},{passive:false});
 addEventListener('wheel',e=>e.preventDefault(),{passive:false});
 Object.assign(SDK,{
  plat:'poki',playing:false,inAd:false,
  load(){return new Promise(res=>{if(window.PokiSDK){res(true);return}let done=false;const fin=v=>{if(!done){done=true;res(v)}};const sc=document.createElement('script');sc.src='https://game-cdn.poki.com/scripts/v2/poki-sdk.js';sc.onload=()=>fin(true);sc.onerror=()=>fin(false);document.head.appendChild(sc);setTimeout(()=>fin(false),4000)})},
  async init(){try{if(!(await this.load())||!window.PokiSDK)return false;this.s=window.PokiSDK;
    // both branches start the game: an ad blocker only means no ads/rewards
    await Promise.race([this.s.init().then(()=>{this.ok=true},()=>{this.ok=false;console.warn('[Poki] init failed (ad blocker?)')}),new Promise(r=>setTimeout(r,4000))]);
    return this.ok}catch(e){this.ok=false;return false}},
  _p(fn){if(!this.s)return;try{this.s[fn]()}catch(e){}},
  loadStart(){},loadStop(){this._p('gameLoadingFinished')},
  playStart(){if(this.playing||this.inAd)return;this.playing=true;this._p('gameplayStart')},
  playStop(){if(!this.playing||this.inAd)return;this.playing=false;this._p('gameplayStop')},
  happy(){},
  _adOn(){this.playStop();this.inAd=true;AudioSys.suspend();Input.keys=Object.create(null)},
  _adOff(){this.inAd=false;AudioSys.resume()},
  // commercialBreak only on the way back into gameplay; Poki decides whether an ad really shows
  midgame(done,where){if(where==='menu'||!this.s){done&&done();return}let fin=false;const end=()=>{if(fin)return;fin=true;this._adOff();done&&done()};
   try{this._adOn();this.s.commercialBreak(()=>AudioSys.suspend()).then(end,end)}catch(e){end()}},
  rewarded(onWin,onFail){if(!this.s||!this.ok){onFail&&onFail();return}let fin=false;
   const end=ok=>{if(fin)return;fin=true;this._adOff();(ok?onWin:onFail)&&(ok?onWin:onFail)()};
   try{this._adOn();this.s.rewardedBreak({size:'medium',onStart:()=>AudioSys.suspend()}).then(ok=>end(!!ok),()=>end(false))}catch(e){end(false)}}
 });
}
