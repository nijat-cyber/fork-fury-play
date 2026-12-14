'use strict';
// SFX: plays real pre-rendered sound files (SFXDATA [b64 mp3, volume, pitch variance]; combat set in sfxcombat.js) through AudioSys's mixer, so master volume,
// mute and the compressor still apply. Names not in SFXDATA stay synthesized.
// Until a file has decoded, the synth version plays instead, so nothing is ever silent.
const SFX={buf:{},started:false,last:Object.create(null),
decode(){const c=AudioSys.ctx;if(this.started||!c)return;this.started=true;
 for(const k in SFXDATA){try{const s=atob(SFXDATA[k][0]),a=new Uint8Array(s.length);for(let i=0;i<s.length;i++)a[i]=s.charCodeAt(i);
  const pr=c.decodeAudioData(a.buffer,b=>{this.buf[k]=b},()=>{});if(pr&&pr.catch)pr.catch(()=>{})}catch(e){}}},
play(n,p){const b=this.buf[n],c=AudioSys.ctx;if(!b||!c||!AudioSys.master)return false;const now=performance.now();
 if(now-(this.last[n]||0)<45)return true;this.last[n]=now;
 const s=c.createBufferSource(),g=c.createGain();s.buffer=b;const va=SFXDATA[n][2]!=null?SFXDATA[n][2]:.03;s.playbackRate.value=1-va+Math.random()*va*2;
 g.gain.value=SFXDATA[n][1]*1.6*(typeof p==='number'?p:1);s.connect(g);g.connect(AudioSys.master);s.start();return true},
install(){const pl=AudioSys.play;AudioSys.play=function(n,p){if(!this.ready||this.muted)return pl.apply(this,arguments);
  SFX.decode();if(SFX.play(n,p))return;return pl.apply(this,arguments)};
 // reward moments get their own sounds
 if(typeof Hype!=='undefined'&&Hype.popup){const hp=Hype.popup;Hype.popup=function(){AudioSys.play('achieve');return hp.apply(this,arguments)}}
 if(typeof Hype!=='undefined'&&Hype.served){const hs=Hype.served;Hype.served=function(){AudioSys.play('coin');return hs.apply(this,arguments)}}}};
