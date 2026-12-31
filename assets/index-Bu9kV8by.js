(function(){const t=document.createElement("link").relList;if(t&&t.supports&&t.supports("modulepreload"))return;for(const i of document.querySelectorAll('link[rel="modulepreload"]'))n(i);new MutationObserver(i=>{for(const a of i)if(a.type==="childList")for(const r of a.addedNodes)r.tagName==="LINK"&&r.rel==="modulepreload"&&n(r)}).observe(document,{childList:!0,subtree:!0});function e(i){const a={};return i.integrity&&(a.integrity=i.integrity),i.referrerPolicy&&(a.referrerPolicy=i.referrerPolicy),i.crossOrigin==="use-credentials"?a.credentials="include":i.crossOrigin==="anonymous"?a.credentials="omit":a.credentials="same-origin",a}function n(i){if(i.ep)return;i.ep=!0;const a=e(i);fetch(i.href,a)}})();const de={fadeInSeconds:1.2,nightBedGain:.088,acUnitGain:.036,signHumGain:.022,interiorBleedGain:.016,distantCarGain:.044,breezeGain:.034,distantCarInitialMin:12,distantCarInitialMax:24,distantCarIntervalMin:28,distantCarIntervalMax:58,distantCarDurationMin:4.5,distantCarDurationMax:6.5,breezeInitialMin:9,breezeInitialMax:18,breezeIntervalMin:20,breezeIntervalMax:45,breezeDurationMin:3,breezeDurationMax:5,nightBedCutoffBaseHz:320,nightBedCutoffZoomedHz:245,nightBedLfoHz:.05,nightBedCutoffDepthHz:42,nightBedGainDepth:.011,acBasePan:-.45,signBasePan:-.1,interiorDoorPan:-.08};class $p{engine;started=!1;destroyed=!1;ambientFadeGain=null;cameraBusFilter=null;nightBedFilter=null;nightBedGain=null;acPanner=null;acMasterGain=null;signPanner=null;signGain=null;interiorPanner=null;interiorGain=null;pinkNoiseBuffer=null;continuousSources=[];managedNodes=[];activeOneShotSources=new Set;distantCarTimer=de.distantCarInitialMin+Math.random()*(de.distantCarInitialMax-de.distantCarInitialMin);breezeTimer=de.breezeInitialMin+Math.random()*(de.breezeInitialMax-de.breezeInitialMin);constructor(t){this.engine=t,this.engine.onUnlocked(()=>this.start())}start(){if(this.started||this.destroyed)return;const t=this.engine.getContext(),e=this.engine.getBgmBus();if(!t||!e)return;this.started=!0;const n=t.currentTime;this.cameraBusFilter=this.trackNode(t.createBiquadFilter()),this.cameraBusFilter.type="lowpass",this.cameraBusFilter.frequency.setValueAtTime(2600,n),this.cameraBusFilter.Q.value=.55,this.ambientFadeGain=this.trackNode(t.createGain()),this.ambientFadeGain.gain.setValueAtTime(1e-4,n),this.ambientFadeGain.gain.linearRampToValueAtTime(1,n+de.fadeInSeconds),this.cameraBusFilter.connect(this.ambientFadeGain),this.ambientFadeGain.connect(e);const i=this.createSeamlessPinkBrownBuffer(t,8,.52);this.pinkNoiseBuffer=this.createSeamlessPinkBrownBuffer(t,7,.14),this.buildNightAirBed(t,i,this.cameraBusFilter,n),this.buildOutdoorAcUnit(t,this.pinkNoiseBuffer,this.cameraBusFilter,n),this.buildSignageHum(t,this.cameraBusFilter,n),this.buildInteriorStoreBleed(t,this.pinkNoiseBuffer,this.cameraBusFilter,n)}buildNightAirBed(t,e,n,i){const a=this.trackSource(t.createBufferSource());a.buffer=e,a.loop=!0;const r=this.trackNode(t.createBiquadFilter());r.type="lowpass",r.frequency.setValueAtTime(de.nightBedCutoffBaseHz,i),r.Q.value=.65;const l=this.trackNode(t.createBiquadFilter());l.type="lowpass",l.frequency.setValueAtTime(1050,i),l.Q.value=.5;const o=this.trackNode(t.createGain());o.gain.setValueAtTime(de.nightBedGain,i);const c=this.trackSource(t.createOscillator());c.type="sine",c.frequency.setValueAtTime(de.nightBedLfoHz,i);const h=this.trackNode(t.createGain());h.gain.value=de.nightBedCutoffDepthHz;const d=this.trackNode(t.createGain());d.gain.value=de.nightBedGainDepth,c.connect(h),h.connect(r.frequency),c.connect(d),d.connect(o.gain),a.connect(r),r.connect(l),l.connect(o),o.connect(n),a.start(i),c.start(i),this.nightBedFilter=r,this.nightBedGain=o}buildOutdoorAcUnit(t,e,n,i){const a=this.trackNode(t.createStereoPanner());a.pan.setValueAtTime(de.acBasePan,i);const r=this.trackNode(t.createGain());r.gain.setValueAtTime(de.acUnitGain,i);const l=this.trackNode(t.createBiquadFilter());l.type="lowpass",l.frequency.value=240,l.Q.value=.7;const o=this.trackSource(t.createOscillator());o.type="sine",o.frequency.setValueAtTime(98.2,i);const c=this.trackSource(t.createOscillator());c.type="triangle",c.frequency.setValueAtTime(196.4,i);const h=this.trackNode(t.createGain());h.gain.value=.16;const d=this.trackNode(t.createGain());d.gain.value=.48,o.connect(l),c.connect(h),h.connect(l),l.connect(d),d.connect(r);const f=this.trackSource(t.createBufferSource());f.buffer=e,f.loop=!0;const u=this.trackNode(t.createBiquadFilter());u.type="bandpass",u.frequency.value=232,u.Q.value=3.1;const p=this.trackNode(t.createGain());p.gain.value=.62;const S=this.trackSource(t.createOscillator());S.type="sine",S.frequency.value=.13;const m=this.trackNode(t.createGain());m.gain.value=.08,S.connect(m),m.connect(p.gain),f.connect(u),u.connect(p),p.connect(r),r.connect(a),a.connect(n),o.start(i),c.start(i),f.start(i,1.3),S.start(i),this.acPanner=a,this.acMasterGain=r}buildSignageHum(t,e,n){const i=this.trackNode(t.createStereoPanner());i.pan.setValueAtTime(de.signBasePan,n);const a=this.trackNode(t.createBiquadFilter());a.type="lowpass",a.frequency.value=210,a.Q.value=.65;const r=this.trackNode(t.createGain());r.gain.setValueAtTime(de.signHumGain,n);const l=this.trackSource(t.createOscillator());l.type="sine",l.frequency.setValueAtTime(60,n);const o=this.trackSource(t.createOscillator());o.type="sine",o.frequency.setValueAtTime(120,n);const c=this.trackNode(t.createGain());c.gain.value=.22,l.connect(a),o.connect(c),c.connect(a),a.connect(r),r.connect(i),i.connect(e),l.start(n),o.start(n),this.signPanner=i,this.signGain=r}buildInteriorStoreBleed(t,e,n,i){const a=this.trackNode(t.createStereoPanner());a.pan.setValueAtTime(de.interiorDoorPan,i);const r=this.trackNode(t.createBiquadFilter());r.type="lowpass",r.frequency.value=1050,r.Q.value=.55;const l=this.trackNode(t.createGain());l.gain.setValueAtTime(0,i);const o=this.trackNode(t.createBiquadFilter());o.type="lowpass",o.frequency.value=300,o.Q.value=.6;const c=this.trackSource(t.createOscillator());c.type="sine",c.frequency.setValueAtTime(118.5,i);const h=this.trackSource(t.createOscillator());h.type="triangle",h.frequency.setValueAtTime(237,i);const d=this.trackNode(t.createGain());d.gain.value=.1;const f=this.trackNode(t.createGain());f.gain.value=.14,c.connect(o),h.connect(d),d.connect(o),o.connect(f),f.connect(r);const u=this.trackSource(t.createBufferSource());u.buffer=e,u.loop=!0;const p=this.trackNode(t.createBiquadFilter());p.type="bandpass",p.frequency.value=640,p.Q.value=.75;const S=this.trackNode(t.createGain());S.gain.value=.68,u.connect(p),p.connect(S),S.connect(r),r.connect(l),l.connect(a),a.connect(n),c.start(i),h.start(i),u.start(i,2.7),this.interiorPanner=a,this.interiorGain=l}update(t,e){if(!this.started||this.destroyed)return;const n=this.engine.getContext();if(!n||n.state!=="running")return;const i=typeof e=="number"?{cameraId:"CAM_01_WIDE",cameraX:192,zoom:1,vendingIntensity:e,doorOpenRatio:0}:e,a=n.currentTime,r=Math.max(0,Math.min(1,(i.zoom-1)/1.6));let l=2600,o=de.acBasePan,c=1,h=de.signBasePan,d=de.interiorDoorPan;i.cameraId==="CAM_02_CORNER"?(l=2150,o=-.68,c=.76,h=-.28,d=-.34):i.cameraId==="DRONE"&&(l=3500,o=this.clamp((36-i.cameraX)/180,-.82,.65),c=this.clamp(1.12-Math.abs(i.cameraX-42)/360,.62,1.15),h=this.clamp((162-i.cameraX)/200,-.65,.65),d=this.clamp((138-i.cameraX)/185,-.7,.7));const f=l*(1-r*.14);if(this.cameraBusFilter?.frequency.setTargetAtTime(f,a,.11),this.nightBedGain&&this.nightBedFilter){const u=de.nightBedGain*(1-r*.2),p=de.nightBedCutoffBaseHz+(de.nightBedCutoffZoomedHz-de.nightBedCutoffBaseHz)*r;this.nightBedGain.gain.setTargetAtTime(u,a,.14),this.nightBedFilter.frequency.setTargetAtTime(p,a,.14)}if(this.acPanner&&this.acMasterGain&&(this.acPanner.pan.setTargetAtTime(o,a,.12),this.acMasterGain.gain.setTargetAtTime(de.acUnitGain*c,a,.14)),this.signGain&&this.signPanner){const u=.82+.18*Math.max(0,Math.min(1,i.vendingIntensity));this.signGain.gain.setTargetAtTime(de.signHumGain*u,a,.08),this.signPanner.pan.setTargetAtTime(h,a,.12)}if(this.interiorGain&&this.interiorPanner){const u=Math.max(0,Math.min(1,i.doorOpenRatio)),p=u>.004?de.interiorBleedGain*Math.pow(u,1.8):0,S=p>0?.22:.19;this.interiorGain.gain.setTargetAtTime(p,a,S),this.interiorPanner.pan.setTargetAtTime(d,a,.14)}this.engine.isTabHidden()||(this.distantCarTimer-=t,this.distantCarTimer<=0&&(this.distantCarTimer=de.distantCarIntervalMin+Math.random()*(de.distantCarIntervalMax-de.distantCarIntervalMin),this.triggerDistantCarPass(n)),this.breezeTimer-=t,this.breezeTimer<=0&&(this.breezeTimer=de.breezeIntervalMin+Math.random()*(de.breezeIntervalMax-de.breezeIntervalMin),this.triggerSoftNightBreeze(n)))}triggerDistantCarPass(t){if(!this.cameraBusFilter||!this.pinkNoiseBuffer)return;const e=t.currentTime,n=de.distantCarDurationMin+Math.random()*(de.distantCarDurationMax-de.distantCarDurationMin),i=e+n*.48,r=Math.random()<.5?-.85:.85,l=-r,o=t.createBufferSource();o.buffer=this.pinkNoiseBuffer,o.loop=!0;const c=t.createBiquadFilter();c.type="lowpass",c.Q.value=1.05,c.frequency.setValueAtTime(180,e),c.frequency.exponentialRampToValueAtTime(440,i),c.frequency.exponentialRampToValueAtTime(150,e+n);const h=t.createStereoPanner();h.pan.setValueAtTime(r,e),h.pan.linearRampToValueAtTime(l,e+n);const d=t.createGain(),f=de.distantCarGain*(.85+Math.random()*.3);d.gain.setValueAtTime(1e-4,e),d.gain.exponentialRampToValueAtTime(f,i),d.gain.exponentialRampToValueAtTime(1e-4,e+n),o.connect(c),c.connect(h),h.connect(d),d.connect(this.cameraBusFilter),this.activeOneShotSources.add(o),o.onended=()=>{this.activeOneShotSources.delete(o);try{o.disconnect(),c.disconnect(),h.disconnect(),d.disconnect()}catch{}},o.start(e,Math.random()*3),o.stop(e+n+.08)}triggerSoftNightBreeze(t){if(!this.cameraBusFilter||!this.pinkNoiseBuffer)return;const e=t.currentTime,n=de.breezeDurationMin+Math.random()*(de.breezeDurationMax-de.breezeDurationMin),i=e+n*(.42+Math.random()*.16),a=t.createBufferSource();a.buffer=this.pinkNoiseBuffer,a.loop=!0;const r=t.createBiquadFilter();r.type="bandpass";const l=460+Math.random()*110,o=590+Math.random()*155;r.frequency.setValueAtTime(l,e),r.frequency.exponentialRampToValueAtTime(o,i),r.frequency.exponentialRampToValueAtTime(450+Math.random()*90,e+n),r.Q.value=1.35;const c=t.createBiquadFilter();c.type="lowpass",c.frequency.value=1750,c.Q.value=.55;const h=t.createStereoPanner(),d=(Math.random()*2-1)*.38,f=this.clamp(d+(Math.random()*2-1)*.32,-.55,.55);h.pan.setValueAtTime(d,e),h.pan.linearRampToValueAtTime(f,e+n);const u=t.createGain(),p=de.breezeGain*(.82+Math.random()*.34);u.gain.setValueAtTime(1e-4,e),u.gain.linearRampToValueAtTime(p,i),u.gain.exponentialRampToValueAtTime(1e-4,e+n),a.connect(r),r.connect(c),c.connect(h),h.connect(u),u.connect(this.cameraBusFilter),this.activeOneShotSources.add(a),a.onended=()=>{this.activeOneShotSources.delete(a);try{a.disconnect(),r.disconnect(),c.disconnect(),h.disconnect(),u.disconnect()}catch{}},a.start(e,Math.random()*3),a.stop(e+n+.08)}createSeamlessPinkBrownBuffer(t,e,n){const i=t.sampleRate,a=Math.max(1,Math.floor(i*e)),r=Math.min(Math.floor(i*.45),Math.floor(a*.2)),l=a+r,o=new Float32Array(l);let c=0,h=0,d=0,f=0,u=0,p=0,S=0,m=0;for(let w=0;w<l;w++){const y=Math.random()*2-1;c=.99886*c+y*.0555179,h=.99332*h+y*.0750759,d=.969*d+y*.153852,f=.8665*f+y*.3104856,u=.55*u+y*.5329522,p=-.7616*p-y*.016898;const R=(c+h+d+f+u+p+S+y*.5362)*.08;S=y*.115926,m=(m+.024*y)/1.024,o[w]=R*(1-n)+m*1.9*n}const g=t.createBuffer(1,a,i),b=g.getChannelData(0);for(let w=0;w<a;w++)b[w]=o[w];for(let w=0;w<r;w++){const y=w/r,R=Math.sin(y*Math.PI*.5),E=Math.cos(y*Math.PI*.5);b[w]=o[w]*R+o[a+w]*E}return g}trackSource(t){return this.continuousSources.push(t),this.managedNodes.push(t),t}trackNode(t){return this.managedNodes.push(t),t}clamp(t,e,n){return Math.max(e,Math.min(n,t))}destroy(){if(!this.destroyed){this.destroyed=!0;for(const t of this.continuousSources)try{t.stop()}catch{}this.continuousSources=[];for(const t of this.activeOneShotSources)try{t.onended=null,t.stop(),t.disconnect()}catch{}this.activeOneShotSources.clear();for(const t of this.managedNodes)try{t.disconnect()}catch{}this.managedNodes=[],this.ambientFadeGain=null,this.cameraBusFilter=null,this.nightBedFilter=null,this.nightBedGain=null,this.acPanner=null,this.acMasterGain=null,this.signPanner=null,this.signGain=null,this.interiorPanner=null,this.interiorGain=null,this.pinkNoiseBuffer=null,this.started=!1}}}class Zp{ctx=null;masterGain=null;visibilityGain=null;highShelf=null;airRollOff=null;dryGain=null;reverbHpf=null;convolver=null;wetGain=null;compressor=null;bgmBus=null;seBus=null;masterVolume=.8;bgmVolume=.72;seVolume=.85;muted=!1;tabHidden=typeof document<"u"?document.hidden:!1;initialized=!1;destroyed=!1;onUnlockCallbacks=[];handleVisibilityChange=()=>{this.tabHidden=typeof document<"u"?document.hidden:!1,this.applyVisibilityFade()};constructor(){typeof document<"u"&&document.addEventListener("visibilitychange",this.handleVisibilityChange)}onUnlocked(t){this.initialized&&this.ctx?.state==="running"?t():this.onUnlockCallbacks.push(t)}unlock(){if(!this.initialized){const t=window.AudioContext||window.webkitAudioContext;if(!t)return;const e=new t;this.ctx=e,this.bgmBus=e.createGain(),this.seBus=e.createGain(),this.masterGain=e.createGain(),this.visibilityGain=e.createGain(),this.visibilityGain.gain.value=this.tabHidden?0:1,this.highShelf=e.createBiquadFilter(),this.highShelf.type="highshelf",this.highShelf.frequency.value=8e3,this.highShelf.gain.value=-3.4,this.airRollOff=e.createBiquadFilter(),this.airRollOff.type="lowpass",this.airRollOff.frequency.value=13200,this.airRollOff.Q.value=.55,this.dryGain=e.createGain(),this.dryGain.gain.value=.88,this.reverbHpf=e.createBiquadFilter(),this.reverbHpf.type="highpass",this.reverbHpf.frequency.value=280,this.reverbHpf.Q.value=.7,this.convolver=e.createConvolver(),this.convolver.normalize=!0,this.convolver.buffer=this.createNightOutdoorImpulse(e,.44,3.6),this.wetGain=e.createGain(),this.wetGain.gain.value=.125,this.compressor=e.createDynamicsCompressor(),this.compressor.threshold.value=-15,this.compressor.knee.value=20,this.compressor.ratio.value=4.2,this.compressor.attack.value=.004,this.compressor.release.value=.18,this.bgmBus.connect(this.masterGain),this.seBus.connect(this.masterGain),this.masterGain.connect(this.visibilityGain),this.visibilityGain.connect(this.highShelf),this.highShelf.connect(this.airRollOff),this.airRollOff.connect(this.dryGain),this.dryGain.connect(this.compressor),this.airRollOff.connect(this.reverbHpf),this.reverbHpf.connect(this.convolver),this.convolver.connect(this.wetGain),this.wetGain.connect(this.compressor),this.compressor.connect(e.destination),this.initialized=!0,this.applyVolumes()}this.ctx&&this.ctx.state==="suspended"?this.ctx.resume().then(()=>{this.flushUnlockCallbacks()}):this.ctx&&this.ctx.state==="running"&&this.flushUnlockCallbacks()}applySettings(t){this.masterVolume=t.masterVolume,this.bgmVolume=t.bgmVolume,this.seVolume=t.seVolume,this.muted=t.muted,this.applyVolumes()}getContext(){return this.ctx}getBgmBus(){return this.bgmBus}getSeBus(){return this.seBus}isRunning(){return!!(this.ctx&&this.ctx.state==="running")}isTabHidden(){return this.tabHidden}applyVisibilityFade(){if(!this.ctx||!this.visibilityGain||this.destroyed)return;const t=this.ctx.currentTime,e=this.tabHidden?0:1;this.visibilityGain.gain.setTargetAtTime(e,t,.06)}applyVolumes(){if(!this.ctx||!this.masterGain||!this.bgmBus||!this.seBus)return;const t=this.ctx.currentTime,e=this.muted?0:this.masterVolume;this.masterGain.gain.setTargetAtTime(e,t,.025),this.bgmBus.gain.setTargetAtTime(this.bgmVolume,t,.025),this.seBus.gain.setTargetAtTime(this.seVolume,t,.025)}createNightOutdoorImpulse(t,e,n){const i=t.sampleRate,a=Math.max(1,Math.floor(i*e)),r=t.createBuffer(2,a,i);for(let l=0;l<2;l++){const o=r.getChannelData(l);let c=0;for(let d=0;d<a;d++){const f=d/a,p=Math.min(1,d/Math.max(1,i*.012))*Math.pow(1-f,n),S=Math.random()*2-1,m=.24+(1-f)*.42;c=c+m*(S-c),o[d]=c*p}const h=l===0?[[.018,.28],[.036,.16],[.057,.09]]:[[.021,.25],[.033,.17],[.052,.1]];for(const[d,f]of h){const u=Math.floor(d*i);u>0&&u<a&&(o[u]+=f*(Math.random()*.3+.85))}}return r}flushUnlockCallbacks(){for(;this.onUnlockCallbacks.length>0;)this.onUnlockCallbacks.shift()?.()}destroy(){if(this.destroyed)return;this.destroyed=!0,typeof document<"u"&&document.removeEventListener("visibilitychange",this.handleVisibilityChange),this.onUnlockCallbacks=[];const t=[this.bgmBus,this.seBus,this.masterGain,this.visibilityGain,this.highShelf,this.airRollOff,this.dryGain,this.reverbHpf,this.convolver,this.wetGain,this.compressor];for(const e of t)try{e?.disconnect()}catch{}this.bgmBus=null,this.seBus=null,this.masterGain=null,this.visibilityGain=null,this.highShelf=null,this.airRollOff=null,this.dryGain=null,this.reverbHpf=null,this.convolver=null,this.wetGain=null,this.compressor=null,this.ctx&&(this.ctx.close(),this.ctx=null)}}class Kp{engine;droneOsc=null;droneFilter=null;droneGain=null;zoomOsc=null;zoomFilter=null;zoomGain=null;servosStarted=!1;lastHoverAtMs=0;constructor(t){this.engine=t,this.engine.onUnlocked(()=>this.initServos())}jitter(t,e=.03){return t*(1+(Math.random()*2-1)*e)}initServos(){if(this.servosStarted)return;const t=this.engine.getContext(),e=this.engine.getSeBus();if(!t||!e)return;this.servosStarted=!0;const n=t.createOscillator();n.type="triangle",n.frequency.value=148;const i=t.createBiquadFilter();i.type="lowpass",i.frequency.value=310,i.Q.value=1.6;const a=t.createGain();a.gain.value=0,n.connect(i),i.connect(a),a.connect(e),n.start(),this.droneOsc=n,this.droneFilter=i,this.droneGain=a;const r=t.createOscillator();r.type="sawtooth",r.frequency.value=195;const l=t.createBiquadFilter();l.type="lowpass",l.frequency.value=320,l.Q.value=2.1;const o=t.createGain();o.gain.value=0,r.connect(l),l.connect(o),o.connect(e),r.start(),this.zoomOsc=r,this.zoomFilter=l,this.zoomGain=o}updateCameraServos(t,e){if(!this.servosStarted)return;const n=this.engine.getContext();if(!n||n.state!=="running")return;const i=n.currentTime;if(this.droneOsc&&this.droneFilter&&this.droneGain){const a=Math.max(0,Math.min(1,t)),r=a>.015?a*.032:0,l=r>0?.045:.055;this.droneGain.gain.setTargetAtTime(r,i,l),this.droneOsc.frequency.setTargetAtTime(142+a*72,i,.05),this.droneFilter.frequency.setTargetAtTime(250+a*210,i,.05)}if(this.zoomOsc&&this.zoomFilter&&this.zoomGain){const a=Math.max(0,Math.min(1,e)),r=a>.015?a*.028:0,l=r>0?.032:.042;this.zoomGain.gain.setTargetAtTime(r,i,l),this.zoomOsc.frequency.setTargetAtTime(184+a*118,i,.04),this.zoomFilter.frequency.setTargetAtTime(280+a*340,i,.04)}}updateDroneMotor(t){this.updateCameraServos(t,0)}playCameraSwitch(){const t=this.engine.getContext(),e=this.engine.getSeBus();if(!t||!e)return;const n=t.currentTime,i=t.createOscillator();i.type="triangle",i.frequency.setValueAtTime(this.jitter(172,.035),n),i.frequency.exponentialRampToValueAtTime(this.jitter(58,.035),n+.026);const a=t.createBiquadFilter();a.type="lowpass",a.frequency.value=this.jitter(540,.03);const r=t.createGain();r.gain.setValueAtTime(1e-4,n),r.gain.linearRampToValueAtTime(.16,n+.0025),r.gain.exponentialRampToValueAtTime(8e-4,n+.032),i.connect(a),a.connect(r),r.connect(e),i.start(n),i.stop(n+.036);const l=n+.007;this.fireNoiseBurst(t,e,l,.015,this.jitter(2850,.038),.14,1.9);const o=t.createOscillator();o.type="sine",o.frequency.setValueAtTime(this.jitter(1920,.03),l),o.frequency.exponentialRampToValueAtTime(this.jitter(980,.03),l+.012);const c=t.createGain();c.gain.setValueAtTime(1e-4,l),c.gain.linearRampToValueAtTime(.045,l+.0015),c.gain.exponentialRampToValueAtTime(6e-4,l+.015),o.connect(c),c.connect(e),o.start(l),o.stop(l+.018),this.fireNoiseBurst(t,e,n+.012,.052,this.jitter(1450,.04),.032,.9)}playShutter(t,e=!1){const n=this.engine.getContext(),i=this.engine.getSeBus();if(!n||!i)return;const a=n.currentTime,r=n.createOscillator();r.type="sine",r.frequency.setValueAtTime(this.jitter(2180,.025),a),r.frequency.setValueAtTime(this.jitter(2560,.025),a+.009);const l=n.createGain();l.gain.setValueAtTime(1e-4,a),l.gain.linearRampToValueAtTime(.022,a+.003),l.gain.exponentialRampToValueAtTime(5e-4,a+.022),r.connect(l),l.connect(i),r.start(a),r.stop(a+.026);const o=a+.006,c=n.createOscillator();c.type="triangle",c.frequency.setValueAtTime(this.jitter(120,.03),o),c.frequency.exponentialRampToValueAtTime(this.jitter(45,.03),o+.026);const h=n.createOscillator();h.type="sine",h.frequency.setValueAtTime(this.jitter(114,.03),o),h.frequency.exponentialRampToValueAtTime(this.jitter(42,.03),o+.028);const d=n.createGain();d.gain.setValueAtTime(1e-4,o),d.gain.linearRampToValueAtTime(.24,o+.0025),d.gain.exponentialRampToValueAtTime(8e-4,o+.034),c.connect(d),h.connect(d),d.connect(i),c.start(o),h.start(o),c.stop(o+.038),h.stop(o+.038),this.fireNoiseBurst(n,i,o,.022,this.jitter(2150,.04),.21,1.55);const f=o+.038;this.fireNoiseBurst(n,i,f,.024,this.jitter(2920,.04),.165,1.75);const u=n.createOscillator();u.type="sine",u.frequency.setValueAtTime(this.jitter(210,.03),f),u.frequency.exponentialRampToValueAtTime(this.jitter(88,.03),f+.018);const p=n.createGain();p.gain.setValueAtTime(1e-4,f),p.gain.linearRampToValueAtTime(.068,f+.002),p.gain.exponentialRampToValueAtTime(8e-4,f+.022),u.connect(p),p.connect(i),u.start(f),u.stop(f+.026),t&&this.scheduleSaveConfirmation(n,i,a+.16,t,e)}scheduleSaveConfirmation(t,e,n,i,a){if(!(i==="S"||a)){({A:[659.25,880],B:[587.33,739.99],C:[493.88]})[i].forEach((u,p)=>{const S=n+p*.068,m=t.createOscillator();m.type="sine",m.frequency.setValueAtTime(this.jitter(u,.02),S);const g=t.createBiquadFilter();g.type="lowpass",g.frequency.value=3200;const b=t.createGain();b.gain.setValueAtTime(1e-4,S),b.gain.linearRampToValueAtTime(i==="A"?.062:.05,S+.01),b.gain.exponentialRampToValueAtTime(6e-4,S+.2),m.connect(g),g.connect(b),b.connect(e),m.start(S),m.stop(S+.24)});return}const l=a?[587.33,880,1108.73]:[523.25,783.99,987.77],o=t.createOscillator();o.type="sine",o.frequency.setValueAtTime(this.jitter(1174.66,.02),n);const c=t.createGain();c.gain.setValueAtTime(1e-4,n),c.gain.linearRampToValueAtTime(.042,n+.008),c.gain.exponentialRampToValueAtTime(5e-4,n+.12),o.connect(c),c.connect(e),o.start(n),o.stop(n+.14);const h=t.createBiquadFilter();h.type="lowpass",h.frequency.setValueAtTime(this.jitter(2600,.025),n),h.frequency.exponentialRampToValueAtTime(1150,n+.62),h.connect(e),l.forEach((d,f)=>{const u=n+.022+f*.042,p=.52+f*.08,S=t.createOscillator();S.type=f===0?"triangle":"sine",S.frequency.setValueAtTime(this.jitter(d,.02),u);const m=t.createGain(),g=f===0?.056:f===1?.048:.036;m.gain.setValueAtTime(1e-4,u),m.gain.linearRampToValueAtTime(g,u+.018),m.gain.exponentialRampToValueAtTime(5e-4,u+p),S.connect(m),m.connect(h),S.start(u),S.stop(u+p+.05)})}playRankJingle(t,e=!1){const n=this.engine.getContext(),i=this.engine.getSeBus();!n||!i||this.scheduleSaveConfirmation(n,i,n.currentTime+.16,t,e)}playSoftMunch(t){const e=Math.max(0,Math.min(1,t));if(e<=.02)return;const n=this.engine.getContext(),i=this.engine.getSeBus();if(!n||!i||n.state!=="running")return;const a=n.currentTime,r=.056,l=Math.max(1,Math.floor(n.sampleRate*r)),o=n.createBuffer(1,l,n.sampleRate),c=o.getChannelData(0);for(let m=0;m<l;m++){const g=Math.sin(m/l*Math.PI);c[m]=(Math.random()*2-1)*g}const h=n.createBufferSource();h.buffer=o;const d=n.createBiquadFilter();d.type="lowpass",d.frequency.setValueAtTime(this.jitter(560,.04),a),d.Q.value=1.2;const f=n.createGain();f.gain.setValueAtTime(1e-4,a),f.gain.linearRampToValueAtTime(.048*e,a+.014),f.gain.exponentialRampToValueAtTime(8e-4,a+r),h.connect(d),d.connect(f),f.connect(i),h.start(a);const u=n.createOscillator();u.type="sine";const p=this.jitter(176,.04);u.frequency.setValueAtTime(p,a),u.frequency.exponentialRampToValueAtTime(p*.62,a+.052);const S=n.createGain();S.gain.setValueAtTime(1e-4,a),S.gain.linearRampToValueAtTime(.032*e,a+.01),S.gain.exponentialRampToValueAtTime(6e-4,a+.055),u.connect(S),S.connect(i),u.start(a),u.stop(a+.06)}playAutoDoorMotor(t){const e=this.engine.getContext(),n=this.engine.getSeBus();if(!e||!n||e.state!=="running")return;const i=e.currentTime,a=.72,r=Math.max(1,Math.floor(e.sampleRate*a)),l=e.createBuffer(1,r,e.sampleRate),o=l.getChannelData(0);for(let S=0;S<r;S++){const m=S/r,g=Math.sin(m*Math.PI);o[S]=(Math.random()*2-1)*g}const c=e.createBufferSource();c.buffer=l;const h=e.createBiquadFilter();h.type="lowpass",h.frequency.setValueAtTime(this.jitter(t?340:410,.03),i),h.frequency.linearRampToValueAtTime(this.jitter(t?460:280,.03),i+a),h.Q.value=1.6;const d=e.createGain();d.gain.setValueAtTime(1e-4,i),d.gain.linearRampToValueAtTime(.055,i+.14),d.gain.setValueAtTime(.052,i+a-.18),d.gain.exponentialRampToValueAtTime(8e-4,i+a),c.connect(h),h.connect(d),d.connect(n),c.start(i);const f=e.createOscillator();f.type="triangle",f.frequency.setValueAtTime(this.jitter(t?118:138,.025),i),f.frequency.linearRampToValueAtTime(this.jitter(t?142:106,.025),i+a);const u=e.createBiquadFilter();u.type="lowpass",u.frequency.value=280;const p=e.createGain();p.gain.setValueAtTime(1e-4,i),p.gain.linearRampToValueAtTime(.024,i+.12),p.gain.exponentialRampToValueAtTime(6e-4,i+a),f.connect(u),u.connect(p),p.connect(n),f.start(i),f.stop(i+a+.04)}playStoreDoorChime(){const t=this.engine.getContext(),e=this.engine.getSeBus();if(!t||!e||t.state!=="running")return;const n=t.currentTime+.05,i=[659.25,830.61,987.77];i.forEach((a,r)=>{const l=n+r*.155,o=r===i.length-1,c=o?.52:.28,h=t.createOscillator();h.type="sine",h.frequency.setValueAtTime(this.jitter(a,.012),l);const d=t.createOscillator();d.type="triangle",d.frequency.setValueAtTime(this.jitter(a*2,.012),l);const f=t.createGain();f.gain.setValueAtTime(1e-4,l),f.gain.linearRampToValueAtTime(o?.084:.07,l+.014),f.gain.exponentialRampToValueAtTime(8e-4,l+c);const u=t.createGain();u.gain.setValueAtTime(1e-4,l),u.gain.linearRampToValueAtTime(.014,l+.01),u.gain.exponentialRampToValueAtTime(5e-4,l+c*.55),h.connect(f),d.connect(u),u.connect(f),f.connect(e),h.start(l),d.start(l),h.stop(l+c+.04),d.stop(l+c+.04)})}playStartledChirp(){const t=this.engine.getContext(),e=this.engine.getSeBus();if(!t||!e)return;const n=t.currentTime,i=t.createOscillator();i.type="sine",i.frequency.setValueAtTime(this.jitter(660,.03),n),i.frequency.exponentialRampToValueAtTime(this.jitter(1240,.03),n+.068);const a=t.createGain();a.gain.setValueAtTime(1e-4,n),a.gain.linearRampToValueAtTime(.08,n+.012),a.gain.exponentialRampToValueAtTime(8e-4,n+.082),i.connect(a),a.connect(e),i.start(n),i.stop(n+.088);const r=n+.058,l=t.createOscillator();l.type="triangle",l.frequency.setValueAtTime(this.jitter(980,.03),r),l.frequency.exponentialRampToValueAtTime(this.jitter(1420,.03),r+.062);const o=t.createGain();o.gain.setValueAtTime(1e-4,r),o.gain.linearRampToValueAtTime(.052,r+.01),o.gain.exponentialRampToValueAtTime(8e-4,r+.075),l.connect(o),o.connect(e),l.start(r),l.stop(r+.082)}playCompleteJingle(){const t=this.engine.getContext(),e=this.engine.getSeBus();if(!t||!e)return;const n=t.currentTime,i=[523.25,659.25,783.99,1046.5];i.forEach((a,r)=>{const l=n+r*.105,o=r===i.length-1,c=o?.68:.34,h=t.createOscillator();h.type="sine",h.frequency.setValueAtTime(a,l);const d=t.createOscillator();d.type="triangle",d.frequency.setValueAtTime(a*2,l);const f=t.createGain();f.gain.setValueAtTime(1e-4,l),f.gain.linearRampToValueAtTime(o?.09:.072,l+.016),f.gain.exponentialRampToValueAtTime(8e-4,l+c);const u=t.createGain();u.gain.setValueAtTime(1e-4,l),u.gain.linearRampToValueAtTime(.016,l+.014),u.gain.exponentialRampToValueAtTime(5e-4,l+c*.65),h.connect(f),d.connect(u),u.connect(f),f.connect(e),h.start(l),d.start(l),h.stop(l+c+.04),d.stop(l+c+.04)})}playUiClick(t=640){const e=this.engine.getContext(),n=this.engine.getSeBus();if(!e||!n)return;const i=e.currentTime,a=Math.max(.82,Math.min(1.18,t/640));this.fireNoiseBurst(e,n,i,.011,this.jitter(2250*a,.038),.072,2.2);const r=e.createOscillator();r.type="triangle",r.frequency.setValueAtTime(this.jitter(440*a,.035),i),r.frequency.exponentialRampToValueAtTime(this.jitter(170*a,.035),i+.012);const l=e.createGain();l.gain.setValueAtTime(1e-4,i),l.gain.linearRampToValueAtTime(.048,i+.0015),l.gain.exponentialRampToValueAtTime(6e-4,i+.015),r.connect(l),l.connect(n),r.start(i),r.stop(i+.018)}playUiHover(){const t=this.engine.getContext(),e=this.engine.getSeBus();if(!t||!e||t.state!=="running")return;const n=performance.now();if(n-this.lastHoverAtMs<48)return;this.lastHoverAtMs=n;const i=t.currentTime;this.fireNoiseBurst(t,e,i,.007,this.jitter(2650,.04),.022,2.8)}fireNoiseBurst(t,e,n,i,a,r,l=1.25){const o=Math.max(1,Math.floor(t.sampleRate*i)),c=t.createBuffer(1,o,t.sampleRate),h=c.getChannelData(0);for(let p=0;p<o;p++)h[p]=(Math.random()*2-1)*Math.pow(1-p/o,1.6);const d=t.createBufferSource();d.buffer=c;const f=t.createBiquadFilter();f.type="bandpass",f.frequency.value=a,f.Q.value=l;const u=t.createGain();u.gain.setValueAtTime(r,n),u.gain.exponentialRampToValueAtTime(8e-4,n+i),d.connect(f),f.connect(u),u.connect(e),d.start(n)}destroy(){try{this.droneOsc?.stop()}catch{}try{this.zoomOsc?.stop()}catch{}const t=[this.droneOsc,this.droneFilter,this.droneGain,this.zoomOsc,this.zoomFilter,this.zoomGain];for(const e of t)try{e?.disconnect()}catch{}this.droneOsc=null,this.droneFilter=null,this.droneGain=null,this.zoomOsc=null,this.zoomFilter=null,this.zoomGain=null,this.servosStarted=!1}}const Oa=[{x:15,minY:173,maxY:185},{x:140,minY:160,maxY:183},{x:200,minY:154,maxY:173},{x:260,minY:147,maxY:160},{x:280,minY:145,maxY:157},{x:314,minY:143,maxY:153}];function Jp(s){const t=Math.max(15,Math.min(314,s));for(let n=0;n<Oa.length-1;n++){const i=Oa[n],a=Oa[n+1];if(t<=a.x){const r=(t-i.x)/Math.max(1,a.x-i.x);return{minY:i.minY+(a.minY-i.minY)*r,maxY:i.maxY+(a.maxY-i.maxY)*r}}}const e=Oa[Oa.length-1];return{minY:e.minY,maxY:e.maxY}}const ys={id:"stage_01_konbini",name:"Stage 01：深夜のコンビニ前",subtitle:"AM 01:42 / 住宅街の角 24H コンビニ前歩道",locationCode:"SECTOR-01 :: KONBINI-CORNER",umaIds:["tsuchinoko"],cameraOrder:["CAM_01_WIDE","CAM_02_CORNER","DRONE"],cameras:{CAM_01_WIDE:{id:"CAM_01_WIDE",shortLabel:"CAM-01: WIDE",hudCode:"CAM-01",description:"コンビニ前と交差点角を見渡す定点監視アングル",centerX:192,centerY:108,zoom:1,minZoom:1,maxZoom:1,panEnabled:!1,zoomEnabled:!1,signalStrength:4},CAM_02_CORNER:{id:"CAM_02_CORNER",shortLabel:"CAM-02: CORNER",hudCode:"CAM-02",description:"ゴミ箱・街灯・角の歩道周辺に寄せた防犯アングル",centerX:244,centerY:140,zoom:1.66,minZoom:1.35,maxZoom:2,panEnabled:!1,zoomEnabled:!0,signalStrength:4},DRONE:{id:"DRONE",shortLabel:"DRONE",hudCode:"DRONE-01",description:"自由パン＆ズーム可能な低空追尾ドローン",centerX:174,centerY:152,zoom:1.58,minZoom:1.05,maxZoom:2.8,panEnabled:!0,zoomEnabled:!0,signalStrength:3}},walkArea:{minX:15,maxX:314,minY:143,maxY:185,getYRangeForX:Jp,hidePoints:[{x:10,y:177,label:"左のACユニット脇"},{x:318,y:148,label:"右のガードレール奥"},{x:254,y:147,label:"店舗右角の影"}],snackSpots:[{x:104,y:174},{x:174,y:165},{x:252,y:155}],phoneSpots:[{x:68,y:178},{x:204,y:162},{x:294,y:151}]},lights:[{id:"streetlamp_right",kind:"streetlamp",x:294,y:28,radiusX:72,radiusY:96,color:"#ffd996",alpha:.42,coneWidthTop:10,coneWidthBottom:106,coneHeight:136},{id:"konbini_door",kind:"konbini_door",x:132,y:112,radiusX:78,radiusY:56,color:"#fff0c8",alpha:.3},{id:"konbini_window_right",kind:"konbini_window",x:204,y:110,radiusX:62,radiusY:46,color:"#ffeac0",alpha:.24},{id:"konbini_sign",kind:"sign",x:136,y:44,radiusX:116,radiusY:26,color:"#fff3da",alpha:.14}],puddle:{x:242,y:174,width:42,height:14}};ys.id+"";const ti={id:"tsuchinoko",name:"ツチノコ",englishName:"TSUCHINOKO",codeName:"UMA-001",classification:"現代順応型・ずんぐり未確認生物",summary:"かつて山奥で目撃されていた伝説の生物。現代では深夜コンビニの温かい光とおにぎりの香りに惹かれ、歩道の隅でゆるく夜更かししている姿が観測されている。",walkSpeed:14,startledDistanceThreshold:58,behaviorOrder:["IDLE","WALK","SNACK","PHONE","STARTLED","HIDE"],secretBehaviorOrder:["SECRET_SHOPPING"],behaviors:{IDLE:{id:"IDLE",label:"ぼんやり佇み",shortTag:"IDLE",rarity:"COMMON",scoreBonus:8,weight:26,minDuration:4.2,maxDuration:8,encyclopediaNote:"コンビニの明かりを浴びながら、まばたきを交えてぼーっとしている基本生態。丸いお腹がわずかに上下している。",hint:"歩道に現れた直後や移動の合間によく観測できる。"},WALK:{id:"WALK",label:"トコトコ移動",shortTag:"WALK",rarity:"COMMON",scoreBonus:12,weight:30,minDuration:3,maxDuration:6.5,encyclopediaNote:"脚がないにもかかわらず、もちもちとした体幹のうねりで驚くほど軽快にトコトコ移動する。水たまりの手前で少し慎重になる。",hint:"コンビニ入口から自販機付近までマイペースに巡回する。"},SNACK:{id:"SNACK",label:"深夜のおにぎりタイム",shortTag:"SNACK",rarity:"RARE",scoreBonus:26,weight:18,minDuration:6.2,maxDuration:10.5,encyclopediaNote:"いつの間にか入手したコンビニおにぎり（おそらくツナマヨ）を頬に押し当て、幸せそうにモグモグ食べる決定的瞬間。海苔のパリパリ音に弱い。",hint:"店舗前や自販機近くで立ち止まるとおにぎりを取り出すことがある。"},PHONE:{id:"PHONE",label:"深夜スマホ閲覧",shortTag:"PHONE",rarity:"RARE",scoreBonus:28,weight:17,minDuration:6.5,maxDuration:11,encyclopediaNote:"青白いスマホ画面の光に顔を照らされながら、しっぽの先で器用にタイムラインをスクロールしている。深夜の通販サイトを見ている説が有力。",hint:"暗い場所や街灯の下で青白い光が灯ったらシャッターチャンス。"},STARTLED:{id:"STARTLED",label:"ビクッと硬直",shortTag:"STARTLED",rarity:"RARE",scoreBonus:30,weight:5,minDuration:1.4,maxDuration:2.2,encyclopediaNote:"監視ドローンの駆動音やシャッター音に気づき、「！」と一瞬だけピタッと硬直する希少リアクション。目はまん丸になっている。",hint:"撮影直後やドローンで急接近した際に稀に反応する。"},HIDE:{id:"HIDE",label:"物陰へそっと退場",shortTag:"HIDE",rarity:"UNCOMMON",scoreBonus:16,weight:4,minDuration:3,maxDuration:5,encyclopediaNote:"ひとしきり夜を満喫すると、自販機やゴミ箱の裏へとすべるように隠れていく。しばらく待つと何食わぬ顔で戻ってくる。",hint:"ビクッと驚いた後や長時間観察した後に自販機・ゴミ箱の裏へ退避する。"},SECRET_SHOPPING:{id:"SECRET_SHOPPING",label:"深夜のおつかい",shortTag:"SECRET",rarity:"SECRET",scoreBonus:30,weight:0,minDuration:9,maxDuration:12,encyclopediaNote:"深夜のコンビニ自動ドアから、レジ袋を器用に提げてトコトコ出てくる超希少な目撃記録。袋の中にはお気に入りの夜食が入っているようだ。",hint:"静かな深夜、コンビニの自動ドアが開くチャイム音と暖かい光に気づいたら逃さず注目しよう…"}}};ti.id+"";const ua=384,fa=216;class Qp{stage;activeId="CAM_01_WIDE";currentX;currentY;currentZoom;targetX;targetY;targetZoom;shakeIntensity=0;shakeX=0;shakeY=0;droneMotorActivity=0;zoomServoActivity=0;zoomVelocity=0;constructor(t){this.stage=t;const e=t.cameras[this.activeId];this.currentX=e.centerX,this.currentY=e.centerY,this.currentZoom=e.zoom,this.targetX=e.centerX,this.targetY=e.centerY,this.targetZoom=e.zoom}getActiveId(){return this.activeId}getActiveConfig(){return this.stage.cameras[this.activeId]}selectCamera(t,e,n){if(this.activeId===t)return!1;this.activeId=t,this.zoomVelocity=0;const i=this.stage.cameras[t];return t==="DRONE"&&e!==void 0&&n!==void 0?(this.targetX=e,this.targetY=n-12,this.targetZoom=i.zoom):(this.targetX=i.centerX,this.targetY=i.centerY,this.targetZoom=i.zoom),this.clampTargets(i),!0}cycleCamera(t,e){const n=this.stage.cameraOrder,i=n.indexOf(this.activeId),a=n[(i+1)%n.length];return this.selectCamera(a,t,e),a}triggerShutterShake(){this.shakeIntensity=1.95}getDroneMotorActivity(){return this.droneMotorActivity}getZoomServoActivity(){return this.zoomServoActivity}update(t,e){const n=this.stage.cameras[this.activeId];let i=0;if(n.panEnabled){const S=128/Math.max(1,this.currentZoom*.85);(Math.abs(e.panX)>.001||Math.abs(e.panY)>.001)&&(this.targetX+=e.panX*S*t,this.targetY+=e.panY*S*t,i=Math.max(i,Math.min(1,Math.hypot(e.panX,e.panY))))}n.zoomEnabled&&Math.abs(e.zoomDelta)>.001&&(this.zoomVelocity+=e.zoomDelta*4.4*t,this.zoomVelocity=Math.max(-2.6,Math.min(2.6,this.zoomVelocity))),n.zoomEnabled&&Math.abs(this.zoomVelocity)>.001?(this.targetZoom+=this.zoomVelocity*t,this.zoomVelocity*=Math.exp(-t*9.5),Math.abs(this.zoomVelocity)<.004&&(this.zoomVelocity=0)):this.zoomVelocity=0,this.clampTargets(n);const a=1-Math.exp(-t*10.5),r=1-Math.exp(-t*8.2),l=this.currentX,o=this.currentY,c=this.currentZoom;this.currentX+=(this.targetX-this.currentX)*a,this.currentY+=(this.targetY-this.currentY)*a,this.currentZoom+=(this.targetZoom-this.currentZoom)*r;const h=Math.hypot(this.currentX-l,this.currentY-o)/Math.max(.001,t),d=this.activeId==="DRONE"?Math.min(1,Math.max(i*.72,h/95)):0;this.droneMotorActivity+=(d-this.droneMotorActivity)*(1-Math.exp(-t*8.5));const f=Math.abs(this.currentZoom-c)/Math.max(.001,t),u=n.zoomEnabled&&f>.025?Math.min(1,(f-.02)/.85):0,p=u>this.zoomServoActivity?14:11;return this.zoomServoActivity+=(u-this.zoomServoActivity)*(1-Math.exp(-t*p)),this.zoomServoActivity<.008&&u===0&&(this.zoomServoActivity=0),this.shakeIntensity>.06?(this.shakeX=(Math.random()-.5)*2*this.shakeIntensity,this.shakeY=(Math.random()-.5)*2*this.shakeIntensity,this.shakeIntensity*=Math.exp(-t*32)):(this.shakeIntensity=0,this.shakeX=0,this.shakeY=0),{centerX:this.currentX,centerY:this.currentY,zoom:this.currentZoom,shakeX:this.shakeX,shakeY:this.shakeY}}clampTargets(t){this.targetZoom=Math.max(t.minZoom,Math.min(t.maxZoom,this.targetZoom));const e=ua/(2*this.targetZoom),n=fa/(2*this.targetZoom),i=e,a=ua-e,r=n,l=fa-n;this.targetX=i<=a?Math.max(i,Math.min(a,this.targetX)):ua*.5,this.targetY=r<=l?Math.max(r,Math.min(l,this.targetY)):fa*.5}}const Ul=.18;class jp{keysDown=new Set;queuedPresses=new Set;wheelAccumulator=0;pointerNormX=.5;pointerNormY=.5;pointerActive=!1;dragging=!1;dragDeltaX=0;dragDeltaY=0;lastPointerX=0;lastPointerY=0;prevGamepadButtons=[];gamepadConnected=!1;targetElement;boundKeyDown;boundKeyUp;boundWheel;boundPointerMove;boundPointerDown;boundPointerUp;boundGamepadConnected;boundGamepadDisconnected;boundWindowBlur;boundVisibilityChange;modalOpen=!1;constructor(t){this.targetElement=t,this.boundKeyDown=e=>this.onKeyDown(e),this.boundKeyUp=e=>this.onKeyUp(e),this.boundWheel=e=>this.onWheel(e),this.boundPointerMove=e=>this.onPointerMove(e),this.boundPointerDown=e=>this.onPointerDown(e),this.boundPointerUp=()=>this.onPointerUp(),this.boundGamepadConnected=()=>{this.gamepadConnected=!0},this.boundGamepadDisconnected=()=>{this.gamepadConnected=this.hasActiveGamepad()},this.boundWindowBlur=()=>this.clearHeldInputs(),this.boundVisibilityChange=()=>{document.hidden&&this.clearHeldInputs()},window.addEventListener("keydown",this.boundKeyDown),window.addEventListener("keyup",this.boundKeyUp),this.targetElement.addEventListener("wheel",this.boundWheel,{passive:!1}),this.targetElement.addEventListener("pointermove",this.boundPointerMove),this.targetElement.addEventListener("pointerdown",this.boundPointerDown),window.addEventListener("pointerup",this.boundPointerUp),window.addEventListener("gamepadconnected",this.boundGamepadConnected),window.addEventListener("gamepaddisconnected",this.boundGamepadDisconnected),window.addEventListener("blur",this.boundWindowBlur),document.addEventListener("visibilitychange",this.boundVisibilityChange)}clearHeldInputs(){this.keysDown.clear(),this.dragging=!1,this.dragDeltaX=0,this.dragDeltaY=0,this.wheelAccumulator=0}triggerAction(t){this.queuedPresses.add(t)}poll(){const t={PAN_X:!1,PAN_Y:!1,ZOOM_IN:!1,ZOOM_OUT:!1,SHUTTER:!1,CAM_NEXT:!1,TOGGLE_LOG:!1,PAUSE:!1,TRIGGER_SECRET:!1};for(const r of this.queuedPresses)t[r]=!0;this.queuedPresses.clear();let e=0,n=0,i=0;this.modalOpen?(this.dragDeltaX=0,this.dragDeltaY=0,this.wheelAccumulator=0):((this.keysDown.has("KeyA")||this.keysDown.has("ArrowLeft"))&&(e-=1),(this.keysDown.has("KeyD")||this.keysDown.has("ArrowRight"))&&(e+=1),(this.keysDown.has("KeyW")||this.keysDown.has("ArrowUp"))&&(n-=1),(this.keysDown.has("KeyS")||this.keysDown.has("ArrowDown"))&&(n+=1),(this.keysDown.has("KeyE")||this.keysDown.has("Equal")||this.keysDown.has("NumpadAdd"))&&(i+=.9),(this.keysDown.has("KeyQ")||this.keysDown.has("Minus")||this.keysDown.has("NumpadSubtract"))&&(i-=.9),(Math.abs(this.dragDeltaX)>.001||Math.abs(this.dragDeltaY)>.001)&&(e+=this.dragDeltaX,n+=this.dragDeltaY,this.dragDeltaX=0,this.dragDeltaY=0),Math.abs(this.wheelAccumulator)>.001&&(i+=this.wheelAccumulator,this.wheelAccumulator=0));const a=this.getPrimaryGamepad();if(this.gamepadConnected=!!a,a){const r=this.applyDeadzone(a.axes[0]??0),l=this.applyDeadzone(a.axes[1]??0),o=this.applyDeadzone(a.axes[2]??0),c=this.applyDeadzone(a.axes[3]??0);if(!this.modalOpen){e+=r+o*.7,n+=l+c*.7;const d=a.buttons[6]?.value??0,f=a.buttons[7]?.value??0;f>.15&&(i+=f*1.1),d>.15&&(i-=d*1.1)}const h=d=>{const f=!!a.buttons[d]?.pressed,u=!!this.prevGamepadButtons[d];return f&&!u};!this.modalOpen&&(h(0)||h(5))&&(t.SHUTTER=!0),!this.modalOpen&&(h(3)||h(4))&&(t.CAM_NEXT=!0),(h(2)||h(8))&&(t.TOGGLE_LOG=!0),(h(9)||this.modalOpen&&h(1))&&(t.PAUSE=!0),this.prevGamepadButtons=a.buttons.map(d=>!!d.pressed)}return e=Math.max(-1.5,Math.min(1.5,e)),n=Math.max(-1.5,Math.min(1.5,n)),{panX:e,panY:n,zoomDelta:i,pointerNormX:this.pointerNormX,pointerNormY:this.pointerNormY,pointerActive:this.pointerActive,gamepadConnected:this.gamepadConnected,justPressed:t}}destroy(){window.removeEventListener("keydown",this.boundKeyDown),window.removeEventListener("keyup",this.boundKeyUp),this.targetElement.removeEventListener("wheel",this.boundWheel),this.targetElement.removeEventListener("pointermove",this.boundPointerMove),this.targetElement.removeEventListener("pointerdown",this.boundPointerDown),window.removeEventListener("pointerup",this.boundPointerUp),window.removeEventListener("gamepadconnected",this.boundGamepadConnected),window.removeEventListener("gamepaddisconnected",this.boundGamepadDisconnected),window.removeEventListener("blur",this.boundWindowBlur),document.removeEventListener("visibilitychange",this.boundVisibilityChange)}onKeyDown(t){const e=t.code,n=t.repeat,i=document.activeElement?.tagName,a=i==="INPUT"||i==="TEXTAREA"||i==="SELECT";if(!n){if(e==="Escape"||e==="KeyP"){t.preventDefault(),this.queuedPresses.add("PAUSE");return}if((e==="Tab"||e==="KeyL")&&!a){t.preventDefault(),this.queuedPresses.add("TOGGLE_LOG");return}if(!this.modalOpen&&!a){if(e==="Space"||e==="Enter"){t.preventDefault(),this.queuedPresses.add("SHUTTER");return}if(e==="KeyC"){t.preventDefault(),this.queuedPresses.add("CAM_NEXT");return}if(t.shiftKey&&e==="KeyS"){t.preventDefault(),this.queuedPresses.add("TRIGGER_SECRET");return}}}a||this.keysDown.add(e)}onKeyUp(t){this.keysDown.delete(t.code)}onWheel(t){if(this.modalOpen)return;t.preventDefault();const e=t.deltaY<0?1:-1;this.wheelAccumulator+=e*1.15}onPointerMove(t){const e=this.targetElement.getBoundingClientRect();if(!(e.width<=0||e.height<=0)&&(this.pointerNormX=Math.max(0,Math.min(1,(t.clientX-e.left)/e.width)),this.pointerNormY=Math.max(0,Math.min(1,(t.clientY-e.top)/e.height)),this.pointerActive=!0,this.dragging&&!this.modalOpen)){const n=t.clientX-this.lastPointerX,i=t.clientY-this.lastPointerY;this.lastPointerX=t.clientX,this.lastPointerY=t.clientY,this.dragDeltaX-=n/e.width*14,this.dragDeltaY-=i/e.height*14}}onPointerDown(t){this.modalOpen||t.button===0&&(this.dragging=!0,this.lastPointerX=t.clientX,this.lastPointerY=t.clientY)}onPointerUp(){this.dragging=!1}applyDeadzone(t){return Math.abs(t)<Ul?0:(t-Math.sign(t)*Ul)/(1-Ul)}hasActiveGamepad(){return!!this.getPrimaryGamepad()}getPrimaryGamepad(){if(typeof navigator>"u"||!navigator.getGamepads)return null;const t=navigator.getGamepads();for(const e of t)if(e&&e.connected)return e;return null}}function tm(s){const{umaScreenX:t,umaScreenY:e,umaAlpha:n,umaState:i,zoom:a,umaConfig:r,cameraId:l,stateElapsed:o=99,occlusionRatio:c=0}=s;if(!(t>=.04&&t<=.96&&e>=.06&&e<=.94&&n>.25))return{focusScore:4,compositionScore:2,behaviorBonus:0,bonuses:[],totalScore:6,rank:"C",label:"対象フレーム外"};const d=t-.5,f=e-.52,u=Math.hypot(d,f),p=Math.max(0,1-u/.52),S=Math.round(p*30),m=Math.min(1,Math.max(.38,(a-.85)/1.35)),g=Math.round(m*n*40),b=r.behaviors[i].scoreBonus,w=[];i==="SECRET_SHOPPING"&&w.push({id:"SECRET",label:"SECRET",points:18}),i==="STARTLED"&&o<=2.2&&u<.36&&w.push({id:"EYE_CONTACT",label:"カメラ目線",points:12}),l==="DRONE"&&a>=1.65&&u<.26&&w.push({id:"CLOSE_UP",label:"至近距離",points:10});let y=0;c>=.08&&c<=.68?w.push({id:"COVER_PEEK",label:"物陰チラ見え",points:10}):c>.78&&(y=12),i==="PHONE"&&u<.34&&y===0?w.push({id:"NIGHT_PHONE",label:"深夜のスマホ",points:8}):i==="SNACK"&&u<.34&&y===0&&w.push({id:"MIDNIGHT_SNACK",label:"夜食タイム",points:8}),w.sort((T,C)=>C.points-T.points);const R=w.slice(0,2),E=R.reduce((T,C)=>T+C.points,0),v=Math.max(11,Math.min(100,g+S+b+E-y));let _="C",N="微かな記録";return v>=82?(_="S",N="決定的瞬間！"):v>=64?(_="A",N="鮮明な証拠写真"):v>=42&&(_="B",N="観察記録"),{focusScore:g,compositionScore:S,behaviorBonus:b,bonuses:R,totalScore:v,rank:_,label:N}}const _n='"JetBrains Mono", "Consolas", "SFMono-Regular", monospace',ts='"Hiragino Kaku Gothic ProN", "BIZ UDPGothic", "Yu Gothic UI", "Noto Sans JP", sans-serif',Zr={C:1,B:2,A:3,S:4};function Ju(s){const t=s.trim();if(t.startsWith("20XX年mm月dd日"))return t;const e=t.match(/(\d{2}:\d{2}:\d{2})$/);return e?`20XX年mm月dd日 ${e[1]}`:t}function em(s,t="Stage 01 深夜のコンビニ前"){const e=(s.score.bonuses??[]).slice(0,2),n=e.length>0?` [${e.map(i=>`+${i.label}`).join(" ")}]`:"";return["【ゆーまらぼ 観測報告】",`FILE: UMA-001（${s.umaName}） / ${s.stateLabel}${n}`,`場所: ${t}（${s.cameraLabel}）`,`評価: RANK ${s.score.rank} / SCORE ${s.score.totalScore}pt（${s.score.label}）`,"#ゆーまらぼ #UMALAB"].join(`
`)}async function nm(s,t="Stage 01 深夜のコンビニ前"){const e=await ju(s.imageDataUrl),n=1280,i=720,a=44,r=64,l=document.createElement("canvas");l.width=n,l.height=i;const o=l.getContext("2d");o.fillStyle="#0b101b",o.fillRect(0,0,n,i);const c=o.createLinearGradient(0,0,0,a);c.addColorStop(0,"#121a2b"),c.addColorStop(1,"#0d1422"),o.fillStyle=c,o.fillRect(0,0,n,a),o.fillStyle="rgba(148, 176, 212, 0.22)",o.fillRect(0,a-1,n,1),Ei(o,18,10,62,24,4),o.fillStyle="rgba(255, 88, 104, 0.14)",o.fill(),o.strokeStyle="rgba(255, 88, 104, 0.48)",o.lineWidth=1,o.stroke(),o.save(),o.shadowColor="rgba(255, 88, 104, 0.85)",o.shadowBlur=7,o.fillStyle="#ff5868",o.beginPath(),o.arc(31,22,4.2,0,Math.PI*2),o.fill(),o.restore(),o.font=`700 12.5px ${_n}`,o.fillStyle="#ff9fa8",o.textBaseline="middle",o.fillText("REC",42,22.5),o.font=`700 15px ${_n}`,o.fillStyle="#eaf1fb";const h=`UMA-LAB :: ${s.cameraLabel}`;o.fillText(h,94,22.5);const d=o.measureText(h).width,f=Math.round(94+d+14);o.fillStyle="rgba(148, 176, 212, 0.28)",o.fillRect(f,13,1,18),o.font=`600 13px ${ts}`,o.fillStyle="#9bb2cf",o.fillText(t,f+14,22.5),o.textAlign="right",o.font=`600 14px ${_n}, ${ts}`,o.fillStyle="#d6e4f7",o.fillText(Ju(s.timestamp),n-20,22.5),o.textAlign="left";const u=12,p=a+8,S=n-24,m=i-a-r-16;o.save(),o.beginPath(),o.rect(u,p,S,m),o.clip();const g=e.naturalWidth/Math.max(1,e.naturalHeight),b=S/m;let w=0,y=0,R=e.naturalWidth,E=e.naturalHeight;g>b?(R=e.naturalHeight*b,w=(e.naturalWidth-R)*.5):(E=e.naturalWidth/b,y=(e.naturalHeight-E)*.5);const v=R<S*.98||E<m*.98;o.imageSmoothingEnabled=!v,v||(o.imageSmoothingQuality="high"),o.drawImage(e,w,y,R,E,u,p,S,m),o.restore(),o.save(),o.strokeStyle="rgba(235, 246, 255, 0.72)",o.lineWidth=1.8,o.shadowColor="rgba(8, 12, 22, 0.8)",o.shadowBlur=3;const _=14,N=20;Kr(o,u+_,p+_,N,1,1),Kr(o,u+S-_,p+_,N,-1,1),Kr(o,u+_,p+m-_,N,1,-1),Kr(o,u+S-_,p+m-_,N,-1,-1),o.restore(),o.strokeStyle="rgba(148, 176, 212, 0.30)",o.lineWidth=1,o.strokeRect(u+.5,p+.5,S-1,m-1);const T=i-r,C=o.createLinearGradient(0,T,0,i);C.addColorStop(0,"#101829"),C.addColorStop(1,"#0b101b"),o.fillStyle=C,o.fillRect(0,T,n,r),o.fillStyle="rgba(148, 176, 212, 0.22)",o.fillRect(0,T,n,1);const z=20,U=T+21;Ei(o,z,U-10,108,20,4),o.fillStyle="rgba(92, 225, 230, 0.12)",o.fill(),o.strokeStyle="rgba(92, 225, 230, 0.42)",o.lineWidth=1,o.stroke(),o.font=`700 11.5px ${_n}`,o.fillStyle="#7ce8ec",o.textBaseline="middle",o.fillText("FILE: UMA-001",z+8,U),o.font=`700 16px ${ts}`,o.fillStyle="#eff5fd",o.fillText(`／  ${s.stateLabel}`,z+116,U);const P=T+46,L=(s.score.bonuses??[]).slice(0,2);let $=z;if(L.length>0)for(const _e of L){const Ft=`+${_e.label}`,Zt=_e.id==="SECRET";o.font=`700 11px ${_n}`;const ue=Math.ceil(o.measureText(Ft).width)+16;o.save(),Zt&&(o.shadowColor="rgba(245, 197, 107, 0.38)",o.shadowBlur=7),Ei(o,$,P-10,ue,19,9.5),o.fillStyle=Zt?"rgba(245, 197, 107, 0.20)":"rgba(93, 228, 181, 0.14)",o.fill(),o.strokeStyle=Zt?"rgba(245, 197, 107, 0.78)":"rgba(93, 228, 181, 0.45)",o.lineWidth=Zt?1.25:1,o.stroke(),o.restore(),o.fillStyle=Zt?"#ffe4a1":"#baf6e4",o.fillText(Ft,$+8,P),$+=ue+8}else{const _e=s.score.totalScore>10?"STATUS: VERIFIED":"STATUS: OUT OF FRAME";o.font=`700 10.5px ${_n}`;const Ft=Math.ceil(o.measureText(_e).width)+16;Ei(o,$,P-10,Ft,19,9.5),o.fillStyle="rgba(148, 176, 212, 0.12)",o.fill(),o.strokeStyle="rgba(148, 176, 212, 0.34)",o.lineWidth=1,o.stroke(),o.fillStyle="#b4c7df",o.fillText(_e,$+8,P),$+=Ft+10}o.font=`500 11px ${_n}`,o.fillStyle="#6f87a6",o.fillText(`ZOOM ${s.zoom.toFixed(2)}x   |   ID ${s.id}`,$+4,P);const V=s.score.rank==="S",et=V?"#f5c56b":s.score.rank==="A"?"#6ee7d8":s.score.rank==="B"?"#89b4fa":"#94a3b8",X=n-20,it=T+48;o.textAlign="right",o.font=`700 13px ${ts}`,o.fillStyle="rgba(218, 232, 248, 0.84)",o.fillText("ゆーまらぼ",X,it);const gt=o.measureText("ゆーまらぼ").width;o.fillStyle="#5ce1e6",o.fillRect(X-gt-10,it-3,4,4);const yt=T+21;o.font=`700 13.5px ${_n}`,o.fillStyle=V?"#fae1a8":"#b8cce3";const It=`SCORE ${s.score.totalScore}pt`;o.fillText(It,X,yt);const Z=o.measureText(It).width,ft=`RANK ${s.score.rank}`;o.font=`800 13.5px ${_n}`;const Pt=o.measureText(ft).width,Lt=Math.ceil(Pt)+20,St=X-Z-14-Lt,Yt=yt-12;return o.save(),V&&(o.shadowColor="rgba(245, 197, 107, 0.45)",o.shadowBlur=10),Ei(o,St,Yt,Lt,24,5),o.fillStyle=V?"rgba(245, 197, 107, 0.20)":"rgba(92, 225, 230, 0.11)",o.fill(),o.strokeStyle=et,o.lineWidth=V?1.5:1.1,o.stroke(),o.restore(),o.textAlign="center",o.fillStyle=et,o.fillText(ft,St+Lt*.5,yt+.5),o.textAlign="left",o.strokeStyle="rgba(148, 176, 212, 0.24)",o.lineWidth=1,o.strokeRect(.5,.5,n-1,i-1),Qu(l)}async function im(s,t,e="Stage 01 深夜のコンビニ前"){const a=document.createElement("canvas");a.width=1280,a.height=720;const r=a.getContext("2d");r.fillStyle="#0b101b",r.fillRect(0,0,1280,720);const l=82,o=r.createLinearGradient(0,0,0,l);o.addColorStop(0,"#162238"),o.addColorStop(1,"#0e1626"),r.fillStyle=o,r.fillRect(0,0,1280,l),r.fillStyle="rgba(93, 228, 181, 0.35)",r.fillRect(0,l-1,1280,1),r.textBaseline="middle",r.font=`700 12px ${_n}`,r.fillStyle="#5ce1e6",r.fillText("STAGE 01 :: OBSERVATION COMPLETE",28,22),r.font=`800 22px ${ts}`,r.fillStyle="#f1f6fc",r.fillText("STAGE 01 観測報告書 :: 調査完了",28,48),r.font=`500 12.5px ${ts}`,r.fillStyle="#96aecb",r.fillText(`対象: ${t.codeName}（${t.name}）  ／  ${e}  ／  全${t.behaviorOrder.length}行動コンプリート`,28,70),r.save(),r.translate(1172,42),r.rotate(-.065),r.shadowColor="rgba(93, 228, 181, 0.32)",r.shadowBlur=12,Ei(r,-74,-22,148,44,6),r.fillStyle="rgba(93, 228, 181, 0.11)",r.fill(),r.strokeStyle="rgba(93, 228, 181, 0.85)",r.lineWidth=2,r.stroke(),r.shadowBlur=0,r.textAlign="center",r.font=`800 18px ${_n}`,r.fillStyle="#5de4b5",r.fillText("VERIFIED",0,-4),r.font=`700 10px ${_n}`,r.fillStyle="#baf6e4",r.fillText("6 / 6 LOGGED",0,12),r.restore(),r.textAlign="left";const c=await Promise.all(t.behaviorOrder.map(async E=>{const v=s.discoveredBehaviors[E],_=sm(s.photos,E),N=v?.bestPhotoDataUrl??_?.imageDataUrl??"";let T=null;if(N)try{T=await ju(N)}catch{T=null}return{stateId:E,cfg:t.behaviors[E],disc:v,fallbackPhoto:_,img:T}})),h=28,d=98,f=18,u=16,p=3,S=Math.floor((1280-h*2-f*(p-1))/p),m=254,g=204;c.forEach((E,v)=>{const _=v%p,N=Math.floor(v/p),T=h+_*(S+f),C=d+N*(m+u);if(Ei(r,T,C,S,m,8),r.fillStyle="#131d30",r.fill(),r.strokeStyle="rgba(148, 176, 212, 0.28)",r.lineWidth=1,r.stroke(),r.save(),rm(r,T+1,C+1,S-2,g,7),r.clip(),r.fillStyle="#090e18",r.fillRect(T+1,C+1,S-2,g),E.img){const V=E.img.naturalWidth/Math.max(1,E.img.naturalHeight),et=(S-2)/g;let X=0,it=0,gt=E.img.naturalWidth,yt=E.img.naturalHeight;V>et?(gt=E.img.naturalHeight*et,X=(E.img.naturalWidth-gt)*.5):(yt=E.img.naturalWidth/et,it=(E.img.naturalHeight-yt)*.5),r.imageSmoothingEnabled=!0,r.imageSmoothingQuality="high",r.drawImage(E.img,X,it,gt,yt,T+1,C+1,S-2,g)}else r.textAlign="center",r.font=`700 13px ${_n}`,r.fillStyle="#5a708c",r.fillText("DATA LOGGED",T+S*.5,C+g*.5),r.textAlign="left";r.restore(),r.font=`700 10.5px ${_n}`;const z=E.cfg.shortTag,U=Math.ceil(r.measureText(z).width)+14;Ei(r,T+8,C+8,U,19,4),r.fillStyle="rgba(9, 14, 24, 0.80)",r.fill(),r.strokeStyle="rgba(148, 176, 212, 0.36)",r.lineWidth=1,r.stroke(),r.fillStyle="#e4f2ff",r.fillText(z,T+15,C+18);const P=E.disc?.bestRank??E.fallbackPhoto?.score.rank??null,L=E.disc?.bestScore??E.fallbackPhoto?.score.totalScore??null;if(P){const V=P==="S"?"#f5c56b":P==="A"?"#6ee7d8":P==="B"?"#89b4fa":"#94a3b8";Ei(r,T+S-36,C+g-30,28,22,4),r.fillStyle=V,r.fill(),r.textAlign="center",r.font=`800 13.5px ${_n}`,r.fillStyle="#0b101b",r.fillText(P,T+S-22,C+g-18.5),r.textAlign="left"}r.font=`700 14px ${ts}`,r.fillStyle="#edf4fc",r.fillText(E.cfg.label,T+12,C+g+19),r.font=`600 11px ${_n}`,r.fillStyle="#8fa6c2";const $=`${L!==null?`BEST ${L}pt`:"記録済み"}  ・  ${E.disc?.count??1}回観測`;r.fillText($,T+12,C+g+38)});const b=638;r.fillStyle="#101829",r.fillRect(0,b,1280,720-b),r.fillStyle="rgba(148, 176, 212, 0.22)",r.fillRect(0,b,1280,1);const w=am(s);[{label:"TOTAL SHOTS",value:`${w.totalShots}枚`,accent:"#eaf1fb"},{label:"BEST RECORD",value:`${w.bestScore}pt${w.bestRank?` (RANK ${w.bestRank})`:""}`,accent:w.bestRank==="S"?"#f5c56b":"#6ee7d8"},{label:"RANK S CAPTURES",value:`${w.rankSCount}回`,accent:"#f5c56b"}].forEach((E,v)=>{const _=28+v*276;Ei(r,_,b+14,258,54,7),r.fillStyle="#162136",r.fill(),r.strokeStyle="rgba(148, 176, 212, 0.24)",r.lineWidth=1,r.stroke(),r.font=`700 10px ${_n}`,r.fillStyle="#8aa2be",r.fillText(E.label,_+14,b+30),r.font=`800 18px ${_n}`,r.fillStyle=E.accent,r.fillText(E.value,_+14,b+52)}),r.textAlign="right",r.font=`600 11px ${_n}`,r.fillStyle="#6f87a6",r.fillText("UMA-LAB :: ARCHIVE RECORD",1252,b+32),r.font=`700 16px ${ts}`,r.fillStyle="#eaf1fb",r.fillText("ゆーまらぼ",1252,b+55);const R=r.measureText("ゆーまらぼ").width;return r.fillStyle="#5ce1e6",r.fillRect(1252-R-12,b+51,5,5),r.textAlign="left",r.strokeStyle="rgba(93, 228, 181, 0.34)",r.lineWidth=1,r.strokeRect(.5,.5,1279,719),Qu(a)}function sm(s,t){let e=null;for(const n of s)n.state===t&&(!e||n.score.totalScore>e.score.totalScore)&&(e=n);return e}function am(s){let t=s.bestScoreEver??0,e=s.bestRankEver??null,n=0;for(const i of s.photos)i.score.totalScore>t&&(t=i.score.totalScore),(!e||Zr[i.score.rank]>Zr[e])&&(e=i.score.rank),i.score.rank==="S"&&n++;for(const i of Object.values(s.discoveredBehaviors))i&&(typeof i.bestScore=="number"&&i.bestScore>t&&(t=i.bestScore),i.bestRank&&(!e||Zr[i.bestRank]>Zr[e])&&(e=i.bestRank));return{totalShots:Math.max(s.totalShots,s.photos.length),bestScore:t,bestRank:e,rankSCount:Math.max(s.rankSCount??0,n)}}function Ei(s,t,e,n,i,a){const r=Math.min(a,n*.5,i*.5);s.beginPath(),s.moveTo(t+r,e),s.lineTo(t+n-r,e),s.quadraticCurveTo(t+n,e,t+n,e+r),s.lineTo(t+n,e+i-r),s.quadraticCurveTo(t+n,e+i,t+n-r,e+i),s.lineTo(t+r,e+i),s.quadraticCurveTo(t,e+i,t,e+i-r),s.lineTo(t,e+r),s.quadraticCurveTo(t,e,t+r,e),s.closePath()}function rm(s,t,e,n,i,a){const r=Math.min(a,n*.5,i*.5);s.beginPath(),s.moveTo(t+r,e),s.lineTo(t+n-r,e),s.quadraticCurveTo(t+n,e,t+n,e+r),s.lineTo(t+n,e+i),s.lineTo(t,e+i),s.lineTo(t,e+r),s.quadraticCurveTo(t,e,t+r,e),s.closePath()}function Qu(s){return new Promise((t,e)=>{s.toBlob(n=>{n?t(n):e(new Error("PNG generation failed"))},"image/png")})}function Kr(s,t,e,n,i,a){s.beginPath(),s.moveTo(t+i*n,e),s.lineTo(t,e),s.lineTo(t,e+a*n),s.stroke()}function ju(s){return new Promise((t,e)=>{const n=new Image;n.onload=()=>t(n),n.onerror=i=>e(i),n.src=s})}/**
 * @license
 * Copyright 2010-2026 Three.js Authors
 * SPDX-License-Identifier: MIT
 */const Sh="188",om=0,Ed=1,lm=2,Io=1,tf=2,Ka=3,Ms=0,Gn=1,Qe=2,pa=0,Qa=1,ei=2,wd=3,Td=4,cm=5,da=100,hm=101,dm=102,um=103,fm=104,pm=200,mm=201,gm=202,vm=203,ef=204,nf=205,Sm=206,xm=207,_m=208,ym=209,Mm=210,bm=211,Em=212,wm=213,Tm=214,Dc=0,Lc=1,Nc=2,rr=3,Ic=4,Oc=5,Uc=6,Fc=7,xh=0,Rm=1,Am=2,wi=0,sf=1,af=2,rf=3,of=4,lf=5,cf=6,hf=7,df=300,es=301,bs=302,Oo=303,Uo=304,Es=1e3,Xt=1001,Bc=1002,Me=1003,Fl=1004,Rd=1005,mn=1006,Cm=1007,va=1008,zn=1009,uf=1010,ff=1011,or=1012,_h=1013,ai=1014,ni=1015,mi=1016,yh=1017,Mh=1018,Sa=1020,pf=35902,mf=35899,gf=1021,vf=1022,ii=1023,Bi=1026,Ii=1027,bh=1028,Eh=1029,ws=1030,wh=1031,Th=1033,Fo=33776,Bo=33777,ko=33778,zo=33779,kc=35840,zc=35841,Gc=35842,Hc=35843,Vc=36196,Wc=37492,Xc=37496,qc=37488,Yc=37489,Wo=37490,$c=37491,Zc=37808,Kc=37809,Jc=37810,Qc=37811,jc=37812,th=37813,eh=37814,nh=37815,ih=37816,sh=37817,ah=37818,rh=37819,oh=37820,lh=37821,ch=36492,hh=36494,dh=36495,uh=36283,fh=36284,Xo=36285,ph=36286,Pm=3200,Dm=3201,lr=0,Lm=1,ji="",Cn="srgb",qo="srgb-linear",Yo="linear",Be="srgb",Bl=7680,Nm=519,Im=512,Om=513,Um=514,Sf=515,Fm=516,Bm=517,xf=518,_f=519,yf=35044,Ad="300 es",pi=2e3,cr=2001;function km(s){for(let t=s.length-1;t>=0;--t)if(s[t]>=65535)return!0;return!1}function hr(s){return document.createElementNS("http://www.w3.org/1999/xhtml",s)}function zm(){const s=hr("canvas");return s.style.display="block",s}const Cd={};function $o(...s){const t="THREE."+s.shift();console.log(t,...s)}function Mf(s){const t=s[0];if(typeof t=="string"&&t.startsWith("TSL:")){const e=s[1];e&&e.isStackTrace?s[0]+=" "+e.getLocation():s[1]='Stack trace not available. Enable "THREE.Node.captureStackTrace" to capture stack traces.'}return s}function ie(...s){s=Mf(s);const t="THREE."+s.shift();{const e=s[0];e&&e.isStackTrace?console.warn(e.getError(t)):console.warn(t,...s)}}function Ae(...s){s=Mf(s);const t="THREE."+s.shift();{const e=s[0];e&&e.isStackTrace?console.error(e.getError(t)):console.error(t,...s)}}function Ui(...s){const t=s.join(" ");t in Cd||(Cd[t]=!0,ie(...s))}function Gm(s,t,e){return new Promise(function(n,i){function a(){switch(s.clientWaitSync(t,s.SYNC_FLUSH_COMMANDS_BIT,0)){case s.WAIT_FAILED:i();break;case s.TIMEOUT_EXPIRED:setTimeout(a,e);break;default:n()}}setTimeout(a,e)})}const Hm={[Dc]:Dc,[Nc]:Uc,[Ic]:Ic,[rr]:Oc,[Lc]:Lc,[Uc]:Nc,[Fc]:Fc,[Oc]:rr};class Ts{addEventListener(t,e){this._listeners===void 0&&(this._listeners={});const n=this._listeners;n[t]===void 0&&(n[t]=[]),n[t].indexOf(e)===-1&&n[t].push(e)}hasEventListener(t,e){const n=this._listeners;return n===void 0?!1:n[t]!==void 0&&n[t].indexOf(e)!==-1}removeEventListener(t,e){const n=this._listeners;if(n===void 0)return;const i=n[t];if(i!==void 0){const a=i.indexOf(e);a!==-1&&i.splice(a,1)}}dispatchEvent(t){const e=this._listeners;if(e===void 0)return;const n=e[t.type];if(n!==void 0){t.target=this;const i=n.slice(0);for(let a=0,r=i.length;a<r;a++)i[a].call(this,t);t.target=null}}}const Dn=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"];let Pd=1234567;const ja=Math.PI/180,xa=180/Math.PI;function ss(){const s=Math.random()*4294967295|0,t=Math.random()*4294967295|0,e=Math.random()*4294967295|0,n=Math.random()*4294967295|0;return(Dn[s&255]+Dn[s>>8&255]+Dn[s>>16&255]+Dn[s>>24&255]+"-"+Dn[t&255]+Dn[t>>8&255]+"-"+Dn[t>>16&15|64]+Dn[t>>24&255]+"-"+Dn[e&63|128]+Dn[e>>8&255]+"-"+Dn[e>>16&255]+Dn[e>>24&255]+Dn[n&255]+Dn[n>>8&255]+Dn[n>>16&255]+Dn[n>>24&255]).toLowerCase()}function pe(s,t,e){return Math.max(t,Math.min(e,s))}function Rh(s,t){return(s%t+t)%t}function Vm(s,t,e,n,i){return n+(s-t)*(i-n)/(e-t)}function Wm(s,t,e){return s!==t?(e-s)/(t-s):0}function tr(s,t,e){return(1-e)*s+e*t}function Xm(s,t,e,n){return tr(s,t,1-Math.exp(-e*n))}function qm(s,t=1){return t-Math.abs(Rh(s,t*2)-t)}function Ym(s,t,e){return s<=t?0:s>=e?1:(s=(s-t)/(e-t),s*s*(3-2*s))}function $m(s,t,e){return s<=t?0:s>=e?1:(s=(s-t)/(e-t),s*s*s*(s*(s*6-15)+10))}function Zm(s,t){return s+Math.floor(Math.random()*(t-s+1))}function Km(s,t){return s+Math.random()*(t-s)}function Jm(s){return s*(.5-Math.random())}function Qm(s){s!==void 0&&(Pd=s);let t=Pd+=1831565813;return t=Math.imul(t^t>>>15,t|1),t^=t+Math.imul(t^t>>>7,t|61),((t^t>>>14)>>>0)/4294967296}function jm(s){return s*ja}function t0(s){return s*xa}function e0(s){return s>0&&Number.isInteger(s)&&2**Math.round(Math.log2(s))===s}function n0(s){return Math.pow(2,Math.ceil(Math.log2(s)))}function Zo(s){return Math.pow(2,Math.floor(Math.log2(s)))}function i0(s,t,e,n,i){const a=Math.cos,r=Math.sin,l=a(e/2),o=r(e/2),c=a((t+n)/2),h=r((t+n)/2),d=a((t-n)/2),f=r((t-n)/2),u=a((n-t)/2),p=r((n-t)/2);switch(i){case"XYX":s.set(l*h,o*d,o*f,l*c);break;case"YZY":s.set(o*f,l*h,o*d,l*c);break;case"ZXZ":s.set(o*d,o*f,l*h,l*c);break;case"XZX":s.set(l*h,o*p,o*u,l*c);break;case"YXY":s.set(o*u,l*h,o*p,l*c);break;case"ZYZ":s.set(o*p,o*u,l*h,l*c);break;default:ie("MathUtils: .setQuaternionFromProperEuler() encountered an unknown order: "+i)}}function tl(s){switch(s.constructor){case Uint32Array:return 4294967295;case Uint16Array:return 65535;case Uint8Array:case Uint8ClampedArray:return 255;case Int32Array:return 2147483647;case Int16Array:return 32767;case Int8Array:return 127;default:return}}function Ah(s,t){if(t.constructor===Float32Array||typeof Float16Array<"u"&&t.constructor===Float16Array)return s;const e=tl(t);if(e===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.max(s/e,-1)}function Ch(s,t){if(t.constructor===Float32Array||typeof Float16Array<"u"&&t.constructor===Float16Array)return s;const e=tl(t);if(e===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.round(s*e)}const er={DEG2RAD:ja,RAD2DEG:xa,generateUUID:ss,clamp:pe,euclideanModulo:Rh,mapLinear:Vm,inverseLerp:Wm,lerp:tr,damp:Xm,pingpong:qm,smoothstep:Ym,smootherstep:$m,randInt:Zm,randFloat:Km,randFloatSpread:Jm,seededRandom:Qm,degToRad:jm,radToDeg:t0,isPowerOfTwo:e0,ceilPowerOfTwo:n0,floorPowerOfTwo:Zo,setQuaternionFromProperEuler:i0,normalize:Ch,denormalize:Ah};class Ut{static{this.prototype.isVector2=!0}constructor(t=0,e=0){this.x=t,this.y=e}get width(){return this.x}set width(t){this.x=t}get height(){return this.y}set height(t){this.y=t}set(t,e){return this.x=t,this.y=e,this}setScalar(t){return this.x=t,this.y=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;default:throw new Error("THREE.Vector2: index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;default:throw new Error("THREE.Vector2: index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y)}copy(t){return this.x=t.x,this.y=t.y,this}add(t){return this.x+=t.x,this.y+=t.y,this}addScalar(t){return this.x+=t,this.y+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this}subScalar(t){return this.x-=t,this.y-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this}multiply(t){return this.x*=t.x,this.y*=t.y,this}multiplyScalar(t){return this.x*=t,this.y*=t,this}divide(t){return this.x/=t.x,this.y/=t.y,this}divideScalar(t){return this.multiplyScalar(1/t)}applyMatrix3(t){const e=this.x,n=this.y,i=t.elements;return this.x=i[0]*e+i[3]*n+i[6],this.y=i[1]*e+i[4]*n+i[7],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this}clamp(t,e){return this.x=pe(this.x,t.x,e.x),this.y=pe(this.y,t.y,e.y),this}clampScalar(t,e){return this.x=pe(this.x,t,e),this.y=pe(this.y,t,e),this}clampLength(t,e){const n=this.length();return this.divideScalar(n||1).multiplyScalar(pe(n,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(t){return this.x*t.x+this.y*t.y}cross(t){return this.x*t.y-this.y*t.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(t){const e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;const n=this.dot(t)/e;return Math.acos(pe(n,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){const e=this.x-t.x,n=this.y-t.y;return e*e+n*n}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this}equals(t){return t.x===this.x&&t.y===this.y}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this}rotateAround(t,e){const n=Math.cos(e),i=Math.sin(e),a=this.x-t.x,r=this.y-t.y;return this.x=a*n-r*i+t.x,this.y=a*i+r*n+t.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}}class ya{constructor(t=0,e=0,n=0,i=1){this.isQuaternion=!0,this._x=t,this._y=e,this._z=n,this._w=i}static slerpFlat(t,e,n,i,a,r,l){let o=n[i+0],c=n[i+1],h=n[i+2],d=n[i+3],f=a[r+0],u=a[r+1],p=a[r+2],S=a[r+3];if(d!==S||o!==f||c!==u||h!==p){let m=o*f+c*u+h*p+d*S;m<0&&(f=-f,u=-u,p=-p,S=-S,m=-m);let g=1-l;if(m<.9995){const b=Math.acos(m),w=Math.sin(b);g=Math.sin(g*b)/w,l=Math.sin(l*b)/w,o=o*g+f*l,c=c*g+u*l,h=h*g+p*l,d=d*g+S*l}else{o=o*g+f*l,c=c*g+u*l,h=h*g+p*l,d=d*g+S*l;const b=1/Math.sqrt(o*o+c*c+h*h+d*d);o*=b,c*=b,h*=b,d*=b}}t[e]=o,t[e+1]=c,t[e+2]=h,t[e+3]=d}static multiplyQuaternionsFlat(t,e,n,i,a,r){const l=n[i],o=n[i+1],c=n[i+2],h=n[i+3],d=a[r],f=a[r+1],u=a[r+2],p=a[r+3];return t[e]=l*p+h*d+o*u-c*f,t[e+1]=o*p+h*f+c*d-l*u,t[e+2]=c*p+h*u+l*f-o*d,t[e+3]=h*p-l*d-o*f-c*u,t}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get w(){return this._w}set w(t){this._w=t,this._onChangeCallback()}set(t,e,n,i){return this._x=t,this._y=e,this._z=n,this._w=i,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(t){return this._x=t.x,this._y=t.y,this._z=t.z,this._w=t.w,this._onChangeCallback(),this}setFromEuler(t,e=!0){const n=t._x,i=t._y,a=t._z,r=t._order,l=Math.cos,o=Math.sin,c=l(n/2),h=l(i/2),d=l(a/2),f=o(n/2),u=o(i/2),p=o(a/2);switch(r){case"XYZ":this._x=f*h*d+c*u*p,this._y=c*u*d-f*h*p,this._z=c*h*p+f*u*d,this._w=c*h*d-f*u*p;break;case"YXZ":this._x=f*h*d+c*u*p,this._y=c*u*d-f*h*p,this._z=c*h*p-f*u*d,this._w=c*h*d+f*u*p;break;case"ZXY":this._x=f*h*d-c*u*p,this._y=c*u*d+f*h*p,this._z=c*h*p+f*u*d,this._w=c*h*d-f*u*p;break;case"ZYX":this._x=f*h*d-c*u*p,this._y=c*u*d+f*h*p,this._z=c*h*p-f*u*d,this._w=c*h*d+f*u*p;break;case"YZX":this._x=f*h*d+c*u*p,this._y=c*u*d+f*h*p,this._z=c*h*p-f*u*d,this._w=c*h*d-f*u*p;break;case"XZY":this._x=f*h*d-c*u*p,this._y=c*u*d-f*h*p,this._z=c*h*p+f*u*d,this._w=c*h*d+f*u*p;break;default:ie("Quaternion: .setFromEuler() encountered an unknown order: "+r)}return e===!0&&this._onChangeCallback(),this}setFromAxisAngle(t,e){const n=e/2,i=Math.sin(n);return this._x=t.x*i,this._y=t.y*i,this._z=t.z*i,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(t){const e=t.elements,n=e[0],i=e[4],a=e[8],r=e[1],l=e[5],o=e[9],c=e[2],h=e[6],d=e[10],f=n+l+d;if(f>0){const u=.5/Math.sqrt(f+1);this._w=.25/u,this._x=(h-o)*u,this._y=(a-c)*u,this._z=(r-i)*u}else if(n>l&&n>d){const u=2*Math.sqrt(1+n-l-d);this._w=(h-o)/u,this._x=.25*u,this._y=(i+r)/u,this._z=(a+c)/u}else if(l>d){const u=2*Math.sqrt(1+l-n-d);this._w=(a-c)/u,this._x=(i+r)/u,this._y=.25*u,this._z=(o+h)/u}else{const u=2*Math.sqrt(1+d-n-l);this._w=(r-i)/u,this._x=(a+c)/u,this._y=(o+h)/u,this._z=.25*u}return this._onChangeCallback(),this}setFromUnitVectors(t,e){let n=t.dot(e)+1;return n<1e-8?(n=0,Math.abs(t.x)>Math.abs(t.z)?(this._x=-t.y,this._y=t.x,this._z=0,this._w=n):(this._x=0,this._y=-t.z,this._z=t.y,this._w=n)):(this._x=t.y*e.z-t.z*e.y,this._y=t.z*e.x-t.x*e.z,this._z=t.x*e.y-t.y*e.x,this._w=n),this.normalize()}angleTo(t){return 2*Math.acos(Math.abs(pe(this.dot(t),-1,1)))}rotateTowards(t,e){const n=this.angleTo(t);if(n===0)return this;const i=Math.min(1,e/n);return this.slerp(t,i),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(t){return this._x*t._x+this._y*t._y+this._z*t._z+this._w*t._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let t=this.length();return t===0?(this._x=0,this._y=0,this._z=0,this._w=1):(t=1/t,this._x=this._x*t,this._y=this._y*t,this._z=this._z*t,this._w=this._w*t),this._onChangeCallback(),this}multiply(t){return this.multiplyQuaternions(this,t)}premultiply(t){return this.multiplyQuaternions(t,this)}multiplyQuaternions(t,e){const n=t._x,i=t._y,a=t._z,r=t._w,l=e._x,o=e._y,c=e._z,h=e._w;return this._x=n*h+r*l+i*c-a*o,this._y=i*h+r*o+a*l-n*c,this._z=a*h+r*c+n*o-i*l,this._w=r*h-n*l-i*o-a*c,this._onChangeCallback(),this}slerp(t,e){let n=t._x,i=t._y,a=t._z,r=t._w,l=this.dot(t);l<0&&(n=-n,i=-i,a=-a,r=-r,l=-l);let o=1-e;if(l<.9995){const c=Math.acos(l),h=Math.sin(c);o=Math.sin(o*c)/h,e=Math.sin(e*c)/h,this._x=this._x*o+n*e,this._y=this._y*o+i*e,this._z=this._z*o+a*e,this._w=this._w*o+r*e,this._onChangeCallback()}else this._x=this._x*o+n*e,this._y=this._y*o+i*e,this._z=this._z*o+a*e,this._w=this._w*o+r*e,this.normalize();return this}slerpQuaternions(t,e,n){return this.copy(t).slerp(e,n)}random(){const t=2*Math.PI*Math.random(),e=2*Math.PI*Math.random(),n=Math.random(),i=Math.sqrt(1-n),a=Math.sqrt(n);return this.set(i*Math.sin(t),i*Math.cos(t),a*Math.sin(e),a*Math.cos(e))}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._w===this._w}fromArray(t,e=0){return this._x=t[e],this._y=t[e+1],this._z=t[e+2],this._w=t[e+3],this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._w,t}fromBufferAttribute(t,e){return this._x=t.getX(e),this._y=t.getY(e),this._z=t.getZ(e),this._w=t.getW(e),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}}class O{static{this.prototype.isVector3=!0}constructor(t=0,e=0,n=0){this.x=t,this.y=e,this.z=n}set(t,e,n){return n===void 0&&(n=this.z),this.x=t,this.y=e,this.z=n,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;default:throw new Error("THREE.Vector3: index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("THREE.Vector3: index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this}multiplyVectors(t,e){return this.x=t.x*e.x,this.y=t.y*e.y,this.z=t.z*e.z,this}applyEuler(t){return this.applyQuaternion(Dd.setFromEuler(t))}applyAxisAngle(t,e){return this.applyQuaternion(Dd.setFromAxisAngle(t,e))}applyMatrix3(t){const e=this.x,n=this.y,i=this.z,a=t.elements;return this.x=a[0]*e+a[3]*n+a[6]*i,this.y=a[1]*e+a[4]*n+a[7]*i,this.z=a[2]*e+a[5]*n+a[8]*i,this}applyNormalMatrix(t){return this.applyMatrix3(t).normalize()}applyMatrix4(t){const e=this.x,n=this.y,i=this.z,a=t.elements,r=1/(a[3]*e+a[7]*n+a[11]*i+a[15]);return this.x=(a[0]*e+a[4]*n+a[8]*i+a[12])*r,this.y=(a[1]*e+a[5]*n+a[9]*i+a[13])*r,this.z=(a[2]*e+a[6]*n+a[10]*i+a[14])*r,this}applyQuaternion(t){const e=this.x,n=this.y,i=this.z,a=t.x,r=t.y,l=t.z,o=t.w,c=2*(r*i-l*n),h=2*(l*e-a*i),d=2*(a*n-r*e);return this.x=e+o*c+r*d-l*h,this.y=n+o*h+l*c-a*d,this.z=i+o*d+a*h-r*c,this}project(t){return this.applyMatrix4(t.matrixWorldInverse).applyMatrix4(t.projectionMatrix)}unproject(t){return this.applyMatrix4(t.projectionMatrixInverse).applyMatrix4(t.matrixWorld)}transformDirection(t){const e=this.x,n=this.y,i=this.z,a=t.elements;return this.x=a[0]*e+a[4]*n+a[8]*i,this.y=a[1]*e+a[5]*n+a[9]*i,this.z=a[2]*e+a[6]*n+a[10]*i,this.normalize()}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this}divideScalar(t){return this.multiplyScalar(1/t)}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this}clamp(t,e){return this.x=pe(this.x,t.x,e.x),this.y=pe(this.y,t.y,e.y),this.z=pe(this.z,t.z,e.z),this}clampScalar(t,e){return this.x=pe(this.x,t,e),this.y=pe(this.y,t,e),this.z=pe(this.z,t,e),this}clampLength(t,e){const n=this.length();return this.divideScalar(n||1).multiplyScalar(pe(n,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this.z=t.z+(e.z-t.z)*n,this}cross(t){return this.crossVectors(this,t)}crossVectors(t,e){const n=t.x,i=t.y,a=t.z,r=e.x,l=e.y,o=e.z;return this.x=i*o-a*l,this.y=a*r-n*o,this.z=n*l-i*r,this}projectOnVector(t){const e=t.lengthSq();if(e===0)return this.set(0,0,0);const n=t.dot(this)/e;return this.copy(t).multiplyScalar(n)}projectOnPlane(t){return kl.copy(this).projectOnVector(t),this.sub(kl)}reflect(t){return this.sub(kl.copy(t).multiplyScalar(2*this.dot(t)))}angleTo(t){const e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;const n=this.dot(t)/e;return Math.acos(pe(n,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){const e=this.x-t.x,n=this.y-t.y,i=this.z-t.z;return e*e+n*n+i*i}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)+Math.abs(this.z-t.z)}setFromSpherical(t){return this.setFromSphericalCoords(t.radius,t.phi,t.theta)}setFromSphericalCoords(t,e,n){const i=Math.sin(e)*t;return this.x=i*Math.sin(n),this.y=Math.cos(e)*t,this.z=i*Math.cos(n),this}setFromCylindrical(t){return this.setFromCylindricalCoords(t.radius,t.theta,t.y)}setFromCylindricalCoords(t,e,n){return this.x=t*Math.sin(e),this.y=n,this.z=t*Math.cos(e),this}setFromMatrixPosition(t){const e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this}setFromMatrixScale(t){const e=this.setFromMatrixColumn(t,0).length(),n=this.setFromMatrixColumn(t,1).length(),i=this.setFromMatrixColumn(t,2).length();return this.x=e,this.y=n,this.z=i,this}setFromMatrixColumn(t,e){return this.fromArray(t.elements,e*4)}setFromMatrix3Column(t,e){return this.fromArray(t.elements,e*3)}setFromEuler(t){return this.x=t._x,this.y=t._y,this.z=t._z,this}setFromColor(t){return this.x=t.r,this.y=t.g,this.z=t.b,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){const t=Math.random()*Math.PI*2,e=Math.random()*2-1,n=Math.sqrt(1-e*e);return this.x=n*Math.cos(t),this.y=e,this.z=n*Math.sin(t),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}}const kl=new O,Dd=new ya;class le{static{this.prototype.isMatrix3=!0}constructor(t,e,n,i,a,r,l,o,c){this.elements=[1,0,0,0,1,0,0,0,1],t!==void 0&&this.set(t,e,n,i,a,r,l,o,c)}set(t,e,n,i,a,r,l,o,c){const h=this.elements;return h[0]=t,h[1]=i,h[2]=l,h[3]=e,h[4]=a,h[5]=o,h[6]=n,h[7]=r,h[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(t){const e=this.elements,n=t.elements;return e[0]=n[0],e[1]=n[1],e[2]=n[2],e[3]=n[3],e[4]=n[4],e[5]=n[5],e[6]=n[6],e[7]=n[7],e[8]=n[8],this}extractBasis(t,e,n){return t.setFromMatrix3Column(this,0),e.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(t){const e=t.elements;return this.set(e[0],e[4],e[8],e[1],e[5],e[9],e[2],e[6],e[10]),this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){const n=t.elements,i=e.elements,a=this.elements,r=n[0],l=n[3],o=n[6],c=n[1],h=n[4],d=n[7],f=n[2],u=n[5],p=n[8],S=i[0],m=i[3],g=i[6],b=i[1],w=i[4],y=i[7],R=i[2],E=i[5],v=i[8];return a[0]=r*S+l*b+o*R,a[3]=r*m+l*w+o*E,a[6]=r*g+l*y+o*v,a[1]=c*S+h*b+d*R,a[4]=c*m+h*w+d*E,a[7]=c*g+h*y+d*v,a[2]=f*S+u*b+p*R,a[5]=f*m+u*w+p*E,a[8]=f*g+u*y+p*v,this}multiplyScalar(t){const e=this.elements;return e[0]*=t,e[3]*=t,e[6]*=t,e[1]*=t,e[4]*=t,e[7]*=t,e[2]*=t,e[5]*=t,e[8]*=t,this}determinant(){const t=this.elements,e=t[0],n=t[1],i=t[2],a=t[3],r=t[4],l=t[5],o=t[6],c=t[7],h=t[8];return e*r*h-e*l*c-n*a*h+n*l*o+i*a*c-i*r*o}invert(){const t=this.elements,e=t[0],n=t[1],i=t[2],a=t[3],r=t[4],l=t[5],o=t[6],c=t[7],h=t[8],d=h*r-l*c,f=l*o-h*a,u=c*a-r*o,p=e*d+n*f+i*u;if(p===0)return this.set(0,0,0,0,0,0,0,0,0);const S=1/p;return t[0]=d*S,t[1]=(i*c-h*n)*S,t[2]=(l*n-i*r)*S,t[3]=f*S,t[4]=(h*e-i*o)*S,t[5]=(i*a-l*e)*S,t[6]=u*S,t[7]=(n*o-c*e)*S,t[8]=(r*e-n*a)*S,this}transpose(){let t;const e=this.elements;return t=e[1],e[1]=e[3],e[3]=t,t=e[2],e[2]=e[6],e[6]=t,t=e[5],e[5]=e[7],e[7]=t,this}getNormalMatrix(t){return this.setFromMatrix4(t).invert().transpose()}transposeIntoArray(t){const e=this.elements;return t[0]=e[0],t[1]=e[3],t[2]=e[6],t[3]=e[1],t[4]=e[4],t[5]=e[7],t[6]=e[2],t[7]=e[5],t[8]=e[8],this}setUvTransform(t,e,n,i,a,r,l){const o=Math.cos(a),c=Math.sin(a);return this.set(n*o,n*c,-n*(o*r+c*l)+r+t,-i*c,i*o,-i*(-c*r+o*l)+l+e,0,0,1),this}scale(t,e){return Ui("Matrix3: .scale() is deprecated. Use .makeScale() instead."),this.premultiply(zl.makeScale(t,e)),this}rotate(t){return Ui("Matrix3: .rotate() is deprecated. Use .makeRotation() instead."),this.premultiply(zl.makeRotation(-t)),this}translate(t,e){return Ui("Matrix3: .translate() is deprecated. Use .makeTranslation() instead."),this.premultiply(zl.makeTranslation(t,e)),this}makeTranslation(t,e){return t.isVector2?this.set(1,0,t.x,0,1,t.y,0,0,1):this.set(1,0,t,0,1,e,0,0,1),this}makeRotation(t){const e=Math.cos(t),n=Math.sin(t);return this.set(e,-n,0,n,e,0,0,0,1),this}makeScale(t,e){return this.set(t,0,0,0,e,0,0,0,1),this}equals(t){const e=this.elements,n=t.elements;for(let i=0;i<9;i++)if(e[i]!==n[i])return!1;return!0}fromArray(t,e=0){for(let n=0;n<9;n++)this.elements[n]=t[n+e];return this}toArray(t=[],e=0){const n=this.elements;return t[e]=n[0],t[e+1]=n[1],t[e+2]=n[2],t[e+3]=n[3],t[e+4]=n[4],t[e+5]=n[5],t[e+6]=n[6],t[e+7]=n[7],t[e+8]=n[8],t}clone(){return new this.constructor().fromArray(this.elements)}}const zl=new le,Ld=new le().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),Nd=new le().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function s0(){const s={enabled:!0,workingColorSpace:qo,spaces:{},convert:function(i,a,r){return this.enabled===!1||a===r||!a||!r||(this.spaces[a].transfer===Be&&(i.r=Fi(i.r),i.g=Fi(i.g),i.b=Fi(i.b)),this.spaces[a].primaries!==this.spaces[r].primaries&&(i.applyMatrix3(this.spaces[a].toXYZ),i.applyMatrix3(this.spaces[r].fromXYZ)),this.spaces[r].transfer===Be&&(i.r=ma(i.r),i.g=ma(i.g),i.b=ma(i.b))),i},workingToColorSpace:function(i,a){return this.convert(i,this.workingColorSpace,a)},colorSpaceToWorking:function(i,a){return this.convert(i,a,this.workingColorSpace)},getPrimaries:function(i){return this.spaces[i].primaries},getTransfer:function(i){return i===ji?Yo:this.spaces[i].transfer},getToneMappingMode:function(i){return this.spaces[i].outputColorSpaceConfig.toneMappingMode||"standard"},getLuminanceCoefficients:function(i,a=this.workingColorSpace){return i.fromArray(this.spaces[a].luminanceCoefficients)},define:function(i){Object.assign(this.spaces,i)},_getMatrix:function(i,a,r){return i.copy(this.spaces[r].fromXYZ).multiply(this.spaces[a].toXYZ)},_getDrawingBufferColorSpace:function(i){return this.spaces[i].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(i=this.workingColorSpace){return this.spaces[i].workingColorSpaceConfig.unpackColorSpace}},t=[.64,.33,.3,.6,.15,.06],e=[.2126,.7152,.0722],n=[.3127,.329];return s.define({[qo]:{primaries:t,whitePoint:n,transfer:Yo,toXYZ:Ld,fromXYZ:Nd,luminanceCoefficients:e,workingColorSpaceConfig:{unpackColorSpace:Cn},outputColorSpaceConfig:{drawingBufferColorSpace:Cn}},[Cn]:{primaries:t,whitePoint:n,transfer:Be,toXYZ:Ld,fromXYZ:Nd,luminanceCoefficients:e,outputColorSpaceConfig:{drawingBufferColorSpace:Cn}}}),s}const Se=s0();function Fi(s){return s<.04045?s*.0773993808:Math.pow(s*.9478672986+.0521327014,2.4)}function ma(s){return s<.0031308?s*12.92:1.055*Math.pow(s,.41666)-.055}let Vs;class a0{static getDataURL(t,e="image/png"){if(/^data:/i.test(t.src)||typeof HTMLCanvasElement>"u")return t.src;let n;if(t instanceof HTMLCanvasElement)n=t;else{Vs===void 0&&(Vs=hr("canvas")),Vs.width=t.width,Vs.height=t.height;const i=Vs.getContext("2d");t instanceof ImageData?i.putImageData(t,0,0):i.drawImage(t,0,0,t.width,t.height),n=Vs}return n.toDataURL(e)}static sRGBToLinear(t){if(typeof HTMLImageElement<"u"&&t instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&t instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&t instanceof ImageBitmap){const e=hr("canvas");e.width=t.width,e.height=t.height;const n=e.getContext("2d");n.drawImage(t,0,0,t.width,t.height);const i=n.getImageData(0,0,t.width,t.height),a=i.data;for(let r=0;r<a.length;r++)a[r]=Fi(a[r]/255)*255;return n.putImageData(i,0,0),e}else if(t.data){const e=t.data.slice(0);for(let n=0;n<e.length;n++)e instanceof Uint8Array||e instanceof Uint8ClampedArray?e[n]=Math.floor(Fi(e[n]/255)*255):e[n]=Fi(e[n]);return{data:e,width:t.width,height:t.height}}else return ie("ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),t}}let r0=0;class Ph{constructor(t=null){this.isTextureSource=!0,Object.defineProperty(this,"id",{value:r0++}),this.uuid=ss(),this.data=t,this.dataReady=!0,this.version=0}getSize(t){const e=this.data;return typeof HTMLVideoElement<"u"&&e instanceof HTMLVideoElement?t.set(e.videoWidth,e.videoHeight,0):typeof VideoFrame<"u"&&e instanceof VideoFrame?t.set(e.displayWidth,e.displayHeight,0):e!==null?t.set(e.width||0,e.height||0,e.depth||0):t.set(0,0,0),t}set needsUpdate(t){t===!0&&this.version++}toJSON(t){const e=t===void 0||typeof t=="string";if(!e&&t.images[this.uuid]!==void 0)return t.images[this.uuid];const n={uuid:this.uuid,url:""},i=this.data;if(i!==null){let a;if(Array.isArray(i)){a=[];for(let r=0,l=i.length;r<l;r++)i[r].isDataTexture?a.push(Gl(i[r].image)):a.push(Gl(i[r]))}else a=Gl(i);n.url=a}return e||(t.images[this.uuid]=n),n}}function Gl(s){return typeof HTMLImageElement<"u"&&s instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&s instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&s instanceof ImageBitmap?a0.getDataURL(s):s.data?{data:Array.from(s.data),width:s.width,height:s.height,type:s.data.constructor.name}:(ie("Texture: Unable to serialize Texture."),{})}let o0=0;const Hl=new O;class Pn extends Ts{constructor(t=Pn.DEFAULT_IMAGE,e=Pn.DEFAULT_MAPPING,n=Xt,i=Xt,a=mn,r=va,l=ii,o=zn,c=Pn.DEFAULT_ANISOTROPY,h=ji){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:o0++}),this.uuid=ss(),this.name="",this.source=new Ph(t),this.mipmaps=[],this.mapping=e,this.channel=0,this.wrapS=n,this.wrapT=i,this.magFilter=a,this.minFilter=r,this.anisotropy=c,this.format=l,this.internalFormat=null,this.type=o,this.offset=new Ut(0,0),this.repeat=new Ut(1,1),this.center=new Ut(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new le,this.generateMipmaps=!0,this.mipmapsAutoUpdate=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=h,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(t&&t.depth&&t.depth>1),this.pmremVersion=0,this.isPMREMTexture=!1,this.normalized=!1}get width(){return this.source.getSize(Hl).x}get height(){return this.source.getSize(Hl).y}get depth(){return this.source.getSize(Hl).z}get image(){return this.source.data}set image(t){this.source.data=t}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(t){return this.name=t.name,this.source=t.source,this.mipmaps=t.mipmaps.slice(0),this.mapping=t.mapping,this.channel=t.channel,this.wrapS=t.wrapS,this.wrapT=t.wrapT,this.magFilter=t.magFilter,this.minFilter=t.minFilter,this.anisotropy=t.anisotropy,this.format=t.format,this.internalFormat=t.internalFormat,this.type=t.type,this.normalized=t.normalized,this.offset.copy(t.offset),this.repeat.copy(t.repeat),this.center.copy(t.center),this.rotation=t.rotation,this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrix.copy(t.matrix),this.generateMipmaps=t.generateMipmaps,this.mipmapsAutoUpdate=t.mipmapsAutoUpdate,this.premultiplyAlpha=t.premultiplyAlpha,this.flipY=t.flipY,this.unpackAlignment=t.unpackAlignment,this.colorSpace=t.colorSpace,this.renderTarget=t.renderTarget,this.isRenderTargetTexture=t.isRenderTargetTexture,this.isPMREMTexture=t.isPMREMTexture,this.isArrayTexture=t.isArrayTexture,this.userData=JSON.parse(JSON.stringify(t.userData)),this.needsUpdate=!0,this}setValues(t){for(const e in t){const n=t[e];if(n===void 0){ie(`Texture.setValues(): parameter '${e}' has value of undefined.`);continue}const i=this[e];if(i===void 0){ie(`Texture.setValues(): property '${e}' does not exist.`);continue}i&&n&&i.isVector2&&n.isVector2||i&&n&&i.isVector3&&n.isVector3||i&&n&&i.isMatrix3&&n.isMatrix3?i.copy(n):this[e]=n}}toJSON(t){const e=t===void 0||typeof t=="string";if(!e&&t.textures[this.uuid]!==void 0)return t.textures[this.uuid];const n={metadata:{version:4.7,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(t).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,normalized:this.normalized,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,mipmapsAutoUpdate:this.mipmapsAutoUpdate,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),e||(t.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(t){if(this.mapping!==df)return t;if(t.applyMatrix3(this.matrix),t.x<0||t.x>1)switch(this.wrapS){case Es:t.x=t.x-Math.floor(t.x);break;case Xt:t.x=t.x<0?0:1;break;case Bc:Math.abs(Math.floor(t.x)%2)===1?t.x=Math.ceil(t.x)-t.x:t.x=t.x-Math.floor(t.x);break}if(t.y<0||t.y>1)switch(this.wrapT){case Es:t.y=t.y-Math.floor(t.y);break;case Xt:t.y=t.y<0?0:1;break;case Bc:Math.abs(Math.floor(t.y)%2)===1?t.y=Math.ceil(t.y)-t.y:t.y=t.y-Math.floor(t.y);break}return this.flipY&&(t.y=1-t.y),t}set needsUpdate(t){t===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(t){t===!0&&this.pmremVersion++}}Pn.DEFAULT_IMAGE=null;Pn.DEFAULT_MAPPING=df;Pn.DEFAULT_ANISOTROPY=1;class an{static{this.prototype.isVector4=!0}constructor(t=0,e=0,n=0,i=1){this.x=t,this.y=e,this.z=n,this.w=i}get width(){return this.z}set width(t){this.z=t}get height(){return this.w}set height(t){this.w=t}set(t,e,n,i){return this.x=t,this.y=e,this.z=n,this.w=i,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this.w=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setW(t){return this.w=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;case 3:this.w=e;break;default:throw new Error("THREE.Vector4: index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("THREE.Vector4: index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this.w=t.w!==void 0?t.w:1,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this.w+=t.w,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this.w+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this.w=t.w+e.w,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this.w+=t.w*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this.w-=t.w,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this.w-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this.w=t.w-e.w,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this.w*=t.w,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this.w*=t,this}applyMatrix4(t){const e=this.x,n=this.y,i=this.z,a=this.w,r=t.elements;return this.x=r[0]*e+r[4]*n+r[8]*i+r[12]*a,this.y=r[1]*e+r[5]*n+r[9]*i+r[13]*a,this.z=r[2]*e+r[6]*n+r[10]*i+r[14]*a,this.w=r[3]*e+r[7]*n+r[11]*i+r[15]*a,this}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this.w/=t.w,this}divideScalar(t){return this.multiplyScalar(1/t)}setAxisAngleFromQuaternion(t){const e=pe(t.w,-1,1);this.w=2*Math.acos(e);const n=Math.sqrt(1-e*e);return n<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=t.x/n,this.y=t.y/n,this.z=t.z/n),this}setAxisAngleFromRotationMatrix(t){let e,n,i,a;const o=t.elements,c=o[0],h=o[4],d=o[8],f=o[1],u=o[5],p=o[9],S=o[2],m=o[6],g=o[10];if(Math.abs(h-f)<.01&&Math.abs(d-S)<.01&&Math.abs(p-m)<.01){if(Math.abs(h+f)<.1&&Math.abs(d+S)<.1&&Math.abs(p+m)<.1&&Math.abs(c+u+g-3)<.1)return this.set(1,0,0,0),this;e=Math.PI;const w=(c+1)/2,y=(u+1)/2,R=(g+1)/2,E=(h+f)/4,v=(d+S)/4,_=(p+m)/4;return w>y&&w>R?w<.01?(n=0,i=.707106781,a=.707106781):(n=Math.sqrt(w),i=E/n,a=v/n):y>R?y<.01?(n=.707106781,i=0,a=.707106781):(i=Math.sqrt(y),n=E/i,a=_/i):R<.01?(n=.707106781,i=.707106781,a=0):(a=Math.sqrt(R),n=v/a,i=_/a),this.set(n,i,a,e),this}let b=Math.sqrt((m-p)*(m-p)+(d-S)*(d-S)+(f-h)*(f-h));return Math.abs(b)<.001&&(b=1),this.x=(m-p)/b,this.y=(d-S)/b,this.z=(f-h)/b,this.w=Math.acos((c+u+g-1)/2),this}setFromMatrixPosition(t){const e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this.w=e[15],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this.w=Math.min(this.w,t.w),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this.w=Math.max(this.w,t.w),this}clamp(t,e){return this.x=pe(this.x,t.x,e.x),this.y=pe(this.y,t.y,e.y),this.z=pe(this.z,t.z,e.z),this.w=pe(this.w,t.w,e.w),this}clampScalar(t,e){return this.x=pe(this.x,t,e),this.y=pe(this.y,t,e),this.z=pe(this.z,t,e),this.w=pe(this.w,t,e),this}clampLength(t,e){const n=this.length();return this.divideScalar(n||1).multiplyScalar(pe(n,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z+this.w*t.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this.w+=(t.w-this.w)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this.z=t.z+(e.z-t.z)*n,this.w=t.w+(e.w-t.w)*n,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z&&t.w===this.w}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this.w=t[e+3],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t[e+3]=this.w,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this.w=t.getW(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}}class l0 extends Ts{constructor(t=1,e=1,n={}){super(),n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:mn,depthBuffer:!0,stencilBuffer:!1,resolveColorBuffer:!0,resolveDepthBuffer:!0,resolveStencilBuffer:!0,storeMultisampledColorBuffer:!0,storeMultisampledDepthBuffer:!0,storeMultisampledStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1,useArrayDepthTexture:!1},n),this.isRenderTarget=!0,this.width=t,this.height=e,this.depth=n.depth,this.scissor=new an(0,0,t,e),this.scissorTest=!1,this.viewport=new an(0,0,t,e),this.textures=[];const i=n.count;for(let a=0;a<i;a++)this.textures[a]=new Pn({width:t,height:e,depth:n.depth}),this.textures[a].isRenderTargetTexture=!0,this.textures[a].renderTarget=this;this._setTextureOptions(n),this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.resolveColorBuffer=n.resolveColorBuffer,this.resolveDepthBuffer=n.resolveDepthBuffer,this.resolveStencilBuffer=n.resolveStencilBuffer,this.storeMultisampledColorBuffer=n.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=n.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=n.storeMultisampledStencilBuffer,this._depthTexture=null,this.depthTexture=n.depthTexture,this.samples=n.samples,this.multiview=n.multiview,this.useArrayDepthTexture=n.useArrayDepthTexture}_setTextureOptions(t={}){const e={minFilter:mn,generateMipmaps:!1,flipY:!1,internalFormat:null};t.mapping!==void 0&&(e.mapping=t.mapping),t.wrapS!==void 0&&(e.wrapS=t.wrapS),t.wrapT!==void 0&&(e.wrapT=t.wrapT),t.wrapR!==void 0&&(e.wrapR=t.wrapR),t.magFilter!==void 0&&(e.magFilter=t.magFilter),t.minFilter!==void 0&&(e.minFilter=t.minFilter),t.format!==void 0&&(e.format=t.format),t.type!==void 0&&(e.type=t.type),t.anisotropy!==void 0&&(e.anisotropy=t.anisotropy),t.colorSpace!==void 0&&(e.colorSpace=t.colorSpace),t.flipY!==void 0&&(e.flipY=t.flipY),t.generateMipmaps!==void 0&&(e.generateMipmaps=t.generateMipmaps),t.mipmapsAutoUpdate!==void 0&&(e.mipmapsAutoUpdate=t.mipmapsAutoUpdate),t.internalFormat!==void 0&&(e.internalFormat=t.internalFormat);for(let n=0;n<this.textures.length;n++)this.textures[n].setValues(e)}get texture(){return this.textures[0]}set texture(t){this.textures[0]=t}set depthTexture(t){this._depthTexture!==null&&this._depthTexture.renderTarget===this&&(this._depthTexture.renderTarget=null),t!==null&&t.renderTarget===null&&(t.renderTarget=this),this._depthTexture=t}get depthTexture(){return this._depthTexture}setSize(t,e,n=1){if(this.width!==t||this.height!==e||this.depth!==n){this.width=t,this.height=e,this.depth=n;for(let a=0,r=this.textures.length;a<r;a++){const l=this.textures[a],o=l.images?l.images[0]:l.image;o.width=t,o.height=e,o.depth=n,l.isData3DTexture!==!0&&(l.isArrayTexture=o.depth>1)}const i=this._depthTexture;this.textures.length===0&&i!==null&&i.renderTarget===this&&(i.image.width=t,i.image.height=e,i.image.depth=n),this.dispose()}this.viewport.set(0,0,t,e),this.scissor.set(0,0,t,e)}clone(){return new this.constructor().copy(this)}copy(t){this.width=t.width,this.height=t.height,this.depth=t.depth,this.scissor.copy(t.scissor),this.scissorTest=t.scissorTest,this.viewport.copy(t.viewport),this.textures.length=0;for(let e=0,n=t.textures.length;e<n;e++){this.textures[e]=t.textures[e].clone(),this.textures[e].isRenderTargetTexture=!0,this.textures[e].renderTarget=this;const i=Object.assign({},t.textures[e].image);this.textures[e].source=new Ph(i)}if(this.depthBuffer=t.depthBuffer,this.stencilBuffer=t.stencilBuffer,this.resolveColorBuffer=t.resolveColorBuffer,this.resolveDepthBuffer=t.resolveDepthBuffer,this.resolveStencilBuffer=t.resolveStencilBuffer,this.storeMultisampledColorBuffer=t.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=t.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=t.storeMultisampledStencilBuffer,t.depthTexture!==null)if(t.depthTexture.renderTarget===t){const e=t.depthTexture.clone();e.renderTarget=null,this.depthTexture=e}else this.depthTexture=t.depthTexture;else this.depthTexture=null;return this.samples=t.samples,this.multiview=t.multiview,this.useArrayDepthTexture=t.useArrayDepthTexture,this}dispose(){this.dispatchEvent({type:"dispose"})}}class si extends l0{constructor(t=1,e=1,n={}){super(t,e,n),this.isWebGLRenderTarget=!0}}class bf extends Pn{constructor(t=null,e=1,n=1,i=1){super(null),this.isDataArrayTexture=!0,this.image={data:t,width:e,height:n,depth:i},this.magFilter=Me,this.minFilter=Me,this.wrapR=Xt,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}copy(t){return super.copy(t),this.wrapR=t.wrapR,this}addLayerUpdate(t){this.layerUpdates.add(t)}clearLayerUpdates(){this.layerUpdates.clear()}}class c0 extends Pn{constructor(t=null,e=1,n=1,i=1){super(null),this.isData3DTexture=!0,this.image={data:t,width:e,height:n,depth:i},this.magFilter=Me,this.minFilter=Me,this.wrapR=Xt,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}copy(t){return super.copy(t),this.wrapR=t.wrapR,this}}class ke{static{this.prototype.isMatrix4=!0}constructor(t,e,n,i,a,r,l,o,c,h,d,f,u,p,S,m){this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],t!==void 0&&this.set(t,e,n,i,a,r,l,o,c,h,d,f,u,p,S,m)}set(t,e,n,i,a,r,l,o,c,h,d,f,u,p,S,m){const g=this.elements;return g[0]=t,g[4]=e,g[8]=n,g[12]=i,g[1]=a,g[5]=r,g[9]=l,g[13]=o,g[2]=c,g[6]=h,g[10]=d,g[14]=f,g[3]=u,g[7]=p,g[11]=S,g[15]=m,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new ke().fromArray(this.elements)}copy(t){const e=this.elements,n=t.elements;return e[0]=n[0],e[1]=n[1],e[2]=n[2],e[3]=n[3],e[4]=n[4],e[5]=n[5],e[6]=n[6],e[7]=n[7],e[8]=n[8],e[9]=n[9],e[10]=n[10],e[11]=n[11],e[12]=n[12],e[13]=n[13],e[14]=n[14],e[15]=n[15],this}copyPosition(t){const e=this.elements,n=t.elements;return e[12]=n[12],e[13]=n[13],e[14]=n[14],this}setFromMatrix3(t){const e=t.elements;return this.set(e[0],e[3],e[6],0,e[1],e[4],e[7],0,e[2],e[5],e[8],0,0,0,0,1),this}extractBasis(t,e,n){return this.determinantAffine()===0?(t.set(1,0,0),e.set(0,1,0),n.set(0,0,1),this):(t.setFromMatrixColumn(this,0),e.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this)}makeBasis(t,e,n){return this.set(t.x,e.x,n.x,0,t.y,e.y,n.y,0,t.z,e.z,n.z,0,0,0,0,1),this}extractRotation(t){if(t.determinantAffine()===0)return this.identity();const e=this.elements,n=t.elements,i=1/Ws.setFromMatrixColumn(t,0).length(),a=1/Ws.setFromMatrixColumn(t,1).length(),r=1/Ws.setFromMatrixColumn(t,2).length();return e[0]=n[0]*i,e[1]=n[1]*i,e[2]=n[2]*i,e[3]=0,e[4]=n[4]*a,e[5]=n[5]*a,e[6]=n[6]*a,e[7]=0,e[8]=n[8]*r,e[9]=n[9]*r,e[10]=n[10]*r,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromEuler(t){const e=this.elements,n=t.x,i=t.y,a=t.z,r=Math.cos(n),l=Math.sin(n),o=Math.cos(i),c=Math.sin(i),h=Math.cos(a),d=Math.sin(a);if(t.order==="XYZ"){const f=r*h,u=r*d,p=l*h,S=l*d;e[0]=o*h,e[4]=-o*d,e[8]=c,e[1]=u+p*c,e[5]=f-S*c,e[9]=-l*o,e[2]=S-f*c,e[6]=p+u*c,e[10]=r*o}else if(t.order==="YXZ"){const f=o*h,u=o*d,p=c*h,S=c*d;e[0]=f+S*l,e[4]=p*l-u,e[8]=r*c,e[1]=r*d,e[5]=r*h,e[9]=-l,e[2]=u*l-p,e[6]=S+f*l,e[10]=r*o}else if(t.order==="ZXY"){const f=o*h,u=o*d,p=c*h,S=c*d;e[0]=f-S*l,e[4]=-r*d,e[8]=p+u*l,e[1]=u+p*l,e[5]=r*h,e[9]=S-f*l,e[2]=-r*c,e[6]=l,e[10]=r*o}else if(t.order==="ZYX"){const f=r*h,u=r*d,p=l*h,S=l*d;e[0]=o*h,e[4]=p*c-u,e[8]=f*c+S,e[1]=o*d,e[5]=S*c+f,e[9]=u*c-p,e[2]=-c,e[6]=l*o,e[10]=r*o}else if(t.order==="YZX"){const f=r*o,u=r*c,p=l*o,S=l*c;e[0]=o*h,e[4]=S-f*d,e[8]=p*d+u,e[1]=d,e[5]=r*h,e[9]=-l*h,e[2]=-c*h,e[6]=u*d+p,e[10]=f-S*d}else if(t.order==="XZY"){const f=r*o,u=r*c,p=l*o,S=l*c;e[0]=o*h,e[4]=-d,e[8]=c*h,e[1]=f*d+S,e[5]=r*h,e[9]=u*d-p,e[2]=p*d-u,e[6]=l*h,e[10]=S*d+f}return e[3]=0,e[7]=0,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromQuaternion(t){return this.compose(h0,t,d0)}lookAt(t,e,n){const i=this.elements;return Wn.subVectors(t,e),Wn.lengthSq()===0&&(Wn.z=1),Wn.normalize(),qi.crossVectors(n,Wn),qi.lengthSq()===0&&(Math.abs(n.z)===1?Wn.x+=1e-4:Wn.z+=1e-4,Wn.normalize(),qi.crossVectors(n,Wn)),qi.normalize(),Jr.crossVectors(Wn,qi),i[0]=qi.x,i[4]=Jr.x,i[8]=Wn.x,i[1]=qi.y,i[5]=Jr.y,i[9]=Wn.y,i[2]=qi.z,i[6]=Jr.z,i[10]=Wn.z,this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){const n=t.elements,i=e.elements,a=this.elements,r=n[0],l=n[4],o=n[8],c=n[12],h=n[1],d=n[5],f=n[9],u=n[13],p=n[2],S=n[6],m=n[10],g=n[14],b=n[3],w=n[7],y=n[11],R=n[15],E=i[0],v=i[4],_=i[8],N=i[12],T=i[1],C=i[5],z=i[9],U=i[13],P=i[2],L=i[6],$=i[10],V=i[14],et=i[3],X=i[7],it=i[11],gt=i[15];return a[0]=r*E+l*T+o*P+c*et,a[4]=r*v+l*C+o*L+c*X,a[8]=r*_+l*z+o*$+c*it,a[12]=r*N+l*U+o*V+c*gt,a[1]=h*E+d*T+f*P+u*et,a[5]=h*v+d*C+f*L+u*X,a[9]=h*_+d*z+f*$+u*it,a[13]=h*N+d*U+f*V+u*gt,a[2]=p*E+S*T+m*P+g*et,a[6]=p*v+S*C+m*L+g*X,a[10]=p*_+S*z+m*$+g*it,a[14]=p*N+S*U+m*V+g*gt,a[3]=b*E+w*T+y*P+R*et,a[7]=b*v+w*C+y*L+R*X,a[11]=b*_+w*z+y*$+R*it,a[15]=b*N+w*U+y*V+R*gt,this}multiplyScalar(t){const e=this.elements;return e[0]*=t,e[4]*=t,e[8]*=t,e[12]*=t,e[1]*=t,e[5]*=t,e[9]*=t,e[13]*=t,e[2]*=t,e[6]*=t,e[10]*=t,e[14]*=t,e[3]*=t,e[7]*=t,e[11]*=t,e[15]*=t,this}determinant(){const t=this.elements,e=t[0],n=t[4],i=t[8],a=t[12],r=t[1],l=t[5],o=t[9],c=t[13],h=t[2],d=t[6],f=t[10],u=t[14],p=t[3],S=t[7],m=t[11],g=t[15],b=o*u-c*f,w=l*u-c*d,y=l*f-o*d,R=r*u-c*h,E=r*f-o*h,v=r*d-l*h;return e*(S*b-m*w+g*y)-n*(p*b-m*R+g*E)+i*(p*w-S*R+g*v)-a*(p*y-S*E+m*v)}determinantAffine(){const t=this.elements,e=t[0],n=t[4],i=t[8],a=t[1],r=t[5],l=t[9],o=t[2],c=t[6],h=t[10];return e*(r*h-l*c)-n*(a*h-l*o)+i*(a*c-r*o)}transpose(){const t=this.elements;let e;return e=t[1],t[1]=t[4],t[4]=e,e=t[2],t[2]=t[8],t[8]=e,e=t[6],t[6]=t[9],t[9]=e,e=t[3],t[3]=t[12],t[12]=e,e=t[7],t[7]=t[13],t[13]=e,e=t[11],t[11]=t[14],t[14]=e,this}setPosition(t,e,n){const i=this.elements;return t.isVector3?(i[12]=t.x,i[13]=t.y,i[14]=t.z):(i[12]=t,i[13]=e,i[14]=n),this}invert(){const t=this.elements,e=t[0],n=t[1],i=t[2],a=t[3],r=t[4],l=t[5],o=t[6],c=t[7],h=t[8],d=t[9],f=t[10],u=t[11],p=t[12],S=t[13],m=t[14],g=t[15],b=e*l-n*r,w=e*o-i*r,y=e*c-a*r,R=n*o-i*l,E=n*c-a*l,v=i*c-a*o,_=h*S-d*p,N=h*m-f*p,T=h*g-u*p,C=d*m-f*S,z=d*g-u*S,U=f*g-u*m,P=b*U-w*z+y*C+R*T-E*N+v*_;if(P===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);const L=1/P;return t[0]=(l*U-o*z+c*C)*L,t[1]=(i*z-n*U-a*C)*L,t[2]=(S*v-m*E+g*R)*L,t[3]=(f*E-d*v-u*R)*L,t[4]=(o*T-r*U-c*N)*L,t[5]=(e*U-i*T+a*N)*L,t[6]=(m*y-p*v-g*w)*L,t[7]=(h*v-f*y+u*w)*L,t[8]=(r*z-l*T+c*_)*L,t[9]=(n*T-e*z-a*_)*L,t[10]=(p*E-S*y+g*b)*L,t[11]=(d*y-h*E-u*b)*L,t[12]=(l*N-r*C-o*_)*L,t[13]=(e*C-n*N+i*_)*L,t[14]=(S*w-p*R-m*b)*L,t[15]=(h*R-d*w+f*b)*L,this}scale(t){const e=this.elements,n=t.x,i=t.y,a=t.z;return e[0]*=n,e[4]*=i,e[8]*=a,e[1]*=n,e[5]*=i,e[9]*=a,e[2]*=n,e[6]*=i,e[10]*=a,e[3]*=n,e[7]*=i,e[11]*=a,this}getMaxScaleOnAxis(){const t=this.elements,e=t[0]*t[0]+t[1]*t[1]+t[2]*t[2],n=t[4]*t[4]+t[5]*t[5]+t[6]*t[6],i=t[8]*t[8]+t[9]*t[9]+t[10]*t[10];return Math.sqrt(Math.max(e,n,i))}makeTranslation(t,e,n){return t.isVector3?this.set(1,0,0,t.x,0,1,0,t.y,0,0,1,t.z,0,0,0,1):this.set(1,0,0,t,0,1,0,e,0,0,1,n,0,0,0,1),this}makeRotationX(t){const e=Math.cos(t),n=Math.sin(t);return this.set(1,0,0,0,0,e,-n,0,0,n,e,0,0,0,0,1),this}makeRotationY(t){const e=Math.cos(t),n=Math.sin(t);return this.set(e,0,n,0,0,1,0,0,-n,0,e,0,0,0,0,1),this}makeRotationZ(t){const e=Math.cos(t),n=Math.sin(t);return this.set(e,-n,0,0,n,e,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(t,e){const n=Math.cos(e),i=Math.sin(e),a=1-n,r=t.x,l=t.y,o=t.z,c=a*r,h=a*l;return this.set(c*r+n,c*l-i*o,c*o+i*l,0,c*l+i*o,h*l+n,h*o-i*r,0,c*o-i*l,h*o+i*r,a*o*o+n,0,0,0,0,1),this}makeScale(t,e,n){return this.set(t,0,0,0,0,e,0,0,0,0,n,0,0,0,0,1),this}makeShear(t,e,n,i,a,r){return this.set(1,n,a,0,t,1,r,0,e,i,1,0,0,0,0,1),this}compose(t,e,n){const i=this.elements,a=e._x,r=e._y,l=e._z,o=e._w,c=a+a,h=r+r,d=l+l,f=a*c,u=a*h,p=a*d,S=r*h,m=r*d,g=l*d,b=o*c,w=o*h,y=o*d,R=n.x,E=n.y,v=n.z;return i[0]=(1-(S+g))*R,i[1]=(u+y)*R,i[2]=(p-w)*R,i[3]=0,i[4]=(u-y)*E,i[5]=(1-(f+g))*E,i[6]=(m+b)*E,i[7]=0,i[8]=(p+w)*v,i[9]=(m-b)*v,i[10]=(1-(f+S))*v,i[11]=0,i[12]=t.x,i[13]=t.y,i[14]=t.z,i[15]=1,this}decompose(t,e,n){const i=this.elements;t.x=i[12],t.y=i[13],t.z=i[14];const a=this.determinantAffine();if(a===0)return n.set(1,1,1),e.identity(),this;let r=Ws.set(i[0],i[1],i[2]).length();const l=Ws.set(i[4],i[5],i[6]).length(),o=Ws.set(i[8],i[9],i[10]).length();a<0&&(r=-r),hi.copy(this);const c=1/r,h=1/l,d=1/o;return hi.elements[0]*=c,hi.elements[1]*=c,hi.elements[2]*=c,hi.elements[4]*=h,hi.elements[5]*=h,hi.elements[6]*=h,hi.elements[8]*=d,hi.elements[9]*=d,hi.elements[10]*=d,e.setFromRotationMatrix(hi),n.x=r,n.y=l,n.z=o,this}makePerspective(t,e,n,i,a,r,l=pi,o=!1){const c=this.elements,h=2*a/(e-t),d=2*a/(n-i),f=(e+t)/(e-t),u=(n+i)/(n-i);let p,S;if(o)p=a/(r-a),S=r*a/(r-a);else if(l===pi)p=-(r+a)/(r-a),S=-2*r*a/(r-a);else if(l===cr)p=-r/(r-a),S=-r*a/(r-a);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+l);return c[0]=h,c[4]=0,c[8]=f,c[12]=0,c[1]=0,c[5]=d,c[9]=u,c[13]=0,c[2]=0,c[6]=0,c[10]=p,c[14]=S,c[3]=0,c[7]=0,c[11]=-1,c[15]=0,this}makeOrthographic(t,e,n,i,a,r,l=pi,o=!1){const c=this.elements,h=2/(e-t),d=2/(n-i),f=-(e+t)/(e-t),u=-(n+i)/(n-i);let p,S;if(o)p=1/(r-a),S=r/(r-a);else if(l===pi)p=-2/(r-a),S=-(r+a)/(r-a);else if(l===cr)p=-1/(r-a),S=-a/(r-a);else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+l);return c[0]=h,c[4]=0,c[8]=0,c[12]=f,c[1]=0,c[5]=d,c[9]=0,c[13]=u,c[2]=0,c[6]=0,c[10]=p,c[14]=S,c[3]=0,c[7]=0,c[11]=0,c[15]=1,this}equals(t){const e=this.elements,n=t.elements;for(let i=0;i<16;i++)if(e[i]!==n[i])return!1;return!0}fromArray(t,e=0){for(let n=0;n<16;n++)this.elements[n]=t[n+e];return this}toArray(t=[],e=0){const n=this.elements;return t[e]=n[0],t[e+1]=n[1],t[e+2]=n[2],t[e+3]=n[3],t[e+4]=n[4],t[e+5]=n[5],t[e+6]=n[6],t[e+7]=n[7],t[e+8]=n[8],t[e+9]=n[9],t[e+10]=n[10],t[e+11]=n[11],t[e+12]=n[12],t[e+13]=n[13],t[e+14]=n[14],t[e+15]=n[15],t}}const Ws=new O,hi=new ke,h0=new O(0,0,0),d0=new O(1,1,1),qi=new O,Jr=new O,Wn=new O,Id=new ke,Od=new ya;class ki{constructor(t=0,e=0,n=0,i=ki.DEFAULT_ORDER){this.isEuler=!0,this._x=t,this._y=e,this._z=n,this._order=i}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get order(){return this._order}set order(t){this._order=t,this._onChangeCallback()}set(t,e,n,i=this._order){return this._x=t,this._y=e,this._z=n,this._order=i,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(t){return this._x=t._x,this._y=t._y,this._z=t._z,this._order=t._order,this._onChangeCallback(),this}setFromRotationMatrix(t,e=this._order,n=!0){const i=t.elements,a=i[0],r=i[4],l=i[8],o=i[1],c=i[5],h=i[9],d=i[2],f=i[6],u=i[10];switch(e){case"XYZ":this._y=Math.asin(pe(l,-1,1)),Math.abs(l)<.9999999?(this._x=Math.atan2(-h,u),this._z=Math.atan2(-r,a)):(this._x=Math.atan2(f,c),this._z=0);break;case"YXZ":this._x=Math.asin(-pe(h,-1,1)),Math.abs(h)<.9999999?(this._y=Math.atan2(l,u),this._z=Math.atan2(o,c)):(this._y=Math.atan2(-d,a),this._z=0);break;case"ZXY":this._x=Math.asin(pe(f,-1,1)),Math.abs(f)<.9999999?(this._y=Math.atan2(-d,u),this._z=Math.atan2(-r,c)):(this._y=0,this._z=Math.atan2(o,a));break;case"ZYX":this._y=Math.asin(-pe(d,-1,1)),Math.abs(d)<.9999999?(this._x=Math.atan2(f,u),this._z=Math.atan2(o,a)):(this._x=0,this._z=Math.atan2(-r,c));break;case"YZX":this._z=Math.asin(pe(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(-h,c),this._y=Math.atan2(-d,a)):(this._x=0,this._y=Math.atan2(l,u));break;case"XZY":this._z=Math.asin(-pe(r,-1,1)),Math.abs(r)<.9999999?(this._x=Math.atan2(f,c),this._y=Math.atan2(l,a)):(this._x=Math.atan2(-h,u),this._y=0);break;default:ie("Euler: .setFromRotationMatrix() encountered an unknown order: "+e)}return this._order=e,n===!0&&this._onChangeCallback(),this}setFromQuaternion(t,e,n){return Id.makeRotationFromQuaternion(t),this.setFromRotationMatrix(Id,e,n)}setFromVector3(t,e=this._order){return this.set(t.x,t.y,t.z,e)}reorder(t){return Od.setFromEuler(this),this.setFromQuaternion(Od,t)}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._order===this._order}fromArray(t){return this._x=t[0],this._y=t[1],this._z=t[2],t[3]!==void 0&&(this._order=t[3]),this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._order,t}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}}ki.DEFAULT_ORDER="XYZ";class Ef{constructor(){this.mask=1}set(t){this.mask=(1<<t|0)>>>0}enable(t){this.mask|=1<<t|0}enableAll(){this.mask=-1}toggle(t){this.mask^=1<<t|0}disable(t){this.mask&=~(1<<t|0)}disableAll(){this.mask=0}test(t){return(this.mask&t.mask)!==0}isEnabled(t){return(this.mask&(1<<t|0))!==0}}let u0=0;const Ud=new O,Xs=new ya,Ci=new ke,Qr=new O,Ua=new O,f0=new O,p0=new ya,Fd=new O(1,0,0),Bd=new O(0,1,0),kd=new O(0,0,1),zd={type:"added"},m0={type:"removed"},qs={type:"childadded",child:null},Vl={type:"childremoved",child:null};let Wl=!0,Xl=!0;class An extends Ts{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:u0++}),this.uuid=ss(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=An.DEFAULT_UP.clone();const t=new O,e=new ki,n=new ya,i=new O(1,1,1);function a(){n.setFromEuler(e,!1)}function r(){e.setFromQuaternion(n,void 0,!1)}e._onChange(a),n._onChange(r),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:t},rotation:{configurable:!0,enumerable:!0,value:e},quaternion:{configurable:!0,enumerable:!0,value:n},scale:{configurable:!0,enumerable:!0,value:i},modelViewMatrix:{value:new ke},normalMatrix:{value:new le}}),this.matrix=new ke,this.matrixWorld=new ke,this.matrixAutoUpdate=Wl,this.matrixWorldAutoUpdate=Xl,this.matrixWorldNeedsUpdate=!1,this.layers=new Ef,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.static=!1,this.userData={},this.pivot=null}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(t){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(t),this.matrix.decompose(this.position,this.quaternion,this.scale),this.pivot!==null&&this.position.copy(this.pivot).applyMatrix4(this.matrix).sub(this.pivot)}applyQuaternion(t){return this.quaternion.premultiply(t),this}setRotationFromAxisAngle(t,e){this.quaternion.setFromAxisAngle(t,e)}setRotationFromEuler(t){this.quaternion.setFromEuler(t,!0)}setRotationFromMatrix(t){this.quaternion.setFromRotationMatrix(t)}setRotationFromQuaternion(t){this.quaternion.copy(t)}rotateOnAxis(t,e){return Xs.setFromAxisAngle(t,e),this.quaternion.multiply(Xs),this}rotateOnWorldAxis(t,e){return Xs.setFromAxisAngle(t,e),this.quaternion.premultiply(Xs),this}rotateX(t){return this.rotateOnAxis(Fd,t)}rotateY(t){return this.rotateOnAxis(Bd,t)}rotateZ(t){return this.rotateOnAxis(kd,t)}translateOnAxis(t,e){return Ud.copy(t).applyQuaternion(this.quaternion),this.position.add(Ud.multiplyScalar(e)),this}translateX(t){return this.translateOnAxis(Fd,t)}translateY(t){return this.translateOnAxis(Bd,t)}translateZ(t){return this.translateOnAxis(kd,t)}localToWorld(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(this.matrixWorld)}worldToLocal(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(Ci.copy(this.matrixWorld).invert())}lookAt(t,e,n){t.isVector3?Qr.copy(t):Qr.set(t,e,n);const i=this.parent;this.updateWorldMatrix(!0,!1),Ua.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?Ci.lookAt(Ua,Qr,this.up):Ci.lookAt(Qr,Ua,this.up),this.quaternion.setFromRotationMatrix(Ci),i&&(Ci.extractRotation(i.matrixWorld),Xs.setFromRotationMatrix(Ci),this.quaternion.premultiply(Xs.invert()))}add(t){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.add(arguments[e]);return this}return t===this?(Ae("Object3D.add: object can't be added as a child of itself.",t),this):(t&&t.isObject3D?(t.removeFromParent(),t.parent=this,this.children.push(t),t.dispatchEvent(zd),qs.child=t,this.dispatchEvent(qs),qs.child=null):Ae("Object3D.add: object not an instance of THREE.Object3D.",t),this)}remove(t){if(arguments.length>1){for(let n=0;n<arguments.length;n++)this.remove(arguments[n]);return this}const e=this.children.indexOf(t);return e!==-1&&(t.parent=null,this.children.splice(e,1),t.dispatchEvent(m0),Vl.child=t,this.dispatchEvent(Vl),Vl.child=null),this}removeFromParent(){const t=this.parent;return t!==null&&t.remove(this),this}clear(){return this.remove(...this.children)}attach(t){return this.updateWorldMatrix(!0,!1),Ci.copy(this.matrixWorld).invert(),t.parent!==null&&(t.parent.updateWorldMatrix(!0,!1),Ci.multiply(t.parent.matrixWorld)),t.applyMatrix4(Ci),t.removeFromParent(),t.parent=this,this.children.push(t),t.updateWorldMatrix(!1,!0),t.dispatchEvent(zd),qs.child=t,this.dispatchEvent(qs),qs.child=null,this}getObjectById(t){return this.getObjectByProperty("id",t)}getObjectByName(t){return this.getObjectByProperty("name",t)}getObjectByProperty(t,e){if(this[t]===e)return this;for(let n=0,i=this.children.length;n<i;n++){const r=this.children[n].getObjectByProperty(t,e);if(r!==void 0)return r}}getObjectsByProperty(t,e,n=[]){this[t]===e&&n.push(this);const i=this.children;for(let a=0,r=i.length;a<r;a++)i[a].getObjectsByProperty(t,e,n);return n}getWorldPosition(t){return this.updateWorldMatrix(!0,!1),t.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Ua,t,f0),t}getWorldScale(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Ua,p0,t),t}getWorldDirection(t){this.updateWorldMatrix(!0,!1);const e=this.matrixWorld.elements;return t.set(e[8],e[9],e[10]).normalize()}raycast(){}intersectsFrustum(){return!0}traverse(t){t(this);const e=this.children;for(let n=0,i=e.length;n<i;n++)e[n].traverse(t)}traverseVisible(t){if(this.visible===!1)return;t(this);const e=this.children;for(let n=0,i=e.length;n<i;n++)e[n].traverseVisible(t)}traverseAncestors(t){const e=this.parent;e!==null&&(t(e),e.traverseAncestors(t))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale);const t=this.pivot;if(t!==null){const e=t.x,n=t.y,i=t.z,a=this.matrix.elements;a[12]+=e-a[0]*e-a[4]*n-a[8]*i,a[13]+=n-a[1]*e-a[5]*n-a[9]*i,a[14]+=i-a[2]*e-a[6]*n-a[10]*i}this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(t){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||t)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,t=!0);const e=this.children;for(let n=0,i=e.length;n<i;n++)e[n].updateMatrixWorld(t)}updateWorldMatrix(t,e,n=!1){const i=this.parent;if(t===!0&&i!==null&&i.updateWorldMatrix(!0,!1)===!0&&(n=!0),this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||n)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,n=!0),e===!0){const a=this.children;for(let r=0,l=a.length;r<l;r++)a[r].updateWorldMatrix(!1,!0,n)}return n}toJSON(t){const e=t===void 0||typeof t=="string",n={};e&&(t={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.7,type:"Object",generator:"Object3D.toJSON"});const i={};i.uuid=this.uuid,i.type=this.type,i.name=this.name,i.castShadow=this.castShadow,i.receiveShadow=this.receiveShadow,i.visible=this.visible,i.frustumCulled=this.frustumCulled,i.renderOrder=this.renderOrder,i.static=this.static,i.matrixAutoUpdate=this.matrixAutoUpdate,i.matrixWorldAutoUpdate=this.matrixWorldAutoUpdate,Object.keys(this.userData).length>0&&(i.userData=this.userData),i.layers=this.layers.mask,i.matrix=this.matrix.toArray(),i.up=this.up.toArray(),this.pivot!==null&&(i.pivot=this.pivot.toArray()),this.morphTargetDictionary!==void 0&&(i.morphTargetDictionary=Object.assign({},this.morphTargetDictionary)),this.morphTargetInfluences!==void 0&&(i.morphTargetInfluences=this.morphTargetInfluences.slice()),this.isMesh&&(i.count=this.count),this.isInstancedMesh&&(i.type="InstancedMesh",i.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(i.instanceColor=this.instanceColor.toJSON()),this.morphTexture!==null&&(i.morphTexture=this.morphTexture.toJSON(t))),this.isBatchedMesh&&(i.type="BatchedMesh",i.perObjectFrustumCulled=this.perObjectFrustumCulled,i.sortObjects=this.sortObjects,i.drawRanges=this._drawRanges,i.reservedRanges=this._reservedRanges,i.geometryInfo=this._geometryInfo.map(l=>({...l,boundingBox:l.boundingBox?l.boundingBox.toJSON():void 0,boundingSphere:l.boundingSphere?l.boundingSphere.toJSON():void 0})),i.instanceInfo=this._instanceInfo.map(l=>({...l})),i.availableInstanceIds=this._availableInstanceIds.slice(),i.availableGeometryIds=this._availableGeometryIds.slice(),i.nextIndexStart=this._nextIndexStart,i.nextVertexStart=this._nextVertexStart,i.geometryCount=this._geometryCount,i.maxInstanceCount=this._maxInstanceCount,i.maxVertexCount=this._maxVertexCount,i.maxIndexCount=this._maxIndexCount,i.geometryInitialized=this._geometryInitialized,i.matricesTexture=this._matricesTexture.toJSON(t),i.indirectTexture=this._indirectTexture.toJSON(t),this._colorsTexture!==null&&(i.colorsTexture=this._colorsTexture.toJSON(t)),this.boundingSphere!==null&&(i.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(i.boundingBox=this.boundingBox.toJSON()));function a(l,o){return l[o.uuid]===void 0&&(l[o.uuid]=o.toJSON(t)),o.uuid}if(this.isScene)this.background&&(this.background.isColor?i.background=this.background.toJSON():this.background.isTexture&&(i.background=this.background.toJSON(t).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(i.environment=this.environment.toJSON(t).uuid);else if(this.isMesh||this.isLine||this.isPoints){i.geometry=a(t.geometries,this.geometry);const l=this.geometry.parameters;if(l!==void 0&&l.shapes!==void 0){const o=l.shapes;if(Array.isArray(o))for(let c=0,h=o.length;c<h;c++){const d=o[c];a(t.shapes,d)}else a(t.shapes,o)}}if(this.isSkinnedMesh&&(i.bindMode=this.bindMode,i.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(a(t.skeletons,this.skeleton),i.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){const l=[];for(let o=0,c=this.material.length;o<c;o++)l.push(a(t.materials,this.material[o]));i.material=l}else i.material=a(t.materials,this.material);if(this.children.length>0){i.children=[];for(let l=0;l<this.children.length;l++)i.children.push(this.children[l].toJSON(t).object)}if(this.animations.length>0){i.animations=[];for(let l=0;l<this.animations.length;l++){const o=this.animations[l];i.animations.push(a(t.animations,o))}}if(e){const l=r(t.geometries),o=r(t.materials),c=r(t.textures),h=r(t.images),d=r(t.shapes),f=r(t.skeletons),u=r(t.animations),p=r(t.nodes);l.length>0&&(n.geometries=l),o.length>0&&(n.materials=o),c.length>0&&(n.textures=c),h.length>0&&(n.images=h),d.length>0&&(n.shapes=d),f.length>0&&(n.skeletons=f),u.length>0&&(n.animations=u),p.length>0&&(n.nodes=p)}return n.object=i,n;function r(l){const o=[];for(const c in l){const h=l[c];delete h.metadata,o.push(h)}return o}}clone(t){return new this.constructor().copy(this,t)}copy(t,e=!0){if(this.name=t.name,this.up.copy(t.up),this.position.copy(t.position),this.rotation.order=t.rotation.order,this.quaternion.copy(t.quaternion),this.scale.copy(t.scale),this.pivot=t.pivot!==null?t.pivot.clone():null,this.matrix.copy(t.matrix),this.matrixWorld.copy(t.matrixWorld),this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrixWorldAutoUpdate=t.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=t.matrixWorldNeedsUpdate,this.layers.mask=t.layers.mask,this.visible=t.visible,this.castShadow=t.castShadow,this.receiveShadow=t.receiveShadow,this.frustumCulled=t.frustumCulled,this.renderOrder=t.renderOrder,this.static=t.static,this.animations=t.animations.slice(),this.userData=JSON.parse(JSON.stringify(t.userData)),e===!0)for(let n=0;n<t.children.length;n++){const i=t.children[n];this.add(i.clone())}return this}dispose(){this.dispatchEvent({type:"dispose"})}static get DEFAULT_MATRIX_AUTO_UPDATE(){return Ui('Object3D: "DEFAULT_MATRIX_AUTO_UPDATE" has been deprecated. Set "matrixAutoUpdate" per object instead.'),Wl}static set DEFAULT_MATRIX_AUTO_UPDATE(t){Ui('Object3D: "DEFAULT_MATRIX_AUTO_UPDATE" has been deprecated. Set "matrixAutoUpdate" per object instead.'),Wl=t}static get DEFAULT_MATRIX_WORLD_AUTO_UPDATE(){return Ui('Object3D: "DEFAULT_MATRIX_WORLD_AUTO_UPDATE" has been deprecated. Set "matrixWorldAutoUpdate" per object instead.'),Xl}static set DEFAULT_MATRIX_WORLD_AUTO_UPDATE(t){Ui('Object3D: "DEFAULT_MATRIX_WORLD_AUTO_UPDATE" has been deprecated. Set "matrixWorldAutoUpdate" per object instead.'),Xl=t}}An.DEFAULT_UP=new O(0,1,0);class Ke extends An{constructor(){super(),this.isGroup=!0,this.type="Group"}}const g0={type:"move"};class ql{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new Ke,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new Ke,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new O,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new O),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new Ke,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new O,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new O,this._grip.eventsEnabled=!1),this._grip}dispatchEvent(t){return this._targetRay!==null&&this._targetRay.dispatchEvent(t),this._grip!==null&&this._grip.dispatchEvent(t),this._hand!==null&&this._hand.dispatchEvent(t),this}connect(t){if(t&&t.hand){const e=this._hand;if(e)for(const n of t.hand.values())this._getHandJoint(e,n)}return this.dispatchEvent({type:"connected",data:t}),this}disconnect(t){return this.dispatchEvent({type:"disconnected",data:t}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(t,e,n){let i=null,a=null,r=null;const l=this._targetRay,o=this._grip,c=this._hand;if(t&&e.session.visibilityState!=="visible-blurred"){if(c&&t.hand){r=!0;for(const S of t.hand.values()){const m=e.getJointPose(S,n),g=this._getHandJoint(c,S);m!==null&&(g.matrix.fromArray(m.transform.matrix),g.matrix.decompose(g.position,g.quaternion,g.scale),g.matrixWorldNeedsUpdate=!0,g.jointRadius=m.radius),g.visible=m!==null}const h=c.joints["index-finger-tip"],d=c.joints["thumb-tip"],f=h.position.distanceTo(d.position),u=.02,p=.005;c.inputState.pinching&&f>u+p?(c.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:t.handedness,target:this})):!c.inputState.pinching&&f<=u-p&&(c.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:t.handedness,target:this}))}else o!==null&&t.gripSpace&&(a=e.getPose(t.gripSpace,n),a!==null&&(o.matrix.fromArray(a.transform.matrix),o.matrix.decompose(o.position,o.quaternion,o.scale),o.matrixWorldNeedsUpdate=!0,a.linearVelocity?(o.hasLinearVelocity=!0,o.linearVelocity.copy(a.linearVelocity)):o.hasLinearVelocity=!1,a.angularVelocity?(o.hasAngularVelocity=!0,o.angularVelocity.copy(a.angularVelocity)):o.hasAngularVelocity=!1,o.eventsEnabled&&o.dispatchEvent({type:"gripUpdated",data:t,target:this})));l!==null&&(i=e.getPose(t.targetRaySpace,n),i===null&&a!==null&&(i=a),i!==null&&(l.matrix.fromArray(i.transform.matrix),l.matrix.decompose(l.position,l.quaternion,l.scale),l.matrixWorldNeedsUpdate=!0,i.linearVelocity?(l.hasLinearVelocity=!0,l.linearVelocity.copy(i.linearVelocity)):l.hasLinearVelocity=!1,i.angularVelocity?(l.hasAngularVelocity=!0,l.angularVelocity.copy(i.angularVelocity)):l.hasAngularVelocity=!1,this.dispatchEvent(g0)))}return l!==null&&(l.visible=i!==null),o!==null&&(o.visible=a!==null),c!==null&&(c.visible=r!==null),this}_getHandJoint(t,e){if(t.joints[e.jointName]===void 0){const n=new Ke;n.matrixAutoUpdate=!1,n.visible=!1,t.joints[e.jointName]=n,t.add(n)}return t.joints[e.jointName]}}const wf={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},di={h:0,s:0,l:0},fs={h:0,s:0,l:0};function Yl(s,t,e){return e<0&&(e+=1),e>1&&(e-=1),e<1/6?s+(t-s)*6*e:e<1/2?t:e<2/3?s+(t-s)*6*(2/3-e):s}class Dt{constructor(t,e,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(t,e,n)}set(t,e,n){if(e===void 0&&n===void 0){const i=t;i&&i.isColor?this.copy(i):typeof i=="number"?this.setHex(i):typeof i=="string"&&this.setStyle(i)}else this.setRGB(t,e,n);return this}setScalar(t){return this.r=t,this.g=t,this.b=t,this}setHex(t,e=Cn){return t=Math.floor(t),this.r=(t>>16&255)/255,this.g=(t>>8&255)/255,this.b=(t&255)/255,Se.colorSpaceToWorking(this,e),this}setRGB(t,e,n,i=Se.workingColorSpace){return this.r=t,this.g=e,this.b=n,Se.colorSpaceToWorking(this,i),this}setHSL(t,e,n,i=Se.workingColorSpace){if(t=Rh(t,1),e=pe(e,0,1),n=pe(n,0,1),e===0)this.r=this.g=this.b=n;else{const a=n<=.5?n*(1+e):n+e-n*e,r=2*n-a;this.r=Yl(r,a,t+1/3),this.g=Yl(r,a,t),this.b=Yl(r,a,t-1/3)}return Se.colorSpaceToWorking(this,i),this}setStyle(t,e=Cn){function n(a){a!==void 0&&parseFloat(a)<1&&ie("Color: Alpha component of "+t+" will be ignored.")}let i;if(i=/^(\w+)\(([^\)]*)\)/.exec(t)){let a;const r=i[1],l=i[2];switch(r){case"rgb":case"rgba":if(a=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(l))return n(a[4]),this.setRGB(Math.min(255,parseInt(a[1],10))/255,Math.min(255,parseInt(a[2],10))/255,Math.min(255,parseInt(a[3],10))/255,e);if(a=/^\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(l))return n(a[4]),this.setRGB(Math.min(100,parseFloat(a[1]))/100,Math.min(100,parseFloat(a[2]))/100,Math.min(100,parseFloat(a[3]))/100,e);break;case"hsl":case"hsla":if(a=/^\s*([+-]?(?:\d+(?:\.\d+)?|\.\d+))\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(l))return n(a[4]),this.setHSL(parseFloat(a[1])/360,parseFloat(a[2])/100,parseFloat(a[3])/100,e);break;default:ie("Color: Unknown color model "+t)}}else if(i=/^\#([A-Fa-f\d]+)$/.exec(t)){const a=i[1],r=a.length;if(r===3)return this.setRGB(parseInt(a.charAt(0),16)/15,parseInt(a.charAt(1),16)/15,parseInt(a.charAt(2),16)/15,e);if(r===6)return this.setHex(parseInt(a,16),e);ie("Color: Invalid hex color "+t)}else if(t&&t.length>0)return this.setColorName(t,e);return this}setColorName(t,e=Cn){const n=wf[t.toLowerCase()];return n!==void 0?this.setHex(n,e):ie("Color: Unknown color "+t),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(t){return this.r=t.r,this.g=t.g,this.b=t.b,this}copySRGBToLinear(t){return this.r=Fi(t.r),this.g=Fi(t.g),this.b=Fi(t.b),this}copyLinearToSRGB(t){return this.r=ma(t.r),this.g=ma(t.g),this.b=ma(t.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(t=Cn){return Se.workingToColorSpace(Ln.copy(this),t),Math.round(pe(Ln.r*255,0,255))*65536+Math.round(pe(Ln.g*255,0,255))*256+Math.round(pe(Ln.b*255,0,255))}getHexString(t=Cn){return("000000"+this.getHex(t).toString(16)).slice(-6)}getHSL(t,e=Se.workingColorSpace){Se.workingToColorSpace(Ln.copy(this),e);const n=Ln.r,i=Ln.g,a=Ln.b,r=Math.max(n,i,a),l=Math.min(n,i,a);let o,c;const h=(l+r)/2;if(l===r)o=0,c=0;else{const d=r-l;switch(c=h<=.5?d/(r+l):d/(2-r-l),r){case n:o=(i-a)/d+(i<a?6:0);break;case i:o=(a-n)/d+2;break;case a:o=(n-i)/d+4;break}o/=6}return t.h=o,t.s=c,t.l=h,t}getRGB(t,e=Se.workingColorSpace){return Se.workingToColorSpace(Ln.copy(this),e),t.r=Ln.r,t.g=Ln.g,t.b=Ln.b,t}getStyle(t=Cn){Se.workingToColorSpace(Ln.copy(this),t);const e=Ln.r,n=Ln.g,i=Ln.b;return t!==Cn?`color(${t} ${e.toFixed(3)} ${n.toFixed(3)} ${i.toFixed(3)})`:`rgb(${Math.round(e*255)},${Math.round(n*255)},${Math.round(i*255)})`}offsetHSL(t,e,n){return this.getHSL(di),this.setHSL(di.h+t,di.s+e,di.l+n)}add(t){return this.r+=t.r,this.g+=t.g,this.b+=t.b,this}addColors(t,e){return this.r=t.r+e.r,this.g=t.g+e.g,this.b=t.b+e.b,this}addScalar(t){return this.r+=t,this.g+=t,this.b+=t,this}sub(t){return this.r=Math.max(0,this.r-t.r),this.g=Math.max(0,this.g-t.g),this.b=Math.max(0,this.b-t.b),this}multiply(t){return this.r*=t.r,this.g*=t.g,this.b*=t.b,this}multiplyScalar(t){return this.r*=t,this.g*=t,this.b*=t,this}lerp(t,e){return this.r+=(t.r-this.r)*e,this.g+=(t.g-this.g)*e,this.b+=(t.b-this.b)*e,this}lerpColors(t,e,n){return this.r=t.r+(e.r-t.r)*n,this.g=t.g+(e.g-t.g)*n,this.b=t.b+(e.b-t.b)*n,this}lerpHSL(t,e){this.getHSL(di),t.getHSL(fs),di.s===0&&(di.h=fs.h),fs.s===0&&(fs.h=di.h);const n=tr(di.h,fs.h,e),i=tr(di.s,fs.s,e),a=tr(di.l,fs.l,e);return this.setHSL(n,i,a),this}setFromVector3(t){return this.r=t.x,this.g=t.y,this.b=t.z,this}applyMatrix3(t){const e=this.r,n=this.g,i=this.b,a=t.elements;return this.r=a[0]*e+a[3]*n+a[6]*i,this.g=a[1]*e+a[4]*n+a[7]*i,this.b=a[2]*e+a[5]*n+a[8]*i,this}equals(t){return t.r===this.r&&t.g===this.g&&t.b===this.b}fromArray(t,e=0){return this.r=t[e],this.g=t[e+1],this.b=t[e+2],this}toArray(t=[],e=0){return t[e]=this.r,t[e+1]=this.g,t[e+2]=this.b,t}fromBufferAttribute(t,e){return this.r=t.getX(e),this.g=t.getY(e),this.b=t.getZ(e),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}}const Ln=new Dt;Dt.NAMES=wf;class Dh{constructor(t,e=25e-5){this.isFogExp2=!0,this.name="",this.color=new Dt(t),this.density=e}clone(){return new Dh(this.color,this.density)}toJSON(){return{type:"FogExp2",name:this.name,color:this.color.getHex(),density:this.density}}}class Tf extends An{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new ki,this.environmentIntensity=1,this.environmentRotation=new ki,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(t,e){return super.copy(t,e),this.background=t.background!==null?t.background.clone():null,this.environment=t.environment!==null?t.environment.clone():null,this.fog=t.fog!==null?t.fog.clone():null,this.backgroundBlurriness=t.backgroundBlurriness,this.backgroundIntensity=t.backgroundIntensity,this.backgroundRotation.copy(t.backgroundRotation),this.environmentIntensity=t.environmentIntensity,this.environmentRotation.copy(t.environmentRotation),this.overrideMaterial=t.overrideMaterial!==null?t.overrideMaterial.clone():null,this.matrixAutoUpdate=t.matrixAutoUpdate,this}toJSON(t){const e=super.toJSON(t);return this.fog!==null&&(e.object.fog=this.fog.toJSON()),e.object.backgroundBlurriness=this.backgroundBlurriness,e.object.backgroundIntensity=this.backgroundIntensity,e.object.backgroundRotation=this.backgroundRotation.toArray(),e.object.environmentIntensity=this.environmentIntensity,e.object.environmentRotation=this.environmentRotation.toArray(),e}}const ui=new O,Pi=new O,$l=new O,Di=new O,Ys=new O,$s=new O,Gd=new O,Zl=new O,Kl=new O,Jl=new O,Ql=new an,jl=new an,tc=new an;class Oi{constructor(t=new O,e=new O,n=new O){this.a=t,this.b=e,this.c=n}static getNormal(t,e,n,i){i.subVectors(n,e),ui.subVectors(t,e),i.cross(ui);const a=i.lengthSq();return a>0?i.multiplyScalar(1/Math.sqrt(a)):i.set(0,0,0)}static getBarycoord(t,e,n,i,a){ui.subVectors(i,e),Pi.subVectors(n,e),$l.subVectors(t,e);const r=ui.dot(ui),l=ui.dot(Pi),o=ui.dot($l),c=Pi.dot(Pi),h=Pi.dot($l),d=r*c-l*l;if(d===0)return a.set(0,0,0),null;const f=1/d,u=(c*o-l*h)*f,p=(r*h-l*o)*f;return a.set(1-u-p,p,u)}static containsPoint(t,e,n,i){return this.getBarycoord(t,e,n,i,Di)===null?!1:Di.x>=0&&Di.y>=0&&Di.x+Di.y<=1}static getInterpolation(t,e,n,i,a,r,l,o){return this.getBarycoord(t,e,n,i,Di)===null?(o.x=0,o.y=0,"z"in o&&(o.z=0),"w"in o&&(o.w=0),null):(o.setScalar(0),o.addScaledVector(a,Di.x),o.addScaledVector(r,Di.y),o.addScaledVector(l,Di.z),o)}static getInterpolatedAttribute(t,e,n,i,a,r){return Ql.setScalar(0),jl.setScalar(0),tc.setScalar(0),Ql.fromBufferAttribute(t,e),jl.fromBufferAttribute(t,n),tc.fromBufferAttribute(t,i),r.setScalar(0),r.addScaledVector(Ql,a.x),r.addScaledVector(jl,a.y),r.addScaledVector(tc,a.z),r}static isFrontFacing(t,e,n,i){return ui.subVectors(n,e),Pi.subVectors(t,e),ui.cross(Pi).dot(i)<0}set(t,e,n){return this.a.copy(t),this.b.copy(e),this.c.copy(n),this}setFromPointsAndIndices(t,e,n,i){return this.a.copy(t[e]),this.b.copy(t[n]),this.c.copy(t[i]),this}setFromAttributeAndIndices(t,e,n,i){return this.a.fromBufferAttribute(t,e),this.b.fromBufferAttribute(t,n),this.c.fromBufferAttribute(t,i),this}clone(){return new this.constructor().copy(this)}copy(t){return this.a.copy(t.a),this.b.copy(t.b),this.c.copy(t.c),this}getArea(){return ui.subVectors(this.c,this.b),Pi.subVectors(this.a,this.b),ui.cross(Pi).length()*.5}getMidpoint(t){return t.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(t){return Oi.getNormal(this.a,this.b,this.c,t)}getPlane(t){return t.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(t,e){return Oi.getBarycoord(t,this.a,this.b,this.c,e)}getInterpolation(t,e,n,i,a){return Oi.getInterpolation(t,this.a,this.b,this.c,e,n,i,a)}containsPoint(t){return Oi.containsPoint(t,this.a,this.b,this.c)}isFrontFacing(t){return Oi.isFrontFacing(this.a,this.b,this.c,t)}intersectsBox(t){return t.intersectsTriangle(this)}closestPointToPoint(t,e){const n=this.a,i=this.b,a=this.c;let r,l;Ys.subVectors(i,n),$s.subVectors(a,n),Zl.subVectors(t,n);const o=Ys.dot(Zl),c=$s.dot(Zl);if(o<=0&&c<=0)return e.copy(n);Kl.subVectors(t,i);const h=Ys.dot(Kl),d=$s.dot(Kl);if(h>=0&&d<=h)return e.copy(i);const f=o*d-h*c;if(f<=0&&o>=0&&h<=0&&o-h>0)return r=o/(o-h),e.copy(n).addScaledVector(Ys,r);Jl.subVectors(t,a);const u=Ys.dot(Jl),p=$s.dot(Jl);if(p>=0&&u<=p)return e.copy(a);const S=u*c-o*p;if(S<=0&&c>=0&&p<=0)return l=c/(c-p),e.copy(n).addScaledVector($s,l);const m=h*p-u*d;if(m<=0&&d-h>=0&&u-p>=0)return Gd.subVectors(a,i),l=(d-h)/(d-h+(u-p)),e.copy(i).addScaledVector(Gd,l);const g=1/(m+S+f);return r=S*g,l=f*g,e.copy(n).addScaledVector(Ys,r).addScaledVector($s,l)}equals(t){return t.a.equals(this.a)&&t.b.equals(this.b)&&t.c.equals(this.c)}}class Rs{constructor(t=new O(1/0,1/0,1/0),e=new O(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=t,this.max=e}set(t,e){return this.min.copy(t),this.max.copy(e),this}setFromArray(t){this.makeEmpty();for(let e=0,n=t.length;e<n;e+=3)this.expandByPoint(fi.fromArray(t,e));return this}setFromBufferAttribute(t){this.makeEmpty();for(let e=0,n=t.count;e<n;e++)this.expandByPoint(fi.fromBufferAttribute(t,e));return this}setFromPoints(t){this.makeEmpty();for(let e=0,n=t.length;e<n;e++)this.expandByPoint(t[e]);return this}setFromCenterAndSize(t,e){const n=fi.copy(e).multiplyScalar(.5);return this.min.copy(t).sub(n),this.max.copy(t).add(n),this}setFromObject(t,e=!1){return this.makeEmpty(),this.expandByObject(t,e)}clone(){return new this.constructor().copy(this)}copy(t){return this.min.copy(t.min),this.max.copy(t.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(t){return this.isEmpty()?t.set(0,0,0):t.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(t){return this.isEmpty()?t.set(0,0,0):t.subVectors(this.max,this.min)}expandByPoint(t){return this.min.min(t),this.max.max(t),this}expandByVector(t){return this.min.sub(t),this.max.add(t),this}expandByScalar(t){return this.min.addScalar(-t),this.max.addScalar(t),this}expandByObject(t,e=!1){t.updateWorldMatrix(!1,!1);const n=t.geometry;if(n!==void 0){const a=n.getAttribute("position");if(e===!0&&a!==void 0&&t.isInstancedMesh!==!0&&t.isBatchedMesh!==!0)for(let r=0,l=a.count;r<l;r++)t.isMesh===!0?t.getVertexPosition(r,fi):fi.fromBufferAttribute(a,r),fi.applyMatrix4(t.matrixWorld),this.expandByPoint(fi);else t.boundingBox!==void 0?(t.boundingBox===null&&t.computeBoundingBox(),jr.copy(t.boundingBox)):(n.boundingBox===null&&n.computeBoundingBox(),jr.copy(n.boundingBox)),jr.applyMatrix4(t.matrixWorld),this.union(jr)}const i=t.children;for(let a=0,r=i.length;a<r;a++)this.expandByObject(i[a],e);return this}containsPoint(t){return t.x>=this.min.x&&t.x<=this.max.x&&t.y>=this.min.y&&t.y<=this.max.y&&t.z>=this.min.z&&t.z<=this.max.z}containsBox(t){return this.min.x<=t.min.x&&t.max.x<=this.max.x&&this.min.y<=t.min.y&&t.max.y<=this.max.y&&this.min.z<=t.min.z&&t.max.z<=this.max.z}getParameter(t,e){return e.set((t.x-this.min.x)/(this.max.x-this.min.x),(t.y-this.min.y)/(this.max.y-this.min.y),(t.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(t){return t.max.x>=this.min.x&&t.min.x<=this.max.x&&t.max.y>=this.min.y&&t.min.y<=this.max.y&&t.max.z>=this.min.z&&t.min.z<=this.max.z}intersectsSphere(t){return t.isEmpty()?!1:(this.clampPoint(t.center,fi),fi.distanceToSquared(t.center)<=t.radius*t.radius)}intersectsPlane(t){let e,n;return t.normal.x>0?(e=t.normal.x*this.min.x,n=t.normal.x*this.max.x):(e=t.normal.x*this.max.x,n=t.normal.x*this.min.x),t.normal.y>0?(e+=t.normal.y*this.min.y,n+=t.normal.y*this.max.y):(e+=t.normal.y*this.max.y,n+=t.normal.y*this.min.y),t.normal.z>0?(e+=t.normal.z*this.min.z,n+=t.normal.z*this.max.z):(e+=t.normal.z*this.max.z,n+=t.normal.z*this.min.z),e<=-t.constant&&n>=-t.constant}intersectsTriangle(t){if(this.isEmpty()||(this.getCenter(Fa),to.subVectors(this.max,Fa),Zs.subVectors(t.a,Fa),Ks.subVectors(t.b,Fa),Js.subVectors(t.c,Fa),!ec(v0,Zs,Ks,Js,to)))return!1;Yi.subVectors(Ks,Zs),$i.subVectors(Js,Ks),ps.subVectors(Zs,Js);let e=[0,-Yi.z,Yi.y,0,-$i.z,$i.y,0,-ps.z,ps.y,Yi.z,0,-Yi.x,$i.z,0,-$i.x,ps.z,0,-ps.x,-Yi.y,Yi.x,0,-$i.y,$i.x,0,-ps.y,ps.x,0];return ec(e,Zs,Ks,Js,to)?(eo.crossVectors(Yi,$i),e=[eo.x,eo.y,eo.z],ec(e,Zs,Ks,Js,to)):!1}clampPoint(t,e){return e.copy(t).clamp(this.min,this.max)}distanceToPoint(t){return this.clampPoint(t,fi).distanceTo(t)}getBoundingSphere(t){return this.isEmpty()?t.makeEmpty():(this.getCenter(t.center),t.radius=this.getSize(fi).length()*.5),t}intersect(t){return this.min.max(t.min),this.max.min(t.max),this.isEmpty()&&this.makeEmpty(),this}union(t){return this.min.min(t.min),this.max.max(t.max),this}applyMatrix4(t){return this.isEmpty()?this:(Li[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(t),Li[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(t),Li[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(t),Li[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(t),Li[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(t),Li[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(t),Li[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(t),Li[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(t),this.setFromPoints(Li),this)}translate(t){return this.min.add(t),this.max.add(t),this}equals(t){return t.min.equals(this.min)&&t.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(t){return this.min.fromArray(t.min),this.max.fromArray(t.max),this}}const Li=[new O,new O,new O,new O,new O,new O,new O,new O],fi=new O,jr=new Rs,Zs=new O,Ks=new O,Js=new O,Yi=new O,$i=new O,ps=new O,Fa=new O,to=new O,eo=new O,ms=new O,v0=[1,0,0,0,1,0,0,0,1];function ec(s,t,e,n,i){for(let a=0,r=s.length-3;a<=r;a+=3){ms.fromArray(s,a);const l=i.x*Math.abs(ms.x)+i.y*Math.abs(ms.y)+i.z*Math.abs(ms.z),o=t.dot(ms),c=e.dot(ms),h=n.dot(ms);if(Math.max(-Math.max(o,c,h),Math.min(o,c,h))>l)return!1}return!0}const un=new O,no=new Ut;let S0=0;class Un extends Ts{constructor(t,e,n=!1){if(super(),Array.isArray(t))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:S0++}),this.name="",this.array=t,this.itemSize=e,this.count=t!==void 0?t.length/e:0,this.normalized=n,this.usage=yf,this.updateRanges=[],this.gpuType=ni,this.version=0,this._normalizationScale=t!==void 0?tl(t):void 0}onUploadCallback(){}set needsUpdate(t){t===!0&&this.version++}setUsage(t){return this.usage=t,this}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}copy(t){return this.name=t.name,this.array=new t.array.constructor(t.array),this.itemSize=t.itemSize,this.count=t.count,this.normalized=t.normalized,this.usage=t.usage,this.gpuType=t.gpuType,this._normalizationScale=t._normalizationScale,this}copyAt(t,e,n){t*=this.itemSize,n*=e.itemSize;for(let i=0,a=this.itemSize;i<a;i++)this.array[t+i]=e.array[n+i];return this}copyArray(t){return this.array.set(t),this}applyMatrix3(t){if(this.itemSize===2)for(let e=0,n=this.count;e<n;e++)no.fromBufferAttribute(this,e),no.applyMatrix3(t),this.setXY(e,no.x,no.y);else if(this.itemSize===3)for(let e=0,n=this.count;e<n;e++)un.fromBufferAttribute(this,e),un.applyMatrix3(t),this.setXYZ(e,un.x,un.y,un.z);return this}applyMatrix4(t){for(let e=0,n=this.count;e<n;e++)un.fromBufferAttribute(this,e),un.applyMatrix4(t),this.setXYZ(e,un.x,un.y,un.z);return this}applyNormalMatrix(t){for(let e=0,n=this.count;e<n;e++)un.fromBufferAttribute(this,e),un.applyNormalMatrix(t),this.setXYZ(e,un.x,un.y,un.z);return this}transformDirection(t){for(let e=0,n=this.count;e<n;e++)un.fromBufferAttribute(this,e),un.transformDirection(t),this.setXYZ(e,un.x,un.y,un.z);return this}set(t,e=0){return this.array.set(t,e),this}getComponent(t,e){let n=this.array[t*this.itemSize+e];return this.normalized&&(n=this._denormalize(n)),n}setComponent(t,e,n){return this.normalized&&(n=this._normalize(n)),this.array[t*this.itemSize+e]=n,this}getX(t){let e=this.array[t*this.itemSize];return this.normalized&&(e=this._denormalize(e)),e}setX(t,e){return this.normalized&&(e=this._normalize(e)),this.array[t*this.itemSize]=e,this}getY(t){let e=this.array[t*this.itemSize+1];return this.normalized&&(e=this._denormalize(e)),e}setY(t,e){return this.normalized&&(e=this._normalize(e)),this.array[t*this.itemSize+1]=e,this}getZ(t){let e=this.array[t*this.itemSize+2];return this.normalized&&(e=this._denormalize(e)),e}setZ(t,e){return this.normalized&&(e=this._normalize(e)),this.array[t*this.itemSize+2]=e,this}getW(t){let e=this.array[t*this.itemSize+3];return this.normalized&&(e=this._denormalize(e)),e}setW(t,e){return this.normalized&&(e=this._normalize(e)),this.array[t*this.itemSize+3]=e,this}setXY(t,e,n){return t*=this.itemSize,this.normalized&&(e=this._normalize(e),n=this._normalize(n)),this.array[t+0]=e,this.array[t+1]=n,this}setXYZ(t,e,n,i){return t*=this.itemSize,this.normalized&&(e=this._normalize(e),n=this._normalize(n),i=this._normalize(i)),this.array[t+0]=e,this.array[t+1]=n,this.array[t+2]=i,this}setXYZW(t,e,n,i,a){return t*=this.itemSize,this.normalized&&(e=this._normalize(e),n=this._normalize(n),i=this._normalize(i),a=this._normalize(a)),this.array[t+0]=e,this.array[t+1]=n,this.array[t+2]=i,this.array[t+3]=a,this}onUpload(t){return this.onUploadCallback=t,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){const t={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return t.name=this.name,t.usage=this.usage,t.gpuType=this.gpuType,t}dispose(){this.dispatchEvent({type:"dispose"})}_denormalize(t){const e=this._normalizationScale;return e!==void 0?Math.max(t/e,-1):Ah(t,this.array)}_normalize(t){const e=this._normalizationScale;return e!==void 0?Math.round(t*e):Ch(t,this.array)}}class Rf extends Un{constructor(t,e,n){super(new Uint16Array(t),e,n)}}class Af extends Un{constructor(t,e,n){super(new Uint32Array(t),e,n)}}class on extends Un{constructor(t,e,n){super(new Float32Array(t),e,n)}}const x0=new Rs,Ba=new O,nc=new O;class Ma{constructor(t=new O,e=-1){this.isSphere=!0,this.center=t,this.radius=e}set(t,e){return this.center.copy(t),this.radius=e,this}setFromPoints(t,e){const n=this.center;e!==void 0?n.copy(e):x0.setFromPoints(t).getCenter(n);let i=0;for(let a=0,r=t.length;a<r;a++)i=Math.max(i,n.distanceToSquared(t[a]));return this.radius=Math.sqrt(i),this}copy(t){return this.center.copy(t.center),this.radius=t.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(t){return this.radius>=0&&t.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(t){return t.distanceTo(this.center)-this.radius}intersectsSphere(t){if(this.isEmpty()||t.isEmpty())return!1;const e=this.radius+t.radius;return t.center.distanceToSquared(this.center)<=e*e}intersectsBox(t){return t.intersectsSphere(this)}intersectsPlane(t){return Math.abs(t.distanceToPoint(this.center))<=this.radius}clampPoint(t,e){const n=this.center.distanceToSquared(t);return e.copy(t),n>this.radius*this.radius&&(e.sub(this.center).normalize(),e.multiplyScalar(this.radius).add(this.center)),e}getBoundingBox(t){return this.isEmpty()?(t.makeEmpty(),t):(t.set(this.center,this.center),t.expandByScalar(this.radius),t)}applyMatrix4(t){return this.center.applyMatrix4(t),this.radius=this.radius*t.getMaxScaleOnAxis(),this}translate(t){return this.center.add(t),this}expandByPoint(t){if(this.isEmpty())return this.center.copy(t),this.radius=0,this;Ba.subVectors(t,this.center);const e=Ba.lengthSq();if(e>this.radius*this.radius){const n=Math.sqrt(e),i=(n-this.radius)*.5;this.center.addScaledVector(Ba,i/n),this.radius+=i}return this}union(t){return t.isEmpty()?this:this.isEmpty()?(this.copy(t),this):(this.center.equals(t.center)===!0?this.radius=Math.max(this.radius,t.radius):(nc.subVectors(t.center,this.center).setLength(t.radius),this.expandByPoint(Ba.copy(t.center).add(nc)),this.expandByPoint(Ba.copy(t.center).sub(nc))),this)}equals(t){return t.center.equals(this.center)&&t.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(t){return this.radius=t.radius,this.center.fromArray(t.center),this}}let _0=0;const jn=new ke,ic=new An,Qs=new O,Xn=new Rs,ka=new Rs,_i=new O,io=new O,so=new O;class Hn extends Ts{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:_0++}),this.uuid=ss(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.indirectOffset=0,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={},this._transformed=!1}getIndex(){return this.index}setIndex(t){return Array.isArray(t)?this.index=new(km(t)?Af:Rf)(t,1):this.index=t,this}setIndirect(t,e=0){return this.indirect=t,this.indirectOffset=e,this}getIndirect(){return this.indirect}getAttribute(t){return this.attributes[t]}setAttribute(t,e){return this.attributes[t]=e,this}deleteAttribute(t){return delete this.attributes[t],this}hasAttribute(t){return this.attributes[t]!==void 0}addGroup(t,e,n=0){this.groups.push({start:t,count:e,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(t,e){this.drawRange.start=t,this.drawRange.count=e}applyMatrix4(t){const e=this.attributes.position;e!==void 0&&(e.applyMatrix4(t),e.needsUpdate=!0);const n=this.attributes.normal;if(n!==void 0){const a=new le().getNormalMatrix(t);n.applyNormalMatrix(a),n.needsUpdate=!0}const i=this.attributes.tangent;return i!==void 0&&(i.transformDirection(t),i.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this._transformed=!0,this}applyQuaternion(t){return jn.makeRotationFromQuaternion(t),this.applyMatrix4(jn),this}rotateX(t){return jn.makeRotationX(t),this.applyMatrix4(jn),this}rotateY(t){return jn.makeRotationY(t),this.applyMatrix4(jn),this}rotateZ(t){return jn.makeRotationZ(t),this.applyMatrix4(jn),this}translate(t,e,n){return jn.makeTranslation(t,e,n),this.applyMatrix4(jn),this}scale(t,e,n){return jn.makeScale(t,e,n),this.applyMatrix4(jn),this}lookAt(t){return ic.lookAt(t),ic.updateMatrix(),this.applyMatrix4(ic.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(Qs).negate(),this.translate(Qs.x,Qs.y,Qs.z),this}setFromPoints(t){const e=this.getAttribute("position");if(e===void 0){const n=[];for(let i=0,a=t.length;i<a;i++){const r=t[i];n.push(r.x,r.y,r.z||0)}this.setAttribute("position",new on(n,3))}else{const n=Math.min(t.length,e.count);for(let i=0;i<n;i++){const a=t[i];e.setXYZ(i,a.x,a.y,a.z||0)}t.length>e.count&&ie("BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),e.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new Rs);const t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){Ae("BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new O(-1/0,-1/0,-1/0),new O(1/0,1/0,1/0));return}if(t!==void 0){if(this.boundingBox.setFromBufferAttribute(t),e)for(let n=0,i=e.length;n<i;n++){const a=e[n];Xn.setFromBufferAttribute(a),this.morphTargetsRelative?(io.addVectors(this.boundingBox.min,Xn.min),so.addVectors(this.boundingBox.max,Xn.max),this.boundingBox.expandByPoint(io),this.boundingBox.expandByPoint(so)):(this.boundingBox.expandByPoint(Xn.min),this.boundingBox.expandByPoint(Xn.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&Ae('BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new Ma);const t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){Ae("BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new O,1/0);return}if(t){const n=this.boundingSphere.center;if(Xn.setFromBufferAttribute(t),e)for(let a=0,r=e.length;a<r;a++){const l=e[a];ka.setFromBufferAttribute(l),this.morphTargetsRelative?(io.addVectors(Xn.min,ka.min),so.addVectors(Xn.max,ka.max),Xn.expandByPoint(io),Xn.expandByPoint(so)):(Xn.expandByPoint(ka.min),Xn.expandByPoint(ka.max))}Xn.getCenter(n);let i=0;for(let a=0,r=t.count;a<r;a++)_i.fromBufferAttribute(t,a),i=Math.max(i,n.distanceToSquared(_i));if(e)for(let a=0,r=e.length;a<r;a++){const l=e[a],o=this.morphTargetsRelative;for(let c=0,h=l.count;c<h;c++)_i.fromBufferAttribute(l,c),o&&(Qs.fromBufferAttribute(t,c),_i.add(Qs)),i=Math.max(i,n.distanceToSquared(_i))}this.boundingSphere.radius=Math.sqrt(i),isNaN(this.boundingSphere.radius)&&Ae('BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){const t=this.index,e=this.attributes;if(t===null||e.position===void 0||e.normal===void 0||e.uv===void 0){Ae("BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}const n=e.position,i=e.normal,a=e.uv;let r=this.getAttribute("tangent");(r===void 0||r.count!==n.count)&&(r=new Un(new Float32Array(4*n.count),4),this.setAttribute("tangent",r));const l=[],o=[],c=new Uint8Array(n.count);for(let N=0;N<n.count;N++)l[N]=new O,o[N]=new O;const h=new O,d=new O,f=new O,u=new Ut,p=new Ut,S=new Ut,m=new O,g=new O;function b(N,T,C){c[N]=c[T]=c[C]=1,h.fromBufferAttribute(n,N),d.fromBufferAttribute(n,T),f.fromBufferAttribute(n,C),u.fromBufferAttribute(a,N),p.fromBufferAttribute(a,T),S.fromBufferAttribute(a,C),d.sub(h),f.sub(h),p.sub(u),S.sub(u);const z=1/(p.x*S.y-S.x*p.y);isFinite(z)&&(m.copy(d).multiplyScalar(S.y).addScaledVector(f,-p.y).multiplyScalar(z),g.copy(f).multiplyScalar(p.x).addScaledVector(d,-S.x).multiplyScalar(z),l[N].add(m),l[T].add(m),l[C].add(m),o[N].add(g),o[T].add(g),o[C].add(g))}let w=this.groups;w.length===0&&(w=[{start:0,count:t.count}]);for(let N=0,T=w.length;N<T;++N){const C=w[N],z=C.start,U=C.count;for(let P=z,L=Math.min(t.count,z+U);P<L;P+=3)b(t.getX(P+0),t.getX(P+1),t.getX(P+2))}const y=new O,R=new O,E=new O,v=new O;function _(N){E.fromBufferAttribute(i,N),v.copy(E);const T=l[N];y.copy(T),y.sub(E.multiplyScalar(E.dot(T))).normalize(),y.lengthSq()===0&&(Math.abs(v.x)<.9?y.set(1,0,0):y.set(0,1,0),y.crossVectors(v,y).normalize()),R.crossVectors(v,T);const z=R.dot(o[N])<0?-1:1;r.setXYZW(N,y.x,y.y,y.z,z)}for(let N=0,T=n.count;N<T;++N)c[N]&&_(N);this._transformed=!0}computeVertexNormals(){const t=this.index,e=this.getAttribute("position");if(e!==void 0){let n=this.getAttribute("normal");if(n===void 0||n.count!==e.count)n=new Un(new Float32Array(e.count*3),3),this.setAttribute("normal",n);else for(let f=0,u=n.count;f<u;f++)n.setXYZ(f,0,0,0);const i=new O,a=new O,r=new O,l=new O,o=new O,c=new O,h=new O,d=new O;if(t)for(let f=0,u=t.count;f<u;f+=3){const p=t.getX(f+0),S=t.getX(f+1),m=t.getX(f+2);i.fromBufferAttribute(e,p),a.fromBufferAttribute(e,S),r.fromBufferAttribute(e,m),h.subVectors(r,a),d.subVectors(i,a),h.cross(d),l.fromBufferAttribute(n,p),o.fromBufferAttribute(n,S),c.fromBufferAttribute(n,m),l.add(h),o.add(h),c.add(h),n.setXYZ(p,l.x,l.y,l.z),n.setXYZ(S,o.x,o.y,o.z),n.setXYZ(m,c.x,c.y,c.z)}else for(let f=0,u=e.count;f<u;f+=3)i.fromBufferAttribute(e,f+0),a.fromBufferAttribute(e,f+1),r.fromBufferAttribute(e,f+2),h.subVectors(r,a),d.subVectors(i,a),h.cross(d),n.setXYZ(f+0,h.x,h.y,h.z),n.setXYZ(f+1,h.x,h.y,h.z),n.setXYZ(f+2,h.x,h.y,h.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){const t=this.attributes.normal;for(let e=0,n=t.count;e<n;e++)_i.fromBufferAttribute(t,e),_i.normalize(),t.setXYZ(e,_i.x,_i.y,_i.z)}toNonIndexed(){function t(l,o){const c=l.array,h=l.itemSize,d=l.normalized,f=new c.constructor(o.length*h);let u=0,p=0;for(let S=0,m=o.length;S<m;S++){l.isInterleavedBufferAttribute?u=o[S]*l.data.stride+l.offset:u=o[S]*h;for(let g=0;g<h;g++)f[p++]=c[u++]}return new Un(f,h,d)}if(this.index===null)return ie("BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;const e=new Hn,n=this.index.array,i=this.attributes;for(const l in i){const o=i[l],c=t(o,n);e.setAttribute(l,c)}const a=this.morphAttributes;for(const l in a){const o=[],c=a[l];for(let h=0,d=c.length;h<d;h++){const f=c[h],u=t(f,n);o.push(u)}e.morphAttributes[l]=o}e.morphTargetsRelative=this.morphTargetsRelative;const r=this.groups;for(let l=0,o=r.length;l<o;l++){const c=r[l];e.addGroup(c.start,c.count,c.materialIndex)}return e}toJSON(){const t={metadata:{version:4.7,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(t.uuid=this.uuid,t.type=this.parameters!==void 0&&this._transformed===!0?"BufferGeometry":this.type,t.name=this.name,Object.keys(this.userData).length>0&&(t.userData=this.userData),this.parameters!==void 0&&this._transformed!==!0){const o=this.parameters;for(const c in o)o[c]!==void 0&&(t[c]=o[c]);return t}t.data={attributes:{}};const e=this.index;e!==null&&(t.data.index={type:e.array.constructor.name,array:Array.prototype.slice.call(e.array)});const n=this.attributes;for(const o in n){const c=n[o];t.data.attributes[o]=c.toJSON(t.data)}const i={};let a=!1;for(const o in this.morphAttributes){const c=this.morphAttributes[o],h=[];for(let d=0,f=c.length;d<f;d++){const u=c[d];h.push(u.toJSON(t.data))}h.length>0&&(i[o]=h,a=!0)}a&&(t.data.morphAttributes=i,t.data.morphTargetsRelative=this.morphTargetsRelative);const r=this.groups;r.length>0&&(t.data.groups=JSON.parse(JSON.stringify(r)));const l=this.boundingSphere;return l!==null&&(t.data.boundingSphere=l.toJSON()),t}clone(){return new this.constructor().copy(this)}copy(t){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;const e={};this.name=t.name;const n=t.index;n!==null&&this.setIndex(n.clone());const i=t.attributes;for(const c in i){const h=i[c];this.setAttribute(c,h.clone(e))}const a=t.morphAttributes;for(const c in a){const h=[],d=a[c];for(let f=0,u=d.length;f<u;f++)h.push(d[f].clone(e));this.morphAttributes[c]=h}this.morphTargetsRelative=t.morphTargetsRelative;const r=t.groups;for(let c=0,h=r.length;c<h;c++){const d=r[c];this.addGroup(d.start,d.count,d.materialIndex)}const l=t.boundingBox;l!==null&&(this.boundingBox=l.clone());const o=t.boundingSphere;return o!==null&&(this.boundingSphere=o.clone()),this.drawRange.start=t.drawRange.start,this.drawRange.count=t.drawRange.count,this.userData=t.userData,this._transformed=t._transformed,this}dispose(){this.dispatchEvent({type:"dispose"})}}class y0{constructor(t,e){this.isInterleavedBuffer=!0,this.array=t,this.stride=e,this.count=t!==void 0?t.length/e:0,this.usage=yf,this.updateRanges=[],this.version=0,this.uuid=ss()}onUploadCallback(){}set needsUpdate(t){t===!0&&this.version++}setUsage(t){return this.usage=t,this}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}copy(t){return this.array=new t.array.constructor(t.array),this.count=t.count,this.stride=t.stride,this.usage=t.usage,this}copyAt(t,e,n){t*=this.stride,n*=e.stride;for(let i=0,a=this.stride;i<a;i++)this.array[t+i]=e.array[n+i];return this}set(t,e=0){return this.array.set(t,e),this}clone(t){t.arrayBuffers===void 0&&(t.arrayBuffers={});const e=Hd(this.array);t.arrayBuffers[e]===void 0&&(t.arrayBuffers[e]=this.array.slice(0).buffer);const n=new this.array.constructor(t.arrayBuffers[e]),i=new this.constructor(n,this.stride);return i.setUsage(this.usage),i}onUpload(t){return this.onUploadCallback=t,this}toJSON(t){t.arrayBuffers===void 0&&(t.arrayBuffers={});const e=Hd(this.array);t.arrayBuffers[e]===void 0&&(t.arrayBuffers[e]=Array.from(new Uint32Array(this.array.slice(0).buffer)));const n={uuid:this.uuid,buffer:e,type:this.array.constructor.name,stride:this.stride};return n.usage=this.usage,n}}function Hd(s){return s.buffer._uuid===void 0&&(s.buffer._uuid=ss()),s.byteOffset===0&&s.byteLength===s.buffer.byteLength?s.buffer._uuid:s.buffer._uuid+":"+s.byteOffset+":"+s.byteLength}const In=new O;class Ko{constructor(t,e,n,i=!1){this.isInterleavedBufferAttribute=!0,this.name="",this.data=t,this.itemSize=e,this.offset=n,this.normalized=i,this._normalizationScale=t!==void 0?tl(t.array):void 0}get count(){return this.data.count}get array(){return this.data.array}set needsUpdate(t){this.data.needsUpdate=t}applyMatrix4(t){for(let e=0,n=this.data.count;e<n;e++)In.fromBufferAttribute(this,e),In.applyMatrix4(t),this.setXYZ(e,In.x,In.y,In.z);return this}applyNormalMatrix(t){for(let e=0,n=this.count;e<n;e++)In.fromBufferAttribute(this,e),In.applyNormalMatrix(t),this.setXYZ(e,In.x,In.y,In.z);return this}transformDirection(t){for(let e=0,n=this.count;e<n;e++)In.fromBufferAttribute(this,e),In.transformDirection(t),this.setXYZ(e,In.x,In.y,In.z);return this}getComponent(t,e){let n=this.array[t*this.data.stride+this.offset+e];return this.normalized&&(n=this._denormalize(n)),n}setComponent(t,e,n){return this.normalized&&(n=this._normalize(n)),this.data.array[t*this.data.stride+this.offset+e]=n,this}setX(t,e){return this.normalized&&(e=this._normalize(e)),this.data.array[t*this.data.stride+this.offset]=e,this}setY(t,e){return this.normalized&&(e=this._normalize(e)),this.data.array[t*this.data.stride+this.offset+1]=e,this}setZ(t,e){return this.normalized&&(e=this._normalize(e)),this.data.array[t*this.data.stride+this.offset+2]=e,this}setW(t,e){return this.normalized&&(e=this._normalize(e)),this.data.array[t*this.data.stride+this.offset+3]=e,this}getX(t){let e=this.data.array[t*this.data.stride+this.offset];return this.normalized&&(e=this._denormalize(e)),e}getY(t){let e=this.data.array[t*this.data.stride+this.offset+1];return this.normalized&&(e=this._denormalize(e)),e}getZ(t){let e=this.data.array[t*this.data.stride+this.offset+2];return this.normalized&&(e=this._denormalize(e)),e}getW(t){let e=this.data.array[t*this.data.stride+this.offset+3];return this.normalized&&(e=this._denormalize(e)),e}setXY(t,e,n){return t=t*this.data.stride+this.offset,this.normalized&&(e=this._normalize(e),n=this._normalize(n)),this.data.array[t+0]=e,this.data.array[t+1]=n,this}setXYZ(t,e,n,i){return t=t*this.data.stride+this.offset,this.normalized&&(e=this._normalize(e),n=this._normalize(n),i=this._normalize(i)),this.data.array[t+0]=e,this.data.array[t+1]=n,this.data.array[t+2]=i,this}setXYZW(t,e,n,i,a){return t=t*this.data.stride+this.offset,this.normalized&&(e=this._normalize(e),n=this._normalize(n),i=this._normalize(i),a=this._normalize(a)),this.data.array[t+0]=e,this.data.array[t+1]=n,this.data.array[t+2]=i,this.data.array[t+3]=a,this}clone(t){if(t===void 0){$o("InterleavedBufferAttribute.clone(): Cloning an interleaved buffer attribute will de-interleave buffer data.");const e=[];for(let n=0;n<this.count;n++){const i=n*this.data.stride+this.offset;for(let a=0;a<this.itemSize;a++)e.push(this.data.array[i+a])}return new Un(new this.array.constructor(e),this.itemSize,this.normalized)}else return t.interleavedBuffers===void 0&&(t.interleavedBuffers={}),t.interleavedBuffers[this.data.uuid]===void 0&&(t.interleavedBuffers[this.data.uuid]=this.data.clone(t)),new Ko(t.interleavedBuffers[this.data.uuid],this.itemSize,this.offset,this.normalized)}toJSON(t){if(t===void 0){$o("InterleavedBufferAttribute.toJSON(): Serializing an interleaved buffer attribute will de-interleave buffer data.");const e=[];for(let n=0;n<this.count;n++){const i=n*this.data.stride+this.offset;for(let a=0;a<this.itemSize;a++)e.push(this.data.array[i+a])}return{itemSize:this.itemSize,type:this.array.constructor.name,array:e,normalized:this.normalized}}else return t.interleavedBuffers===void 0&&(t.interleavedBuffers={}),t.interleavedBuffers[this.data.uuid]===void 0&&(t.interleavedBuffers[this.data.uuid]=this.data.toJSON(t)),{isInterleavedBufferAttribute:!0,itemSize:this.itemSize,data:this.data.uuid,offset:this.offset,normalized:this.normalized}}_denormalize(t){const e=this._normalizationScale;return e!==void 0?Math.max(t/e,-1):Ah(t,this.data.array)}_normalize(t){const e=this._normalizationScale;return e!==void 0?Math.round(t*e):Ch(t,this.data.array)}}const sc=new O,M0=new O,b0=new le;class Ji{constructor(t=new O(1,0,0),e=0){this.isPlane=!0,this.normal=t,this.constant=e}set(t,e){return this.normal.copy(t),this.constant=e,this}setComponents(t,e,n,i){return this.normal.set(t,e,n),this.constant=i,this}setFromNormalAndCoplanarPoint(t,e){return this.normal.copy(t),this.constant=-e.dot(this.normal),this}setFromCoplanarPoints(t,e,n){const i=sc.subVectors(n,e).cross(M0.subVectors(t,e)).normalize();return this.setFromNormalAndCoplanarPoint(i,t),this}copy(t){return this.normal.copy(t.normal),this.constant=t.constant,this}normalize(){const t=1/this.normal.length();return this.normal.multiplyScalar(t),this.constant*=t,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(t){return this.normal.dot(t)+this.constant}distanceToSphere(t){return this.distanceToPoint(t.center)-t.radius}projectPoint(t,e){return e.copy(t).addScaledVector(this.normal,-this.distanceToPoint(t))}intersectLine(t,e,n=!0){const i=t.delta(sc),a=this.normal.dot(i);if(a===0)return this.distanceToPoint(t.start)===0?e.copy(t.start):null;const r=-(t.start.dot(this.normal)+this.constant)/a;return n===!0&&(r<0||r>1)?null:e.copy(t.start).addScaledVector(i,r)}intersectsLine(t){const e=this.distanceToPoint(t.start),n=this.distanceToPoint(t.end);return e<0&&n>0||n<0&&e>0}intersectsBox(t){return t.intersectsPlane(this)}intersectsSphere(t){return t.intersectsPlane(this)}coplanarPoint(t){return t.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(t,e){const n=e||b0.getNormalMatrix(t),i=this.coplanarPoint(sc).applyMatrix4(t),a=this.normal.applyMatrix3(n).normalize();return this.constant=-i.dot(a),this}translate(t){return this.constant-=t.dot(this.normal),this}equals(t){return t.normal.equals(this.normal)&&t.constant===this.constant}clone(){return new this.constructor().copy(this)}toJSON(){return{normal:this.normal.toArray(),constant:this.constant}}fromJSON(t){return this.normal.fromArray(t.normal),this.constant=t.constant,this}}let E0=0;class zi extends Ts{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:E0++}),this.uuid=ss(),this.name="",this.type="Material",this.blending=Qa,this.side=Ms,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=ef,this.blendDst=nf,this.blendEquation=da,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new Dt(0,0,0),this.blendAlpha=0,this.depthFunc=rr,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=Nm,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=Bl,this.stencilZFail=Bl,this.stencilZPass=Bl,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(t){this._alphaTest>0!=t>0&&this.version++,this._alphaTest=t}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(t){if(t!==void 0)for(const e in t){const n=t[e];if(n===void 0){ie(`Material: parameter '${e}' has value of undefined.`);continue}const i=this[e];if(i===void 0){ie(`Material: '${e}' is not a property of THREE.${this.type}.`);continue}i&&i.isColor?i.set(n):i&&i.isVector2&&n&&n.isVector2||i&&i.isEuler&&n&&n.isEuler||i&&i.isVector3&&n&&n.isVector3?i.copy(n):this[e]=n}}toJSON(t){const e=t===void 0||typeof t=="string";e&&(t={textures:{},images:{}});const n={metadata:{version:4.7,type:"Material",generator:"Material.toJSON"}};n.uuid=this.uuid,n.type=this.type,n.blending=this.blending,n.side=this.side,n.shadowSide=this.shadowSide,n.vertexColors=this.vertexColors,n.opacity=this.opacity,n.transparent=this.transparent,n.blendSrc=this.blendSrc,n.blendDst=this.blendDst,n.blendEquation=this.blendEquation,n.blendSrcAlpha=this.blendSrcAlpha,n.blendDstAlpha=this.blendDstAlpha,n.blendEquationAlpha=this.blendEquationAlpha,n.blendColor=this.blendColor.getHex(),n.blendAlpha=this.blendAlpha,n.depthFunc=this.depthFunc,n.depthTest=this.depthTest,n.depthWrite=this.depthWrite,n.colorWrite=this.colorWrite,n.clipIntersection=this.clipIntersection,n.clipShadows=this.clipShadows,n.stencilWriteMask=this.stencilWriteMask,n.stencilFunc=this.stencilFunc,n.stencilRef=this.stencilRef,n.stencilFuncMask=this.stencilFuncMask,n.stencilFail=this.stencilFail,n.stencilZFail=this.stencilZFail,n.stencilZPass=this.stencilZPass,n.stencilWrite=this.stencilWrite,n.polygonOffset=this.polygonOffset,n.polygonOffsetFactor=this.polygonOffsetFactor,n.polygonOffsetUnits=this.polygonOffsetUnits,n.dithering=this.dithering,n.alphaTest=this.alphaTest,n.alphaHash=this.alphaHash,n.alphaToCoverage=this.alphaToCoverage,n.premultipliedAlpha=this.premultipliedAlpha,n.forceSinglePass=this.forceSinglePass,n.allowOverride=this.allowOverride,n.visible=this.visible,n.toneMapped=this.toneMapped,n.name=this.name,this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.diffuseRoughness!==void 0&&(n.diffuseRoughness=this.diffuseRoughness),this.diffuseRoughnessMap&&this.diffuseRoughnessMap.isTexture&&(n.diffuseRoughnessMap=this.diffuseRoughnessMap.toJSON(t).uuid),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(t).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(t).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(t).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(n.sheenColorMap=this.sheenColorMap.toJSON(t).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(n.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(t).uuid),this.dispersion!==void 0&&(n.dispersion=this.dispersion),this.retroreflectivity!==void 0&&(n.retroreflectivity=this.retroreflectivity),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessMinimum!==void 0&&(n.iridescenceThicknessMinimum=this.iridescenceThicknessMinimum),this.iridescenceThicknessMaximum!==void 0&&(n.iridescenceThicknessMaximum=this.iridescenceThicknessMaximum),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(t).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(t).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(t).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(t).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(t).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(t).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(t).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(t).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(t).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(t).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(t).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(t).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(t).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(t).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(t).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(t).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(t).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(t).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapRotation!==void 0&&(n.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(t).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(t).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(t).uuid),this.attenuationDistance!==void 0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),Array.isArray(this.clippingPlanes)&&this.clippingPlanes.length>0&&(n.clippingPlanes=this.clippingPlanes.map(a=>a.toJSON())),this.rotation!==void 0&&(n.rotation=this.rotation),this.depthPacking!==void 0&&(n.depthPacking=this.depthPacking),this.linewidth!==void 0&&(n.linewidth=this.linewidth),this.linecap!==void 0&&(n.linecap=this.linecap),this.linejoin!==void 0&&(n.linejoin=this.linejoin),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.wireframe!==void 0&&(n.wireframe=this.wireframe),this.wireframeLinewidth!==void 0&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!==void 0&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!==void 0&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading!==void 0&&(n.flatShading=this.flatShading),this.fog!==void 0&&(n.fog=this.fog),Object.keys(this.userData).length>0&&(n.userData=this.userData);function i(a){const r=[];for(const l in a){const o=a[l];delete o.metadata,r.push(o)}return r}if(e){const a=i(t.textures),r=i(t.images);a.length>0&&(n.textures=a),r.length>0&&(n.images=r)}return n}fromJSON(t,e){if(t.uuid!==void 0&&(this.uuid=t.uuid),t.name!==void 0&&(this.name=t.name),t.color!==void 0&&this.color!==void 0&&this.color.setHex(t.color),t.roughness!==void 0&&(this.roughness=t.roughness),t.metalness!==void 0&&(this.metalness=t.metalness),t.sheen!==void 0&&(this.sheen=t.sheen),t.sheenColor!==void 0&&(this.sheenColor=new Dt().setHex(t.sheenColor)),t.sheenRoughness!==void 0&&(this.sheenRoughness=t.sheenRoughness),t.emissive!==void 0&&this.emissive!==void 0&&this.emissive.setHex(t.emissive),t.specular!==void 0&&this.specular!==void 0&&this.specular.setHex(t.specular),t.specularIntensity!==void 0&&(this.specularIntensity=t.specularIntensity),t.specularColor!==void 0&&this.specularColor!==void 0&&this.specularColor.setHex(t.specularColor),t.shininess!==void 0&&(this.shininess=t.shininess),t.clearcoat!==void 0&&(this.clearcoat=t.clearcoat),t.clearcoatRoughness!==void 0&&(this.clearcoatRoughness=t.clearcoatRoughness),t.diffuseRoughness!==void 0&&(this.diffuseRoughness=t.diffuseRoughness),t.dispersion!==void 0&&(this.dispersion=t.dispersion),t.retroreflectivity!==void 0&&(this.retroreflectivity=t.retroreflectivity),t.iridescence!==void 0&&(this.iridescence=t.iridescence),t.iridescenceIOR!==void 0&&(this.iridescenceIOR=t.iridescenceIOR),t.iridescenceThicknessMinimum!==void 0&&(this.iridescenceThicknessMinimum=t.iridescenceThicknessMinimum),t.iridescenceThicknessMaximum!==void 0&&(this.iridescenceThicknessMaximum=t.iridescenceThicknessMaximum),t.iridescenceThicknessRange!==void 0&&(this.iridescenceThicknessMinimum=t.iridescenceThicknessRange[0],this.iridescenceThicknessMaximum=t.iridescenceThicknessRange[1]),t.transmission!==void 0&&(this.transmission=t.transmission),t.thickness!==void 0&&(this.thickness=t.thickness),t.attenuationDistance!==void 0&&(this.attenuationDistance=t.attenuationDistance===null?1/0:t.attenuationDistance),t.attenuationColor!==void 0&&this.attenuationColor!==void 0&&this.attenuationColor.setHex(t.attenuationColor),t.anisotropy!==void 0&&(this.anisotropy=t.anisotropy),t.anisotropyRotation!==void 0&&(this.anisotropyRotation=t.anisotropyRotation),t.fog!==void 0&&(this.fog=t.fog),t.flatShading!==void 0&&(this.flatShading=t.flatShading),t.blending!==void 0&&(this.blending=t.blending),t.combine!==void 0&&(this.combine=t.combine),t.side!==void 0&&(this.side=t.side),t.shadowSide!==void 0&&(this.shadowSide=t.shadowSide),t.opacity!==void 0&&(this.opacity=t.opacity),t.transparent!==void 0&&(this.transparent=t.transparent),t.alphaTest!==void 0&&(this.alphaTest=t.alphaTest),t.alphaHash!==void 0&&(this.alphaHash=t.alphaHash),t.depthFunc!==void 0&&(this.depthFunc=t.depthFunc),t.depthTest!==void 0&&(this.depthTest=t.depthTest),t.depthWrite!==void 0&&(this.depthWrite=t.depthWrite),t.colorWrite!==void 0&&(this.colorWrite=t.colorWrite),t.clippingPlanes!==void 0&&(this.clippingPlanes=t.clippingPlanes.map(n=>new Ji().fromJSON(n))),t.clipIntersection!==void 0&&(this.clipIntersection=t.clipIntersection),t.clipShadows!==void 0&&(this.clipShadows=t.clipShadows),t.depthPacking!==void 0&&(this.depthPacking=t.depthPacking),t.blendSrc!==void 0&&(this.blendSrc=t.blendSrc),t.blendDst!==void 0&&(this.blendDst=t.blendDst),t.blendEquation!==void 0&&(this.blendEquation=t.blendEquation),t.blendSrcAlpha!==void 0&&(this.blendSrcAlpha=t.blendSrcAlpha),t.blendDstAlpha!==void 0&&(this.blendDstAlpha=t.blendDstAlpha),t.blendEquationAlpha!==void 0&&(this.blendEquationAlpha=t.blendEquationAlpha),t.blendColor!==void 0&&this.blendColor!==void 0&&this.blendColor.setHex(t.blendColor),t.blendAlpha!==void 0&&(this.blendAlpha=t.blendAlpha),t.stencilWriteMask!==void 0&&(this.stencilWriteMask=t.stencilWriteMask),t.stencilFunc!==void 0&&(this.stencilFunc=t.stencilFunc),t.stencilRef!==void 0&&(this.stencilRef=t.stencilRef),t.stencilFuncMask!==void 0&&(this.stencilFuncMask=t.stencilFuncMask),t.stencilFail!==void 0&&(this.stencilFail=t.stencilFail),t.stencilZFail!==void 0&&(this.stencilZFail=t.stencilZFail),t.stencilZPass!==void 0&&(this.stencilZPass=t.stencilZPass),t.stencilWrite!==void 0&&(this.stencilWrite=t.stencilWrite),t.wireframe!==void 0&&(this.wireframe=t.wireframe),t.wireframeLinewidth!==void 0&&(this.wireframeLinewidth=t.wireframeLinewidth),t.wireframeLinecap!==void 0&&(this.wireframeLinecap=t.wireframeLinecap),t.wireframeLinejoin!==void 0&&(this.wireframeLinejoin=t.wireframeLinejoin),t.rotation!==void 0&&(this.rotation=t.rotation),t.linewidth!==void 0&&(this.linewidth=t.linewidth),t.linecap!==void 0&&(this.linecap=t.linecap),t.linejoin!==void 0&&(this.linejoin=t.linejoin),t.dashSize!==void 0&&(this.dashSize=t.dashSize),t.gapSize!==void 0&&(this.gapSize=t.gapSize),t.scale!==void 0&&(this.scale=t.scale),t.polygonOffset!==void 0&&(this.polygonOffset=t.polygonOffset),t.polygonOffsetFactor!==void 0&&(this.polygonOffsetFactor=t.polygonOffsetFactor),t.polygonOffsetUnits!==void 0&&(this.polygonOffsetUnits=t.polygonOffsetUnits),t.dithering!==void 0&&(this.dithering=t.dithering),t.alphaToCoverage!==void 0&&(this.alphaToCoverage=t.alphaToCoverage),t.premultipliedAlpha!==void 0&&(this.premultipliedAlpha=t.premultipliedAlpha),t.forceSinglePass!==void 0&&(this.forceSinglePass=t.forceSinglePass),t.allowOverride!==void 0&&(this.allowOverride=t.allowOverride),t.visible!==void 0&&(this.visible=t.visible),t.toneMapped!==void 0&&(this.toneMapped=t.toneMapped),t.userData!==void 0&&(this.userData=t.userData),t.vertexColors!==void 0&&(typeof t.vertexColors=="number"?this.vertexColors=t.vertexColors>0:this.vertexColors=t.vertexColors),t.size!==void 0&&(this.size=t.size),t.sizeAttenuation!==void 0&&(this.sizeAttenuation=t.sizeAttenuation),t.map!==void 0&&(this.map=e[t.map]||null),t.matcap!==void 0&&(this.matcap=e[t.matcap]||null),t.alphaMap!==void 0&&(this.alphaMap=e[t.alphaMap]||null),t.bumpMap!==void 0&&(this.bumpMap=e[t.bumpMap]||null),t.bumpScale!==void 0&&(this.bumpScale=t.bumpScale),t.normalMap!==void 0&&(this.normalMap=e[t.normalMap]||null),t.normalMapType!==void 0&&(this.normalMapType=t.normalMapType),t.normalScale!==void 0){let n=t.normalScale;Array.isArray(n)===!1&&(n=[n,n]),this.normalScale=new Ut().fromArray(n)}return t.displacementMap!==void 0&&(this.displacementMap=e[t.displacementMap]||null),t.displacementScale!==void 0&&(this.displacementScale=t.displacementScale),t.displacementBias!==void 0&&(this.displacementBias=t.displacementBias),t.roughnessMap!==void 0&&(this.roughnessMap=e[t.roughnessMap]||null),t.metalnessMap!==void 0&&(this.metalnessMap=e[t.metalnessMap]||null),t.emissiveMap!==void 0&&(this.emissiveMap=e[t.emissiveMap]||null),t.emissiveIntensity!==void 0&&(this.emissiveIntensity=t.emissiveIntensity),t.specularMap!==void 0&&(this.specularMap=e[t.specularMap]||null),t.specularIntensityMap!==void 0&&(this.specularIntensityMap=e[t.specularIntensityMap]||null),t.specularColorMap!==void 0&&(this.specularColorMap=e[t.specularColorMap]||null),t.envMap!==void 0&&(this.envMap=e[t.envMap]||null),t.envMapRotation!==void 0&&this.envMapRotation.fromArray(t.envMapRotation),t.envMapIntensity!==void 0&&(this.envMapIntensity=t.envMapIntensity),t.reflectivity!==void 0&&(this.reflectivity=t.reflectivity),t.refractionRatio!==void 0&&(this.refractionRatio=t.refractionRatio),t.lightMap!==void 0&&(this.lightMap=e[t.lightMap]||null),t.lightMapIntensity!==void 0&&(this.lightMapIntensity=t.lightMapIntensity),t.aoMap!==void 0&&(this.aoMap=e[t.aoMap]||null),t.aoMapIntensity!==void 0&&(this.aoMapIntensity=t.aoMapIntensity),t.gradientMap!==void 0&&(this.gradientMap=e[t.gradientMap]||null),t.clearcoatMap!==void 0&&(this.clearcoatMap=e[t.clearcoatMap]||null),t.clearcoatRoughnessMap!==void 0&&(this.clearcoatRoughnessMap=e[t.clearcoatRoughnessMap]||null),t.clearcoatNormalMap!==void 0&&(this.clearcoatNormalMap=e[t.clearcoatNormalMap]||null),t.clearcoatNormalScale!==void 0&&(this.clearcoatNormalScale=new Ut().fromArray(t.clearcoatNormalScale)),t.diffuseRoughnessMap!==void 0&&(this.diffuseRoughnessMap=e[t.diffuseRoughnessMap]||null),t.iridescenceMap!==void 0&&(this.iridescenceMap=e[t.iridescenceMap]||null),t.iridescenceThicknessMap!==void 0&&(this.iridescenceThicknessMap=e[t.iridescenceThicknessMap]||null),t.transmissionMap!==void 0&&(this.transmissionMap=e[t.transmissionMap]||null),t.thicknessMap!==void 0&&(this.thicknessMap=e[t.thicknessMap]||null),t.anisotropyMap!==void 0&&(this.anisotropyMap=e[t.anisotropyMap]||null),t.sheenColorMap!==void 0&&(this.sheenColorMap=e[t.sheenColorMap]||null),t.sheenRoughnessMap!==void 0&&(this.sheenRoughnessMap=e[t.sheenRoughnessMap]||null),this}clone(){return new this.constructor().copy(this)}copy(t){this.name=t.name,this.blending=t.blending,this.side=t.side,this.vertexColors=t.vertexColors,this.opacity=t.opacity,this.transparent=t.transparent,this.blendSrc=t.blendSrc,this.blendDst=t.blendDst,this.blendEquation=t.blendEquation,this.blendSrcAlpha=t.blendSrcAlpha,this.blendDstAlpha=t.blendDstAlpha,this.blendEquationAlpha=t.blendEquationAlpha,this.blendColor.copy(t.blendColor),this.blendAlpha=t.blendAlpha,this.depthFunc=t.depthFunc,this.depthTest=t.depthTest,this.depthWrite=t.depthWrite,this.stencilWriteMask=t.stencilWriteMask,this.stencilFunc=t.stencilFunc,this.stencilRef=t.stencilRef,this.stencilFuncMask=t.stencilFuncMask,this.stencilFail=t.stencilFail,this.stencilZFail=t.stencilZFail,this.stencilZPass=t.stencilZPass,this.stencilWrite=t.stencilWrite;const e=t.clippingPlanes;let n=null;if(e!==null){const i=e.length;n=new Array(i);for(let a=0;a!==i;++a)n[a]=e[a].clone()}return this.clippingPlanes=n,this.clipIntersection=t.clipIntersection,this.clipShadows=t.clipShadows,this.shadowSide=t.shadowSide,this.colorWrite=t.colorWrite,this.precision=t.precision,this.polygonOffset=t.polygonOffset,this.polygonOffsetFactor=t.polygonOffsetFactor,this.polygonOffsetUnits=t.polygonOffsetUnits,this.dithering=t.dithering,this.alphaTest=t.alphaTest,this.alphaHash=t.alphaHash,this.alphaToCoverage=t.alphaToCoverage,this.premultipliedAlpha=t.premultipliedAlpha,this.forceSinglePass=t.forceSinglePass,this.allowOverride=t.allowOverride,this.visible=t.visible,this.toneMapped=t.toneMapped,this.userData=JSON.parse(JSON.stringify(t.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(t){t===!0&&this.version++}}class nr extends zi{constructor(t){super(),this.isSpriteMaterial=!0,this.type="SpriteMaterial",this.color=new Dt(16777215),this.map=null,this.alphaMap=null,this.rotation=0,this.sizeAttenuation=!0,this.transparent=!0,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.alphaMap=t.alphaMap,this.rotation=t.rotation,this.sizeAttenuation=t.sizeAttenuation,this.fog=t.fog,this}}let js;const za=new O,ta=new O,ea=new O,na=new Ut,Ga=new Ut,Cf=new ke,ao=new O,Ha=new O,ro=new O,Vd=new Ut,ac=new Ut,Wd=new Ut;class Go extends An{constructor(t=new nr){if(super(),this.isSprite=!0,this.type="Sprite",js===void 0){js=new Hn;const e=new Float32Array([-.5,-.5,0,0,0,.5,-.5,0,1,0,.5,.5,0,1,1,-.5,.5,0,0,1]),n=new y0(e,5);js.setIndex([0,1,2,0,2,3]),js.setAttribute("position",new Ko(n,3,0,!1)),js.setAttribute("uv",new Ko(n,2,3,!1))}this.geometry=js,this.material=t,this.center=new Ut(.5,.5),this.count=1}intersectsFrustum(t){return t.intersectsSprite(this)}raycast(t,e){t.camera===null&&Ae('Sprite: "Raycaster.camera" needs to be set in order to raycast against sprites.'),ta.setFromMatrixScale(this.matrixWorld),Cf.copy(t.camera.matrixWorld),this.modelViewMatrix.multiplyMatrices(t.camera.matrixWorldInverse,this.matrixWorld),ea.setFromMatrixPosition(this.modelViewMatrix),t.camera.isPerspectiveCamera&&this.material.sizeAttenuation===!1&&ta.multiplyScalar(-ea.z);const n=this.material.rotation;let i,a;n!==0&&(a=Math.cos(n),i=Math.sin(n));const r=this.center;oo(ao.set(-.5,-.5,0),ea,r,ta,i,a),oo(Ha.set(.5,-.5,0),ea,r,ta,i,a),oo(ro.set(.5,.5,0),ea,r,ta,i,a),Vd.set(0,0),ac.set(1,0),Wd.set(1,1);let l=t.ray.intersectTriangle(ao,Ha,ro,!1,za);if(l===null&&(oo(Ha.set(-.5,.5,0),ea,r,ta,i,a),ac.set(0,1),l=t.ray.intersectTriangle(ao,ro,Ha,!1,za),l===null))return;const o=t.ray.origin.distanceTo(za);o<t.near||o>t.far||e.push({distance:o,point:za.clone(),uv:Oi.getInterpolation(za,ao,Ha,ro,Vd,ac,Wd,new Ut),face:null,object:this})}copy(t,e){return super.copy(t,e),t.center!==void 0&&this.center.copy(t.center),this.material=t.material,this.count=t.count,this}toJSON(t){const e=super.toJSON(t);return e.object.center=this.center.toArray(),e.object.count=this.count,e}}function oo(s,t,e,n,i,a){na.subVectors(s,e).addScalar(.5).multiply(n),i!==void 0?(Ga.x=a*na.x-i*na.y,Ga.y=i*na.x+a*na.y):Ga.copy(na),s.copy(t),s.x+=Ga.x,s.y+=Ga.y,s.applyMatrix4(Cf)}const Ni=new O,rc=new O,lo=new O,co=new O;class Pf{constructor(t=new O,e=new O(0,0,-1)){this.origin=t,this.direction=e}set(t,e){return this.origin.copy(t),this.direction.copy(e),this}copy(t){return this.origin.copy(t.origin),this.direction.copy(t.direction),this}at(t,e){return e.copy(this.origin).addScaledVector(this.direction,t)}lookAt(t){return this.direction.copy(t).sub(this.origin).normalize(),this}recast(t){return this.origin.copy(this.at(t,Ni)),this}closestPointToPoint(t,e){e.subVectors(t,this.origin);const n=e.dot(this.direction);return n<0?e.copy(this.origin):e.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(t){return Math.sqrt(this.distanceSqToPoint(t))}distanceSqToPoint(t){const e=Ni.subVectors(t,this.origin).dot(this.direction);return e<0?this.origin.distanceToSquared(t):(Ni.copy(this.origin).addScaledVector(this.direction,e),Ni.distanceToSquared(t))}distanceSqToSegment(t,e,n,i){rc.copy(t).add(e).multiplyScalar(.5),lo.copy(e).sub(t).normalize(),co.copy(this.origin).sub(rc);const a=t.distanceTo(e)*.5,r=-this.direction.dot(lo),l=co.dot(this.direction),o=-co.dot(lo),c=co.lengthSq(),h=Math.abs(1-r*r);let d,f,u,p;if(h>0)if(d=r*o-l,f=r*l-o,p=a*h,d>=0)if(f>=-p)if(f<=p){const S=1/h;d*=S,f*=S,u=d*(d+r*f+2*l)+f*(r*d+f+2*o)+c}else f=a,d=Math.max(0,-(r*f+l)),u=-d*d+f*(f+2*o)+c;else f=-a,d=Math.max(0,-(r*f+l)),u=-d*d+f*(f+2*o)+c;else f<=-p?(d=Math.max(0,-(-r*a+l)),f=d>0?-a:Math.min(Math.max(-a,-o),a),u=-d*d+f*(f+2*o)+c):f<=p?(d=0,f=Math.min(Math.max(-a,-o),a),u=f*(f+2*o)+c):(d=Math.max(0,-(r*a+l)),f=d>0?a:Math.min(Math.max(-a,-o),a),u=-d*d+f*(f+2*o)+c);else f=r>0?-a:a,d=Math.max(0,-(r*f+l)),u=-d*d+f*(f+2*o)+c;return n&&n.copy(this.origin).addScaledVector(this.direction,d),i&&i.copy(rc).addScaledVector(lo,f),u}intersectSphere(t,e){if(t.radius<0)return null;Ni.subVectors(t.center,this.origin);const n=Ni.dot(this.direction),i=Ni.dot(Ni)-n*n,a=t.radius*t.radius;if(i>a)return null;const r=Math.sqrt(a-i),l=n-r,o=n+r;return o<0?null:l<0?this.at(o,e):this.at(l,e)}intersectsSphere(t){return t.radius<0?!1:this.distanceSqToPoint(t.center)<=t.radius*t.radius}distanceToPlane(t){const e=t.normal.dot(this.direction);if(e===0)return t.distanceToPoint(this.origin)===0?0:null;const n=-(this.origin.dot(t.normal)+t.constant)/e;return n>=0?n:null}intersectPlane(t,e){const n=this.distanceToPlane(t);return n===null?null:this.at(n,e)}intersectsPlane(t){const e=t.distanceToPoint(this.origin);return e===0||t.normal.dot(this.direction)*e<0}intersectBox(t,e){let n,i,a,r,l,o;const c=1/this.direction.x,h=1/this.direction.y,d=1/this.direction.z,f=this.origin;return c>=0?(n=(t.min.x-f.x)*c,i=(t.max.x-f.x)*c):(n=(t.max.x-f.x)*c,i=(t.min.x-f.x)*c),h>=0?(a=(t.min.y-f.y)*h,r=(t.max.y-f.y)*h):(a=(t.max.y-f.y)*h,r=(t.min.y-f.y)*h),n>r||a>i||((a>n||isNaN(n))&&(n=a),(r<i||isNaN(i))&&(i=r),d>=0?(l=(t.min.z-f.z)*d,o=(t.max.z-f.z)*d):(l=(t.max.z-f.z)*d,o=(t.min.z-f.z)*d),n>o||l>i)||((l>n||n!==n)&&(n=l),(o<i||i!==i)&&(i=o),i<0)?null:this.at(n>=0?n:i,e)}intersectsBox(t){return this.intersectBox(t,Ni)!==null}intersectTriangle(t,e,n,i,a){const r=this.origin,l=this.direction,o=l.x,c=l.y,h=l.z,d=t.x-r.x,f=t.y-r.y,u=t.z-r.z,p=e.x-r.x,S=e.y-r.y,m=e.z-r.z,g=n.x-r.x,b=n.y-r.y,w=n.z-r.z,y=Math.abs(o),R=Math.abs(c),E=Math.abs(h);let v,_,N,T,C,z,U,P,L,$,V,et;if(y>=R&&y>=E?(N=o,z=d,L=p,et=g,o>=0?(v=c,_=h,T=f,C=u,U=S,P=m,$=b,V=w):(v=h,_=c,T=u,C=f,U=m,P=S,$=w,V=b)):R>=E?(N=c,z=f,L=S,et=b,c>=0?(v=h,_=o,T=u,C=d,U=m,P=p,$=w,V=g):(v=o,_=h,T=d,C=u,U=p,P=m,$=g,V=w)):(N=h,z=u,L=m,et=w,h>=0?(v=o,_=c,T=d,C=f,U=p,P=S,$=g,V=b):(v=c,_=o,T=f,C=d,U=S,P=p,$=b,V=g)),N===0)return null;const X=v/N,it=_/N,gt=1/N,yt=T-X*z,It=C-it*z,Z=U-X*L,ft=P-it*L,Pt=$-X*et,Lt=V-it*et,St=Pt*ft-Lt*Z,Yt=yt*Lt-It*Pt,_e=Z*It-ft*yt;if(i){if(St<0||Yt<0||_e<0)return null}else if((St<0||Yt<0||_e<0)&&(St>0||Yt>0||_e>0))return null;const Ft=St+Yt+_e;if(Ft===0)return null;const Zt=gt*(St*z+Yt*L+_e*et);return(Ft>0?Zt<0:Zt>0)?null:this.at(Zt/Ft,a)}applyMatrix4(t){return this.origin.applyMatrix4(t),this.direction.transformDirection(t),this}equals(t){return t.origin.equals(this.origin)&&t.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}}class fn extends zi{constructor(t){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new Dt(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new ki,this.combine=xh,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.specularMap=t.specularMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.combine=t.combine,this.reflectivity=t.reflectivity,this.refractionRatio=t.refractionRatio,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.fog=t.fog,this}}const Xd=new ke,gs=new Pf,ho=new Ma,qd=new O,uo=new O,fo=new O,po=new O,Yd=new O,$d=new O,Zd=new O,mo=new Ut,go=new Ut,vo=new Ut,oc=new an,So=new an,Kd=new O,xo=new O;class J extends An{constructor(t=new Hn,e=new fn){super(),this.isMesh=!0,this.type="Mesh",this.geometry=t,this.material=e,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),t.morphTargetInfluences!==void 0?this.morphTargetInfluences=t.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,t.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},t.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this.count=t.count,this}updateMorphTargets(){const e=this.geometry.morphAttributes,n=Object.keys(e);if(n.length>0){const i=e[n[0]];if(i!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let a=0,r=i.length;a<r;a++){const l=i[a].name||String(a);this.morphTargetInfluences.push(0),this.morphTargetDictionary[l]=a}}}}getVertexPosition(t,e){return this.getVertexAttribute("position",t,e)}getVertexAttribute(t,e,n){const i=this.geometry,a=i.attributes[t],r=i.morphAttributes[t],l=i.morphTargetsRelative;n.fromBufferAttribute(a,e);const o=this.morphTargetInfluences;if(r&&o){So.setScalar(0);for(let c=0,h=r.length;c<h;c++){const d=o[c];d!==0&&(oc.fromBufferAttribute(r[c],e),l?So.addScaledVector(oc,d):So.addScaledVector(oc.sub(n),d))}n.add(So)}return n}intersectsFrustum(t){return t.intersectsObject(this)}raycast(t,e){const n=this.geometry,i=this.material,a=this.matrixWorld;i!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),ho.copy(n.boundingSphere),ho.applyMatrix4(a),gs.copy(t.ray).recast(t.near),!(ho.containsPoint(gs.origin)===!1&&(gs.intersectSphere(ho,qd)===null||gs.origin.distanceToSquared(qd)>(t.far-t.near)**2))&&(Xd.copy(a).invert(),gs.copy(t.ray).applyMatrix4(Xd),!(n.boundingBox!==null&&gs.intersectsBox(n.boundingBox)===!1)&&this._computeIntersections(t,e,gs)))}_computeIntersections(t,e,n){let i;const a=this.geometry,r=this.material,l=a.index,o=a.attributes.position,c=a.attributes.uv,h=a.attributes.uv1,d=a.attributes.normal,f=a.groups,u=a.drawRange;if(l!==null)if(Array.isArray(r))for(let p=0,S=f.length;p<S;p++){const m=f[p],g=r[m.materialIndex],b=Math.max(m.start,u.start),w=Math.min(l.count,Math.min(m.start+m.count,u.start+u.count));for(let y=b,R=w;y<R;y+=3){const E=l.getX(y),v=l.getX(y+1),_=l.getX(y+2);i=_o(this,g,t,n,c,h,d,E,v,_),i&&(i.faceIndex=Math.floor(y/3),i.face.materialIndex=m.materialIndex,e.push(i))}}else{const p=Math.max(0,u.start),S=Math.min(l.count,u.start+u.count);for(let m=p,g=S;m<g;m+=3){const b=l.getX(m),w=l.getX(m+1),y=l.getX(m+2);i=_o(this,r,t,n,c,h,d,b,w,y),i&&(i.faceIndex=Math.floor(m/3),e.push(i))}}else if(o!==void 0)if(Array.isArray(r))for(let p=0,S=f.length;p<S;p++){const m=f[p],g=r[m.materialIndex],b=Math.max(m.start,u.start),w=Math.min(o.count,Math.min(m.start+m.count,u.start+u.count));for(let y=b,R=w;y<R;y+=3){const E=y,v=y+1,_=y+2;i=_o(this,g,t,n,c,h,d,E,v,_),i&&(i.faceIndex=Math.floor(y/3),i.face.materialIndex=m.materialIndex,e.push(i))}}else{const p=Math.max(0,u.start),S=Math.min(o.count,u.start+u.count);for(let m=p,g=S;m<g;m+=3){const b=m,w=m+1,y=m+2;i=_o(this,r,t,n,c,h,d,b,w,y),i&&(i.faceIndex=Math.floor(m/3),e.push(i))}}}}function w0(s,t,e,n,i,a,r,l){let o;if(t.side===Gn?o=n.intersectTriangle(r,a,i,!0,l):o=n.intersectTriangle(i,a,r,t.side===Ms,l),o===null)return null;xo.copy(l),xo.applyMatrix4(s.matrixWorld);const c=e.ray.origin.distanceTo(xo);return c<e.near||c>e.far?null:{distance:c,point:xo.clone(),object:s}}function _o(s,t,e,n,i,a,r,l,o,c){s.getVertexAttribute("position",l,uo),s.getVertexAttribute("position",o,fo),s.getVertexAttribute("position",c,po);const h=w0(s,t,e,n,uo,fo,po,Kd);if(h){const d=new O;Oi.getBarycoord(Kd,uo,fo,po,d),i&&(s.getVertexAttribute("uv",l,mo),s.getVertexAttribute("uv",o,go),s.getVertexAttribute("uv",c,vo),h.uv=new Ut().addScaledVector(mo,d.x).addScaledVector(go,d.y).addScaledVector(vo,d.z)),a&&(s.getVertexAttribute("uv1",l,mo),s.getVertexAttribute("uv1",o,go),s.getVertexAttribute("uv1",c,vo),h.uv1=new Ut().addScaledVector(mo,d.x).addScaledVector(go,d.y).addScaledVector(vo,d.z)),r&&(s.getVertexAttribute("normal",l,Yd),s.getVertexAttribute("normal",o,$d),s.getVertexAttribute("normal",c,Zd),h.normal=new O().addScaledVector(Yd,d.x).addScaledVector($d,d.y).addScaledVector(Zd,d.z),h.normal.dot(n.direction)>0&&h.normal.multiplyScalar(-1));const f={a:l,b:o,c,normal:new O,materialIndex:0};Oi.getNormal(uo,fo,po,f.normal),h.face=f,h.barycoord=d}return h}class Df extends Pn{constructor(t=null,e=1,n=1,i,a,r,l,o,c=Me,h=Me,d,f){super(null,r,l,o,c,h,i,a,d,f),this.isDataTexture=!0,this.image={data:t,width:e,height:n},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}}class Jd extends Un{constructor(t,e,n,i=1){super(t,e,n),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=i}copy(t){return super.copy(t),this.meshPerAttribute=t.meshPerAttribute,this}toJSON(){const t=super.toJSON();return t.meshPerAttribute=this.meshPerAttribute,t.isInstancedBufferAttribute=!0,t}}const ia=new ke,Qd=new ke,yo=[],jd=new Rs,T0=new ke,Va=new J,Wa=new Ma;class R0 extends J{constructor(t,e,n){super(t,e),this.isInstancedMesh=!0,this.instanceMatrix=new Jd(new Float32Array(n*16),16),this.instanceColor=null,this.morphTexture=null,this.previousMorphTexture=null,this.count=n,this.boundingBox=null,this.boundingSphere=null;for(let i=0;i<n;i++)this.setMatrixAt(i,T0)}computeBoundingBox(){const t=this.geometry,e=this.count;this.boundingBox===null&&(this.boundingBox=new Rs),t.boundingBox===null&&t.computeBoundingBox(),this.boundingBox.makeEmpty();for(let n=0;n<e;n++)this.getMatrixAt(n,ia),jd.copy(t.boundingBox).applyMatrix4(ia),this.boundingBox.union(jd)}computeBoundingSphere(){const t=this.geometry,e=this.count;this.boundingSphere===null&&(this.boundingSphere=new Ma),t.boundingSphere===null&&t.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let n=0;n<e;n++)this.getMatrixAt(n,ia),Wa.copy(t.boundingSphere).applyMatrix4(ia),this.boundingSphere.union(Wa)}copy(t,e){return super.copy(t,e),this.instanceMatrix.copy(t.instanceMatrix),this.morphTexture=t.morphTexture!==null?t.morphTexture.clone():null,this.instanceColor=t.instanceColor!==null?t.instanceColor.clone():null,this.count=t.count,this.boundingBox=t.boundingBox!==null?t.boundingBox.clone():null,this.boundingSphere=t.boundingSphere!==null?t.boundingSphere.clone():null,this}getColorAt(t,e){return this.instanceColor===null?e.setRGB(1,1,1):e.fromArray(this.instanceColor.array,t*3)}getMatrixAt(t,e){return e.fromArray(this.instanceMatrix.array,t*16)}getMorphAt(t,e){const n=e.morphTargetInfluences,i=this.morphTexture.source.data.data,a=n.length+1,r=t*a+1;for(let l=0;l<n.length;l++)n[l]=i[r+l]}raycast(t,e){const n=this.matrixWorld,i=this.count;if(Va.geometry=this.geometry,Va.material=this.material,Va.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),Wa.copy(this.boundingSphere),Wa.applyMatrix4(n),t.ray.intersectsSphere(Wa)!==!1))for(let a=0;a<i;a++){this.getMatrixAt(a,ia),Qd.multiplyMatrices(n,ia),Va.matrixWorld=Qd,Va.raycast(t,yo);for(let r=0,l=yo.length;r<l;r++){const o=yo[r];o.instanceId=a,o.object=this,e.push(o)}yo.length=0}}setColorAt(t,e){return this.instanceColor===null&&(this.instanceColor=new Jd(new Float32Array(this.instanceMatrix.count*3).fill(1),3)),e.toArray(this.instanceColor.array,t*3),this}setMatrixAt(t,e){return e.toArray(this.instanceMatrix.array,t*16),this}setMorphAt(t,e){const n=e.morphTargetInfluences,i=n.length+1;this.morphTexture===null&&(this.morphTexture=new Df(new Float32Array(i*this.count),i,this.count,bh,ni));const a=this.morphTexture.source.data.data;let r=0;for(let c=0;c<n.length;c++)r+=n[c];const l=this.geometry.morphTargetsRelative?1:1-r,o=i*t;return a[o]=l,a.set(n,o+1),this}updateMorphTargets(){}dispose(){super.dispose(),this.instanceMatrix.dispose(),this.instanceColor!==null&&this.instanceColor.dispose(),this.morphTexture!==null&&(this.morphTexture.dispose(),this.morphTexture=null),this.previousMorphTexture!==null&&(this.previousMorphTexture.dispose(),this.previousMorphTexture=null)}}const vs=new Ma,A0=new Ut(.5,.5),Mo=new O;class dr{constructor(t=new Ji,e=new Ji,n=new Ji,i=new Ji,a=new Ji,r=new Ji){this.planes=[t,e,n,i,a,r]}set(t,e,n,i,a,r){const l=this.planes;return l[0].copy(t),l[1].copy(e),l[2].copy(n),l[3].copy(i),l[4].copy(a),l[5].copy(r),this}copy(t){const e=this.planes;for(let n=0;n<6;n++)e[n].copy(t.planes[n]);return this}setFromProjectionMatrix(t,e=pi,n=!1){const i=this.planes,a=t.elements,r=a[0],l=a[1],o=a[2],c=a[3],h=a[4],d=a[5],f=a[6],u=a[7],p=a[8],S=a[9],m=a[10],g=a[11],b=a[12],w=a[13],y=a[14],R=a[15];if(i[0].setComponents(c-r,u-h,g-p,R-b).normalize(),i[1].setComponents(c+r,u+h,g+p,R+b).normalize(),i[2].setComponents(c+l,u+d,g+S,R+w).normalize(),i[3].setComponents(c-l,u-d,g-S,R-w).normalize(),n)i[4].setComponents(o,f,m,y).normalize(),i[5].setComponents(c-o,u-f,g-m,R-y).normalize();else if(i[4].setComponents(c-o,u-f,g-m,R-y).normalize(),e===pi)i[5].setComponents(c+o,u+f,g+m,R+y).normalize();else if(e===cr)i[5].setComponents(o,f,m,y).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+e);return this}intersectsObject(t){if(t.boundingSphere!==void 0)t.boundingSphere===null&&t.computeBoundingSphere(),vs.copy(t.boundingSphere).applyMatrix4(t.matrixWorld);else{const e=t.geometry;e.boundingSphere===null&&e.computeBoundingSphere(),vs.copy(e.boundingSphere).applyMatrix4(t.matrixWorld)}return this.intersectsSphere(vs)}intersectsSprite(t){vs.center.set(0,0,0);const e=A0.distanceTo(t.center);return vs.radius=.7071067811865476+e,vs.applyMatrix4(t.matrixWorld),this.intersectsSphere(vs)}intersectsSphere(t){const e=this.planes,n=t.center,i=-t.radius;for(let a=0;a<6;a++)if(e[a].distanceToPoint(n)<i)return!1;return!0}intersectsBox(t){const e=this.planes;for(let n=0;n<6;n++){const i=e[n];if(Mo.x=i.normal.x>0?t.max.x:t.min.x,Mo.y=i.normal.y>0?t.max.y:t.min.y,Mo.z=i.normal.z>0?t.max.z:t.min.z,i.distanceToPoint(Mo)<0)return!1}return!0}containsPoint(t){const e=this.planes;for(let n=0;n<6;n++)if(e[n].distanceToPoint(t)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}}const tu=new ke;class Lh{constructor(){this.coordinateSystem=pi,this._frustums=[],this._count=0}setFromArrayCamera(t){const e=t.cameras,n=this._frustums;for(let i=0;i<e.length;i++){const a=e[i];tu.multiplyMatrices(a.projectionMatrix,a.matrixWorldInverse),n[i]===void 0&&(n[i]=new dr),n[i].setFromProjectionMatrix(tu,a.coordinateSystem,a.reversedDepth)}return this._count=e.length,this}getFrustum(t){return this._frustums[t]}intersectsObject(t){const e=this._frustums;for(let n=0;n<this._count;n++)if(e[n].intersectsObject(t))return!0;return!1}intersectsSprite(t){const e=this._frustums;for(let n=0;n<this._count;n++)if(e[n].intersectsSprite(t))return!0;return!1}intersectsSphere(t){const e=this._frustums;for(let n=0;n<this._count;n++)if(e[n].intersectsSphere(t))return!0;return!1}intersectsBox(t){const e=this._frustums;for(let n=0;n<this._count;n++)if(e[n].intersectsBox(t))return!0;return!1}containsPoint(t){const e=this._frustums;for(let n=0;n<this._count;n++)if(e[n].containsPoint(t))return!0;return!1}copy(t){this.coordinateSystem=t.coordinateSystem;const e=this._frustums,n=t._frustums;for(let i=0;i<t._count;i++)e[i]===void 0&&(e[i]=new dr),e[i].copy(n[i]);return this._count=t._count,this}clone(){return new Lh().copy(this)}}class C0 extends zi{constructor(t){super(),this.isPointsMaterial=!0,this.type="PointsMaterial",this.color=new Dt(16777215),this.map=null,this.alphaMap=null,this.size=1,this.sizeAttenuation=!0,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.alphaMap=t.alphaMap,this.size=t.size,this.sizeAttenuation=t.sizeAttenuation,this.fog=t.fog,this}}const eu=new ke,mh=new Pf,bo=new Ma,Eo=new O;class P0 extends An{constructor(t=new Hn,e=new C0){super(),this.isPoints=!0,this.type="Points",this.geometry=t,this.material=e,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),t.morphTargetInfluences!==void 0?this.morphTargetInfluences=t.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,t.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},t.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}intersectsFrustum(t){return t.intersectsObject(this)}raycast(t,e){const n=this.geometry,i=this.matrixWorld,a=t.params.Points.threshold,r=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),bo.copy(n.boundingSphere),bo.applyMatrix4(i),bo.radius+=a,t.ray.intersectsSphere(bo)===!1)return;eu.copy(i).invert(),mh.copy(t.ray).applyMatrix4(eu);const l=a/i.getMaxScaleOnAxis(),o=l*l,c=n.index,d=n.attributes.position;if(c!==null){const f=Math.max(0,r.start),u=Math.min(c.count,r.start+r.count);for(let p=f,S=u;p<S;p++){const m=c.getX(p);Eo.fromBufferAttribute(d,m),nu(Eo,m,o,i,t,e,this)}}else{const f=Math.max(0,r.start),u=Math.min(d.count,r.start+r.count);for(let p=f,S=u;p<S;p++)Eo.fromBufferAttribute(d,p),nu(Eo,p,o,i,t,e,this)}}updateMorphTargets(){const e=this.geometry.morphAttributes,n=Object.keys(e);if(n.length>0){const i=e[n[0]];if(i!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let a=0,r=i.length;a<r;a++){const l=i[a].name||String(a);this.morphTargetInfluences.push(0),this.morphTargetDictionary[l]=a}}}}}function nu(s,t,e,n,i,a,r){const l=mh.distanceSqToPoint(s);if(l<e){const o=new O;mh.closestPointToPoint(s,o),o.applyMatrix4(n);const c=i.ray.origin.distanceTo(o);if(c<i.near||c>i.far)return;a.push({distance:c,distanceToRay:Math.sqrt(l),point:o,index:t,face:null,faceIndex:null,barycoord:null,object:r})}}class Lf extends Pn{constructor(t=[],e=es,n,i,a,r,l,o,c,h){super(t,e,n,i,a,r,l,o,c,h),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(t){this.image=t}}class xe extends Pn{constructor(t,e,n,i,a,r,l,o,c){super(t,e,n,i,a,r,l,o,c),this.isCanvasTexture=!0,this.needsUpdate=!0}}class ns extends Pn{constructor(t,e,n=ai,i,a,r,l=Me,o=Me,c,h=Bi,d=1){if(h!==Bi&&h!==Ii)throw new Error("THREE.DepthTexture: format must be either THREE.DepthFormat or THREE.DepthStencilFormat");const f={width:t,height:e,depth:d};super(f,i,a,r,l,o,h,n,c),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(t){return super.copy(t),this.source=new Ph(Object.assign({},t.image)),this.compareFunction=t.compareFunction,this}toJSON(t){const e=super.toJSON(t);return e.compareFunction=this.compareFunction,e}}class Nf extends ns{constructor(t,e=ai,n=es,i,a,r=Me,l=Me,o,c=Bi){const h={width:t,height:t,depth:1},d=[h,h,h,h,h,h];super(t,t,e,n,i,a,r,l,o,c),this.image=d,this.isCubeDepthTexture=!0,this.isCubeTexture=!0}get images(){return this.image}set images(t){this.image=t}}class If extends Pn{constructor(t=null){super(),this.sourceTexture=t,this.isExternalTexture=!0}copy(t){return super.copy(t),this.sourceTexture=t.sourceTexture,this}}class mt extends Hn{constructor(t=1,e=1,n=1,i=1,a=1,r=1){super(),this.type="BoxGeometry",this.parameters={width:t,height:e,depth:n,widthSegments:i,heightSegments:a,depthSegments:r};const l=this;i=Math.floor(i),a=Math.floor(a),r=Math.floor(r);const o=[],c=[],h=[],d=[];let f=0,u=0;p("z","y","x",-1,-1,n,e,t,r,a,0),p("z","y","x",1,-1,n,e,-t,r,a,1),p("x","z","y",1,1,t,n,e,i,r,2),p("x","z","y",1,-1,t,n,-e,i,r,3),p("x","y","z",1,-1,t,e,n,i,a,4),p("x","y","z",-1,-1,t,e,-n,i,a,5),this.setIndex(o),this.setAttribute("position",new on(c,3)),this.setAttribute("normal",new on(h,3)),this.setAttribute("uv",new on(d,2));function p(S,m,g,b,w,y,R,E,v,_,N){const T=y/v,C=R/_,z=y/2,U=R/2,P=E/2,L=v+1,$=_+1;let V=0,et=0;const X=new O;for(let it=0;it<$;it++){const gt=it*C-U;for(let yt=0;yt<L;yt++){const It=yt*T-z;X[S]=It*b,X[m]=gt*w,X[g]=P,c.push(X.x,X.y,X.z),X[S]=0,X[m]=0,X[g]=E>0?1:-1,h.push(X.x,X.y,X.z),d.push(yt/v),d.push(1-it/_),V+=1}}for(let it=0;it<_;it++)for(let gt=0;gt<v;gt++){const yt=f+gt+L*it,It=f+gt+L*(it+1),Z=f+(gt+1)+L*(it+1),ft=f+(gt+1)+L*it;o.push(yt,It,ft),o.push(It,Z,ft),et+=6}l.addGroup(u,et,N),u+=et,f+=V}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new mt(t.width,t.height,t.depth,t.widthSegments,t.heightSegments,t.depthSegments)}}class Rn extends Hn{constructor(t=1,e=1,n=1,i=32,a=1,r=!1,l=0,o=Math.PI*2){super(),this.type="CylinderGeometry",this.parameters={radiusTop:t,radiusBottom:e,height:n,radialSegments:i,heightSegments:a,openEnded:r,thetaStart:l,thetaLength:o};const c=this;i=Math.floor(i),a=Math.floor(a);const h=[],d=[],f=[],u=[];let p=0;const S=[],m=n/2;let g=0;b(),r===!1&&(t>0&&w(!0),e>0&&w(!1)),this.setIndex(h),this.setAttribute("position",new on(d,3)),this.setAttribute("normal",new on(f,3)),this.setAttribute("uv",new on(u,2));function b(){const y=new O,R=new O;let E=0;const v=(e-t)/n;for(let _=0;_<=a;_++){const N=[],T=_/a,C=T*(e-t)+t;for(let z=0;z<=i;z++){const U=z/i,P=U*o+l,L=Math.sin(P),$=Math.cos(P);R.x=C*L,R.y=-T*n+m,R.z=C*$,d.push(R.x,R.y,R.z),y.set(L,v,$).normalize(),f.push(y.x,y.y,y.z),u.push(U,1-T),N.push(p++)}S.push(N)}for(let _=0;_<i;_++)for(let N=0;N<a;N++){const T=S[N][_],C=S[N+1][_],z=S[N+1][_+1],U=S[N][_+1];(t>0||N!==0)&&(h.push(T,C,U),E+=3),(e>0||N!==a-1)&&(h.push(C,z,U),E+=3)}c.addGroup(g,E,0),g+=E}function w(y){const R=p,E=new Ut,v=new O;let _=0;const N=y===!0?t:e,T=y===!0?1:-1;for(let z=1;z<=i;z++)d.push(0,m*T,0),f.push(0,T,0),u.push(.5,.5),p++;const C=p;for(let z=0;z<=i;z++){const P=z/i*o+l,L=Math.cos(P),$=Math.sin(P);v.x=N*$,v.y=m*T,v.z=N*L,d.push(v.x,v.y,v.z),f.push(0,T,0),E.x=L*.5+.5,E.y=$*.5*T+.5,u.push(E.x,E.y),p++}for(let z=0;z<i;z++){const U=R+z,P=C+z;y===!0?h.push(P,P+1,U):h.push(P+1,P,U),_+=3}c.addGroup(g,_,y===!0?1:2),g+=_}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new Rn(t.radiusTop,t.radiusBottom,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}}class Nh extends Rn{constructor(t=1,e=1,n=32,i=1,a=!1,r=0,l=Math.PI*2){super(0,t,e,n,i,a,r,l),this.type="ConeGeometry",this.parameters={radius:t,height:e,radialSegments:n,heightSegments:i,openEnded:a,thetaStart:r,thetaLength:l}}static fromJSON(t){return new Nh(t.radius,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}}class Ih extends Hn{constructor(t=[],e=[],n=1,i=0){super(),this.type="PolyhedronGeometry",this.parameters={vertices:t,indices:e,radius:n,detail:i};const a=[],r=[];l(i),c(n),h(),this.setAttribute("position",new on(a,3)),this.setAttribute("normal",new on(a.slice(),3)),this.setAttribute("uv",new on(r,2)),i===0?this.computeVertexNormals():this.normalizeNormals();function l(b){const w=new O,y=new O,R=new O;for(let E=0;E<e.length;E+=3)u(e[E+0],w),u(e[E+1],y),u(e[E+2],R),o(w,y,R,b)}function o(b,w,y,R){const E=R+1,v=[];for(let _=0;_<=E;_++){v[_]=[];const N=b.clone().lerp(y,_/E),T=w.clone().lerp(y,_/E),C=E-_;for(let z=0;z<=C;z++)z===0&&_===E?v[_][z]=N:v[_][z]=N.clone().lerp(T,z/C)}for(let _=0;_<E;_++)for(let N=0;N<2*(E-_)-1;N++){const T=Math.floor(N/2);N%2===0?(f(v[_][T+1]),f(v[_+1][T]),f(v[_][T])):(f(v[_][T+1]),f(v[_+1][T+1]),f(v[_+1][T]))}}function c(b){const w=new O;for(let y=0;y<a.length;y+=3)w.x=a[y+0],w.y=a[y+1],w.z=a[y+2],w.normalize().multiplyScalar(b),a[y+0]=w.x,a[y+1]=w.y,a[y+2]=w.z}function h(){const b=new O;for(let w=0;w<a.length;w+=3){b.x=a[w+0],b.y=a[w+1],b.z=a[w+2];const y=m(b)/2/Math.PI+.5,R=g(b)/Math.PI+.5;r.push(y,1-R)}p(),d()}function d(){for(let b=0;b<r.length;b+=6){const w=r[b+0],y=r[b+2],R=r[b+4],E=Math.max(w,y,R),v=Math.min(w,y,R);E>.9&&v<.1&&(w<.2&&(r[b+0]+=1),y<.2&&(r[b+2]+=1),R<.2&&(r[b+4]+=1))}}function f(b){a.push(b.x,b.y,b.z)}function u(b,w){const y=b*3;w.x=t[y+0],w.y=t[y+1],w.z=t[y+2]}function p(){const b=new O,w=new O,y=new O,R=new O,E=new Ut,v=new Ut,_=new Ut;for(let N=0,T=0;N<a.length;N+=9,T+=6){b.set(a[N+0],a[N+1],a[N+2]),w.set(a[N+3],a[N+4],a[N+5]),y.set(a[N+6],a[N+7],a[N+8]),E.set(r[T+0],r[T+1]),v.set(r[T+2],r[T+3]),_.set(r[T+4],r[T+5]),R.copy(b).add(w).add(y).divideScalar(3);const C=m(R);S(E,T+0,b,C),S(v,T+2,w,C),S(_,T+4,y,C)}}function S(b,w,y,R){R<0&&b.x===1&&(r[w]=b.x-1),y.x===0&&y.z===0&&(r[w]=R/2/Math.PI+.5)}function m(b){return Math.atan2(b.z,-b.x)}function g(b){return Math.atan2(-b.y,Math.sqrt(b.x*b.x+b.z*b.z))}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new Ih(t.vertices,t.indices,t.radius,t.detail)}}class Gi{constructor(){this.type="Curve",this.arcLengthDivisions=200,this.needsUpdate=!1,this.cacheArcLengths=null}getPoint(){ie("Curve: .getPoint() not implemented.")}getPointAt(t,e){const n=this.getUtoTmapping(t);return this.getPoint(n,e)}getPoints(t=5){const e=[];for(let n=0;n<=t;n++)e.push(this.getPoint(n/t));return e}getSpacedPoints(t=5){const e=[];for(let n=0;n<=t;n++)e.push(this.getPointAt(n/t));return e}getLength(){const t=this.getLengths();return t[t.length-1]}getLengths(t=this.arcLengthDivisions){if(this.cacheArcLengths&&this.cacheArcLengths.length===t+1&&!this.needsUpdate)return this.cacheArcLengths;this.needsUpdate=!1;const e=[];let n,i=this.getPoint(0),a=0;e.push(0);for(let r=1;r<=t;r++)n=this.getPoint(r/t),a+=n.distanceTo(i),e.push(a),i=n;return this.cacheArcLengths=e,e}updateArcLengths(){this.needsUpdate=!0,this.getLengths()}getUtoTmapping(t,e=null){const n=this.getLengths();let i=0;const a=n.length;let r;e?r=e:r=t*n[a-1];let l=0,o=a-1,c;for(;l<=o;)if(i=Math.floor(l+(o-l)/2),c=n[i]-r,c<0)l=i+1;else if(c>0)o=i-1;else{o=i;break}if(i=o,n[i]===r)return i/(a-1);const h=n[i],f=n[i+1]-h,u=(r-h)/f;return(i+u)/(a-1)}getTangent(t,e){let i=t-1e-4,a=t+1e-4;i<0&&(i=0),a>1&&(a=1);const r=this.getPoint(i),l=this.getPoint(a),o=e||(r.isVector2?new Ut:new O);return o.copy(l).sub(r).normalize(),o}getTangentAt(t,e){const n=this.getUtoTmapping(t);return this.getTangent(n,e)}computeFrenetFrames(t,e=!1){const n=new O,i=[],a=[],r=[],l=new O,o=new ke;for(let u=0;u<=t;u++){const p=u/t;i[u]=this.getTangentAt(p,new O)}a[0]=new O,r[0]=new O;let c=Number.MAX_VALUE;const h=Math.abs(i[0].x),d=Math.abs(i[0].y),f=Math.abs(i[0].z);h<=c&&(c=h,n.set(1,0,0)),d<=c&&(c=d,n.set(0,1,0)),f<=c&&n.set(0,0,1),l.crossVectors(i[0],n).normalize(),a[0].crossVectors(i[0],l),r[0].crossVectors(i[0],a[0]);for(let u=1;u<=t;u++){if(a[u]=a[u-1].clone(),r[u]=r[u-1].clone(),l.crossVectors(i[u-1],i[u]),l.length()>Number.EPSILON){l.normalize();const p=Math.acos(pe(i[u-1].dot(i[u]),-1,1));a[u].applyMatrix4(o.makeRotationAxis(l,p))}r[u].crossVectors(i[u],a[u])}if(e===!0){let u=Math.acos(pe(a[0].dot(a[t]),-1,1));u/=t,i[0].dot(l.crossVectors(a[0],a[t]))>0&&(u=-u);for(let p=1;p<=t;p++)a[p].applyMatrix4(o.makeRotationAxis(i[p],u*p)),r[p].crossVectors(i[p],a[p])}return{tangents:i,normals:a,binormals:r}}clone(){return new this.constructor().copy(this)}copy(t){return this.arcLengthDivisions=t.arcLengthDivisions,this.cacheArcLengths=null,this}toJSON(){const t={metadata:{version:4.7,type:"Curve",generator:"Curve.toJSON"}};return t.arcLengthDivisions=this.arcLengthDivisions,t.type=this.type,t}fromJSON(t){return this.arcLengthDivisions=t.arcLengthDivisions,this.cacheArcLengths=null,this}}class Of extends Gi{constructor(t=0,e=0,n=1,i=1,a=0,r=Math.PI*2,l=!1,o=0){super(),this.isEllipseCurve=!0,this.type="EllipseCurve",this.aX=t,this.aY=e,this.xRadius=n,this.yRadius=i,this.aStartAngle=a,this.aEndAngle=r,this.aClockwise=l,this.aRotation=o}getPoint(t,e=new Ut){const n=e,i=Math.PI*2;let a=this.aEndAngle-this.aStartAngle;const r=Math.abs(a)<Number.EPSILON;for(;a<0;)a+=i;for(;a>i;)a-=i;a<Number.EPSILON&&(r?a=0:a=i),this.aClockwise===!0&&!r&&(a===i?a=-i:a=a-i);const l=this.aStartAngle+t*a;let o=this.aX+this.xRadius*Math.cos(l),c=this.aY+this.yRadius*Math.sin(l);if(this.aRotation!==0){const h=Math.cos(this.aRotation),d=Math.sin(this.aRotation),f=o-this.aX,u=c-this.aY;o=f*h-u*d+this.aX,c=f*d+u*h+this.aY}return n.set(o,c)}copy(t){return super.copy(t),this.aX=t.aX,this.aY=t.aY,this.xRadius=t.xRadius,this.yRadius=t.yRadius,this.aStartAngle=t.aStartAngle,this.aEndAngle=t.aEndAngle,this.aClockwise=t.aClockwise,this.aRotation=t.aRotation,this}toJSON(){const t=super.toJSON();return t.aX=this.aX,t.aY=this.aY,t.xRadius=this.xRadius,t.yRadius=this.yRadius,t.aStartAngle=this.aStartAngle,t.aEndAngle=this.aEndAngle,t.aClockwise=this.aClockwise,t.aRotation=this.aRotation,t}fromJSON(t){return super.fromJSON(t),this.aX=t.aX,this.aY=t.aY,this.xRadius=t.xRadius,this.yRadius=t.yRadius,this.aStartAngle=t.aStartAngle,this.aEndAngle=t.aEndAngle,this.aClockwise=t.aClockwise,this.aRotation=t.aRotation,this}}class D0 extends Of{constructor(t,e,n,i,a,r){super(t,e,n,n,i,a,r),this.isArcCurve=!0,this.type="ArcCurve"}}function Oh(){let s=0,t=0,e=0,n=0;function i(a,r,l,o){s=a,t=l,e=-3*a+3*r-2*l-o,n=2*a-2*r+l+o}return{initCatmullRom:function(a,r,l,o,c){i(r,l,c*(l-a),c*(o-r))},initNonuniformCatmullRom:function(a,r,l,o,c,h,d){let f=(r-a)/c-(l-a)/(c+h)+(l-r)/h,u=(l-r)/h-(o-r)/(h+d)+(o-l)/d;f*=h,u*=h,i(r,l,f,u)},calc:function(a){const r=a*a,l=r*a;return s+t*a+e*r+n*l}}}const iu=new O,su=new O,lc=new Oh,cc=new Oh,hc=new Oh;class Uf extends Gi{constructor(t=[],e=!1,n="centripetal",i=.5){super(),this.isCatmullRomCurve3=!0,this.type="CatmullRomCurve3",this.points=t,this.closed=e,this.curveType=n,this.tension=i}getPoint(t,e=new O){const n=e,i=this.points,a=i.length,r=(a-(this.closed?0:1))*t;let l=Math.floor(r),o=r-l;this.closed?l+=l>0?0:(Math.floor(Math.abs(l)/a)+1)*a:o===0&&l===a-1&&(l=a-2,o=1);let c,h;this.closed||l>0?c=i[(l-1)%a]:(su.subVectors(i[0],i[1]).add(i[0]),c=su);const d=i[l%a],f=i[(l+1)%a];if(this.closed||l+2<a?h=i[(l+2)%a]:(iu.subVectors(i[a-1],i[a-2]).add(i[a-1]),h=iu),this.curveType==="centripetal"||this.curveType==="chordal"){const u=this.curveType==="chordal"?.5:.25;let p=Math.pow(c.distanceToSquared(d),u),S=Math.pow(d.distanceToSquared(f),u),m=Math.pow(f.distanceToSquared(h),u);S<1e-4&&(S=1),p<1e-4&&(p=S),m<1e-4&&(m=S),lc.initNonuniformCatmullRom(c.x,d.x,f.x,h.x,p,S,m),cc.initNonuniformCatmullRom(c.y,d.y,f.y,h.y,p,S,m),hc.initNonuniformCatmullRom(c.z,d.z,f.z,h.z,p,S,m)}else this.curveType==="catmullrom"&&(lc.initCatmullRom(c.x,d.x,f.x,h.x,this.tension),cc.initCatmullRom(c.y,d.y,f.y,h.y,this.tension),hc.initCatmullRom(c.z,d.z,f.z,h.z,this.tension));return n.set(lc.calc(o),cc.calc(o),hc.calc(o)),n}copy(t){super.copy(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){const i=t.points[e];this.points.push(i.clone())}return this.closed=t.closed,this.curveType=t.curveType,this.tension=t.tension,this}toJSON(){const t=super.toJSON();t.points=[];for(let e=0,n=this.points.length;e<n;e++){const i=this.points[e];t.points.push(i.toArray())}return t.closed=this.closed,t.curveType=this.curveType,t.tension=this.tension,t}fromJSON(t){super.fromJSON(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){const i=t.points[e];this.points.push(new O().fromArray(i))}return this.closed=t.closed,this.curveType=t.curveType,this.tension=t.tension,this}}function au(s,t,e,n,i){const a=(n-t)*.5,r=(i-e)*.5,l=s*s,o=s*l;return(2*e-2*n+a+r)*o+(-3*e+3*n-2*a-r)*l+a*s+e}function L0(s,t){const e=1-s;return e*e*t}function N0(s,t){return 2*(1-s)*s*t}function I0(s,t){return s*s*t}function ir(s,t,e,n){return L0(s,t)+N0(s,e)+I0(s,n)}function O0(s,t){const e=1-s;return e*e*e*t}function U0(s,t){const e=1-s;return 3*e*e*s*t}function F0(s,t){return 3*(1-s)*s*s*t}function B0(s,t){return s*s*s*t}function sr(s,t,e,n,i){return O0(s,t)+U0(s,e)+F0(s,n)+B0(s,i)}class k0 extends Gi{constructor(t=new Ut,e=new Ut,n=new Ut,i=new Ut){super(),this.isCubicBezierCurve=!0,this.type="CubicBezierCurve",this.v0=t,this.v1=e,this.v2=n,this.v3=i}getPoint(t,e=new Ut){const n=e,i=this.v0,a=this.v1,r=this.v2,l=this.v3;return n.set(sr(t,i.x,a.x,r.x,l.x),sr(t,i.y,a.y,r.y,l.y)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this.v3.copy(t.v3),this}toJSON(){const t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t.v3=this.v3.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this.v3.fromArray(t.v3),this}}class z0 extends Gi{constructor(t=new O,e=new O,n=new O,i=new O){super(),this.isCubicBezierCurve3=!0,this.type="CubicBezierCurve3",this.v0=t,this.v1=e,this.v2=n,this.v3=i}getPoint(t,e=new O){const n=e,i=this.v0,a=this.v1,r=this.v2,l=this.v3;return n.set(sr(t,i.x,a.x,r.x,l.x),sr(t,i.y,a.y,r.y,l.y),sr(t,i.z,a.z,r.z,l.z)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this.v3.copy(t.v3),this}toJSON(){const t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t.v3=this.v3.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this.v3.fromArray(t.v3),this}}class G0 extends Gi{constructor(t=new Ut,e=new Ut){super(),this.isLineCurve=!0,this.type="LineCurve",this.v1=t,this.v2=e}getPoint(t,e=new Ut){const n=e;return t===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(t).add(this.v1)),n}getPointAt(t,e){return this.getPoint(t,e)}getTangent(t,e=new Ut){return e.subVectors(this.v2,this.v1).normalize()}getTangentAt(t,e){return this.getTangent(t,e)}copy(t){return super.copy(t),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){const t=super.toJSON();return t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}}class H0 extends Gi{constructor(t=new O,e=new O){super(),this.isLineCurve3=!0,this.type="LineCurve3",this.v1=t,this.v2=e}getPoint(t,e=new O){const n=e;return t===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(t).add(this.v1)),n}getPointAt(t,e){return this.getPoint(t,e)}getTangent(t,e=new O){return e.subVectors(this.v2,this.v1).normalize()}getTangentAt(t,e){return this.getTangent(t,e)}copy(t){return super.copy(t),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){const t=super.toJSON();return t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}}class V0 extends Gi{constructor(t=new Ut,e=new Ut,n=new Ut){super(),this.isQuadraticBezierCurve=!0,this.type="QuadraticBezierCurve",this.v0=t,this.v1=e,this.v2=n}getPoint(t,e=new Ut){const n=e,i=this.v0,a=this.v1,r=this.v2;return n.set(ir(t,i.x,a.x,r.x),ir(t,i.y,a.y,r.y)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){const t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}}class Ff extends Gi{constructor(t=new O,e=new O,n=new O){super(),this.isQuadraticBezierCurve3=!0,this.type="QuadraticBezierCurve3",this.v0=t,this.v1=e,this.v2=n}getPoint(t,e=new O){const n=e,i=this.v0,a=this.v1,r=this.v2;return n.set(ir(t,i.x,a.x,r.x),ir(t,i.y,a.y,r.y),ir(t,i.z,a.z,r.z)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){const t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}}class W0 extends Gi{constructor(t=[]){super(),this.isSplineCurve=!0,this.type="SplineCurve",this.points=t}getPoint(t,e=new Ut){const n=e,i=this.points,a=(i.length-1)*t,r=Math.floor(a),l=a-r,o=i[r===0?r:r-1],c=i[r],h=i[r>i.length-2?i.length-1:r+1],d=i[r>i.length-3?i.length-1:r+2];return n.set(au(l,o.x,c.x,h.x,d.x),au(l,o.y,c.y,h.y,d.y)),n}copy(t){super.copy(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){const i=t.points[e];this.points.push(i.clone())}return this}toJSON(){const t=super.toJSON();t.points=[];for(let e=0,n=this.points.length;e<n;e++){const i=this.points[e];t.points.push(i.toArray())}return t}fromJSON(t){super.fromJSON(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){const i=t.points[e];this.points.push(new Ut().fromArray(i))}return this}}var X0=Object.freeze({__proto__:null,ArcCurve:D0,CatmullRomCurve3:Uf,CubicBezierCurve:k0,CubicBezierCurve3:z0,EllipseCurve:Of,LineCurve:G0,LineCurve3:H0,QuadraticBezierCurve:V0,QuadraticBezierCurve3:Ff,SplineCurve:W0});class Uh extends Ih{constructor(t=1,e=0){const n=(1+Math.sqrt(5))/2,i=[-1,n,0,1,n,0,-1,-n,0,1,-n,0,0,-1,n,0,1,n,0,-1,-n,0,1,-n,n,0,-1,n,0,1,-n,0,-1,-n,0,1],a=[0,11,5,0,5,1,0,1,7,0,7,10,0,10,11,1,5,9,5,11,4,11,10,2,10,7,6,7,1,8,3,9,4,3,4,2,3,2,6,3,6,8,3,8,9,4,9,5,2,4,11,6,2,10,8,6,7,9,8,1];super(i,a,t,e),this.type="IcosahedronGeometry",this.parameters={radius:t,detail:e}}static fromJSON(t){return new Uh(t.radius,t.detail)}}class De extends Hn{constructor(t=1,e=1,n=1,i=1){super(),this.type="PlaneGeometry",this.parameters={width:t,height:e,widthSegments:n,heightSegments:i};const a=t/2,r=e/2,l=Math.floor(n),o=Math.floor(i),c=l+1,h=o+1,d=t/l,f=e/o,u=[],p=[],S=[],m=[];for(let g=0;g<h;g++){const b=g*f-r;for(let w=0;w<c;w++){const y=w*d-a;p.push(y,-b,0),S.push(0,0,1),m.push(w/l),m.push(1-g/o)}}for(let g=0;g<o;g++)for(let b=0;b<l;b++){const w=b+c*g,y=b+c*(g+1),R=b+1+c*(g+1),E=b+1+c*g;u.push(w,y,E),u.push(y,R,E)}this.setIndex(u),this.setAttribute("position",new on(p,3)),this.setAttribute("normal",new on(S,3)),this.setAttribute("uv",new on(m,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new De(t.width,t.height,t.widthSegments,t.heightSegments)}}class Jo extends Hn{constructor(t=1,e=.4,n=12,i=48,a=Math.PI*2,r=0,l=Math.PI*2){super(),this.type="TorusGeometry",this.parameters={radius:t,tube:e,radialSegments:n,tubularSegments:i,arc:a,thetaStart:r,thetaLength:l},n=Math.floor(n),i=Math.floor(i);const o=[],c=[],h=[],d=[],f=new O,u=new O,p=new O;for(let S=0;S<=n;S++){const m=r+S/n*l;for(let g=0;g<=i;g++){const b=g/i*a;u.x=(t+e*Math.cos(m))*Math.cos(b),u.y=(t+e*Math.cos(m))*Math.sin(b),u.z=e*Math.sin(m),c.push(u.x,u.y,u.z),f.x=t*Math.cos(b),f.y=t*Math.sin(b),p.subVectors(u,f).normalize(),h.push(p.x,p.y,p.z),d.push(g/i),d.push(S/n)}}for(let S=1;S<=n;S++)for(let m=1;m<=i;m++){const g=(i+1)*S+m-1,b=(i+1)*(S-1)+m-1,w=(i+1)*(S-1)+m,y=(i+1)*S+m;o.push(g,b,y),o.push(b,w,y)}this.setIndex(o),this.setAttribute("position",new on(c,3)),this.setAttribute("normal",new on(h,3)),this.setAttribute("uv",new on(d,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new Jo(t.radius,t.tube,t.radialSegments,t.tubularSegments,t.arc,t.thetaStart,t.thetaLength)}}class Fh extends Hn{constructor(t=new Ff(new O(-1,-1,0),new O(-1,1,0),new O(1,1,0)),e=64,n=1,i=8,a=!1){super(),this.type="TubeGeometry",this.parameters={path:t,tubularSegments:e,radius:n,radialSegments:i,closed:a};const r=t.computeFrenetFrames(e,a);this.tangents=r.tangents,this.normals=r.normals,this.binormals=r.binormals;const l=new O,o=new O,c=new Ut;let h=new O;const d=[],f=[],u=[],p=[];S(),this.setIndex(p),this.setAttribute("position",new on(d,3)),this.setAttribute("normal",new on(f,3)),this.setAttribute("uv",new on(u,2));function S(){for(let w=0;w<e;w++)m(w);m(a===!1?e:0),b(),g()}function m(w){h=t.getPointAt(w/e,h);const y=r.normals[w],R=r.binormals[w];for(let E=0;E<=i;E++){const v=E/i*Math.PI*2,_=Math.sin(v),N=-Math.cos(v);o.x=N*y.x+_*R.x,o.y=N*y.y+_*R.y,o.z=N*y.z+_*R.z,o.normalize(),f.push(o.x,o.y,o.z),l.x=h.x+n*o.x,l.y=h.y+n*o.y,l.z=h.z+n*o.z,d.push(l.x,l.y,l.z)}}function g(){for(let w=1;w<=e;w++)for(let y=1;y<=i;y++){const R=(i+1)*(w-1)+(y-1),E=(i+1)*w+(y-1),v=(i+1)*w+y,_=(i+1)*(w-1)+y;p.push(R,E,_),p.push(E,v,_)}}function b(){for(let w=0;w<=e;w++)for(let y=0;y<=i;y++)c.x=w/e,c.y=y/i,u.push(c.x,c.y)}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this.tangents=t.tangents,this.normals=t.normals,this.binormals=t.binormals,this}toJSON(){const t=super.toJSON();return t.path=this.parameters.path.toJSON(),t}static fromJSON(t){return new Fh(new X0[t.path.type]().fromJSON(t.path),t.tubularSegments,t.radius,t.radialSegments,t.closed)}}function _a(s){const t={};for(const e in s){t[e]={};for(const n in s[e]){const i=s[e][n];if(ru(i))i.isRenderTargetTexture?(ie("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),t[e][n]=null):t[e][n]=i.clone();else if(Array.isArray(i))if(ru(i[0])){const a=[];for(let r=0,l=i.length;r<l;r++)a[r]=i[r].clone();t[e][n]=a}else t[e][n]=i.slice();else t[e][n]=i}}return t}function On(s){const t={};for(let e=0;e<s.length;e++){const n=_a(s[e]);for(const i in n)t[i]=n[i]}return t}function ru(s){return s&&(s.isColor||s.isMatrix3||s.isMatrix4||s.isVector2||s.isVector3||s.isVector4||s.isTexture||s.isQuaternion)}function q0(s){const t=[];for(let e=0;e<s.length;e++)t.push(s[e].clone());return t}function Bf(s){const t=s.getRenderTarget();return t===null?s.outputColorSpace:t.isXRRenderTarget===!0?t.texture.colorSpace:Se.workingColorSpace}const Y0={clone:_a,merge:On};var $0=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,Z0=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`;class Ti extends zi{constructor(t){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=$0,this.fragmentShader=Z0,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,t!==void 0&&this.setValues(t)}copy(t){return super.copy(t),this.fragmentShader=t.fragmentShader,this.vertexShader=t.vertexShader,this.uniforms=_a(t.uniforms),this.uniformsGroups=q0(t.uniformsGroups),this.defines=Object.assign({},t.defines),this.linewidth=t.linewidth,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.fog=t.fog,this.lights=t.lights,this.clipping=t.clipping,this.extensions=Object.assign({},t.extensions),this.glslVersion=t.glslVersion,this.defaultAttributeValues=Object.assign({},t.defaultAttributeValues),this.index0AttributeName=t.index0AttributeName,this.uniformsNeedUpdate=t.uniformsNeedUpdate,this}toJSON(t){const e=super.toJSON(t);e.glslVersion=this.glslVersion,e.uniforms={};for(const i in this.uniforms){const r=this.uniforms[i].value;r&&r.isTexture?e.uniforms[i]={type:"t",value:r.toJSON(t).uuid}:r&&r.isColor?e.uniforms[i]={type:"c",value:r.getHex()}:r&&r.isVector2?e.uniforms[i]={type:"v2",value:r.toArray()}:r&&r.isVector3?e.uniforms[i]={type:"v3",value:r.toArray()}:r&&r.isVector4?e.uniforms[i]={type:"v4",value:r.toArray()}:r&&r.isMatrix3?e.uniforms[i]={type:"m3",value:r.toArray()}:r&&r.isMatrix4?e.uniforms[i]={type:"m4",value:r.toArray()}:e.uniforms[i]={value:r}}Object.keys(this.defines).length>0&&(e.defines=this.defines),e.vertexShader=this.vertexShader,e.fragmentShader=this.fragmentShader,e.lights=this.lights,e.clipping=this.clipping;const n={};for(const i in this.extensions)this.extensions[i]===!0&&(n[i]=!0);return Object.keys(n).length>0&&(e.extensions=n),e}fromJSON(t,e){if(super.fromJSON(t,e),t.uniforms!==void 0)for(const n in t.uniforms){const i=t.uniforms[n];switch(this.uniforms[n]={},i.type){case"t":this.uniforms[n].value=e[i.value]||null;break;case"c":this.uniforms[n].value=new Dt().setHex(i.value);break;case"v2":this.uniforms[n].value=new Ut().fromArray(i.value);break;case"v3":this.uniforms[n].value=new O().fromArray(i.value);break;case"v4":this.uniforms[n].value=new an().fromArray(i.value);break;case"m3":this.uniforms[n].value=new le().fromArray(i.value);break;case"m4":this.uniforms[n].value=new ke().fromArray(i.value);break;default:this.uniforms[n].value=i.value}}if(t.defines!==void 0&&(this.defines=t.defines),t.vertexShader!==void 0&&(this.vertexShader=t.vertexShader),t.fragmentShader!==void 0&&(this.fragmentShader=t.fragmentShader),t.glslVersion!==void 0&&(this.glslVersion=t.glslVersion),t.extensions!==void 0)for(const n in t.extensions)this.extensions[n]=t.extensions[n];return t.lights!==void 0&&(this.lights=t.lights),t.clipping!==void 0&&(this.clipping=t.clipping),this}}class K0 extends Ti{constructor(t){super(t),this.isRawShaderMaterial=!0,this.type="RawShaderMaterial"}}class sa extends zi{constructor(t){super(),this.isMeshStandardMaterial=!0,this.type="MeshStandardMaterial",this.defines={STANDARD:""},this.color=new Dt(16777215),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new Dt(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=lr,this.normalScale=new Ut(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new ki,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.defines={STANDARD:""},this.color.copy(t.color),this.roughness=t.roughness,this.metalness=t.metalness,this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.emissive.copy(t.emissive),this.emissiveMap=t.emissiveMap,this.emissiveIntensity=t.emissiveIntensity,this.bumpMap=t.bumpMap,this.bumpScale=t.bumpScale,this.normalMap=t.normalMap,this.normalMapType=t.normalMapType,this.normalScale.copy(t.normalScale),this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.roughnessMap=t.roughnessMap,this.metalnessMap=t.metalnessMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.envMapIntensity=t.envMapIntensity,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.flatShading=t.flatShading,this.fog=t.fog,this}}class J0 extends zi{constructor(t){super(),this.isMeshNormalMaterial=!0,this.type="MeshNormalMaterial",this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=lr,this.normalScale=new Ut(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.flatShading=!1,this.setValues(t)}copy(t){return super.copy(t),this.bumpMap=t.bumpMap,this.bumpScale=t.bumpScale,this.normalMap=t.normalMap,this.normalMapType=t.normalMapType,this.normalScale.copy(t.normalScale),this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.flatShading=t.flatShading,this}}class Q0 extends zi{constructor(t){super(),this.isMeshLambertMaterial=!0,this.type="MeshLambertMaterial",this.color=new Dt(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new Dt(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=lr,this.normalScale=new Ut(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new ki,this.combine=xh,this.reflectivity=1,this.envMapIntensity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.emissive.copy(t.emissive),this.emissiveMap=t.emissiveMap,this.emissiveIntensity=t.emissiveIntensity,this.bumpMap=t.bumpMap,this.bumpScale=t.bumpScale,this.normalMap=t.normalMap,this.normalMapType=t.normalMapType,this.normalScale.copy(t.normalScale),this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.specularMap=t.specularMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.combine=t.combine,this.reflectivity=t.reflectivity,this.envMapIntensity=t.envMapIntensity,this.refractionRatio=t.refractionRatio,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.flatShading=t.flatShading,this.fog=t.fog,this}}class kf extends zi{constructor(t){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=Pm,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(t)}copy(t){return super.copy(t),this.depthPacking=t.depthPacking,this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this}}class j0 extends zi{constructor(t){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(t)}copy(t){return super.copy(t),this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this}}const dc={enabled:!1,files:{},add:function(s,t){this.enabled!==!1&&(ou(s)||(this.files[s]=t))},get:function(s){if(this.enabled!==!1&&!ou(s))return this.files[s]},remove:function(s){delete this.files[s]},clear:function(){this.files={}}};function ou(s){try{const t=s.slice(s.indexOf(":")+1);return new URL(t).protocol==="blob:"}catch{return!1}}class tg{constructor(t,e,n){const i=this;let a=!1,r=0,l=0,o;const c=[];this.onStart=void 0,this.onLoad=t,this.onProgress=e,this.onError=n,this._abortController=null,this.itemStart=function(h){l++,a===!1&&i.onStart!==void 0&&i.onStart(h,r,l),a=!0},this.itemEnd=function(h){r++,i.onProgress!==void 0&&i.onProgress(h,r,l),r===l&&(a=!1,i.onLoad!==void 0&&i.onLoad())},this.itemError=function(h){i.onError!==void 0&&i.onError(h)},this.resolveURL=function(h){return h=h.normalize("NFC"),o?o(h):h},this.setURLModifier=function(h){return o=h,this},this.addHandler=function(h,d){return c.push(h,d),this},this.removeHandler=function(h){const d=c.indexOf(h);return d!==-1&&c.splice(d,2),this},this.getHandler=function(h){for(let d=0,f=c.length;d<f;d+=2){const u=c[d],p=c[d+1];if(u.global&&(u.lastIndex=0),u.test(h))return p}return null},this.abort=function(){return this.abortController.abort(),this._abortController=null,this}}get abortController(){return this._abortController||(this._abortController=new AbortController),this._abortController}}const eg=new tg;class Bh{constructor(t){this.manager=t!==void 0?t:eg,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={},this.priority="auto",this.cache="default",typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}load(){}loadAsync(t,e){const n=this;return new Promise(function(i,a){n.load(t,i,e,a)})}parse(){}setCrossOrigin(t){return this.crossOrigin=t,this}setWithCredentials(t){return this.withCredentials=t,this}setPath(t){return this.path=t,this}setResourcePath(t){return this.resourcePath=t,this}setRequestHeader(t){return this.requestHeader=t,this}setPriority(t){return this.priority=t,this}setCache(t){return this.cache=t,this}abort(){return this}}Bh.DEFAULT_MATERIAL_NAME="__DEFAULT";const aa=new WeakMap;class ng extends Bh{constructor(t){super(t)}load(t,e,n,i){this.path!==void 0&&(t=this.path+t),t=this.manager.resolveURL(t);const a=this,r=dc.get(`image:${t}`);if(r!==void 0){if(r.complete===!0)a.manager.itemStart(t),setTimeout(function(){e&&e(r),a.manager.itemEnd(t)},0);else{let d=aa.get(r);d===void 0&&(d=[],aa.set(r,d)),d.push({onLoad:e,onError:i})}return r}const l=hr("img");function o(){h(),e&&e(this);const d=aa.get(this)||[];for(let f=0;f<d.length;f++){const u=d[f];u.onLoad&&u.onLoad(this)}aa.delete(this),a.manager.itemEnd(t)}function c(d){h(),i&&i(d),dc.remove(`image:${t}`);const f=aa.get(this)||[];for(let u=0;u<f.length;u++){const p=f[u];p.onError&&p.onError(d)}aa.delete(this),a.manager.itemError(t),a.manager.itemEnd(t)}function h(){l.removeEventListener("load",o,!1),l.removeEventListener("error",c,!1)}return l.addEventListener("load",o,!1),l.addEventListener("error",c,!1),t.slice(0,5)!=="data:"&&this.crossOrigin!==void 0&&(l.crossOrigin=this.crossOrigin),dc.add(`image:${t}`,l),a.manager.itemStart(t),l.fetchPriority=this.priority,l.src=t,l}}class ig extends Bh{constructor(t){super(t)}load(t,e,n,i){const a=new Pn,r=new ng(this.manager);return r.setPriority(this.priority),r.setCache(this.cache),r.setCrossOrigin(this.crossOrigin),r.setPath(this.path),r.load(t,function(l){a.image=l,a.needsUpdate=!0,e!==void 0&&e(a)},n,i),a}}class el extends An{static registerNode(t){this.prototype._lightNode=t}constructor(t,e=1){super(),this.isLight=!0,this.type="Light",this.color=new Dt(t),this.intensity=e}copy(t,e){return super.copy(t,e),this.color.copy(t.color),this.intensity=t.intensity,this}toJSON(t){const e=super.toJSON(t);return e.object.color=this.color.getHex(),e.object.intensity=this.intensity,e}}class sg extends el{constructor(t,e,n){super(t,n),this.isHemisphereLight=!0,this.type="HemisphereLight",this.position.copy(An.DEFAULT_UP),this.updateMatrix(),this.groundColor=new Dt(e)}copy(t,e){return super.copy(t,e),this.groundColor.copy(t.groundColor),this}toJSON(t){const e=super.toJSON(t);return e.object.groundColor=this.groundColor.getHex(),e}}const uc=new ke,lu=new O,cu=new O;class kh{constructor(t){this.camera=t,this.intensity=1,this.bias=0,this.biasNode=null,this.filterNode=null,this.shadowNode=null,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new Ut(512,512),this.mapType=zn,this.map=null,this.mapPass=null,this.matrix=new ke,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new dr,this._frameExtents=new Ut(1,1),this._viewportCount=1,this._viewports=[new an(0,0,1,1)]}getViewportCount(){return this._viewportCount}getCamera(){return this.camera}getFrustum(){return this._frustum}updateMatrices(t){const e=this.camera;lu.setFromMatrixPosition(t.matrixWorld),e.position.copy(lu),cu.setFromMatrixPosition(t.target.matrixWorld),e.lookAt(cu),e.updateMatrixWorld(),this._updateMatrix(e,this.matrix,this._frustum)}_updateMatrix(t,e,n,i){uc.multiplyMatrices(t.projectionMatrix,t.matrixWorldInverse),n.setFromProjectionMatrix(uc,t.coordinateSystem,t.reversedDepth);const a=this._frameExtents,r=i?i.z/a.x:1,l=i?i.w/a.y:1,o=i?i.x/a.x:0,c=i?i.y/a.y:0;t.coordinateSystem===cr||t.reversedDepth?e.set(.5*r,0,0,.5*r+o,0,.5*l,0,.5*l+c,0,0,1,0,0,0,0,1):e.set(.5*r,0,0,.5*r+o,0,.5*l,0,.5*l+c,0,0,.5,.5,0,0,0,1),e.multiply(uc)}getViewport(t){return this._viewports[t]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(t){return this.camera=t.camera.clone(),this.intensity=t.intensity,this.bias=t.bias,this.radius=t.radius,this.autoUpdate=t.autoUpdate,this.needsUpdate=t.needsUpdate,this.normalBias=t.normalBias,this.blurSamples=t.blurSamples,this.mapSize.copy(t.mapSize),this.mapType=t.mapType,this.biasNode=t.biasNode,this.filterNode=t.filterNode,this}clone(){return new this.constructor().copy(this)}toJSON(){const t={};return t.intensity=this.intensity,t.bias=this.bias,t.normalBias=this.normalBias,t.radius=this.radius,t.autoUpdate=this.autoUpdate,t.blurSamples=this.blurSamples,t.mapSize=this.mapSize.toArray(),t.mapType=this.mapType,t.camera=this.camera.toJSON(!1).object,delete t.camera.matrix,t}}const wo=new O,To=new ya,yi=new O;class zf extends An{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new ke,this.projectionMatrix=new ke,this.projectionMatrixInverse=new ke,this.coordinateSystem=pi,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(t,e){return super.copy(t,e),this.matrixWorldInverse.copy(t.matrixWorldInverse),this.projectionMatrix.copy(t.projectionMatrix),this.projectionMatrixInverse.copy(t.projectionMatrixInverse),this.coordinateSystem=t.coordinateSystem,this}getWorldDirection(t){return super.getWorldDirection(t).negate()}updateMatrixWorld(t){super.updateMatrixWorld(t),this.matrixWorld.decompose(wo,To,yi),yi.x===1&&yi.y===1&&yi.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(wo,To,yi.set(1,1,1)).invert()}updateWorldMatrix(t,e,n=!1){const i=super.updateWorldMatrix(t,e,n);return this.matrixWorld.decompose(wo,To,yi),yi.x===1&&yi.y===1&&yi.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(wo,To,yi.set(1,1,1)).invert(),i}clone(){return new this.constructor().copy(this)}}const Zi=new O,hu=new Ut,du=new Ut;class Yn extends zf{constructor(t=50,e=1,n=.1,i=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=t,this.zoom=1,this.near=n,this.far=i,this.focus=10,this.aspect=e,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.fov=t.fov,this.zoom=t.zoom,this.near=t.near,this.far=t.far,this.focus=t.focus,this.aspect=t.aspect,this.view=t.view===null?null:Object.assign({},t.view),this.filmGauge=t.filmGauge,this.filmOffset=t.filmOffset,this}setFocalLength(t){const e=.5*this.getFilmHeight()/t;this.fov=xa*2*Math.atan(e),this.updateProjectionMatrix()}getFocalLength(){const t=Math.tan(ja*.5*this.fov);return .5*this.getFilmHeight()/t}getEffectiveFOV(){return xa*2*Math.atan(Math.tan(ja*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(t,e,n){Zi.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),e.set(Zi.x,Zi.y).multiplyScalar(-t/Zi.z),Zi.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),n.set(Zi.x,Zi.y).multiplyScalar(-t/Zi.z)}getViewSize(t,e){return this.getViewBounds(t,hu,du),e.subVectors(du,hu)}setViewOffset(t,e,n,i,a,r){this.aspect=t/e,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=n,this.view.offsetY=i,this.view.width=a,this.view.height=r,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){const t=this.near;let e=t*Math.tan(ja*.5*this.fov)/this.zoom,n=2*e,i=this.aspect*n,a=-.5*i;const r=this.view;if(this.view!==null&&this.view.enabled){const o=r.fullWidth,c=r.fullHeight;a+=r.offsetX*i/o,e-=r.offsetY*n/c,i*=r.width/o,n*=r.height/c}const l=this.filmOffset;l!==0&&(a+=t*l/this.getFilmWidth()),this.projectionMatrix.makePerspective(a,a+i,e,e-n,t,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){const e=super.toJSON(t);return e.object.fov=this.fov,e.object.zoom=this.zoom,e.object.near=this.near,e.object.far=this.far,e.object.focus=this.focus,e.object.aspect=this.aspect,this.view!==null&&(e.object.view=Object.assign({},this.view)),e.object.filmGauge=this.filmGauge,e.object.filmOffset=this.filmOffset,e}}class ag extends kh{constructor(){super(new Yn(50,1,.5,500)),this.isSpotLightShadow=!0,this.focus=1,this.aspect=1}updateMatrices(t){const e=this.camera,n=xa*2*t.angle*this.focus,i=this.mapSize.width/this.mapSize.height*this.aspect,a=t.distance||e.far;(n!==e.fov||i!==e.aspect||a!==e.far)&&(e.fov=n,e.aspect=i,e.far=a,e.updateProjectionMatrix()),super.updateMatrices(t)}copy(t){return super.copy(t),this.focus=t.focus,this.aspect=t.aspect,this}toJSON(){const t=super.toJSON();return t.focus=this.focus,t.aspect=this.aspect,t}}class uu extends el{constructor(t,e,n=0,i=Math.PI/3,a=0,r=2){super(t,e),this.isSpotLight=!0,this.type="SpotLight",this.position.copy(An.DEFAULT_UP),this.updateMatrix(),this.target=new An,this.distance=n,this.angle=i,this.penumbra=a,this.decay=r,this.map=null,this.shadow=new ag}get power(){return this.intensity*Math.PI}set power(t){this.intensity=t/Math.PI}dispose(){super.dispose(),this.shadow.dispose()}copy(t,e){return super.copy(t,e),this.distance=t.distance,this.angle=t.angle,this.penumbra=t.penumbra,this.decay=t.decay,this.target=t.target.clone(),this.map=t.map,this.shadow=t.shadow.clone(),this}toJSON(t){const e=super.toJSON(t);return e.object.distance=this.distance,e.object.angle=this.angle,e.object.decay=this.decay,e.object.penumbra=this.penumbra,e.object.target=this.target.uuid,this.map&&this.map.isTexture&&(e.object.map=this.map.toJSON(t).uuid),e.object.shadow=this.shadow.toJSON(),e}}class rg extends kh{constructor(){super(new Yn(90,1,.5,500)),this.isPointLightShadow=!0}}class xs extends el{constructor(t,e,n=0,i=2){super(t,e),this.isPointLight=!0,this.type="PointLight",this.distance=n,this.decay=i,this.shadow=new rg}get power(){return this.intensity*4*Math.PI}set power(t){this.intensity=t/(4*Math.PI)}dispose(){super.dispose(),this.shadow.dispose()}copy(t,e){return super.copy(t,e),this.distance=t.distance,this.decay=t.decay,this.shadow=t.shadow.clone(),this}toJSON(t){const e=super.toJSON(t);return e.object.distance=this.distance,e.object.decay=this.decay,e.object.shadow=this.shadow.toJSON(),e}}class nl extends zf{constructor(t=-1,e=1,n=1,i=-1,a=.1,r=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=t,this.right=e,this.top=n,this.bottom=i,this.near=a,this.far=r,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.left=t.left,this.right=t.right,this.top=t.top,this.bottom=t.bottom,this.near=t.near,this.far=t.far,this.zoom=t.zoom,this.view=t.view===null?null:Object.assign({},t.view),this}setViewOffset(t,e,n,i,a,r){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=n,this.view.offsetY=i,this.view.width=a,this.view.height=r,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){const t=(this.right-this.left)/(2*this.zoom),e=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,i=(this.top+this.bottom)/2;let a=n-t,r=n+t,l=i+e,o=i-e;if(this.view!==null&&this.view.enabled){const c=(this.right-this.left)/this.view.fullWidth/this.zoom,h=(this.top-this.bottom)/this.view.fullHeight/this.zoom;a+=c*this.view.offsetX,r=a+c*this.view.width,l-=h*this.view.offsetY,o=l-h*this.view.height}this.projectionMatrix.makeOrthographic(a,r,l,o,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){const e=super.toJSON(t);return e.object.zoom=this.zoom,e.object.left=this.left,e.object.right=this.right,e.object.top=this.top,e.object.bottom=this.bottom,e.object.near=this.near,e.object.far=this.far,this.view!==null&&(e.object.view=Object.assign({},this.view)),e}}class og extends kh{constructor(){super(new nl(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}}class lg extends el{constructor(t,e){super(t,e),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(An.DEFAULT_UP),this.updateMatrix(),this.target=new An,this.shadow=new og}dispose(){super.dispose(),this.shadow.dispose()}copy(t,e){return super.copy(t,e),this.target=t.target.clone(),this.shadow=t.shadow.clone(),this}toJSON(t){const e=super.toJSON(t);return e.object.shadow=this.shadow.toJSON(),e.object.target=this.target.uuid,e}}const ra=-90,oa=1;class zh extends An{constructor(t,e,n){super(),this.type="CubeCamera",this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;const i=new Yn(ra,oa,t,e);i.layers=this.layers,this.add(i);const a=new Yn(ra,oa,t,e);a.layers=this.layers,this.add(a);const r=new Yn(ra,oa,t,e);r.layers=this.layers,this.add(r);const l=new Yn(ra,oa,t,e);l.layers=this.layers,this.add(l);const o=new Yn(ra,oa,t,e);o.layers=this.layers,this.add(o);const c=new Yn(ra,oa,t,e);c.layers=this.layers,this.add(c)}updateCoordinateSystem(){const t=this.coordinateSystem,e=this.children.concat(),[n,i,a,r,l,o]=e;for(const c of e)this.remove(c);if(t===pi)n.up.set(0,1,0),n.lookAt(1,0,0),i.up.set(0,1,0),i.lookAt(-1,0,0),a.up.set(0,0,-1),a.lookAt(0,1,0),r.up.set(0,0,1),r.lookAt(0,-1,0),l.up.set(0,1,0),l.lookAt(0,0,1),o.up.set(0,1,0),o.lookAt(0,0,-1);else if(t===cr)n.up.set(0,-1,0),n.lookAt(-1,0,0),i.up.set(0,-1,0),i.lookAt(1,0,0),a.up.set(0,0,1),a.lookAt(0,1,0),r.up.set(0,0,-1),r.lookAt(0,-1,0),l.up.set(0,-1,0),l.lookAt(0,0,1),o.up.set(0,-1,0),o.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+t);for(const c of e)this.add(c),c.updateMatrixWorld()}update(t,e){this.parent===null&&this.updateMatrixWorld();const{renderTarget:n,activeMipmapLevel:i}=this;this.coordinateSystem!==t.coordinateSystem&&(this.coordinateSystem=t.coordinateSystem,this.updateCoordinateSystem());const[a,r,l,o,c,h]=this.children,d=t.getRenderTarget(),f=t.getActiveCubeFace(),u=t.getActiveMipmapLevel(),p=t.xr.enabled;t.xr.enabled=!1;const S=n.texture.mipmapsAutoUpdate;n.texture.mipmapsAutoUpdate=!1;let m=!1;t.isWebGLRenderer===!0?m=t.state.buffers.depth.getReversed():m=t.reversedDepthBuffer,t.setRenderTarget(n,0,i),m&&t.autoClear===!1&&t.clearDepth(),t.render(e,a),t.setRenderTarget(n,1,i),m&&t.autoClear===!1&&t.clearDepth(),t.render(e,r),t.setRenderTarget(n,2,i),m&&t.autoClear===!1&&t.clearDepth(),t.render(e,l),t.setRenderTarget(n,3,i),m&&t.autoClear===!1&&t.clearDepth(),t.render(e,o),t.setRenderTarget(n,4,i),m&&t.autoClear===!1&&t.clearDepth(),t.render(e,c),n.texture.mipmapsAutoUpdate=S,t.setRenderTarget(n,5,i),m&&t.autoClear===!1&&t.clearDepth(),t.render(e,h),t.setRenderTarget(d,f,u),t.xr.enabled=p,n.texture.needsPMREMUpdate=!0}}class cg extends Yn{constructor(t=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=t,this.perCameraFrustumCulled=!1}}function fu(s,t,e,n){const i=hg(n);switch(e){case gf:return s*t;case bh:return s*t/i.components*i.byteLength;case Eh:return s*t/i.components*i.byteLength;case ws:return s*t*2/i.components*i.byteLength;case wh:return s*t*2/i.components*i.byteLength;case vf:return s*t*3/i.components*i.byteLength;case ii:return s*t*4/i.components*i.byteLength;case Th:return s*t*4/i.components*i.byteLength;case Fo:case Bo:return Math.floor((s+3)/4)*Math.floor((t+3)/4)*8;case ko:case zo:return Math.floor((s+3)/4)*Math.floor((t+3)/4)*16;case zc:case Hc:return Math.max(s,16)*Math.max(t,8)/4;case kc:case Gc:return Math.max(s,8)*Math.max(t,8)/2;case Vc:case Wc:case qc:case Yc:return Math.floor((s+3)/4)*Math.floor((t+3)/4)*8;case Xc:case Wo:case $c:return Math.floor((s+3)/4)*Math.floor((t+3)/4)*16;case Zc:return Math.floor((s+3)/4)*Math.floor((t+3)/4)*16;case Kc:return Math.floor((s+4)/5)*Math.floor((t+3)/4)*16;case Jc:return Math.floor((s+4)/5)*Math.floor((t+4)/5)*16;case Qc:return Math.floor((s+5)/6)*Math.floor((t+4)/5)*16;case jc:return Math.floor((s+5)/6)*Math.floor((t+5)/6)*16;case th:return Math.floor((s+7)/8)*Math.floor((t+4)/5)*16;case eh:return Math.floor((s+7)/8)*Math.floor((t+5)/6)*16;case nh:return Math.floor((s+7)/8)*Math.floor((t+7)/8)*16;case ih:return Math.floor((s+9)/10)*Math.floor((t+4)/5)*16;case sh:return Math.floor((s+9)/10)*Math.floor((t+5)/6)*16;case ah:return Math.floor((s+9)/10)*Math.floor((t+7)/8)*16;case rh:return Math.floor((s+9)/10)*Math.floor((t+9)/10)*16;case oh:return Math.floor((s+11)/12)*Math.floor((t+9)/10)*16;case lh:return Math.floor((s+11)/12)*Math.floor((t+11)/12)*16;case ch:case hh:case dh:return Math.ceil(s/4)*Math.ceil(t/4)*16;case uh:case fh:return Math.ceil(s/4)*Math.ceil(t/4)*8;case Xo:case ph:return Math.ceil(s/4)*Math.ceil(t/4)*16}throw new Error(`Unable to determine texture byte length for ${e} format.`)}function hg(s){switch(s){case zn:case uf:return{byteLength:1,components:1};case or:case ff:case mi:return{byteLength:2,components:1};case yh:case Mh:return{byteLength:2,components:4};case ai:case _h:case ni:return{byteLength:4,components:1};case pf:case mf:return{byteLength:4,components:3}}throw new Error(`THREE.TextureUtils: Unknown texture type ${s}.`)}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:Sh}}));typeof window<"u"&&(window.__THREE__?ie("WARNING: Multiple instances of Three.js being imported."):window.__THREE__=Sh);/**
 * @license
 * Copyright 2010-2026 Three.js Authors
 * SPDX-License-Identifier: MIT
 */function Gf(){let s=null,t=!1,e=null,n=null;function i(a,r){n=s.requestAnimationFrame(i),e(a,r)}return{start:function(){t!==!0&&e!==null&&s!==null&&(n=s.requestAnimationFrame(i),t=!0)},stop:function(){s!==null&&s.cancelAnimationFrame(n),t=!1},setAnimationLoop:function(a){e=a},setContext:function(a){s=a}}}function dg(s){const t=new WeakMap;function e(o,c){const h=o.array,d=o.usage,f=h.byteLength,u=s.createBuffer();s.bindBuffer(c,u),s.bufferData(c,h,d),o.onUploadCallback();let p;if(h instanceof Float32Array)p=s.FLOAT;else if(typeof Float16Array<"u"&&h instanceof Float16Array)p=s.HALF_FLOAT;else if(h instanceof Uint16Array)p=s.UNSIGNED_SHORT;else if(h instanceof Int16Array)p=s.SHORT;else if(h instanceof Uint32Array)p=s.UNSIGNED_INT;else if(h instanceof Int32Array)p=s.INT;else if(h instanceof Int8Array)p=s.BYTE;else if(h instanceof Uint8Array)p=s.UNSIGNED_BYTE;else if(h instanceof Uint8ClampedArray)p=s.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+h);return{buffer:u,type:p,bytesPerElement:h.BYTES_PER_ELEMENT,version:o.version,size:f}}function n(o,c,h){const d=c.array,f=c.updateRanges;if(s.bindBuffer(h,o),f.length===0)s.bufferSubData(h,0,d);else{f.sort(i);let u=0;for(let p=1;p<f.length;p++){const S=f[u],m=f[p];m.start<=S.start+S.count+1?S.count=Math.max(S.count,m.start+m.count-S.start):(++u,f[u]=m)}f.length=u+1;for(let p=0,S=f.length;p<S;p++){const m=f[p];s.bufferSubData(h,m.start*d.BYTES_PER_ELEMENT,d,m.start,m.count)}c.clearUpdateRanges()}c.onUploadCallback()}function i(o,c){return o.start-c.start}function a(o){return o.isInterleavedBufferAttribute&&(o=o.data),t.get(o)}function r(o){o.isInterleavedBufferAttribute&&(o=o.data);const c=t.get(o);c&&(s.deleteBuffer(c.buffer),t.delete(o))}function l(o,c){if(o.isInterleavedBufferAttribute&&(o=o.data),o.isGLBufferAttribute){const d=t.get(o);(!d||d.version<o.version)&&t.set(o,{buffer:o.buffer,type:o.type,bytesPerElement:o.elementSize,version:o.version});return}const h=t.get(o);if(h===void 0)t.set(o,e(o,c));else if(h.version<o.version){if(h.size!==o.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");n(h.buffer,o,c),h.version=o.version}}return{get:a,remove:r,update:l}}var ug=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,fg=`#ifdef USE_ALPHAHASH
	const float ALPHA_HASH_SCALE = 0.05;
	float hash2D( vec2 value ) {
		return fract( 1.0e4 * sin( 17.0 * value.x + 0.1 * value.y ) * ( 0.1 + abs( sin( 13.0 * value.y + value.x ) ) ) );
	}
	float hash3D( vec3 value ) {
		return hash2D( vec2( hash2D( value.xy ), value.z ) );
	}
	float getAlphaHashThreshold( vec3 position ) {
		float maxDeriv = max(
			length( dFdx( position.xyz ) ),
			length( dFdy( position.xyz ) )
		);
		float pixScale = 1.0 / ( ALPHA_HASH_SCALE * maxDeriv );
		vec2 pixScales = vec2(
			exp2( floor( log2( pixScale ) ) ),
			exp2( ceil( log2( pixScale ) ) )
		);
		vec2 alpha = vec2(
			hash3D( floor( pixScales.x * position.xyz ) ),
			hash3D( floor( pixScales.y * position.xyz ) )
		);
		float lerpFactor = fract( log2( pixScale ) );
		float x = ( 1.0 - lerpFactor ) * alpha.x + lerpFactor * alpha.y;
		float a = min( lerpFactor, 1.0 - lerpFactor );
		vec3 cases = vec3(
			x * x / ( 2.0 * a * ( 1.0 - a ) ),
			( x - 0.5 * a ) / ( 1.0 - a ),
			1.0 - ( ( 1.0 - x ) * ( 1.0 - x ) / ( 2.0 * a * ( 1.0 - a ) ) )
		);
		float threshold = ( x < ( 1.0 - a ) )
			? ( ( x < a ) ? cases.x : cases.y )
			: cases.z;
		return clamp( threshold , 1.0e-6, 1.0 );
	}
#endif`,pg=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,mg=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,gg=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,vg=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,Sg=`#ifdef USE_AOMAP
	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
	#if defined( STANDARD )
		reflectedLight.indirectDiffuse *= computeMultiBounceOcclusion( ambientOcclusion, material.diffuseContribution );
	#else
		reflectedLight.indirectDiffuse *= ambientOcclusion;
	#endif
	#if defined( USE_CLEARCOAT ) 
		clearcoatSpecularIndirect *= computeSpecularOcclusion( saturate( dot( geometryClearcoatNormal, geometryViewDir ) ), ambientOcclusion, material.clearcoatRoughness );
	#endif
	#if defined( USE_SHEEN ) 
		sheenSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( STANDARD )
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		float specularOcclusion = computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
		reflectedLight.indirectSpecular *= computeMultiBounceOcclusion( specularOcclusion, material.specularColorBlended );
	#endif
#endif`,xg=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,_g=`#ifdef USE_BATCHING
	#if ! defined( GL_ANGLE_multi_draw )
	#define gl_DrawID _gl_DrawID
	uniform int _gl_DrawID;
	#endif
	uniform highp sampler2D batchingTexture;
	uniform highp usampler2D batchingIdTexture;
	mat4 getBatchingMatrix( const in float i ) {
		int size = textureSize( batchingTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( batchingTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( batchingTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( batchingTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( batchingTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
	float getIndirectIndex( const in int i ) {
		int size = textureSize( batchingIdTexture, 0 ).x;
		int x = i % size;
		int y = i / size;
		return float( texelFetch( batchingIdTexture, ivec2( x, y ), 0 ).r );
	}
#endif
#ifdef USE_BATCHING_COLOR
	uniform sampler2D batchingColorTexture;
	vec4 getBatchingColor( const in float i ) {
		int size = textureSize( batchingColorTexture, 0 ).x;
		int j = int( i );
		int x = j % size;
		int y = j / size;
		return texelFetch( batchingColorTexture, ivec2( x, y ), 0 );
	}
#endif`,yg=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,Mg=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,bg=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,Eg=`float G_BlinnPhong_Implicit( ) {
	return 0.25;
}
float D_BlinnPhong( const in float shininess, const in float dotNH ) {
	return RECIPROCAL_PI * ( shininess * 0.5 + 1.0 ) * pow( dotNH, shininess );
}
vec3 BRDF_BlinnPhong( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 specularColor, const in float shininess ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( specularColor, 1.0, dotVH );
	float G = G_BlinnPhong_Implicit( );
	float D = D_BlinnPhong( shininess, dotNH );
	return F * ( G * D );
} // validated`,wg=`#ifdef USE_IRIDESCENCE
	const mat3 XYZ_TO_REC709 = mat3(
		 3.2404542, -0.9692660,  0.0556434,
		-1.5371385,  1.8760108, -0.2040259,
		-0.4985314,  0.0415560,  1.0572252
	);
	vec3 Fresnel0ToIor( vec3 fresnel0 ) {
		vec3 sqrtF0 = sqrt( fresnel0 );
		return ( vec3( 1.0 ) + sqrtF0 ) / ( vec3( 1.0 ) - sqrtF0 );
	}
	vec3 IorToFresnel0( vec3 transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - vec3( incidentIor ) ) / ( transmittedIor + vec3( incidentIor ) ) );
	}
	float IorToFresnel0( float transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - incidentIor ) / ( transmittedIor + incidentIor ));
	}
	vec3 evalSensitivity( float OPD, vec3 shift ) {
		float phase = 2.0 * PI * OPD * 1.0e-9;
		vec3 val = vec3( 5.4856e-13, 4.4201e-13, 5.2481e-13 );
		vec3 pos = vec3( 1.6810e+06, 1.7953e+06, 2.2084e+06 );
		vec3 var = vec3( 4.3278e+09, 9.3046e+09, 6.6121e+09 );
		vec3 xyz = val * sqrt( 2.0 * PI * var ) * cos( pos * phase + shift ) * exp( - pow2( phase ) * var );
		xyz.x += 9.7470e-14 * sqrt( 2.0 * PI * 4.5282e+09 ) * cos( 2.2399e+06 * phase + shift[ 0 ] ) * exp( - 4.5282e+09 * pow2( phase ) );
		xyz /= 1.0685e-7;
		vec3 rgb = XYZ_TO_REC709 * xyz;
		return rgb;
	}
	vec3 evalIridescence( float outsideIOR, float eta2, float cosTheta1, float thinFilmThickness, vec3 baseF0 ) {
		vec3 I;
		float iridescenceIOR = mix( outsideIOR, eta2, smoothstep( 0.0, 0.03, thinFilmThickness ) );
		float sinTheta2Sq = pow2( outsideIOR / iridescenceIOR ) * ( 1.0 - pow2( cosTheta1 ) );
		float cosTheta2Sq = 1.0 - sinTheta2Sq;
		if ( cosTheta2Sq < 0.0 ) {
			return vec3( 1.0 );
		}
		float cosTheta2 = sqrt( cosTheta2Sq );
		float R0 = IorToFresnel0( iridescenceIOR, outsideIOR );
		float R12 = F_Schlick( R0, 1.0, cosTheta1 );
		float T121 = 1.0 - R12;
		float phi12 = 0.0;
		if ( iridescenceIOR < outsideIOR ) phi12 = PI;
		float phi21 = PI - phi12;
		vec3 baseIOR = Fresnel0ToIor( clamp( baseF0, 0.0, 0.9999 ) );		vec3 R1 = IorToFresnel0( baseIOR, iridescenceIOR );
		vec3 R23 = F_Schlick( R1, 1.0, cosTheta2 );
		vec3 phi23 = vec3( 0.0 );
		if ( baseIOR[ 0 ] < iridescenceIOR ) phi23[ 0 ] = PI;
		if ( baseIOR[ 1 ] < iridescenceIOR ) phi23[ 1 ] = PI;
		if ( baseIOR[ 2 ] < iridescenceIOR ) phi23[ 2 ] = PI;
		float OPD = 2.0 * iridescenceIOR * thinFilmThickness * cosTheta2;
		vec3 phi = vec3( phi21 ) + phi23;
		vec3 R123 = clamp( R12 * R23, 1e-5, 0.9999 );
		vec3 r123 = sqrt( R123 );
		vec3 Rs = pow2( T121 ) * R23 / ( vec3( 1.0 ) - R123 );
		vec3 C0 = R12 + Rs;
		I = C0;
		vec3 Cm = Rs - T121;
		for ( int m = 1; m <= 2; ++ m ) {
			Cm *= r123;
			vec3 Sm = 2.0 * evalSensitivity( float( m ) * OPD, float( m ) * phi );
			I += Cm * Sm;
		}
		return max( I, vec3( 0.0 ) );
	}
#endif`,Tg=`#ifdef USE_BUMPMAP
	uniform sampler2D bumpMap;
	uniform float bumpScale;
	vec2 dHdxy_fwd() {
		vec2 dSTdx = dFdx( vBumpMapUv );
		vec2 dSTdy = dFdy( vBumpMapUv );
		float Hll = bumpScale * texture2D( bumpMap, vBumpMapUv ).x;
		float dBx = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdx ).x - Hll;
		float dBy = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdy ).x - Hll;
		return vec2( dBx, dBy );
	}
	vec3 perturbNormalArb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection ) {
		vec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) );
		vec3 vSigmaY = normalize( dFdy( surf_pos.xyz ) );
		vec3 vN = surf_norm;
		vec3 R1 = cross( vSigmaY, vN );
		vec3 R2 = cross( vN, vSigmaX );
		float fDet = dot( vSigmaX, R1 ) * faceDirection;
		vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );
		return normalize( abs( fDet ) * surf_norm - vGrad );
	}
#endif`,Rg=`#if NUM_CLIPPING_PLANES > 0
	vec4 plane;
	#ifdef ALPHA_TO_COVERAGE
		float distanceToPlane, distanceGradient;
		float clipOpacity = 1.0;
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
			distanceGradient = fwidth( distanceToPlane ) / 2.0;
			clipOpacity *= smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			if ( clipOpacity == 0.0 ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			float unionClipOpacity = 1.0;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
				distanceGradient = fwidth( distanceToPlane ) / 2.0;
				unionClipOpacity *= 1.0 - smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			}
			#pragma unroll_loop_end
			clipOpacity *= 1.0 - unionClipOpacity;
		#endif
		diffuseColor.a *= clipOpacity;
		if ( diffuseColor.a == 0.0 ) discard;
	#else
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			if ( dot( vClipPosition, plane.xyz ) > plane.w ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			bool clipped = true;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				clipped = ( dot( vClipPosition, plane.xyz ) > plane.w ) && clipped;
			}
			#pragma unroll_loop_end
			if ( clipped ) discard;
		#endif
	#endif
#endif`,Ag=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,Cg=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,Pg=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,Dg=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#endif`,Lg=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#endif`,Ng=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec4 vColor;
#endif`,Ig=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	vColor = vec4( 1.0 );
#endif
#ifdef USE_COLOR_ALPHA
	vColor *= color;
#elif defined( USE_COLOR )
	vColor.rgb *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.rgb *= instanceColor.rgb;
#endif
#ifdef USE_BATCHING_COLOR
	vColor *= getBatchingColor( getIndirectIndex( gl_DrawID ) );
#endif`,Og=`#define PI 3.141592653589793
#define PI2 6.283185307179586
#define PI_HALF 1.5707963267948966
#define RECIPROCAL_PI 0.3183098861837907
#define RECIPROCAL_PI2 0.15915494309189535
#define EPSILON 1e-6
#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
#define whiteComplement( a ) ( 1.0 - saturate( a ) )
float pow2( const in float x ) { return x*x; }
vec3 pow2( const in vec3 x ) { return x*x; }
float pow3( const in float x ) { return x*x*x; }
float pow4( const in float x ) { float x2 = x*x; return x2*x2; }
float max3( const in vec3 v ) { return max( max( v.x, v.y ), v.z ); }
float average( const in vec3 v ) { return dot( v, vec3( 0.3333333 ) ); }
highp float rand( const in vec2 uv ) {
	const highp float a = 12.9898, b = 78.233, c = 43758.5453;
	highp float dt = dot( uv.xy, vec2( a,b ) ), sn = mod( dt, PI );
	return fract( sin( sn ) * c );
}
#ifdef HIGH_PRECISION
	float precisionSafeLength( vec3 v ) { return length( v ); }
#else
	float precisionSafeLength( vec3 v ) {
		float maxComponent = max3( abs( v ) );
		return length( v / maxComponent ) * maxComponent;
	}
#endif
struct IncidentLight {
	vec3 color;
	vec3 direction;
	bool visible;
};
struct ReflectedLight {
	vec3 directDiffuse;
	vec3 directSpecular;
	vec3 indirectDiffuse;
	vec3 indirectSpecular;
};
#ifdef USE_ALPHAHASH
	varying vec3 vPosition;
#endif
vec3 transformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );
}
#define inverseTransformDirection transformDirectionByInverseViewMatrix
vec3 transformNormalByInverseViewMatrix( in vec3 normal, in mat4 viewMatrix ) {
	return normalize( ( vec4( normal, 0.0 ) * viewMatrix ).xyz );
}
vec3 transformDirectionByInverseViewMatrix( in vec3 dir, in mat4 viewMatrix ) {
	return normalize( ( vec4( dir, 0.0 ) * viewMatrix ).xyz );
}
bool isPerspectiveMatrix( mat4 m ) {
	return m[ 2 ][ 3 ] == - 1.0;
}
vec2 equirectUv( in vec3 dir ) {
	float u = atan( dir.z, dir.x ) * RECIPROCAL_PI2 + 0.5;
	float v = asin( clamp( dir.y, - 1.0, 1.0 ) ) * RECIPROCAL_PI + 0.5;
	return vec2( u, v );
}
vec3 BRDF_Lambert( const in vec3 diffuseColor ) {
	return RECIPROCAL_PI * diffuseColor;
}
vec3 F_Schlick( const in vec3 f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
}
float F_Schlick( const in float f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
} // validated`,Ug=`vec3 transformedNormal = objectNormal;
#ifdef USE_TANGENT
	vec3 transformedTangent = objectTangent;
#endif
#ifdef USE_BATCHING
	mat3 bm = mat3( batchingMatrix );
	transformedNormal /= vec3( dot( bm[ 0 ], bm[ 0 ] ), dot( bm[ 1 ], bm[ 1 ] ), dot( bm[ 2 ], bm[ 2 ] ) );
	transformedNormal = bm * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = bm * transformedTangent;
	#endif
#endif
#ifdef USE_INSTANCING
	mat3 im = mat3( instanceMatrix );
	transformedNormal /= vec3( dot( im[ 0 ], im[ 0 ] ), dot( im[ 1 ], im[ 1 ] ), dot( im[ 2 ], im[ 2 ] ) );
	transformedNormal = im * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = im * transformedTangent;
	#endif
#endif
transformedNormal = normalMatrix * transformedNormal;
#ifdef FLIP_SIDED
	transformedNormal = - transformedNormal;
#endif
#ifdef USE_TANGENT
	transformedTangent = ( modelViewMatrix * vec4( transformedTangent, 0.0 ) ).xyz;
#endif`,Fg=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,Bg=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,kg=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,zg=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,Gg="gl_FragColor = linearToOutputTexel( gl_FragColor );",Hg=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,Vg=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, envMapRotation * reflectVec );
		#ifdef ENVMAP_BLENDING_MULTIPLY
			outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_MIX )
			outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_ADD )
			outgoingLight += envColor.xyz * specularStrength * reflectivity;
		#endif
	#endif
#endif`,Wg=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform mat3 envMapRotation;
	uniform samplerCube envMap;
	#ifdef ENVMAP_TYPE_PMREM
		float roughnessToMip( const in float roughness ) {
			float r = clamp( roughness, 0.0, 1.0 );
			return ENVMAP_MAX_LOD * r * ( 2.0 - r );
		}
	#endif
#endif`,Xg=`#ifdef USE_ENVMAP
	uniform float reflectivity;
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		varying vec3 vWorldPosition;
		uniform float refractionRatio;
	#else
		varying vec3 vReflect;
	#endif
#endif`,qg=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,Yg=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`,$g=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,Zg=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,Kg=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,Jg=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,Qg=`#ifdef USE_GRADIENTMAP
	uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
	float dotNL = dot( normal, lightDirection );
	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
	#ifdef USE_GRADIENTMAP
		return vec3( textureLod( gradientMap, coord, 0.0 ).r );
	#else
		vec2 fw = fwidth( coord ) * 0.5;
		return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );
	#endif
}`,jg=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,tv=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,ev=`varying vec3 vViewPosition;
struct LambertMaterial {
	vec3 diffuseColor;
	float specularStrength;
};
void RE_Direct_Lambert( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Lambert( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Lambert
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,nv=`uniform bool receiveShadow;
uniform vec3 ambientLightColor;
vec3 getAmbientLightIrradiance( const in vec3 ambientLightColor ) {
	vec3 irradiance = ambientLightColor;
	return irradiance;
}
float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {
	float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );
	if ( cutoffDistance > 0.0 ) {
		distanceFalloff *= pow2( saturate( 1.0 - pow4( lightDistance / cutoffDistance ) ) );
	}
	return distanceFalloff;
}
float getSpotAttenuation( const in float coneCosine, const in float penumbraCosine, const in float angleCosine ) {
	return smoothstep( coneCosine, penumbraCosine, angleCosine );
}
#if NUM_SUN_LIGHTS > 0
	struct SunLight {
		vec3 direction;
		vec3 color;
	};
	uniform SunLight sunLights[ NUM_SUN_LIGHTS ];
	void getSunLightInfo( const in SunLight sunLight, out IncidentLight light ) {
		light.color = sunLight.color;
		light.direction = sunLight.direction;
		light.visible = true;
	}
#endif
#if NUM_DIR_LIGHTS > 0
	struct DirectionalLight {
		vec3 direction;
		vec3 color;
	};
	uniform DirectionalLight directionalLights[ NUM_DIR_LIGHTS ];
	void getDirectionalLightInfo( const in DirectionalLight directionalLight, out IncidentLight light ) {
		light.color = directionalLight.color;
		light.direction = directionalLight.direction;
		light.visible = true;
	}
#endif
#if NUM_POINT_LIGHTS > 0
	struct PointLight {
		vec3 position;
		vec3 color;
		float distance;
		float decay;
	};
	uniform PointLight pointLights[ NUM_POINT_LIGHTS ];
	void getPointLightInfo( const in PointLight pointLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = pointLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float lightDistance = length( lVector );
		light.color = pointLight.color;
		light.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );
		light.visible = ( light.color != vec3( 0.0 ) );
	}
#endif
#if NUM_SPOT_LIGHTS > 0
	struct SpotLight {
		vec3 position;
		vec3 direction;
		vec3 color;
		float distance;
		float decay;
		float coneCos;
		float penumbraCos;
	};
	uniform SpotLight spotLights[ NUM_SPOT_LIGHTS ];
	void getSpotLightInfo( const in SpotLight spotLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = spotLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float angleCos = dot( light.direction, spotLight.direction );
		float spotAttenuation = getSpotAttenuation( spotLight.coneCos, spotLight.penumbraCos, angleCos );
		if ( spotAttenuation > 0.0 ) {
			float lightDistance = length( lVector );
			light.color = spotLight.color * spotAttenuation;
			light.color *= getDistanceAttenuation( lightDistance, spotLight.distance, spotLight.decay );
			light.visible = ( light.color != vec3( 0.0 ) );
		} else {
			light.color = vec3( 0.0 );
			light.visible = false;
		}
	}
#endif
#if NUM_RECT_AREA_LIGHTS > 0
	struct RectAreaLight {
		vec3 color;
		vec3 position;
		vec3 halfWidth;
		vec3 halfHeight;
	};
	uniform sampler2D ltc_1;	uniform sampler2D ltc_2;
	uniform RectAreaLight rectAreaLights[ NUM_RECT_AREA_LIGHTS ];
#endif
#if NUM_HEMI_LIGHTS > 0
	struct HemisphereLight {
		vec3 direction;
		vec3 skyColor;
		vec3 groundColor;
	};
	uniform HemisphereLight hemisphereLights[ NUM_HEMI_LIGHTS ];
	vec3 getHemisphereLightIrradiance( const in HemisphereLight hemiLight, const in vec3 normal ) {
		float dotNL = dot( normal, hemiLight.direction );
		float hemiDiffuseWeight = 0.5 * dotNL + 0.5;
		vec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );
		return irradiance;
	}
	vec3 getHemisphereLightRadiance( const in HemisphereLight hemiLight, const in vec3 radianceVec, const in float roughness ) {
		float alpha = pow2( roughness );
		float t = 2.0 * alpha / ( 1.0 + alpha );
		float dotRL = dot( radianceVec, hemiLight.direction );
		float pixelHalfWidth = 0.5 * length( vec2( dFdx( dotRL ), dFdy( dotRL ) ) );
		float lobeWidth2 = pow2( t ) * ( 1.0 - pow2( dotRL ) );
		float upper = sqrt( pow2( dotRL + pixelHalfWidth ) + lobeWidth2 );
		float lower = sqrt( pow2( dotRL - pixelHalfWidth ) + lobeWidth2 );
		float hemiSpecularWeight = saturate( dotRL / max( upper + lower, 2e-4 ) + 0.5 );
		return mix( hemiLight.groundColor, hemiLight.skyColor, hemiSpecularWeight ) * RECIPROCAL_PI;
	}
#endif
vec3 getIndirectLightRadiance( const in vec3 lookupVec, const in vec3 lookupNormal, const in float roughness ) {
	vec3 radiance = getAmbientLightIrradiance( ambientLightColor ) * RECIPROCAL_PI;
	#if ( NUM_HEMI_LIGHTS > 0 )
		vec3 radianceVec = normalize( mix( lookupVec, lookupNormal, pow4( roughness ) ) );
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			radiance += getHemisphereLightRadiance( hemisphereLights[ i ], radianceVec, roughness );
		}
		#pragma unroll_loop_end
	#endif
	return radiance;
}
#include <lightprobes_pars_fragment>`,iv=`#ifdef USE_ANISOTROPY
	vec3 getAnisotropyBentNormal( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
		vec3 bentNormal = cross( bitangent, viewDir );
		bentNormal = normalize( cross( bentNormal, bitangent ) );
		return normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
	}
#endif
#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_PMREM
			vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
			vec4 envMapColor = textureLod( envMap, envMapRotation * worldNormal, ENVMAP_MAX_LOD );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_PMREM
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, pow4( roughness ) ) );
			reflectVec = transformDirectionByInverseViewMatrix( reflectVec, viewMatrix );
			vec4 envMapColor = textureLod( envMap, envMapRotation * reflectVec, roughnessToMip( roughness ) );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_RETROREFLECTION
		vec3 getIBLRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
			#ifdef ENVMAP_TYPE_PMREM
				vec3 retroVec = normalize( mix( viewDir, normal, pow4( roughness ) ) );
				retroVec = transformDirectionByInverseViewMatrix( retroVec, viewMatrix );
				vec4 envMapColor = textureLod( envMap, envMapRotation * retroVec, roughnessToMip( roughness ) );
				return envMapColor.rgb * envMapIntensity;
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_PMREM
				return getIBLRadiance( viewDir, getAnisotropyBentNormal( viewDir, normal, roughness, bitangent, anisotropy ), roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
		#ifdef USE_RETROREFLECTION
			vec3 getIBLAnisotropyRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
				#ifdef ENVMAP_TYPE_PMREM
					return getIBLRetroRadiance( viewDir, getAnisotropyBentNormal( viewDir, normal, roughness, bitangent, anisotropy ), roughness );
				#else
					return vec3( 0.0 );
				#endif
			}
		#endif
	#endif
#endif`,sv=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,av=`varying vec3 vViewPosition;
struct ToonMaterial {
	vec3 diffuseColor;
};
void RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Toon
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,rv=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,ov=`varying vec3 vViewPosition;
struct BlinnPhongMaterial {
	vec3 diffuseColor;
	vec3 specularColor;
	float specularShininess;
	float specularStrength;
};
void RE_Direct_BlinnPhong( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
	reflectedLight.directSpecular += irradiance * BRDF_BlinnPhong( directLight.direction, geometryViewDir, geometryNormal, material.specularColor, material.specularShininess ) * material.specularStrength;
}
void RE_IndirectDiffuse_BlinnPhong( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_BlinnPhong
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,lv=`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.diffuseContribution = diffuseColor.rgb * ( 1.0 - metalnessFactor );
material.metalness = metalnessFactor;
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.045 );
material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef USE_DIFFUSE_ROUGHNESS
	float diffuseRoughnessFactor = diffuseRoughness;
	#ifdef USE_DIFFUSE_ROUGHNESSMAP
		diffuseRoughnessFactor *= texture2D( diffuseRoughnessMap, vDiffuseRoughnessMapUv ).r;
	#endif
	material.diffuseRoughness = saturate( diffuseRoughnessFactor );
#endif
#ifdef IOR
	material.ior = ior;
	#ifdef USE_SPECULAR
		float specularIntensityFactor = specularIntensity;
		vec3 specularColorFactor = specularColor;
		#ifdef USE_SPECULAR_COLORMAP
			specularColorFactor *= texture2D( specularColorMap, vSpecularColorMapUv ).rgb;
		#endif
		#ifdef USE_SPECULAR_INTENSITYMAP
			specularIntensityFactor *= texture2D( specularIntensityMap, vSpecularIntensityMapUv ).a;
		#endif
		material.specularF90 = mix( specularIntensityFactor, 1.0, metalnessFactor );
	#else
		float specularIntensityFactor = 1.0;
		vec3 specularColorFactor = vec3( 1.0 );
		material.specularF90 = 1.0;
	#endif
	material.specularColor = min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor;
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = vec3( 0.04 );
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
	material.specularF90 = 1.0;
#endif
#ifdef USE_CLEARCOAT
	material.clearcoat = clearcoat;
	material.clearcoatRoughness = clearcoatRoughness;
	material.clearcoatF0 = vec3( 0.04 );
	material.clearcoatF90 = 1.0;
	#ifdef USE_CLEARCOATMAP
		material.clearcoat *= texture2D( clearcoatMap, vClearcoatMapUv ).x;
	#endif
	#ifdef USE_CLEARCOAT_ROUGHNESSMAP
		material.clearcoatRoughness *= texture2D( clearcoatRoughnessMap, vClearcoatRoughnessMapUv ).y;
	#endif
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.045 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_DISPERSION
	material.dispersion = dispersion;
#endif
#ifdef USE_RETROREFLECTION
	material.retroreflectivity = retroreflectivity;
#endif
#ifdef USE_IRIDESCENCE
	material.iridescence = iridescence;
	material.iridescenceIOR = iridescenceIOR;
	#ifdef USE_IRIDESCENCEMAP
		material.iridescence *= texture2D( iridescenceMap, vIridescenceMapUv ).r;
	#endif
	#ifdef USE_IRIDESCENCE_THICKNESSMAP
		material.iridescenceThickness = (iridescenceThicknessMaximum - iridescenceThicknessMinimum) * texture2D( iridescenceThicknessMap, vIridescenceThicknessMapUv ).g + iridescenceThicknessMinimum;
	#else
		material.iridescenceThickness = iridescenceThicknessMaximum;
	#endif
#endif
#ifdef USE_SHEEN
	material.sheenColor = sheenColor;
	#ifdef USE_SHEEN_COLORMAP
		material.sheenColor *= texture2D( sheenColorMap, vSheenColorMapUv ).rgb;
	#endif
	material.sheenRoughness = clamp( sheenRoughness, 0.0001, 1.0 );
	#ifdef USE_SHEEN_ROUGHNESSMAP
		material.sheenRoughness *= texture2D( sheenRoughnessMap, vSheenRoughnessMapUv ).a;
	#endif
#endif
#ifdef USE_ANISOTROPY
	#ifdef USE_ANISOTROPYMAP
		mat2 anisotropyMat = mat2( anisotropyVector.x, anisotropyVector.y, - anisotropyVector.y, anisotropyVector.x );
		vec3 anisotropyPolar = texture2D( anisotropyMap, vAnisotropyMapUv ).rgb;
		vec2 anisotropyV = anisotropyMat * normalize( 2.0 * anisotropyPolar.rg - vec2( 1.0 ) ) * anisotropyPolar.b;
	#else
		vec2 anisotropyV = anisotropyVector;
	#endif
	material.anisotropy = length( anisotropyV );
	if( material.anisotropy == 0.0 ) {
		anisotropyV = vec2( 1.0, 0.0 );
	} else {
		anisotropyV /= material.anisotropy;
		material.anisotropy = saturate( material.anisotropy );
	}
	material.alphaT = mix( pow2( material.roughness ), 1.0, pow2( material.anisotropy ) );
	material.anisotropyT = tbn[ 0 ] * anisotropyV.x + tbn[ 1 ] * anisotropyV.y;
	material.anisotropyB = tbn[ 1 ] * anisotropyV.x - tbn[ 0 ] * anisotropyV.y;
#endif`,cv=`uniform sampler2D dfgLUT;
struct PhysicalMaterial {
	vec3 diffuseColor;
	vec3 diffuseContribution;
	vec3 specularColor;
	vec3 specularColorBlended;
	float roughness;
	float metalness;
	float specularF90;
	float dispersion;
	vec2 dfg;
	vec3 multiScatteringCompensation;
	#ifdef USE_DIFFUSE_ROUGHNESS
		float diffuseRoughness;
	#endif
	#ifdef USE_RETROREFLECTION
		float retroreflectivity;
	#endif
	#ifdef USE_CLEARCOAT
		float clearcoat;
		float clearcoatRoughness;
		vec3 clearcoatF0;
		float clearcoatF90;
	#endif
	#ifdef USE_IRIDESCENCE
		float iridescence;
		float iridescenceIOR;
		float iridescenceThickness;
		vec3 iridescenceFresnel;
		vec3 iridescenceF0Dielectric;
		vec3 iridescenceF0Metallic;
	#endif
	#ifdef USE_SHEEN
		vec3 sheenColor;
		float sheenRoughness;
	#endif
	#ifdef IOR
		float ior;
	#endif
	#ifdef USE_TRANSMISSION
		float transmission;
		float transmissionAlpha;
		float thickness;
		float attenuationDistance;
		vec3 attenuationColor;
	#endif
	#ifdef USE_ANISOTROPY
		float anisotropy;
		float alphaT;
		vec3 anisotropyT;
		vec3 anisotropyB;
	#endif
};
vec3 clearcoatSpecularDirect = vec3( 0.0 );
vec3 clearcoatSpecularIndirect = vec3( 0.0 );
vec3 sheenSpecularDirect = vec3( 0.0 );
vec3 sheenSpecularIndirect = vec3(0.0 );
vec3 Schlick_to_F0( const in vec3 f, const in float f90, const in float dotVH ) {
    float x = clamp( 1.0 - dotVH, 0.0, 1.0 );
    float x2 = x * x;
    float x5 = clamp( x * x2 * x2, 0.0, 0.9999 );
    return ( f - vec3( f90 ) * x5 ) / ( 1.0 - x5 );
}
#ifdef USE_DIFFUSE_ROUGHNESS
	const float EON_EPSILON = 1e-7;
	float FON_DirectionalAlbedo( const in float mu, const in float roughness, const in float A ) {
		float muComp = 1.0 - mu;
		float gOverPi = muComp * ( 0.0571085289 + muComp * ( 0.491881867 + muComp * ( - 0.332181442 + muComp * 0.0714429953 ) ) );
		return A * ( 1.0 + roughness * gOverPi );
	}
	vec3 BRDF_EON( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 diffuseColor, const in float roughness ) {
		vec3 rho = saturate( diffuseColor );
		if ( roughness <= EON_EPSILON ) return BRDF_Lambert( rho );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float s = dot( lightDir, viewDir ) - dotNL * dotNV;
		float sOverT = ( s > 0.0 ) ? s / max( max( dotNL, dotNV ), EON_EPSILON ) : s;
		float A = 1.0 / ( 1.0 + ( 0.5 - 2.0 / ( 3.0 * PI ) ) * roughness );
		vec3 singleScatter = rho * RECIPROCAL_PI * A * ( 1.0 + roughness * sOverT );
		float averageAlbedo = A * ( 1.0 + ( 2.0 / 3.0 - 28.0 / ( 15.0 * PI ) ) * roughness );
		float albedoV = FON_DirectionalAlbedo( dotNV, roughness, A );
		float albedoL = FON_DirectionalAlbedo( dotNL, roughness, A );
		vec3 rhoMultiScatter = rho * rho * averageAlbedo / max( vec3( EON_EPSILON ), vec3( 1.0 ) - rho * ( 1.0 - averageAlbedo ) );
		vec3 multiScatter = rhoMultiScatter * RECIPROCAL_PI
			* max( EON_EPSILON, 1.0 - albedoV )
			* max( EON_EPSILON, 1.0 - albedoL )
			/ max( EON_EPSILON, 1.0 - averageAlbedo );
		return singleScatter + multiScatter;
	}
	vec3 EON_DirectionalAlbedo( const in vec3 diffuseColor, const in float roughness, const in float dotNV ) {
		vec3 rho = saturate( diffuseColor );
		if ( roughness <= EON_EPSILON ) return rho;
		float A = 1.0 / ( 1.0 + ( 0.5 - 2.0 / ( 3.0 * PI ) ) * roughness );
		float directionalAlbedo = FON_DirectionalAlbedo( dotNV, roughness, A );
		float averageAlbedo = A * ( 1.0 + ( 2.0 / 3.0 - 28.0 / ( 15.0 * PI ) ) * roughness );
		vec3 rhoMultiScatter = rho * rho * averageAlbedo / max( vec3( EON_EPSILON ), vec3( 1.0 ) - rho * ( 1.0 - averageAlbedo ) );
		return rho * directionalAlbedo + rhoMultiScatter * ( 1.0 - directionalAlbedo );
	}
#endif
float V_GGX_SmithCorrelated( const in float alpha, const in float dotNL, const in float dotNV ) {
	float a2 = pow2( alpha );
	float gv = dotNL * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNV ) );
	float gl = dotNV * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNL ) );
	return 0.5 / max( gv + gl, EPSILON );
}
float D_GGX( const in float alpha, const in float dotNH ) {
	float a2 = pow2( alpha );
	float denom = pow2( dotNH ) * ( a2 - 1.0 ) + 1.0;
	return RECIPROCAL_PI * a2 / pow2( denom );
}
#ifdef USE_ANISOTROPY
	float V_GGX_SmithCorrelated_Anisotropic( const in float alphaT, const in float alphaB, const in float dotTV, const in float dotBV, const in float dotTL, const in float dotBL, const in float dotNV, const in float dotNL ) {
		float gv = dotNL * length( vec3( alphaT * dotTV, alphaB * dotBV, dotNV ) );
		float gl = dotNV * length( vec3( alphaT * dotTL, alphaB * dotBL, dotNL ) );
		return 0.5 / max( gv + gl, EPSILON );
	}
	float D_GGX_Anisotropic( const in float alphaT, const in float alphaB, const in float dotNH, const in float dotTH, const in float dotBH ) {
		float a2 = alphaT * alphaB;
		highp vec3 v = vec3( alphaB * dotTH, alphaT * dotBH, a2 * dotNH );
		highp float v2 = dot( v, v );
		float w2 = a2 / v2;
		return RECIPROCAL_PI * a2 * pow2 ( w2 );
	}
#endif
#ifdef USE_CLEARCOAT
	vec3 BRDF_GGX_Clearcoat( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material) {
		vec3 f0 = material.clearcoatF0;
		float f90 = material.clearcoatF90;
		float roughness = max( material.clearcoatRoughness, 0.045 );
		float alpha = pow2( roughness );
		vec3 halfDir = normalize( lightDir + viewDir );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float dotNH = saturate( dot( normal, halfDir ) );
		float dotVH = saturate( dot( viewDir, halfDir ) );
		vec3 F = F_Schlick( f0, f90, dotVH );
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
		return F * ( V * D );
	}
#endif
vec3 BRDF_GGX( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 f0 = material.specularColorBlended;
	float f90 = material.specularF90;
	float roughness = max( material.roughness, 0.045 );
	float alpha = pow2( roughness );
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( f0, f90, dotVH );
	#ifdef USE_IRIDESCENCE
		F = mix( F, material.iridescenceFresnel, material.iridescence );
	#endif
	#ifdef USE_ANISOTROPY
		float dotTL = dot( material.anisotropyT, lightDir );
		float dotTV = dot( material.anisotropyT, viewDir );
		float dotTH = dot( material.anisotropyT, halfDir );
		float dotBL = dot( material.anisotropyB, lightDir );
		float dotBV = dot( material.anisotropyB, viewDir );
		float dotBH = dot( material.anisotropyB, halfDir );
		float alphaT = max( material.alphaT, alpha );
		float V = V_GGX_SmithCorrelated_Anisotropic( alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( alphaT, alpha, dotNH, dotTH, dotBH );
	#else
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
	#endif
	return F * ( V * D );
}
vec2 LTC_Uv( const in vec3 N, const in vec3 V, const in float roughness ) {
	const float LUT_SIZE = 64.0;
	const float LUT_SCALE = ( LUT_SIZE - 1.0 ) / LUT_SIZE;
	const float LUT_BIAS = 0.5 / LUT_SIZE;
	float dotNV = saturate( dot( N, V ) );
	vec2 uv = vec2( roughness, sqrt( 1.0 - dotNV ) );
	uv = uv * LUT_SCALE + LUT_BIAS;
	return uv;
}
float LTC_ClippedSphereFormFactor( const in vec3 f ) {
	float l = length( f );
	return max( ( l * l + f.z ) / ( l + 1.0 ), 0.0 );
}
vec3 LTC_EdgeVectorFormFactor( const in vec3 v1, const in vec3 v2 ) {
	float x = dot( v1, v2 );
	float y = abs( x );
	float a = 0.8543985 + ( 0.4965155 + 0.0145206 * y ) * y;
	float b = 3.4175940 + ( 4.1616724 + y ) * y;
	float v = a / b;
	float theta_sintheta = ( x > 0.0 ) ? v : 0.5 * inversesqrt( max( 1.0 - x * x, 1e-7 ) ) - v;
	return cross( v1, v2 ) * theta_sintheta;
}
vec3 LTC_Evaluate( const in vec3 N, const in vec3 V, const in vec3 P, const in mat3 mInv, const in vec3 rectCoords[ 4 ] ) {
	vec3 v1 = rectCoords[ 1 ] - rectCoords[ 0 ];
	vec3 v2 = rectCoords[ 3 ] - rectCoords[ 0 ];
	vec3 lightNormal = cross( v1, v2 );
	if( dot( lightNormal, P - rectCoords[ 0 ] ) < 0.0 ) return vec3( 0.0 );
	vec3 T1, T2;
	T1 = normalize( V - N * dot( V, N ) );
	T2 = - cross( N, T1 );
	mat3 mat = mInv * transpose( mat3( T1, T2, N ) );
	vec3 coords[ 4 ];
	coords[ 0 ] = mat * ( rectCoords[ 0 ] - P );
	coords[ 1 ] = mat * ( rectCoords[ 1 ] - P );
	coords[ 2 ] = mat * ( rectCoords[ 2 ] - P );
	coords[ 3 ] = mat * ( rectCoords[ 3 ] - P );
	coords[ 0 ] = normalize( coords[ 0 ] );
	coords[ 1 ] = normalize( coords[ 1 ] );
	coords[ 2 ] = normalize( coords[ 2 ] );
	coords[ 3 ] = normalize( coords[ 3 ] );
	vec3 vectorFormFactor = vec3( 0.0 );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 0 ], coords[ 1 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 1 ], coords[ 2 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 2 ], coords[ 3 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 3 ], coords[ 0 ] );
	float result = LTC_ClippedSphereFormFactor( vectorFormFactor );
	return vec3( result );
}
#if defined( USE_SHEEN )
float D_Charlie( float roughness, float dotNH ) {
	float alpha = pow2( roughness );
	float invAlpha = 1.0 / alpha;
	float cos2h = dotNH * dotNH;
	float sin2h = max( 1.0 - cos2h, 0.0078125 );
	return ( 2.0 + invAlpha ) * pow( sin2h, invAlpha * 0.5 ) / ( 2.0 * PI );
}
float V_Neubelt( float dotNV, float dotNL ) {
	return saturate( 1.0 / ( 4.0 * ( dotNL + dotNV - dotNL * dotNV ) ) );
}
vec3 BRDF_Sheen( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, vec3 sheenColor, const in float sheenRoughness ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float D = D_Charlie( sheenRoughness, dotNH );
	float V = V_Neubelt( dotNV, dotNL );
	return sheenColor * ( D * V );
}
#endif
float IBLSheenBRDF( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	float r2 = roughness * roughness;
	float rInv = 1.0 / ( roughness + 0.1 );
	float a = -1.9362 + 1.0678 * roughness + 0.4573 * r2 - 0.8469 * rInv;
	float b = -0.6014 + 0.5538 * roughness - 0.4670 * r2 - 0.1255 * rInv;
	float DG = exp( a * dotNV + b );
	return saturate( DG );
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	vec2 fab = textureLod( dfgLUT, vec2( roughness, dotNV ), 0.0 ).rg;
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec2 fab, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec2 fab, const in vec3 specularColor, const in float specularF90, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
	#ifdef USE_IRIDESCENCE
		vec3 Fr = mix( specularColor, iridescenceF0, iridescence );
	#else
		vec3 Fr = specularColor;
	#endif
	vec3 FssEss = Fr * fab.x + specularF90 * fab.y;
	float Ess = fab.x + fab.y;
	float Ems = 1.0 - Ess;
	vec3 Favg = Fr + ( 1.0 - Fr ) * 0.047619;	vec3 Fms = FssEss * Favg / ( 1.0 - Ems * Favg );
	singleScatter += FssEss;
	multiScatter += Fms * Ems;
}
#if NUM_RECT_AREA_LIGHTS > 0
	void RE_Direct_RectArea_Physical( const in RectAreaLight rectAreaLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
		vec3 normal = geometryNormal;
		vec3 viewDir = geometryViewDir;
		vec3 position = geometryPosition;
		vec3 lightPos = rectAreaLight.position;
		vec3 halfWidth = rectAreaLight.halfWidth;
		vec3 halfHeight = rectAreaLight.halfHeight;
		vec3 lightColor = rectAreaLight.color;
		float roughness = material.roughness;
		vec3 rectCoords[ 4 ];
		rectCoords[ 0 ] = lightPos + halfWidth - halfHeight;		rectCoords[ 1 ] = lightPos - halfWidth - halfHeight;
		rectCoords[ 2 ] = lightPos - halfWidth + halfHeight;
		rectCoords[ 3 ] = lightPos + halfWidth + halfHeight;
		vec2 uv = LTC_Uv( normal, viewDir, roughness );
		vec4 t1 = textureLod( ltc_1, uv, 0.0 );
		vec4 t2 = textureLod( ltc_2, uv, 0.0 );
		mat3 mInv = mat3(
			vec3( t1.x, 0, t1.y ),
			vec3(    0, 1,    0 ),
			vec3( t1.z, 0, t1.w )
		);
		vec3 fresnel = ( material.specularColorBlended * t2.x + ( material.specularF90 - material.specularColorBlended ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseContribution * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
		#ifdef USE_CLEARCOAT
			vec3 Ncc = geometryClearcoatNormal;
			vec2 uvClearcoat = LTC_Uv( Ncc, viewDir, material.clearcoatRoughness );
			vec4 t1Clearcoat = textureLod( ltc_1, uvClearcoat, 0.0 );
			vec4 t2Clearcoat = textureLod( ltc_2, uvClearcoat, 0.0 );
			mat3 mInvClearcoat = mat3(
				vec3( t1Clearcoat.x, 0, t1Clearcoat.y ),
				vec3(             0, 1,             0 ),
				vec3( t1Clearcoat.z, 0, t1Clearcoat.w )
			);
			vec3 fresnelClearcoat = material.clearcoatF0 * t2Clearcoat.x + ( material.clearcoatF90 - material.clearcoatF0 ) * t2Clearcoat.y;
			clearcoatSpecularDirect += lightColor * fresnelClearcoat * LTC_Evaluate( Ncc, viewDir, position, mInvClearcoat, rectCoords );
		#endif
	}
#endif
void RE_Direct_Physical( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	#ifdef USE_CLEARCOAT
		float dotNLcc = saturate( dot( geometryClearcoatNormal, directLight.direction ) );
		vec3 ccIrradiance = dotNLcc * directLight.color;
		clearcoatSpecularDirect += ccIrradiance * BRDF_GGX_Clearcoat( directLight.direction, geometryViewDir, geometryClearcoatNormal, material );
	#endif
	#ifdef USE_SHEEN
 
 		sheenSpecularDirect += irradiance * BRDF_Sheen( directLight.direction, geometryViewDir, geometryNormal, material.sheenColor, material.sheenRoughness );
 
 		float sheenAlbedoV = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
 		float sheenAlbedoL = IBLSheenBRDF( geometryNormal, directLight.direction, material.sheenRoughness );
 
 		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * max( sheenAlbedoV, sheenAlbedoL );
 
 		irradiance *= sheenEnergyComp;
 
 	#endif
	vec3 specularBRDF = BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );
	#ifdef USE_RETROREFLECTION
		vec3 retroViewDir = reflect( - geometryViewDir, geometryNormal );
		vec3 retroSpecularBRDF = BRDF_GGX( directLight.direction, retroViewDir, geometryNormal, material );
		specularBRDF = mix( specularBRDF, retroSpecularBRDF, saturate( material.retroreflectivity ) );
	#endif
	reflectedLight.directSpecular += irradiance * specularBRDF * material.multiScatteringCompensation;
	vec3 halfDir = normalize( directLight.direction + geometryViewDir );
	float dotVH = saturate( dot( geometryViewDir, halfDir ) );
	vec3 F = F_Schlick( material.specularColor, material.specularF90, dotVH );
	#ifdef USE_RETROREFLECTION
		vec3 retroHalfDir = normalize( directLight.direction + retroViewDir );
		float dotRetroVH = saturate( dot( retroViewDir, retroHalfDir ) );
		vec3 retroF = F_Schlick( material.specularColor, material.specularF90, dotRetroVH );
		F = mix( F, retroF, saturate( material.retroreflectivity ) );
	#endif
	#ifdef USE_DIFFUSE_ROUGHNESS
		vec3 diffuseBRDF = BRDF_EON( directLight.direction, geometryViewDir, geometryNormal, material.diffuseColor, material.diffuseRoughness ) * ( 1.0 - material.metalness );
	#else
		vec3 diffuseBRDF = BRDF_Lambert( material.diffuseContribution );
	#endif
	reflectedLight.directDiffuse += irradiance * diffuseBRDF * ( 1.0 - F );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 singleScattering = vec3( 0.0 );
	vec3 multiScattering = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScattering, multiScattering );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScattering, multiScattering );
	#endif
	#ifdef USE_DIFFUSE_ROUGHNESS
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		vec3 diffuseAlbedo = EON_DirectionalAlbedo( material.diffuseColor, material.diffuseRoughness, dotNV ) * ( 1.0 - material.metalness );
		vec3 diffuse = irradiance * RECIPROCAL_PI * diffuseAlbedo * ( 1.0 - singleScattering - multiScattering );
	#else
		vec3 diffuse = irradiance * BRDF_Lambert( material.diffuseContribution ) * ( 1.0 - singleScattering - multiScattering );
	#endif
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		sheenSpecularIndirect += irradiance * material.sheenColor * sheenAlbedo * RECIPROCAL_PI;
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		diffuse *= sheenEnergyComp;
	#endif
	reflectedLight.indirectDiffuse += diffuse;
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	vec3 singleScatteringDielectric = vec3( 0.0 );
	vec3 multiScatteringDielectric = vec3( 0.0 );
	vec3 singleScatteringMetallic = vec3( 0.0 );
	vec3 multiScatteringMetallic = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscatteringIridescence( material.dfg, material.diffuseColor, material.specularF90, material.iridescence, material.iridescenceF0Metallic, singleScatteringMetallic, multiScatteringMetallic );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscattering( material.dfg, material.diffuseColor, material.specularF90, singleScatteringMetallic, multiScatteringMetallic );
	#endif
	vec3 singleScattering = mix( singleScatteringDielectric, singleScatteringMetallic, material.metalness );
	vec3 multiScattering = mix( multiScatteringDielectric, multiScatteringMetallic, material.metalness );
	vec3 indirectSpecular = radiance * ( singleScattering + multiScattering );
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		indirectSpecular *= sheenEnergyComp;
	#endif
	reflectedLight.indirectSpecular += indirectSpecular;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}
vec3 computeMultiBounceOcclusion( const in float visibility, const in vec3 albedo ) {
	vec3 a = 2.0404 * albedo - 0.3324;
	vec3 b = - 4.7951 * albedo + 0.6417;
	vec3 c = 2.7552 * albedo + 0.6903;
	return max( vec3( visibility ), ( ( visibility * a + b ) * visibility + c ) * visibility );
}`,hv=`
vec3 geometryPosition = - vViewPosition;
vec3 geometryNormal = normal;
vec3 geometryViewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );
vec3 geometryClearcoatNormal = vec3( 0.0 );
#ifdef USE_CLEARCOAT
	geometryClearcoatNormal = clearcoatNormal;
#endif
#ifdef USE_IRIDESCENCE
	float dotNVi = saturate( dot( normal, geometryViewDir ) );
	if ( material.iridescenceThickness == 0.0 ) {
		material.iridescence = 0.0;
	} else {
		material.iridescence = saturate( material.iridescence );
	}
	if ( material.iridescence > 0.0 ) {
		vec3 iridescenceFresnelDielectric = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		vec3 iridescenceFresnelMetallic = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.diffuseColor );
		material.iridescenceFresnel = mix( iridescenceFresnelDielectric, iridescenceFresnelMetallic, material.metalness );
		material.iridescenceF0Dielectric = Schlick_to_F0( iridescenceFresnelDielectric, 1.0, dotNVi );
		material.iridescenceF0Metallic = Schlick_to_F0( iridescenceFresnelMetallic, 1.0, dotNVi );
	}
#endif
#ifdef STANDARD
	float dotNVms = saturate( dot( geometryNormal, geometryViewDir ) );
	material.dfg = textureLod( dfgLUT, vec2( material.roughness, dotNVms ), 0.0 ).rg;
	#if ( NUM_SUN_LIGHTS > 0 || NUM_DIR_LIGHTS > 0 || NUM_POINT_LIGHTS > 0 || NUM_SPOT_LIGHTS > 0 )
		float EssMs = material.dfg.x + material.dfg.y;
		material.multiScatteringCompensation = 1.0 + material.specularColorBlended * ( 1.0 / EssMs - 1.0 );
	#endif
#endif
IncidentLight directLight;
#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )
	PointLight pointLight;
	#if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
		pointLight = pointLights[ i ];
		getPointLightInfo( pointLight, geometryPosition, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS ) && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
		pointLightShadow = pointLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowIntensity, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )
	SpotLight spotLight;
	vec4 spotColor;
	vec3 spotLightCoord;
	bool inSpotLightMap;
	#if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {
		spotLight = spotLights[ i ];
		getSpotLightInfo( spotLight, geometryPosition, directLight );
		#if ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#define SPOT_LIGHT_MAP_INDEX UNROLLED_LOOP_INDEX
		#elif ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		#define SPOT_LIGHT_MAP_INDEX NUM_SPOT_LIGHT_MAPS
		#else
		#define SPOT_LIGHT_MAP_INDEX ( UNROLLED_LOOP_INDEX - NUM_SPOT_LIGHT_SHADOWS + NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#endif
		#if ( SPOT_LIGHT_MAP_INDEX < NUM_SPOT_LIGHT_MAPS )
			spotLightCoord = vSpotLightCoord[ i ].xyz / vSpotLightCoord[ i ].w;
			inSpotLightMap = all( lessThan( abs( spotLightCoord * 2. - 1. ), vec3( 1.0 ) ) );
			spotColor = texture2D( spotLightMap[ SPOT_LIGHT_MAP_INDEX ], spotLightCoord.xy );
			directLight.color = inSpotLightMap ? directLight.color * spotColor.rgb : directLight.color;
		#endif
		#undef SPOT_LIGHT_MAP_INDEX
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		spotLightShadow = spotLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowIntensity, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SUN_LIGHTS > 0 ) && defined( RE_Direct )
	SunLight sunLight;
	#if defined( USE_SHADOWMAP ) && NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHTS; i ++ ) {
		sunLight = sunLights[ i ];
		getSunLightInfo( sunLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SUN_LIGHT_SHADOWS )
		sunLightShadow = sunLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getSunShadow( sunShadowMap[ i ], sunLightShadow, UNROLLED_LOOP_INDEX ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
	DirectionalLight directionalLight;
	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {
		directionalLight = directionalLights[ i ];
		getDirectionalLightInfo( directionalLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
		directionalLightShadow = directionalLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )
	RectAreaLight rectAreaLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) {
		rectAreaLight = rectAreaLights[ i ];
		RE_Direct_RectArea( rectAreaLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if defined( RE_IndirectDiffuse )
	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
	#if ( NUM_HEMI_LIGHTS > 0 )
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_LIGHT_PROBE_GRIDS > 0
		vec3 probeWorldPos = ( ( vec4( geometryPosition, 1.0 ) - viewMatrix[ 3 ] ) * viewMatrix ).xyz;
		vec3 probeWorldNormal = transformNormalByInverseViewMatrix( geometryNormal, viewMatrix );
		int probeGrid = - 1;
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_LIGHT_PROBE_GRIDS; i ++ ) {
			if ( isInsideLightProbeGrid( probeWorldPos, probeWorldNormal, probesMin[ i ], probesMax[ i ], probesResolution[ i ] ) ) probeGrid = UNROLLED_LOOP_INDEX;
		}
		#pragma unroll_loop_end
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_LIGHT_PROBE_GRIDS; i ++ ) {
			if ( probeGrid == UNROLLED_LOOP_INDEX ) irradiance += getLightProbeGridIrradiance( probesSH[ i ], probesMin[ i ], probesMax[ i ], probesResolution[ i ], probeWorldPos, probeWorldNormal ) * probesIntensity[ i ];
		}
		#pragma unroll_loop_end
	#endif
#endif
#if defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		vec3 radianceNormal = getAnisotropyBentNormal( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		vec3 radianceNormal = geometryNormal;
	#endif
	vec3 radiance = getIndirectLightRadiance( reflect( - geometryViewDir, radianceNormal ), radianceNormal, material.roughness );
	#ifdef USE_RETROREFLECTION
		radiance = mix( radiance, getIndirectLightRadiance( geometryViewDir, radianceNormal, material.roughness ), saturate( material.retroreflectivity ) );
	#endif
	vec3 clearcoatRadiance = vec3( 0.0 );
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIndirectLightRadiance( reflect( - geometryViewDir, geometryClearcoatNormal ), geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,dv=`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( ENVMAP_TYPE_PMREM )
		#if defined( STANDARD ) || defined( LAMBERT ) || defined( PHONG )
			irradiance += getIBLIrradiance( geometryNormal );
		#endif
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		vec3 iblRadiance = getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		vec3 iblRadiance = getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_RETROREFLECTION
		#ifdef USE_ANISOTROPY
			vec3 retroIBLRadiance = getIBLAnisotropyRetroRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
		#else
			vec3 retroIBLRadiance = getIBLRetroRadiance( geometryViewDir, geometryNormal, material.roughness );
		#endif
		iblRadiance = mix( iblRadiance, retroIBLRadiance, saturate( material.retroreflectivity ) );
	#endif
	radiance += iblRadiance;
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,uv=`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,fv=`#if NUM_LIGHT_PROBE_GRIDS > 0
uniform highp sampler3D probesSH[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesMin[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesMax[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesResolution[ NUM_LIGHT_PROBE_GRIDS ];
uniform float probesIntensity[ NUM_LIGHT_PROBE_GRIDS ];
bool isInsideLightProbeGrid( vec3 worldPos, vec3 worldNormal, vec3 probesMin, vec3 probesMax, vec3 probesResolution ) {
	vec3 spacing = ( probesMax - probesMin ) / probesResolution;
	vec3 samplePos = worldPos + worldNormal * spacing * 0.5 * step( 1.5, probesResolution );
	vec3 margin = spacing * 0.01;
	return all( greaterThanEqual( samplePos, probesMin - margin ) ) && all( lessThanEqual( samplePos, probesMax + margin ) );
}
vec3 getLightProbeGridIrradiance( highp sampler3D probesSH, vec3 probesMin, vec3 probesMax, vec3 probesResolution, vec3 worldPos, vec3 worldNormal ) {
	vec3 res = probesResolution;
	vec3 gridRange = probesMax - probesMin;
	vec3 probeSpacing = gridRange / res;
	vec3 samplePos = worldPos + worldNormal * probeSpacing * 0.5;
	vec3 uvw = clamp( ( samplePos - probesMin ) / gridRange, 0.5 / res, 1.0 - 0.5 / res );
	float nz          = res.z;
	float paddedSlices = nz + 2.0;
	float atlasDepth  = 7.0 * paddedSlices;
	float uvZBase     = uvw.z * nz + 1.0;
	vec4 s0 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase                       ) / atlasDepth ), 0.0 );
	vec4 s1 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase +       paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s2 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 2.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s3 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 3.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s4 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 4.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s5 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 5.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s6 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 6.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec3 c0 = s0.xyz;
	vec3 c1 = vec3( s0.w, s1.xy );
	vec3 c2 = vec3( s1.zw, s2.x );
	vec3 c3 = s2.yzw;
	vec3 c4 = s3.xyz;
	vec3 c5 = vec3( s3.w, s4.xy );
	vec3 c6 = vec3( s4.zw, s5.x );
	vec3 c7 = s5.yzw;
	vec3 c8 = s6.xyz;
	float x = worldNormal.x, y = worldNormal.y, z = worldNormal.z;
	vec3 result = c0 * 0.886227;
	result += c1 * 2.0 * 0.511664 * y;
	result += c2 * 2.0 * 0.511664 * z;
	result += c3 * 2.0 * 0.511664 * x;
	result += c4 * 2.0 * 0.429043 * x * y;
	result += c5 * 2.0 * 0.429043 * y * z;
	result += c6 * ( 0.743125 * z * z - 0.247708 );
	result += c7 * 2.0 * 0.429043 * x * z;
	result += c8 * 0.429043 * ( x * x - y * y );
	return max( result, vec3( 0.0 ) );
}
#endif`,pv=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,mv=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,gv=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,vv=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,Sv=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,xv=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,_v=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
	#if defined( USE_POINTS_UV )
		vec2 uv = vUv;
	#else
		vec2 uv = ( uvTransform * vec3( gl_PointCoord.x, 1.0 - gl_PointCoord.y, 1 ) ).xy;
	#endif
#endif
#ifdef USE_MAP
	diffuseColor *= texture2D( map, uv );
#endif
#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, uv ).g;
#endif`,yv=`#if defined( USE_POINTS_UV )
	varying vec2 vUv;
#else
	#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
		uniform mat3 uvTransform;
	#endif
#endif
#ifdef USE_MAP
	uniform sampler2D map;
#endif
#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,Mv=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,bv=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,Ev=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,wv=`#if defined( USE_MORPHCOLORS )
	#if defined( USE_COLOR_ALPHA )
		vColor *= morphTargetBaseInfluence;
	#elif defined( USE_COLOR )
		vColor.rgb *= morphTargetBaseInfluence;
	#endif
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor.rgb += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,Tv=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,Rv=`#ifdef USE_MORPHTARGETS
	#ifndef USE_INSTANCING_MORPH
		uniform float morphTargetBaseInfluence;
		uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	#endif
	uniform sampler2DArray morphTargetsTexture;
	uniform ivec2 morphTargetsTextureSize;
	vec4 getMorph( const in int vertexIndex, const in int morphTargetIndex, const in int offset ) {
		int texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;
		int y = texelIndex / morphTargetsTextureSize.x;
		int x = texelIndex - y * morphTargetsTextureSize.x;
		ivec3 morphUV = ivec3( x, y, morphTargetIndex );
		return texelFetch( morphTargetsTexture, morphUV, 0 );
	}
#endif`,Av=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,Cv=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
#ifdef FLAT_SHADED
	vec3 fdx = dFdx( vViewPosition );
	vec3 fdy = dFdy( vViewPosition );
	vec3 normal = normalize( cross( fdx, fdy ) );
#else
	vec3 normal = normalize( vNormal );
	#ifdef DOUBLE_SIDED
		normal *= faceDirection;
	#endif
#endif
#if defined( USE_NORMALMAP_TANGENTSPACE ) || defined( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY )
	#ifdef USE_TANGENT
		mat3 tbn = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn = getTangentFrame( - vViewPosition, normal,
		#if defined( USE_NORMALMAP )
			vNormalMapUv
		#elif defined( USE_CLEARCOAT_NORMALMAP )
			vClearcoatNormalMapUv
		#else
			vUv
		#endif
		);
	#endif
	#ifdef DOUBLE_SIDED
		tbn[0] *= faceDirection;
		tbn[1] *= faceDirection;
	#endif
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	#ifdef USE_TANGENT
		mat3 tbn2 = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn2 = getTangentFrame( - vViewPosition, normal, vClearcoatNormalMapUv );
	#endif
	#ifdef DOUBLE_SIDED
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`,Pv=`#ifdef USE_NORMALMAP_OBJECTSPACE
	normal = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#ifdef FLIP_SIDED
		normal = - normal;
	#endif
	#ifdef DOUBLE_SIDED
		normal = normal * faceDirection;
	#endif
	normal = normalize( normalMatrix * normal );
#elif defined( USE_NORMALMAP_TANGENTSPACE )
	vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#if defined( USE_PACKED_NORMALMAP )
		mapN = vec3( mapN.xy, sqrt( saturate( 1.0 - dot( mapN.xy, mapN.xy ) ) ) );
	#endif
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`,Dv=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,Lv=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,Nv=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
		#ifdef FLIP_SIDED
			vBitangent = - vBitangent;
		#endif
	#endif
#endif`,Iv=`#ifdef USE_NORMALMAP
	uniform sampler2D normalMap;
	uniform vec2 normalScale;
#endif
#ifdef USE_NORMALMAP_OBJECTSPACE
	uniform mat3 normalMatrix;
#endif
#if ! defined ( USE_TANGENT ) && ( defined ( USE_NORMALMAP_TANGENTSPACE ) || defined ( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY ) )
	mat3 getTangentFrame( vec3 eye_pos, vec3 surf_norm, vec2 uv ) {
		vec3 q0 = dFdx( eye_pos.xyz );
		vec3 q1 = dFdy( eye_pos.xyz );
		vec2 st0 = dFdx( uv.st );
		vec2 st1 = dFdy( uv.st );
		vec3 N = surf_norm;
		vec3 q1perp = cross( q1, N );
		vec3 q0perp = cross( N, q0 );
		vec3 T = q1perp * st0.x + q0perp * st1.x;
		vec3 B = q1perp * st0.y + q0perp * st1.y;
		float det = max( dot( T, T ), dot( B, B ) );
		float scale = ( det == 0.0 ) ? 0.0 : inversesqrt( det );
		return mat3( T * scale, B * scale, N );
	}
#endif`,Ov=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,Uv=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,Fv=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,Bv=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,kv=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,zv=`vec3 packNormalToRGB( const in vec3 normal ) {
	return normalize( normal ) * 0.5 + 0.5;
}
vec3 unpackRGBToNormal( const in vec3 rgb ) {
	return 2.0 * rgb.xyz - 1.0;
}
const float PackUpscale = 256. / 255.;const float UnpackDownscale = 255. / 256.;const float ShiftRight8 = 1. / 256.;
const float Inv255 = 1. / 255.;
const vec4 PackFactors = vec4( 1.0, 256.0, 256.0 * 256.0, 256.0 * 256.0 * 256.0 );
const vec2 UnpackFactors2 = vec2( UnpackDownscale, 1.0 / PackFactors.g );
const vec3 UnpackFactors3 = vec3( UnpackDownscale / PackFactors.rg, 1.0 / PackFactors.b );
const vec4 UnpackFactors4 = vec4( UnpackDownscale / PackFactors.rgb, 1.0 / PackFactors.a );
vec4 packDepthToRGBA( const in float v ) {
	if( v <= 0.0 )
		return vec4( 0., 0., 0., 0. );
	if( v >= 1.0 )
		return vec4( 1., 1., 1., 1. );
	float vuf;
	float af = modf( v * PackFactors.a, vuf );
	float bf = modf( vuf * ShiftRight8, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec4( vuf * Inv255, gf * PackUpscale, bf * PackUpscale, af );
}
vec3 packDepthToRGB( const in float v ) {
	if( v <= 0.0 )
		return vec3( 0., 0., 0. );
	if( v >= 1.0 )
		return vec3( 1., 1., 1. );
	float vuf;
	float bf = modf( v * PackFactors.b, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec3( vuf * Inv255, gf * PackUpscale, bf );
}
vec2 packDepthToRG( const in float v ) {
	if( v <= 0.0 )
		return vec2( 0., 0. );
	if( v >= 1.0 )
		return vec2( 1., 1. );
	float vuf;
	float gf = modf( v * 256., vuf );
	return vec2( vuf * Inv255, gf );
}
float unpackRGBAToDepth( const in vec4 v ) {
	return dot( v, UnpackFactors4 );
}
float unpackRGBToDepth( const in vec3 v ) {
	return dot( v, UnpackFactors3 );
}
float unpackRGToDepth( const in vec2 v ) {
	return v.r * UnpackFactors2.r + v.g * UnpackFactors2.g;
}
vec4 pack2HalfToRGBA( const in vec2 v ) {
	vec4 r = vec4( v.x, fract( v.x * 255.0 ), v.y, fract( v.y * 255.0 ) );
	return vec4( r.x - r.y / 255.0, r.y, r.z - r.w / 255.0, r.w );
}
vec2 unpackRGBATo2Half( const in vec4 v ) {
	return vec2( v.x + ( v.y / 255.0 ), v.z + ( v.w / 255.0 ) );
}
float viewZToOrthographicDepth( const in float viewZ, const in float near, const in float far ) {
	return ( viewZ + near ) / ( near - far );
}
float orthographicDepthToViewZ( const in float depth, const in float near, const in float far ) {
	#ifdef USE_REVERSED_DEPTH_BUFFER
	
		return depth * ( far - near ) - far;
	#else
		return depth * ( near - far ) - near;
	#endif
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	
	#ifdef USE_REVERSED_DEPTH_BUFFER
		return ( near * far ) / ( ( near - far ) * depth - near );
	#else
		return ( near * far ) / ( ( far - near ) * depth - far );
	#endif
}`,Gv=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,Hv=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,Vv=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,Wv=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,Xv=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,qv=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,Yv=`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		#define SUN_LIGHT_CASCADES 2
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#else
			uniform sampler2D sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#endif
		uniform mat4 sunShadowMatrix[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		uniform vec4 sunShadowCascade[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
		struct SunLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SunLightShadow sunLightShadows[ NUM_SUN_LIGHT_SHADOWS ];
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#else
			uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#endif
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#else
			uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#endif
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform samplerCubeShadow pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#elif defined( SHADOWMAP_TYPE_BASIC )
			uniform samplerCube pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#endif
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float interleavedGradientNoise( vec2 position ) {
			return fract( 52.9829189 * fract( dot( position, vec2( 0.06711056, 0.00583715 ) ) ) );
		}
		vec2 vogelDiskSample( int sampleIndex, int samplesCount, float phi ) {
			const float goldenAngle = 2.399963229728653;
			float r = sqrt( ( float( sampleIndex ) + 0.5 ) / float( samplesCount ) );
			float theta = float( sampleIndex ) * goldenAngle + phi;
			return vec2( cos( theta ), sin( theta ) ) * r;
		}
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float getShadow( sampler2DShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
				vec2 radius = shadowRadius * texelSize;
				float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
				shadow = (
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 0, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 1, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 2, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 3, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 4, 5, phi ) * radius, shadowCoord.z ) )
				) * 0.2;
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#elif defined( SHADOWMAP_TYPE_VSM )
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 distribution = textureLod( shadowMap, shadowCoord.xy, 0.0 ).rg;
				float mean = distribution.x;
				float variance = distribution.y * distribution.y;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					float hard_shadow = step( mean, shadowCoord.z );
				#else
					float hard_shadow = step( shadowCoord.z, mean );
				#endif
				
				if ( hard_shadow == 1.0 ) {
					shadow = 1.0;
				} else {
					variance = max( variance, 0.0000001 );
					float d = shadowCoord.z - mean;
					float p_max = variance / ( variance + d * d );
					p_max = clamp( ( p_max - 0.3 ) / 0.65, 0.0, 1.0 );
					shadow = max( hard_shadow, p_max );
				}
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#else
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				float depth = textureLod( shadowMap, shadowCoord.xy, 0.0 ).r;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					shadow = step( depth, shadowCoord.z );
				#else
					shadow = step( shadowCoord.z, depth );
				#endif
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#endif
	#if NUM_SUN_LIGHT_SHADOWS > 0
		float getSunShadow(
			#if defined( SHADOWMAP_TYPE_PCF )
				sampler2DShadow shadowMap,
			#else
				sampler2D shadowMap,
			#endif
			SunLightShadow sunLightShadow,
			int shadowIndex
		) {
			vec4 shadowWorldPosition = vec4( vSunShadowWorldPosition.xyz + vSunShadowWorldNormal * sunLightShadow.shadowNormalBias, 1.0 );
			float viewDepth = vSunShadowWorldPosition.w;
			int cascadeOffset = shadowIndex * SUN_LIGHT_CASCADES;
			float shadow = 1.0;
			for ( int i = SUN_LIGHT_CASCADES - 1; i >= 0; i -- ) {
				vec4 cascade = sunShadowCascade[ cascadeOffset + i ];
				if ( viewDepth >= cascade.x && viewDepth < cascade.y ) {
					float cascadeShadow = getShadow(
						shadowMap,
						sunLightShadow.shadowMapSize,
						sunLightShadow.shadowIntensity,
						sunLightShadow.shadowBias,
						sunLightShadow.shadowRadius,
						sunShadowMatrix[ cascadeOffset + i ] * shadowWorldPosition
					);
					shadow = mix( cascadeShadow, shadow, smoothstep( cascade.z, cascade.y, viewDepth ) );
				}
			}
			return shadow;
		}
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
	#if defined( SHADOWMAP_TYPE_PCF )
	float getPointShadow( samplerCubeShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 bd3D = normalize( lightToPosition );
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float lightDistance = length( lightToPosition );
			float depthRange = shadowCameraFar - shadowCameraNear;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				float depthA = - shadowCameraNear / depthRange - shadowBias;
				float depthB = shadowCameraNear * shadowCameraFar / ( depthRange * lightDistance );
			#else
				float depthA = shadowCameraFar / depthRange + shadowBias;
				float depthB = - shadowCameraNear * shadowCameraFar / ( depthRange * lightDistance );
			#endif
			float texelSize = shadowRadius / shadowMapSize.x;
			vec3 absDir = abs( bd3D );
			vec3 tangent = absDir.x > absDir.z ? vec3( 0.0, 1.0, 0.0 ) : vec3( 1.0, 0.0, 0.0 );
			tangent = normalize( cross( bd3D, tangent ) );
			vec3 bitangent = cross( bd3D, tangent );
			float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
			shadow = 0.0;
			for ( int i = 0; i < 5; i ++ ) {
				vec2 offset = vogelDiskSample( i, 5, phi );
				vec3 direction = bd3D + ( tangent * offset.x + bitangent * offset.y ) * texelSize;
				vec3 absDirection = abs( direction );
				float dp = depthA + depthB / max( max( absDirection.x, absDirection.y ), absDirection.z );
				shadow += texture( shadowMap, vec4( direction, dp ) );
			}
			shadow *= 0.2;
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#elif defined( SHADOWMAP_TYPE_BASIC )
	float getPointShadow( samplerCube shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float dp = ( shadowCameraFar * ( viewSpaceZ - shadowCameraNear ) ) / ( viewSpaceZ * ( shadowCameraFar - shadowCameraNear ) );
			dp += shadowBias;
			vec3 bd3D = normalize( lightToPosition );
			float depth = textureLod( shadowMap, bd3D, 0.0 ).r;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				depth = 1.0 - depth;
			#endif
			shadow = step( dp, depth );
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#endif
	#endif
#endif`,$v=`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform mat4 pointShadowMatrix[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
#endif`,Zv=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_SUN_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	#ifdef HAS_NORMAL
		vec3 shadowWorldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
	#else
		vec3 shadowWorldNormal = vec3( 0.0 );
	#endif
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
	#if NUM_SUN_LIGHT_SHADOWS > 0
		vSunShadowWorldPosition = vec4( worldPosition.xyz, - mvPosition.z );
		vSunShadowWorldNormal = shadowWorldNormal;
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias, 0 );
			vDirectionalShadowCoord[ i ] = directionalShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * pointLightShadows[ i ].shadowNormalBias, 0 );
			vPointShadowCoord[ i ] = pointShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
#endif
#if NUM_SPOT_LIGHT_COORDS > 0
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_COORDS; i ++ ) {
		shadowWorldPosition = worldPosition;
		#if ( defined( USE_SHADOWMAP ) && UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
			shadowWorldPosition.xyz += shadowWorldNormal * spotLightShadows[ i ].shadowNormalBias;
		#endif
		vSpotLightCoord[ i ] = spotLightMatrix[ i ] * shadowWorldPosition;
	}
	#pragma unroll_loop_end
#endif`,Kv=`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHT_SHADOWS; i ++ ) {
		sunLight = sunLightShadows[ i ];
		shadow *= receiveShadow ? getSunShadow( sunShadowMap[ i ], sunLight, UNROLLED_LOOP_INDEX ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
		directionalLight = directionalLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowIntensity, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_SHADOWS; i ++ ) {
		spotLight = spotLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( spotShadowMap[ i ], spotLight.shadowMapSize, spotLight.shadowIntensity, spotLight.shadowBias, spotLight.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0 && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
	PointLightShadow pointLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
		pointLight = pointLightShadows[ i ];
		shadow *= receiveShadow ? getPointShadow( pointShadowMap[ i ], pointLight.shadowMapSize, pointLight.shadowIntensity, pointLight.shadowBias, pointLight.shadowRadius, vPointShadowCoord[ i ], pointLight.shadowCameraNear, pointLight.shadowCameraFar ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#endif
	return shadow;
}`,Jv=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,Qv=`#ifdef USE_SKINNING
	uniform mat4 bindMatrix;
	uniform mat4 bindMatrixInverse;
	uniform highp sampler2D boneTexture;
	mat4 getBoneMatrix( const in float i ) {
		int size = textureSize( boneTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( boneTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( boneTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( boneTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( boneTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
#endif`,jv=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,tS=`#ifdef USE_SKINNING
	mat4 skinMatrix = mat4( 0.0 );
	skinMatrix += skinWeight.x * boneMatX;
	skinMatrix += skinWeight.y * boneMatY;
	skinMatrix += skinWeight.z * boneMatZ;
	skinMatrix += skinWeight.w * boneMatW;
	skinMatrix = bindMatrixInverse * skinMatrix * bindMatrix;
	objectNormal = vec4( skinMatrix * vec4( objectNormal, 0.0 ) ).xyz;
	#ifdef USE_TANGENT
		objectTangent = vec4( skinMatrix * vec4( objectTangent, 0.0 ) ).xyz;
	#endif
#endif`,eS=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,nS=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,iS=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,sS=`#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
uniform float toneMappingExposure;
vec3 LinearToneMapping( vec3 color ) {
	return saturate( toneMappingExposure * color );
}
vec3 ReinhardToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	return saturate( color / ( vec3( 1.0 ) + color ) );
}
vec3 CineonToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	color = max( vec3( 0.0 ), color - 0.004 );
	return pow( ( color * ( 6.2 * color + 0.5 ) ) / ( color * ( 6.2 * color + 1.7 ) + 0.06 ), vec3( 2.2 ) );
}
vec3 RRTAndODTFit( vec3 v ) {
	vec3 a = v * ( v + 0.0245786 ) - 0.000090537;
	vec3 b = v * ( 0.983729 * v + 0.4329510 ) + 0.238081;
	return a / b;
}
vec3 ACESFilmicToneMapping( vec3 color ) {
	const mat3 ACESInputMat = mat3(
		vec3( 0.59719, 0.07600, 0.02840 ),		vec3( 0.35458, 0.90834, 0.13383 ),
		vec3( 0.04823, 0.01566, 0.83777 )
	);
	const mat3 ACESOutputMat = mat3(
		vec3(  1.60475, -0.10208, -0.00327 ),		vec3( -0.53108,  1.10813, -0.07276 ),
		vec3( -0.07367, -0.00605,  1.07602 )
	);
	color *= toneMappingExposure / 0.6;
	color = ACESInputMat * color;
	color = RRTAndODTFit( color );
	color = ACESOutputMat * color;
	return saturate( color );
}
const mat3 LINEAR_REC2020_TO_LINEAR_SRGB = mat3(
	vec3( 1.6605, - 0.1246, - 0.0182 ),
	vec3( - 0.5876, 1.1329, - 0.1006 ),
	vec3( - 0.0728, - 0.0083, 1.1187 )
);
const mat3 LINEAR_SRGB_TO_LINEAR_REC2020 = mat3(
	vec3( 0.6274, 0.0691, 0.0164 ),
	vec3( 0.3293, 0.9195, 0.0880 ),
	vec3( 0.0433, 0.0113, 0.8956 )
);
vec3 agxDefaultContrastApprox( vec3 x ) {
	vec3 x2 = x * x;
	vec3 x4 = x2 * x2;
	return + 15.5 * x4 * x2
		- 40.14 * x4 * x
		+ 31.96 * x4
		- 6.868 * x2 * x
		+ 0.4298 * x2
		+ 0.1191 * x
		- 0.00232;
}
vec3 AgXToneMapping( vec3 color ) {
	const mat3 AgXInsetMatrix = mat3(
		vec3( 0.856627153315983, 0.137318972929847, 0.11189821299995 ),
		vec3( 0.0951212405381588, 0.761241990602591, 0.0767994186031903 ),
		vec3( 0.0482516061458583, 0.101439036467562, 0.811302368396859 )
	);
	const mat3 AgXOutsetMatrix = mat3(
		vec3( 1.1271005818144368, - 0.1413297634984383, - 0.14132976349843826 ),
		vec3( - 0.11060664309660323, 1.157823702216272, - 0.11060664309660294 ),
		vec3( - 0.016493938717834573, - 0.016493938717834257, 1.2519364065950405 )
	);
	const float AgxMinEv = - 12.47393;	const float AgxMaxEv = 4.026069;
	color *= toneMappingExposure;
	color = LINEAR_SRGB_TO_LINEAR_REC2020 * color;
	color = AgXInsetMatrix * color;
	color = max( color, 1e-10 );	color = log2( color );
	color = ( color - AgxMinEv ) / ( AgxMaxEv - AgxMinEv );
	color = clamp( color, 0.0, 1.0 );
	color = agxDefaultContrastApprox( color );
	color = AgXOutsetMatrix * color;
	color = pow( max( vec3( 0.0 ), color ), vec3( 2.2 ) );
	color = LINEAR_REC2020_TO_LINEAR_SRGB * color;
	color = clamp( color, 0.0, 1.0 );
	return color;
}
vec3 NeutralToneMapping( vec3 color ) {
	const float StartCompression = 0.8 - 0.04;
	const float Desaturation = 0.15;
	color *= toneMappingExposure;
	float x = min( color.r, min( color.g, color.b ) );
	float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;
	color -= offset;
	float peak = max( color.r, max( color.g, color.b ) );
	if ( peak < StartCompression ) return color;
	float d = 1. - StartCompression;
	float newPeak = 1. - d * d / ( peak + d - StartCompression );
	color *= newPeak / peak;
	float g = 1. - 1. / ( Desaturation * ( peak - newPeak ) + 1. );
	return mix( color, vec3( newPeak ), g );
}
vec3 CustomToneMapping( vec3 color ) { return color; }`,aS=`#ifdef USE_TRANSMISSION
	material.transmission = transmission;
	material.transmissionAlpha = 1.0;
	material.thickness = thickness;
	material.attenuationDistance = attenuationDistance;
	material.attenuationColor = attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		material.transmission *= texture2D( transmissionMap, vTransmissionMapUv ).r;
	#endif
	#ifdef USE_THICKNESSMAP
		material.thickness *= texture2D( thicknessMap, vThicknessMapUv ).g;
	#endif
	vec3 pos = vWorldPosition;
	vec3 v = normalize( cameraPosition - pos );
	vec3 n = transformNormalByInverseViewMatrix( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseContribution, material.specularColorBlended, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,rS=`#ifdef USE_TRANSMISSION
	uniform float transmission;
	uniform float thickness;
	uniform float attenuationDistance;
	uniform vec3 attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		uniform sampler2D transmissionMap;
	#endif
	#ifdef USE_THICKNESSMAP
		uniform sampler2D thicknessMap;
	#endif
	uniform vec2 transmissionSamplerSize;
	uniform sampler2D transmissionSamplerMap;
	uniform mat4 modelMatrix;
	uniform mat4 projectionMatrix;
	varying vec3 vWorldPosition;
	float w0( float a ) {
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - a + 3.0 ) - 3.0 ) + 1.0 );
	}
	float w1( float a ) {
		return ( 1.0 / 6.0 ) * ( a *  a * ( 3.0 * a - 6.0 ) + 4.0 );
	}
	float w2( float a ){
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - 3.0 * a + 3.0 ) + 3.0 ) + 1.0 );
	}
	float w3( float a ) {
		return ( 1.0 / 6.0 ) * ( a * a * a );
	}
	float g0( float a ) {
		return w0( a ) + w1( a );
	}
	float g1( float a ) {
		return w2( a ) + w3( a );
	}
	float h0( float a ) {
		return - 1.0 + w1( a ) / ( w0( a ) + w1( a ) );
	}
	float h1( float a ) {
		return 1.0 + w3( a ) / ( w2( a ) + w3( a ) );
	}
	vec4 bicubic( sampler2D tex, vec2 uv, vec4 texelSize, float lod ) {
		uv = uv * texelSize.zw + 0.5;
		vec2 iuv = floor( uv );
		vec2 fuv = fract( uv );
		float g0x = g0( fuv.x );
		float g1x = g1( fuv.x );
		float h0x = h0( fuv.x );
		float h1x = h1( fuv.x );
		float h0y = h0( fuv.y );
		float h1y = h1( fuv.y );
		vec2 p0 = ( vec2( iuv.x + h0x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p1 = ( vec2( iuv.x + h1x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p2 = ( vec2( iuv.x + h0x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		vec2 p3 = ( vec2( iuv.x + h1x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		return g0( fuv.y ) * ( g0x * textureLod( tex, p0, lod ) + g1x * textureLod( tex, p1, lod ) ) +
			g1( fuv.y ) * ( g0x * textureLod( tex, p2, lod ) + g1x * textureLod( tex, p3, lod ) );
	}
	vec4 textureBicubic( sampler2D sampler, vec2 uv, float lod ) {
		vec2 fLodSize = vec2( textureSize( sampler, int( lod ) ) );
		vec2 cLodSize = vec2( textureSize( sampler, int( lod + 1.0 ) ) );
		vec2 fLodSizeInv = 1.0 / fLodSize;
		vec2 cLodSizeInv = 1.0 / cLodSize;
		vec4 fSample = bicubic( sampler, uv, vec4( fLodSizeInv, fLodSize ), floor( lod ) );
		vec4 cSample = bicubic( sampler, uv, vec4( cLodSizeInv, cLodSize ), ceil( lod ) );
		return mix( fSample, cSample, fract( lod ) );
	}
	vec3 getVolumeTransmissionRay( const in vec3 n, const in vec3 v, const in float thickness, const in float ior, const in mat4 modelMatrix ) {
		vec3 refractionVector = refract( - v, normalize( n ), 1.0 / ior );
		vec3 modelScale;
		modelScale.x = length( vec3( modelMatrix[ 0 ].xyz ) );
		modelScale.y = length( vec3( modelMatrix[ 1 ].xyz ) );
		modelScale.z = length( vec3( modelMatrix[ 2 ].xyz ) );
		return normalize( refractionVector ) * thickness * modelScale;
	}
	float applyIorToRoughness( const in float roughness, const in float ior ) {
		return roughness * clamp( ior * 2.0 - 2.0, 0.0, 1.0 );
	}
	vec4 getTransmissionSample( const in vec2 fragCoord, const in float roughness, const in float ior ) {
		float lod = log2( transmissionSamplerSize.x ) * applyIorToRoughness( roughness, ior );
		return textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );
	}
	vec3 volumeAttenuation( const in float transmissionDistance, const in vec3 attenuationColor, const in float attenuationDistance ) {
		if ( isinf( attenuationDistance ) ) {
			return vec3( 1.0 );
		} else {
			vec3 attenuationCoefficient = -log( attenuationColor ) / attenuationDistance;
			vec3 transmittance = exp( - attenuationCoefficient * transmissionDistance );			return transmittance;
		}
	}
	vec4 getIBLVolumeRefraction( const in vec3 n, const in vec3 v, const in float roughness, const in vec3 diffuseColor,
		const in vec3 specularColor, const in float specularF90, const in vec3 position, const in mat4 modelMatrix,
		const in mat4 viewMatrix, const in mat4 projMatrix, const in float dispersion, const in float ior, const in float thickness,
		const in vec3 attenuationColor, const in float attenuationDistance ) {
		vec4 transmittedLight;
		vec3 transmittance;
		#ifdef USE_DISPERSION
			float halfSpread = ( ior - 1.0 ) * 0.025 * dispersion;
			vec3 iors = vec3( ior - halfSpread, ior, ior + halfSpread );
			for ( int i = 0; i < 3; i ++ ) {
				vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, iors[ i ], modelMatrix );
				vec3 refractedRayExit = position + transmissionRay;
				vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
				vec2 refractionCoords = ndcPos.xy / ndcPos.w;
				refractionCoords += 1.0;
				refractionCoords /= 2.0;
				vec4 transmissionSample = getTransmissionSample( refractionCoords, roughness, iors[ i ] );
				transmittedLight[ i ] = transmissionSample[ i ];
				transmittedLight.a += transmissionSample.a;
				transmittance[ i ] = diffuseColor[ i ] * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance )[ i ];
			}
			transmittedLight.a /= 3.0;
		#else
			vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );
			vec3 refractedRayExit = position + transmissionRay;
			vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
			vec2 refractionCoords = ndcPos.xy / ndcPos.w;
			refractionCoords += 1.0;
			refractionCoords /= 2.0;
			transmittedLight = getTransmissionSample( refractionCoords, roughness, ior );
			transmittance = diffuseColor * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance );
		#endif
		vec3 attenuatedColor = transmittance * transmittedLight.rgb;
		vec3 F = EnvironmentBRDF( n, v, specularColor, specularF90, roughness );
		float transmittanceFactor = ( transmittance.r + transmittance.g + transmittance.b ) / 3.0;
		return vec4( ( 1.0 - F ) * attenuatedColor, 1.0 - ( 1.0 - transmittedLight.a ) * transmittanceFactor );
	}
#endif`,oS=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	varying vec2 vDiffuseRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_SPECULARMAP
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,lS=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	uniform mat3 mapTransform;
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	uniform mat3 alphaMapTransform;
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	uniform mat3 lightMapTransform;
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	uniform mat3 aoMapTransform;
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	uniform mat3 bumpMapTransform;
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	uniform mat3 normalMapTransform;
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_DISPLACEMENTMAP
	uniform mat3 displacementMapTransform;
	varying vec2 vDisplacementMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	uniform mat3 emissiveMapTransform;
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	uniform mat3 metalnessMapTransform;
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	uniform mat3 roughnessMapTransform;
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	uniform mat3 diffuseRoughnessMapTransform;
	varying vec2 vDiffuseRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	uniform mat3 anisotropyMapTransform;
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	uniform mat3 clearcoatMapTransform;
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform mat3 clearcoatNormalMapTransform;
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform mat3 clearcoatRoughnessMapTransform;
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	uniform mat3 sheenColorMapTransform;
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	uniform mat3 sheenRoughnessMapTransform;
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	uniform mat3 iridescenceMapTransform;
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform mat3 iridescenceThicknessMapTransform;
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SPECULARMAP
	uniform mat3 specularMapTransform;
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	uniform mat3 specularColorMapTransform;
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	uniform mat3 specularIntensityMapTransform;
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,cS=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	vUv = vec3( uv, 1 ).xy;
#endif
#ifdef USE_MAP
	vMapUv = ( mapTransform * vec3( MAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ALPHAMAP
	vAlphaMapUv = ( alphaMapTransform * vec3( ALPHAMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_LIGHTMAP
	vLightMapUv = ( lightMapTransform * vec3( LIGHTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_AOMAP
	vAoMapUv = ( aoMapTransform * vec3( AOMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_BUMPMAP
	vBumpMapUv = ( bumpMapTransform * vec3( BUMPMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_NORMALMAP
	vNormalMapUv = ( normalMapTransform * vec3( NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DISPLACEMENTMAP
	vDisplacementMapUv = ( displacementMapTransform * vec3( DISPLACEMENTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_EMISSIVEMAP
	vEmissiveMapUv = ( emissiveMapTransform * vec3( EMISSIVEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_METALNESSMAP
	vMetalnessMapUv = ( metalnessMapTransform * vec3( METALNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ROUGHNESSMAP
	vRoughnessMapUv = ( roughnessMapTransform * vec3( ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	vDiffuseRoughnessMapUv = ( diffuseRoughnessMapTransform * vec3( DIFFUSE_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ANISOTROPYMAP
	vAnisotropyMapUv = ( anisotropyMapTransform * vec3( ANISOTROPYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOATMAP
	vClearcoatMapUv = ( clearcoatMapTransform * vec3( CLEARCOATMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	vClearcoatNormalMapUv = ( clearcoatNormalMapTransform * vec3( CLEARCOAT_NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	vClearcoatRoughnessMapUv = ( clearcoatRoughnessMapTransform * vec3( CLEARCOAT_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCEMAP
	vIridescenceMapUv = ( iridescenceMapTransform * vec3( IRIDESCENCEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	vIridescenceThicknessMapUv = ( iridescenceThicknessMapTransform * vec3( IRIDESCENCE_THICKNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_COLORMAP
	vSheenColorMapUv = ( sheenColorMapTransform * vec3( SHEEN_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	vSheenRoughnessMapUv = ( sheenRoughnessMapTransform * vec3( SHEEN_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULARMAP
	vSpecularMapUv = ( specularMapTransform * vec3( SPECULARMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_COLORMAP
	vSpecularColorMapUv = ( specularColorMapTransform * vec3( SPECULAR_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	vSpecularIntensityMapUv = ( specularIntensityMapTransform * vec3( SPECULAR_INTENSITYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_TRANSMISSIONMAP
	vTransmissionMapUv = ( transmissionMapTransform * vec3( TRANSMISSIONMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_THICKNESSMAP
	vThicknessMapUv = ( thicknessMapTransform * vec3( THICKNESSMAP_UV, 1 ) ).xy;
#endif`,hS=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`;const dS=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,uS=`uniform sampler2D t2D;
uniform float backgroundIntensity;
varying vec2 vUv;
void main() {
	vec4 texColor = texture2D( t2D, vUv );
	#ifdef DECODE_VIDEO_TEXTURE
		texColor = vec4( mix( pow( texColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), texColor.rgb * 0.0773993808, vec3( lessThanEqual( texColor.rgb, vec3( 0.04045 ) ) ) ), texColor.w );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,fS=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,pS=`uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <envmap_common_pars_fragment>
#ifndef ENVMAP_TYPE_PMREM
vec3 cubeDirection( int axis, float side, vec2 uv ) {
	vec3 d = vec3( 2.0 * uv - 1.0, side );
	return axis == 0 ? d.zxy : axis == 1 ? d.yzx : d;
}
vec4 sampleBlurred( vec3 direction ) {
	vec3 a = abs( direction );
	int axis = a.x > a.z && a.x > a.y ? 0 : a.z > a.y ? 2 : 1;
	vec3 d = direction / max( max( a.x, a.y ), a.z );
	float side = d[ axis ];
	vec2 uv = 0.5 * ( axis == 0 ? d.yz : axis == 1 ? d.zx : d.xy ) + 0.5;
	float size = float( textureSize( envMap, 0 ).x );
	vec2 p = uv * size - 0.5;
	vec2 i = floor( p );
	vec2 f = p - i;
	vec2 s1 = ( 1.0 + f * ( 3.0 + f * ( 3.0 - 2.0 * f ) ) ) / 6.0;
	vec2 s0 = 1.0 - s1;
	vec2 q = 1.0 - f;
	vec2 t0 = ( i + 0.5 - q * q * q / ( 6.0 * s0 ) ) / size;
	vec2 t1 = ( i + 1.5 + f * f * f / ( 6.0 * s1 ) ) / size;
	return mix(
		mix( textureCube( envMap, cubeDirection( axis, side, t0 ) ), textureCube( envMap, cubeDirection( axis, side, vec2( t1.x, t0.y ) ) ), s1.x ),
		mix( textureCube( envMap, cubeDirection( axis, side, vec2( t0.x, t1.y ) ) ), textureCube( envMap, cubeDirection( axis, side, t1 ) ), s1.x ),
		s1.y
	);
}
#endif
void main() {
	#ifdef ENVMAP_TYPE_PMREM
		vec4 texColor = textureLod( envMap, backgroundRotation * vWorldDirection, roughnessToMip( backgroundBlurriness ) );
	#else
		vec3 direction = backgroundRotation * vWorldDirection;
		vec4 texColor;
		if ( backgroundBlurriness > 0.0 ) {
			texColor = sampleBlurred( direction );
		} else {
			texColor = textureCube( envMap, direction );
		}
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,mS=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,gS=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,vS=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
varying vec2 vHighPrecisionZW;
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vHighPrecisionZW = gl_Position.zw;
}`,SS=`#if DEPTH_PACKING == 3200
	uniform float opacity;
#endif
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
varying vec2 vHighPrecisionZW;
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#if DEPTH_PACKING == 3200
		diffuseColor.a = opacity;
	#endif
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <logdepthbuf_fragment>
	#ifdef USE_REVERSED_DEPTH_BUFFER
		float fragCoordZ = vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ];
	#else
		float fragCoordZ = 0.5 * vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ] + 0.5;
	#endif
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#elif DEPTH_PACKING == 3202
		gl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );
	#elif DEPTH_PACKING == 3203
		gl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );
	#endif
}`,xS=`#define DISTANCE
varying vec3 vWorldPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <worldpos_vertex>
	#include <clipping_planes_vertex>
	vWorldPosition = worldPosition.xyz;
}`,_S=`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = vec4( dist, 0.0, 0.0, 1.0 );
}`,yS=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,MS=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,bS=`uniform float scale;
attribute float lineDistance;
varying float vLineDistance;
#include <common>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	vLineDistance = scale * lineDistance;
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,ES=`uniform vec3 diffuse;
uniform float opacity;
uniform float dashSize;
uniform float totalSize;
varying float vLineDistance;
#include <common>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	if ( mod( vLineDistance, totalSize ) > dashSize ) {
		discard;
	}
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,wS=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinbase_vertex>
		#include <skinnormal_vertex>
		#include <defaultnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <fog_vertex>
}`,TS=`uniform vec3 diffuse;
uniform float opacity;
#ifndef FLAT_SHADED
	varying vec3 vNormal;
#endif
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		reflectedLight.indirectDiffuse += lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI;
	#else
		reflectedLight.indirectDiffuse += vec3( 1.0 );
	#endif
	#include <aomap_fragment>
	reflectedLight.indirectDiffuse *= diffuseColor.rgb;
	vec3 outgoingLight = reflectedLight.indirectDiffuse;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,RS=`#define LAMBERT
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,AS=`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_lambert_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_lambert_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,CS=`#define MATCAP
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <displacementmap_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
	vViewPosition = - mvPosition.xyz;
}`,PS=`#define MATCAP
uniform vec3 diffuse;
uniform float opacity;
uniform sampler2D matcap;
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	vec3 viewDir = normalize( vViewPosition );
	vec3 x = normalize( vec3( viewDir.z, 0.0, - viewDir.x ) );
	vec3 y = cross( viewDir, x );
	vec2 uv = vec2( dot( x, normal ), dot( y, normal ) ) * 0.495 + 0.5;
	#ifdef USE_MATCAP
		vec4 matcapColor = texture2D( matcap, uv );
	#else
		vec4 matcapColor = vec4( vec3( mix( 0.2, 0.8, uv.y ) ), 1.0 );
	#endif
	vec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,DS=`#define NORMAL
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	vViewPosition = - mvPosition.xyz;
#endif
}`,LS=`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <uv_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 0.0, 0.0, 0.0, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	gl_FragColor = vec4( normalize( normal ) * 0.5 + 0.5, diffuseColor.a );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,NS=`#define PHONG
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,IS=`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_phong_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_phong_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,OS=`#define STANDARD
varying vec3 vViewPosition;
#ifdef USE_TRANSMISSION
	varying vec3 vWorldPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
#ifdef USE_TRANSMISSION
	vWorldPosition = worldPosition.xyz;
#endif
}`,US=`#define STANDARD
#ifdef PHYSICAL
	#define IOR
	#define USE_SPECULAR
#endif
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float roughness;
uniform float metalness;
uniform float opacity;
#ifdef IOR
	uniform float ior;
#endif
#ifdef USE_SPECULAR
	uniform float specularIntensity;
	uniform vec3 specularColor;
	#ifdef USE_SPECULAR_COLORMAP
		uniform sampler2D specularColorMap;
	#endif
	#ifdef USE_SPECULAR_INTENSITYMAP
		uniform sampler2D specularIntensityMap;
	#endif
#endif
#ifdef USE_CLEARCOAT
	uniform float clearcoat;
	uniform float clearcoatRoughness;
#endif
#ifdef USE_DIFFUSE_ROUGHNESS
	uniform float diffuseRoughness;
	#ifdef USE_DIFFUSE_ROUGHNESSMAP
		uniform sampler2D diffuseRoughnessMap;
	#endif
#endif
#ifdef USE_DISPERSION
	uniform float dispersion;
#endif
#ifdef USE_RETROREFLECTION
	uniform float retroreflectivity;
#endif
#ifdef USE_IRIDESCENCE
	uniform float iridescence;
	uniform float iridescenceIOR;
	uniform float iridescenceThicknessMinimum;
	uniform float iridescenceThicknessMaximum;
#endif
#ifdef USE_SHEEN
	uniform vec3 sheenColor;
	uniform float sheenRoughness;
	#ifdef USE_SHEEN_COLORMAP
		uniform sampler2D sheenColorMap;
	#endif
	#ifdef USE_SHEEN_ROUGHNESSMAP
		uniform sampler2D sheenRoughnessMap;
	#endif
#endif
#ifdef USE_ANISOTROPY
	uniform vec2 anisotropyVector;
	#ifdef USE_ANISOTROPYMAP
		uniform sampler2D anisotropyMap;
	#endif
#endif
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <iridescence_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_physical_pars_fragment>
#include <transmission_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <clearcoat_pars_fragment>
#include <iridescence_pars_fragment>
#include <roughnessmap_pars_fragment>
#include <metalnessmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <roughnessmap_fragment>
	#include <metalnessmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <clearcoat_normal_fragment_begin>
	#include <clearcoat_normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_physical_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
	vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;
	#include <transmission_fragment>
	vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;
	#ifdef USE_SHEEN
 
		outgoingLight = outgoingLight + sheenSpecularDirect + sheenSpecularIndirect;
 
 	#endif
	#ifdef USE_CLEARCOAT
		float dotNVcc = saturate( dot( geometryClearcoatNormal, geometryViewDir ) );
		vec3 Fcc = F_Schlick( material.clearcoatF0, material.clearcoatF90, dotNVcc );
		outgoingLight = outgoingLight * ( 1.0 - material.clearcoat * Fcc ) + ( clearcoatSpecularDirect + clearcoatSpecularIndirect ) * material.clearcoat;
	#endif
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,FS=`#define TOON
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,BS=`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <gradientmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_toon_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_toon_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,kS=`uniform float size;
uniform float scale;
#include <common>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
#ifdef USE_POINTS_UV
	varying vec2 vUv;
	uniform mat3 uvTransform;
#endif
void main() {
	#ifdef USE_POINTS_UV
		vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	#endif
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	gl_PointSize = size;
	#ifdef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) gl_PointSize *= ( scale / - mvPosition.z );
	#endif
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <fog_vertex>
}`,zS=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <color_pars_fragment>
#include <map_particle_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_particle_fragment>
	#include <color_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,GS=`#include <common>
#include <batching_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <shadowmap_pars_vertex>
void main() {
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,HS=`uniform vec3 color;
uniform float opacity;
#include <common>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <logdepthbuf_pars_fragment>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
void main() {
	#include <logdepthbuf_fragment>
	gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,VS=`uniform float rotation;
uniform vec2 center;
#include <common>
#include <uv_pars_vertex>
#include <fog_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	vec4 mvPosition = modelViewMatrix[ 3 ];
	vec2 scale = vec2( length( modelMatrix[ 0 ].xyz ), length( modelMatrix[ 1 ].xyz ) );
	#ifndef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) scale *= - mvPosition.z;
	#endif
	vec2 alignedPosition = ( position.xy - ( center - vec2( 0.5 ) ) ) * scale;
	vec2 rotatedPosition;
	rotatedPosition.x = cos( rotation ) * alignedPosition.x - sin( rotation ) * alignedPosition.y;
	rotatedPosition.y = sin( rotation ) * alignedPosition.x + cos( rotation ) * alignedPosition.y;
	mvPosition.xy += rotatedPosition;
	gl_Position = projectionMatrix * mvPosition;
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,WS=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,fe={alphahash_fragment:ug,alphahash_pars_fragment:fg,alphamap_fragment:pg,alphamap_pars_fragment:mg,alphatest_fragment:gg,alphatest_pars_fragment:vg,aomap_fragment:Sg,aomap_pars_fragment:xg,batching_pars_vertex:_g,batching_vertex:yg,begin_vertex:Mg,beginnormal_vertex:bg,bsdfs:Eg,iridescence_fragment:wg,bumpmap_pars_fragment:Tg,clipping_planes_fragment:Rg,clipping_planes_pars_fragment:Ag,clipping_planes_pars_vertex:Cg,clipping_planes_vertex:Pg,color_fragment:Dg,color_pars_fragment:Lg,color_pars_vertex:Ng,color_vertex:Ig,common:Og,defaultnormal_vertex:Ug,displacementmap_pars_vertex:Fg,displacementmap_vertex:Bg,emissivemap_fragment:kg,emissivemap_pars_fragment:zg,colorspace_fragment:Gg,colorspace_pars_fragment:Hg,envmap_fragment:Vg,envmap_common_pars_fragment:Wg,envmap_pars_fragment:Xg,envmap_pars_vertex:qg,envmap_physical_pars_fragment:iv,envmap_vertex:Yg,fog_vertex:$g,fog_pars_vertex:Zg,fog_fragment:Kg,fog_pars_fragment:Jg,gradientmap_pars_fragment:Qg,lightmap_pars_fragment:jg,lights_lambert_fragment:tv,lights_lambert_pars_fragment:ev,lights_pars_begin:nv,lights_toon_fragment:sv,lights_toon_pars_fragment:av,lights_phong_fragment:rv,lights_phong_pars_fragment:ov,lights_physical_fragment:lv,lights_physical_pars_fragment:cv,lights_fragment_begin:hv,lights_fragment_maps:dv,lights_fragment_end:uv,lightprobes_pars_fragment:fv,logdepthbuf_fragment:pv,logdepthbuf_pars_fragment:mv,logdepthbuf_pars_vertex:gv,logdepthbuf_vertex:vv,map_fragment:Sv,map_pars_fragment:xv,map_particle_fragment:_v,map_particle_pars_fragment:yv,metalnessmap_fragment:Mv,metalnessmap_pars_fragment:bv,morphinstance_vertex:Ev,morphcolor_vertex:wv,morphnormal_vertex:Tv,morphtarget_pars_vertex:Rv,morphtarget_vertex:Av,normal_fragment_begin:Cv,normal_fragment_maps:Pv,normal_pars_fragment:Dv,normal_pars_vertex:Lv,normal_vertex:Nv,normalmap_pars_fragment:Iv,clearcoat_normal_fragment_begin:Ov,clearcoat_normal_fragment_maps:Uv,clearcoat_pars_fragment:Fv,iridescence_pars_fragment:Bv,opaque_fragment:kv,packing:zv,premultiplied_alpha_fragment:Gv,project_vertex:Hv,dithering_fragment:Vv,dithering_pars_fragment:Wv,roughnessmap_fragment:Xv,roughnessmap_pars_fragment:qv,shadowmap_pars_fragment:Yv,shadowmap_pars_vertex:$v,shadowmap_vertex:Zv,shadowmask_pars_fragment:Kv,skinbase_vertex:Jv,skinning_pars_vertex:Qv,skinning_vertex:jv,skinnormal_vertex:tS,specularmap_fragment:eS,specularmap_pars_fragment:nS,tonemapping_fragment:iS,tonemapping_pars_fragment:sS,transmission_fragment:aS,transmission_pars_fragment:rS,uv_pars_fragment:oS,uv_pars_vertex:lS,uv_vertex:cS,worldpos_vertex:hS,background_vert:dS,background_frag:uS,backgroundCube_vert:fS,backgroundCube_frag:pS,cube_vert:mS,cube_frag:gS,depth_vert:vS,depth_frag:SS,distance_vert:xS,distance_frag:_S,equirect_vert:yS,equirect_frag:MS,linedashed_vert:bS,linedashed_frag:ES,meshbasic_vert:wS,meshbasic_frag:TS,meshlambert_vert:RS,meshlambert_frag:AS,meshmatcap_vert:CS,meshmatcap_frag:PS,meshnormal_vert:DS,meshnormal_frag:LS,meshphong_vert:NS,meshphong_frag:IS,meshphysical_vert:OS,meshphysical_frag:US,meshtoon_vert:FS,meshtoon_frag:BS,points_vert:kS,points_frag:zS,shadow_vert:GS,shadow_frag:HS,sprite_vert:VS,sprite_frag:WS};class Gh extends si{constructor(t=1,e={}){super(t,t,e),this.isWebGLCubeRenderTarget=!0;const n={width:t,height:t,depth:1},i=[n,n,n,n,n,n];this.texture=new Lf(i),this._setTextureOptions(e),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(t,e){this.texture.type=e.type,this.texture.colorSpace=e.colorSpace,this.texture.generateMipmaps=e.generateMipmaps,this.texture.minFilter=e.minFilter,this.texture.magFilter=e.magFilter;const n={uniforms:{tEquirect:{value:null}},vertexShader:`

				varying vec3 vWorldDirection;

				vec3 transformDirection( in vec3 dir, in mat4 matrix ) {

					return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );

				}

				void main() {

					vWorldDirection = transformDirection( position, modelMatrix );

					#include <begin_vertex>
					#include <project_vertex>

				}
			`,fragmentShader:`

				uniform sampler2D tEquirect;

				varying vec3 vWorldDirection;

				#include <common>

				void main() {

					vec3 direction = normalize( vWorldDirection );

					vec2 sampleUV = equirectUv( direction );

					gl_FragColor = texture2D( tEquirect, sampleUV );

				}
			`},i=new mt(5,5,5),a=new Ti({name:"CubemapFromEquirect",uniforms:_a(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:Gn,blending:pa});a.uniforms.tEquirect.value=e;const r=new J(i,a),l=e.minFilter;return e.minFilter===va&&(e.minFilter=mn),new zh(1,10,this).update(t,r),e.minFilter=l,r.geometry.dispose(),r.material.dispose(),this}clear(t,e=!0,n=!0,i=!0){const a=t.getRenderTarget();for(let r=0;r<6;r++)t.setRenderTarget(this,r),t.clear(e,n,i);t.setRenderTarget(a)}}class Hf{constructor(t,e){this._renderer=t,this._name=e,this._cubeCamera=new zh(1,10,null),this._boxMesh=new J(new mt(5,5,5),null),this._cubemapMaterial=null,this._equirectMaterial=null}fromTexture(t,e){let n;return t.mapping===es||t.mapping===bs?(this._cubemapMaterial===null&&(this._cubemapMaterial=mu(this._name)),n=this._cubemapMaterial,n.uniforms.flipEnvMap.value=t.isRenderTargetTexture===!1?-1:1):(this._equirectMaterial===null&&(this._equirectMaterial=pu(this._name)),n=this._equirectMaterial),n.uniforms.envMap.value=t,this.render(e,0,n),e}render(t,e,n){const i=this._boxMesh,a=this._cubeCamera;i.material=n,a.renderTarget=t,a.activeMipmapLevel=e;const r=t.width>>e;t.viewport.set(0,0,r,r),a.update(this._renderer,i),t.viewport.set(0,0,t.width,t.height)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=mu(this._name),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=pu(this._name),this._compileMaterial(this._equirectMaterial))}dispose(){this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose(),this._boxMesh.geometry.dispose()}_compileMaterial(t){this._boxMesh.material=t,this._renderer.compile(this._boxMesh,this._cubeCamera.children[0])}}function Qo(s,t,e){return new Gh(s,{minFilter:va,generateMipmaps:t,type:mi,colorSpace:qo,depthBuffer:e})}function ba(s,t,e){return new Ti({name:s,uniforms:t,vertexShader:fe.cube_vert,fragmentShader:e,side:Gn,blending:pa,depthTest:!1,depthWrite:!1})}function pu(s){return ba(s+"EquirectangularToCubemap",{envMap:{value:null}},`

		varying vec3 vWorldDirection;

		uniform sampler2D envMap;

		#include <common>

		void main() {

			// Average four subpixel samples to preserve small, bright features.
			vec3 direction = normalize( vWorldDirection );
			vec3 dx = dFdx( direction ) * 0.25;
			vec3 dy = dFdy( direction ) * 0.25;

			vec3 color = textureLod( envMap, equirectUv( normalize( direction - dx - dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction + dx - dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction - dx + dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction + dx + dy ) ), 0.0 ).rgb;
			gl_FragColor = vec4( color * 0.25, 1.0 );

		}
	`)}function mu(s){return ba(s+"CubemapToCubemap",{envMap:{value:null},flipEnvMap:{value:-1}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float flipEnvMap;

		void main() {

			gl_FragColor = vec4( textureLod( envMap, vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ), 0.0 ).rgb, 1.0 );

		}
	`)}const XS=256,gu=256,qS=512;class YS{constructor(t){this._cubeMapGenerator=new Hf(t,"BackgroundBlur"),this._sourceTarget=null,this._blurMaterial=null}fromTexture(t,e,n=null){const i=e*9-1,a=(i<0?Math.max(i+1,0):Math.pow(2,i))/64,r=Math.min(Math.max(Zo(6/a),16),XS),l=Math.min(2*r,gu),o=2/l,c=2/r,h=Math.max(Math.sqrt(Math.max(a*a-c*c/3-o*o/6,0)),.25*c);n!==null&&n.width!==r&&(n.dispose(),n=null),n===null&&(n=Qo(r,!1,!1),n.texture.minFilter=mn);const d=this._getSourceTarget(t);this._blurMaterial===null&&(this._blurMaterial=$S());const f=this._blurMaterial.uniforms;return f.envMap.value=d.texture,f.falloff.value=-.5/(h*h),f.level.value=Math.log2(d.width/l),f.sourceSize.value=l,f.radius.value=r>16?Math.ceil(4*h/o):0,this._cubeMapGenerator.render(n,0,this._blurMaterial),n}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._cubeMapGenerator.dispose()}_getSourceTarget(t){const e=t.image,i=t.mapping===es||t.mapping===bs?e[0].width||e[0].image.width:e.width/8,a=Math.min(Math.max(Zo(i),gu),qS);return this._sourceTarget!==null&&this._sourceTarget.width!==a&&(this._sourceTarget.dispose(),this._sourceTarget=null),this._sourceTarget===null&&(this._sourceTarget=Qo(a,!0,!1)),this._cubeMapGenerator.fromTexture(t,this._sourceTarget),this._sourceTarget}}function $S(){return ba("BackgroundBlur",{envMap:{value:null},falloff:{value:0},level:{value:0},sourceSize:{value:0},radius:{value:0}},`

		#include <common>

		uniform samplerCube envMap;
		uniform float falloff;
		uniform float level;
		uniform int sourceSize;
		uniform int radius;

		varying vec3 vWorldDirection;

		// The texels of a cube map get smaller towards the edges of a face.
		// Taps read a coarser level there, so that they do not skip texels.
		vec3 sampleSource( vec3 tap ) {

			vec3 a = abs( tap );

			float m = max( a.x, max( a.y, a.z ) );

			return textureLod( envMap, tap, m < 1.0 ? level - 2.0 * log2( m ) : level ).rgb;

		}

		void main() {

			vec3 direction = normalize( vWorldDirection );
			float spacing = 2.0 / float( sourceSize );
			vec3 color = vec3( 0.0 );
			float weightSum = 0.0;

			if ( radius > 0 ) {

				vec3 up = abs( direction.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
				vec3 tangent = normalize( cross( up, direction ) );
				vec3 bitangent = cross( direction, tangent );

				// Weight tangent-plane taps by angular Gaussian and solid angle.
				// Uniform bounds prevent loop unrolling.
				int radius2 = radius * radius;

				for ( int i = - radius; i <= radius; i ++ ) {

					int jMax = int( sqrt( float( radius2 - i * i ) + 0.5 ) );
					float ox = float( i ) * spacing;
					vec3 row = direction + ox * tangent;

					for ( int j = 0; j <= jMax; j ++ ) {

						float oy = float( j ) * spacing;
						float r2 = ox * ox + oy * oy;
						float theta = atan( sqrt( r2 ) );
						float invR = inversesqrt( 1.0 + r2 );
						float weight = exp( falloff * theta * theta ) * invR * invR * invR;
						vec3 dy = oy * bitangent;

						color += weight * sampleSource( row + dy );
						weightSum += weight;

						// Mirrored taps share Gaussian and solid angle weights.
						if ( j > 0 ) {

							color += weight * sampleSource( row - dy );
							weightSum += weight;

						}

					}

				}

			} else {

				// Wide blurs pair every texel of the source with its antipode.
				for ( int axis = 0; axis < 3; axis ++ ) {

					for ( int y = 0; y < sourceSize; y ++ ) {

						for ( int x = 0; x < sourceSize; x ++ ) {

							vec2 st = ( vec2( float( x ), float( y ) ) + 0.5 ) * spacing - 1.0;

							vec3 d = axis == 0 ? vec3( 1.0, st ) : axis == 1 ? vec3( st.x, 1.0, st.y ) : vec3( st, 1.0 );
							float r2 = dot( d, d );
							float solidAngle = inversesqrt( r2 * r2 * r2 );
							float theta = acos( clamp( dot( direction, d * inversesqrt( r2 ) ), - 1.0, 1.0 ) );
							float weight = exp( falloff * theta * theta ) * solidAngle;

							color += weight * textureLod( envMap, d, level ).rgb;
							weightSum += weight;

							theta = PI - theta;
							weight = exp( falloff * theta * theta ) * solidAngle;

							color += weight * textureLod( envMap, - d, level ).rgb;
							weightSum += weight;

						}

					}

				}

			}

			gl_FragColor = vec4( color / weightSum, 1.0 );

		}
	`)}const Ct={common:{diffuse:{value:new Dt(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new le},alphaMap:{value:null},alphaMapTransform:{value:new le},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new le}},envmap:{envMap:{value:null},envMapRotation:{value:new le},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98},dfgLUT:{value:null}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new le}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new le}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new le},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new le},normalScale:{value:new Ut(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new le},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new le}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new le}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new le}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new Dt(16777215)}},lights:{ambientLightColor:{value:[]},sunLights:{value:[],properties:{direction:{},color:{}}},sunLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},sunShadowMatrix:{value:[]},sunShadowCascade:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null},probesSH:{value:[]},probesMin:{value:[]},probesMax:{value:[]},probesResolution:{value:[]},probesIntensity:{value:[]}},points:{diffuse:{value:new Dt(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new le},alphaTest:{value:0},uvTransform:{value:new le}},sprite:{diffuse:{value:new Dt(16777215)},opacity:{value:1},center:{value:new Ut(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new le},alphaMap:{value:null},alphaMapTransform:{value:new le},alphaTest:{value:0}}},bi={basic:{uniforms:On([Ct.common,Ct.specularmap,Ct.envmap,Ct.aomap,Ct.lightmap,Ct.fog]),vertexShader:fe.meshbasic_vert,fragmentShader:fe.meshbasic_frag},lambert:{uniforms:On([Ct.common,Ct.specularmap,Ct.envmap,Ct.aomap,Ct.lightmap,Ct.emissivemap,Ct.bumpmap,Ct.normalmap,Ct.displacementmap,Ct.fog,Ct.lights,{emissive:{value:new Dt(0)},envMapIntensity:{value:1}}]),vertexShader:fe.meshlambert_vert,fragmentShader:fe.meshlambert_frag},phong:{uniforms:On([Ct.common,Ct.specularmap,Ct.envmap,Ct.aomap,Ct.lightmap,Ct.emissivemap,Ct.bumpmap,Ct.normalmap,Ct.displacementmap,Ct.fog,Ct.lights,{emissive:{value:new Dt(0)},specular:{value:new Dt(1118481)},shininess:{value:30},envMapIntensity:{value:1}}]),vertexShader:fe.meshphong_vert,fragmentShader:fe.meshphong_frag},standard:{uniforms:On([Ct.common,Ct.envmap,Ct.aomap,Ct.lightmap,Ct.emissivemap,Ct.bumpmap,Ct.normalmap,Ct.displacementmap,Ct.roughnessmap,Ct.metalnessmap,Ct.fog,Ct.lights,{emissive:{value:new Dt(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:fe.meshphysical_vert,fragmentShader:fe.meshphysical_frag},toon:{uniforms:On([Ct.common,Ct.aomap,Ct.lightmap,Ct.emissivemap,Ct.bumpmap,Ct.normalmap,Ct.displacementmap,Ct.gradientmap,Ct.fog,Ct.lights,{emissive:{value:new Dt(0)}}]),vertexShader:fe.meshtoon_vert,fragmentShader:fe.meshtoon_frag},matcap:{uniforms:On([Ct.common,Ct.bumpmap,Ct.normalmap,Ct.displacementmap,Ct.fog,{matcap:{value:null}}]),vertexShader:fe.meshmatcap_vert,fragmentShader:fe.meshmatcap_frag},points:{uniforms:On([Ct.points,Ct.fog]),vertexShader:fe.points_vert,fragmentShader:fe.points_frag},dashed:{uniforms:On([Ct.common,Ct.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:fe.linedashed_vert,fragmentShader:fe.linedashed_frag},depth:{uniforms:On([Ct.common,Ct.displacementmap]),vertexShader:fe.depth_vert,fragmentShader:fe.depth_frag},normal:{uniforms:On([Ct.common,Ct.bumpmap,Ct.normalmap,Ct.displacementmap,{opacity:{value:1}}]),vertexShader:fe.meshnormal_vert,fragmentShader:fe.meshnormal_frag},sprite:{uniforms:On([Ct.sprite,Ct.fog]),vertexShader:fe.sprite_vert,fragmentShader:fe.sprite_frag},background:{uniforms:{uvTransform:{value:new le},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:fe.background_vert,fragmentShader:fe.background_frag},backgroundCube:{uniforms:{envMap:{value:null},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new le}},vertexShader:fe.backgroundCube_vert,fragmentShader:fe.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:fe.cube_vert,fragmentShader:fe.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:fe.equirect_vert,fragmentShader:fe.equirect_frag},distance:{uniforms:On([Ct.common,Ct.displacementmap,{referencePosition:{value:new O},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:fe.distance_vert,fragmentShader:fe.distance_frag},shadow:{uniforms:On([Ct.lights,Ct.fog,{color:{value:new Dt(0)},opacity:{value:1}}]),vertexShader:fe.shadow_vert,fragmentShader:fe.shadow_frag}};bi.physical={uniforms:On([bi.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new le},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new le},clearcoatNormalScale:{value:new Ut(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new le},diffuseRoughness:{value:0},diffuseRoughnessMap:{value:null},diffuseRoughnessMapTransform:{value:new le},dispersion:{value:0},retroreflectivity:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new le},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new le},sheen:{value:0},sheenColor:{value:new Dt(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new le},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new le},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new le},transmissionSamplerSize:{value:new Ut},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new le},attenuationDistance:{value:0},attenuationColor:{value:new Dt(0)},specularColor:{value:new Dt(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new le},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new le},anisotropyVector:{value:new Ut},anisotropyMap:{value:null},anisotropyMapTransform:{value:new le}}]),vertexShader:fe.meshphysical_vert,fragmentShader:fe.meshphysical_frag};const Ro={r:0,b:0,g:0},ZS=new ke,Vf=new le;Vf.set(-1,0,0,0,1,0,0,0,1);function KS(s,t,e,n,i,a){const r=new Dt(0);let l=i===!0?0:1,o,c,h=null,d=0,f=null,u=new WeakMap,p=null;function S(R){let E=R.isScene===!0?R.background:null;if(E&&E.isTexture){const v=E.mapping;(v===es||v===bs||v===Oo||v===Uo)&&R.backgroundBlurriness>0&&E.isPMREMTexture===!1?E=m(R):E=t.get(E)}return E}function m(R){const E=R.background;let v=u.get(R);v===void 0&&(v={texture:null,version:0,blurriness:0,renderTarget:null,onTextureDispose:function(){v.texture.removeEventListener("dispose",v.onTextureDispose),v.texture=null,v.renderTarget.dispose(),v.renderTarget=null}},u.set(R,v));const _=R.backgroundBlurriness;if(v.texture!==E||v.version!==E.pmremVersion||v.blurriness!==_){const N=E.image;if(!(N&&(E.isCubeTexture===!0?N.length===6&&N.includes(void 0)===!1:N.height>0)))return null;p===null&&(p=new YS(s)),v.renderTarget=p.fromTexture(E,_,v.renderTarget),v.texture!==E&&(v.texture!==null&&v.texture.removeEventListener("dispose",v.onTextureDispose),E.addEventListener("dispose",v.onTextureDispose),v.texture=E),v.version=E.pmremVersion,v.blurriness=_}return v.renderTarget.texture}function g(R){let E=!1;const v=S(R);v===null?w(r,l):v&&v.isColor&&(w(v,1),E=!0);const _=s.xr.getEnvironmentBlendMode();_==="additive"?e.buffers.color.setClear(0,0,0,1,a):_==="alpha-blend"&&e.buffers.color.setClear(0,0,0,0,a),(s.autoClear||E)&&(e.buffers.depth.setTest(!0),e.buffers.depth.setMask(!0),e.buffers.color.setMask(!0),s.clear(s.autoClearColor,s.autoClearDepth,s.autoClearStencil))}function b(R,E){const v=S(E);v&&v.isCubeTexture?(c===void 0&&(c=new J(new mt(1,1,1),new Ti({name:"BackgroundCubeMaterial",uniforms:_a(bi.backgroundCube.uniforms),vertexShader:bi.backgroundCube.vertexShader,fragmentShader:bi.backgroundCube.fragmentShader,side:Gn,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),c.geometry.deleteAttribute("normal"),c.geometry.deleteAttribute("uv"),c.onBeforeRender=function(_,N,T){this.matrixWorld.copyPosition(T.matrixWorld)},Object.defineProperty(c.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),n.update(c)),c.material.uniforms.envMap.value=v,c.material.uniforms.backgroundBlurriness.value=E.backgroundBlurriness,c.material.uniforms.backgroundIntensity.value=E.backgroundIntensity,c.material.uniforms.backgroundRotation.value.setFromMatrix4(ZS.makeRotationFromEuler(E.backgroundRotation)).transpose(),v.isRenderTargetTexture===!1&&c.material.uniforms.backgroundRotation.value.premultiply(Vf),c.material.toneMapped=Se.getTransfer(v.colorSpace)!==Be,(h!==v||d!==v.version||f!==s.toneMapping)&&(c.material.needsUpdate=!0,h=v,d=v.version,f=s.toneMapping),c.layers.enableAll(),R.unshift(c,c.geometry,c.material,0,0,null)):v&&v.isTexture&&(o===void 0&&(o=new J(new De(2,2),new Ti({name:"BackgroundMaterial",uniforms:_a(bi.background.uniforms),vertexShader:bi.background.vertexShader,fragmentShader:bi.background.fragmentShader,side:Ms,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),o.geometry.deleteAttribute("normal"),Object.defineProperty(o.material,"map",{get:function(){return this.uniforms.t2D.value}}),n.update(o)),o.material.uniforms.t2D.value=v,o.material.uniforms.backgroundIntensity.value=E.backgroundIntensity,o.material.toneMapped=Se.getTransfer(v.colorSpace)!==Be,v.matrixAutoUpdate===!0&&v.updateMatrix(),o.material.uniforms.uvTransform.value.copy(v.matrix),(h!==v||d!==v.version||f!==s.toneMapping)&&(o.material.needsUpdate=!0,h=v,d=v.version,f=s.toneMapping),o.layers.enableAll(),R.unshift(o,o.geometry,o.material,0,0,null))}function w(R,E){R.getRGB(Ro,Bf(s)),e.buffers.color.setClear(Ro.r,Ro.g,Ro.b,E,a)}function y(){c!==void 0&&(c.geometry.dispose(),c.material.dispose(),c=void 0),o!==void 0&&(o.geometry.dispose(),o.material.dispose(),o=void 0),u=new WeakMap,p!==null&&(p.dispose(),p=null)}return{getClearColor:function(){return r},setClearColor:function(R,E=1){r.set(R),l=E,w(r,l)},getClearAlpha:function(){return l},setClearAlpha:function(R){l=R,w(r,l)},render:g,addToRenderList:b,dispose:y}}function JS(s,t){const e=s.getParameter(s.MAX_VERTEX_ATTRIBS),n={},i=f(null);let a=i,r=!1;function l(C,z,U,P,L){let $=!1;const V=d(C,P,U,z);a!==V&&(a=V,c(a.object)),$=u(C,P,U,L),$&&p(C,P,U,L),L!==null&&t.update(L,s.ELEMENT_ARRAY_BUFFER),($||r)&&(r=!1,y(C,z,U,P),L!==null&&s.bindBuffer(s.ELEMENT_ARRAY_BUFFER,t.get(L).buffer))}function o(){return s.createVertexArray()}function c(C){return s.bindVertexArray(C)}function h(C){return s.deleteVertexArray(C)}function d(C,z,U,P){const L=P.wireframe===!0;let $=n[z.id];$===void 0&&($={},n[z.id]=$);const V=C.isInstancedMesh===!0?C.id:0;let et=$[V];et===void 0&&(et={},$[V]=et);let X=et[U.id];X===void 0&&(X={},et[U.id]=X);let it=X[L];return it===void 0&&(it=f(o()),X[L]=it),it}function f(C){const z=[],U=[],P=[];for(let L=0;L<e;L++)z[L]=0,U[L]=0,P[L]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:z,enabledAttributes:U,attributeDivisors:P,object:C,attributes:{},index:null}}function u(C,z,U,P){const L=a.attributes,$=z.attributes;let V=0;const et=U.getAttributes();for(const X in et)if(et[X].location>=0){const gt=L[X];let yt=$[X];if(yt===void 0&&(X==="instanceMatrix"&&C.instanceMatrix&&(yt=C.instanceMatrix),X==="instanceColor"&&C.instanceColor&&(yt=C.instanceColor)),gt===void 0||gt.attribute!==yt||yt&&gt.data!==yt.data)return!0;V++}return a.attributesNum!==V||a.index!==P}function p(C,z,U,P){const L={},$=z.attributes;let V=0;const et=U.getAttributes();for(const X in et)if(et[X].location>=0){let gt=$[X];gt===void 0&&(X==="instanceMatrix"&&C.instanceMatrix&&(gt=C.instanceMatrix),X==="instanceColor"&&C.instanceColor&&(gt=C.instanceColor));const yt={};yt.attribute=gt,gt&&gt.data&&(yt.data=gt.data),L[X]=yt,V++}a.attributes=L,a.attributesNum=V,a.index=P}function S(){const C=a.newAttributes;for(let z=0,U=C.length;z<U;z++)C[z]=0}function m(C){g(C,0)}function g(C,z){const U=a.newAttributes,P=a.enabledAttributes,L=a.attributeDivisors;U[C]=1,P[C]===0&&(s.enableVertexAttribArray(C),P[C]=1),L[C]!==z&&(s.vertexAttribDivisor(C,z),L[C]=z)}function b(){const C=a.newAttributes,z=a.enabledAttributes;for(let U=0,P=z.length;U<P;U++)z[U]!==C[U]&&(s.disableVertexAttribArray(U),z[U]=0)}function w(C,z,U,P,L,$,V){V===!0?s.vertexAttribIPointer(C,z,U,L,$):s.vertexAttribPointer(C,z,U,P,L,$)}function y(C,z,U,P){S();const L=P.attributes,$=U.getAttributes(),V=z.defaultAttributeValues;for(const et in $){const X=$[et];if(X.location>=0){let it=L[et];if(it===void 0&&(et==="instanceMatrix"&&C.instanceMatrix&&(it=C.instanceMatrix),et==="instanceColor"&&C.instanceColor&&(it=C.instanceColor)),it!==void 0){const gt=it.normalized,yt=it.itemSize,It=t.get(it);if(It===void 0)continue;const Z=It.buffer,ft=It.type,Pt=It.bytesPerElement,Lt=ft===s.INT||ft===s.UNSIGNED_INT||it.gpuType===_h;if(it.isInterleavedBufferAttribute){const St=it.data,Yt=St.isInterleavedBuffer===!0?St.stride:St.itemSize,_e=it.offset;if(St.isInstancedInterleavedBuffer||St.isInstancedBufferAttribute){for(let Ft=0;Ft<X.locationSize;Ft++)g(X.location+Ft,St.meshPerAttribute);C.isInstancedMesh!==!0&&P._maxInstanceCount===void 0&&(P._maxInstanceCount=St.meshPerAttribute*St.count)}else for(let Ft=0;Ft<X.locationSize;Ft++)m(X.location+Ft);s.bindBuffer(s.ARRAY_BUFFER,Z);for(let Ft=0;Ft<X.locationSize;Ft++)w(X.location+Ft,yt/X.locationSize,ft,gt,Yt*Pt,(_e+yt/X.locationSize*Ft)*Pt,Lt)}else{if(it.isInstancedBufferAttribute){for(let St=0;St<X.locationSize;St++)g(X.location+St,it.meshPerAttribute);C.isInstancedMesh!==!0&&P._maxInstanceCount===void 0&&(P._maxInstanceCount=it.meshPerAttribute*it.count)}else for(let St=0;St<X.locationSize;St++)m(X.location+St);s.bindBuffer(s.ARRAY_BUFFER,Z);for(let St=0;St<X.locationSize;St++)w(X.location+St,yt/X.locationSize,ft,gt,yt*Pt,yt/X.locationSize*St*Pt,Lt)}}else if(V!==void 0){const gt=V[et];if(gt!==void 0)switch(gt.length){case 2:s.vertexAttrib2fv(X.location,gt);break;case 3:s.vertexAttrib3fv(X.location,gt);break;case 4:s.vertexAttrib4fv(X.location,gt);break;default:s.vertexAttrib1fv(X.location,gt)}}}}b()}function R(){N();for(const C in n){const z=n[C];for(const U in z){const P=z[U];for(const L in P){const $=P[L];for(const V in $)h($[V].object),delete $[V];delete P[L]}}delete n[C]}}function E(C){if(n[C.id]===void 0)return;const z=n[C.id];for(const U in z){const P=z[U];for(const L in P){const $=P[L];for(const V in $)h($[V].object),delete $[V];delete P[L]}}delete n[C.id]}function v(C){for(const z in n){const U=n[z];for(const P in U){const L=U[P];if(L[C.id]===void 0)continue;const $=L[C.id];for(const V in $)h($[V].object),delete $[V];delete L[C.id]}}}function _(C){for(const z in n){const U=n[z],P=C.isInstancedMesh===!0?C.id:0,L=U[P];if(L!==void 0){for(const $ in L){const V=L[$];for(const et in V)h(V[et].object),delete V[et];delete L[$]}delete U[P],Object.keys(U).length===0&&delete n[z]}}}function N(){T(),r=!0,a!==i&&(a=i,c(a.object))}function T(){i.geometry=null,i.program=null,i.wireframe=!1}return{setup:l,reset:N,resetDefaultState:T,dispose:R,releaseStatesOfGeometry:E,releaseStatesOfObject:_,releaseStatesOfProgram:v,initAttributes:S,enableAttribute:m,disableUnusedAttributes:b}}function QS(s,t,e){let n;function i(o){n=o}function a(o,c){s.drawArrays(n,o,c),e.update(c,n,1)}function r(o,c,h){h!==0&&(s.drawArraysInstanced(n,o,c,h),e.update(c,n,h))}function l(o,c,h){if(h===0)return;t.get("WEBGL_multi_draw").multiDrawArraysWEBGL(n,o,0,c,0,h);let f=0;for(let u=0;u<h;u++)f+=c[u];e.update(f,n,1)}this.setMode=i,this.render=a,this.renderInstances=r,this.renderMultiDraw=l}function jS(s,t,e,n){let i;function a(){if(i!==void 0)return i;if(t.has("EXT_texture_filter_anisotropic")===!0){const v=t.get("EXT_texture_filter_anisotropic");i=s.getParameter(v.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else i=0;return i}function r(v){return!(v!==ii&&n.convert(v)!==s.getParameter(s.IMPLEMENTATION_COLOR_READ_FORMAT))}function l(v){const _=v===mi&&(t.has("EXT_color_buffer_half_float")||t.has("EXT_color_buffer_float"));return!(v!==zn&&v!==ni&&!_&&n.convert(v)!==s.getParameter(s.IMPLEMENTATION_COLOR_READ_TYPE))}function o(v){if(v==="highp"){if(s.getShaderPrecisionFormat(s.VERTEX_SHADER,s.HIGH_FLOAT).precision>0&&s.getShaderPrecisionFormat(s.FRAGMENT_SHADER,s.HIGH_FLOAT).precision>0)return"highp";v="mediump"}return v==="mediump"&&s.getShaderPrecisionFormat(s.VERTEX_SHADER,s.MEDIUM_FLOAT).precision>0&&s.getShaderPrecisionFormat(s.FRAGMENT_SHADER,s.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let c=e.precision!==void 0?e.precision:"highp";const h=o(c);h!==c&&(ie("WebGLRenderer:",c,"not supported, using",h,"instead."),c=h);const d=e.reversedDepthBuffer===!0&&t.has("EXT_clip_control"),f=e.logarithmicDepthBuffer===!0&&d===!1;e.reversedDepthBuffer===!0&&d===!1&&ie("WebGLRenderer: Unable to use reversed depth buffer due to missing EXT_clip_control extension. Fallback to default depth buffer."),e.logarithmicDepthBuffer===!0&&d===!0&&ie("WebGLRenderer: Logarithmic depth buffer is ignored when reversed depth buffer is enabled.");const u=s.getParameter(s.MAX_TEXTURE_IMAGE_UNITS),p=s.getParameter(s.MAX_VERTEX_TEXTURE_IMAGE_UNITS),S=s.getParameter(s.MAX_TEXTURE_SIZE),m=s.getParameter(s.MAX_CUBE_MAP_TEXTURE_SIZE),g=s.getParameter(s.MAX_VERTEX_ATTRIBS),b=s.getParameter(s.MAX_VERTEX_UNIFORM_VECTORS),w=s.getParameter(s.MAX_VARYING_VECTORS),y=s.getParameter(s.MAX_FRAGMENT_UNIFORM_VECTORS),R=s.getParameter(s.MAX_SAMPLES),E=s.getParameter(s.SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:a,getMaxPrecision:o,textureFormatReadable:r,textureTypeReadable:l,precision:c,logarithmicDepthBuffer:f,reversedDepthBuffer:d,maxTextures:u,maxVertexTextures:p,maxTextureSize:S,maxCubemapSize:m,maxAttributes:g,maxVertexUniforms:b,maxVaryings:w,maxFragmentUniforms:y,maxSamples:R,samples:E}}function tx(s){const t=this;let e=null,n=0,i=!1,a=!1;const r=new Ji,l=new le,o={value:null,needsUpdate:!1};this.uniform=o,this.numPlanes=0,this.numIntersection=0,this.init=function(d,f){const u=d.length!==0||f||n!==0||i;return i=f,n=d.length,u},this.beginShadows=function(){a=!0,h(null)},this.endShadows=function(){a=!1},this.setGlobalState=function(d,f){e=h(d,f,0)},this.setState=function(d,f,u){const p=d.clippingPlanes,S=d.clipIntersection,m=d.clipShadows,g=s.get(d);if(!i||p===null||p.length===0||a&&!m)a?h(null):c();else{const b=a?0:n,w=b*4;let y=g.clippingState||null;o.value=y,y=h(p,f,w,u);for(let R=0;R!==w;++R)y[R]=e[R];g.clippingState=y,this.numIntersection=S?this.numPlanes:0,this.numPlanes+=b}};function c(){o.value!==e&&(o.value=e,o.needsUpdate=n>0),t.numPlanes=n,t.numIntersection=0}function h(d,f,u,p){const S=d!==null?d.length:0;let m=null;if(S!==0){if(m=o.value,p!==!0||m===null){const g=u+S*4,b=f.matrixWorldInverse;l.getNormalMatrix(b),(m===null||m.length<g)&&(m=new Float32Array(g));for(let w=0,y=u;w!==S;++w,y+=4)r.copy(d[w]).applyMatrix4(b,l),r.normal.toArray(m,y),m[y+3]=r.constant}o.value=m,o.needsUpdate=!0}return t.numPlanes=S,t.numIntersection=0,m}}const vu=256,ex=3,nx=20,Wf=256,Xf=16,ix=3,sx=new O,ax=new Dt;class jo{constructor(t){this._renderer=t,this._cubeSize=0,this._sourceTarget=null,this._cubeMapGenerator=new Hf(t,"PMREM"),this._blurMaterial=null,this._ggxMaterial=null,this._integrationMaterial=null}fromScene(t,e=0,n=.1,i=100,a={}){const{size:r=256,position:l=sx}=a,o=this._renderer;this._setSize(r);const c=this._allocateTarget(),h=this._getSourceTarget(!0);e>0&&(h.texture.mipmapsAutoUpdate=!1);const d=o.autoClear,f=o.autoClearColor,u=o.autoClearDepth,p=o.autoClearStencil,S=t.background;o.autoClear=!0,o.autoClearColor=!0,o.autoClearDepth=!0,o.autoClearStencil=!0,S===null&&(t.background=o.getClearColor(ax));const m=new zh(n,i,h);return m.position.copy(l),m.update(o,t),o.autoClear=d,o.autoClearColor=f,o.autoClearDepth=u,o.autoClearStencil=p,t.background=S,e>0&&(h.texture.mipmapsAutoUpdate=!0,this._blur(c,e)),this._applyPMREM(c),c}fromEquirectangular(t,e=null){return this._fromTexture(t,e)}fromCubemap(t,e=null){return this._fromTexture(t,e)}compileCubemapShader(){this._cubeMapGenerator.compileCubemapShader()}compileEquirectangularShader(){this._cubeMapGenerator.compileEquirectangularShader()}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._ggxMaterial!==null&&this._ggxMaterial.dispose(),this._integrationMaterial!==null&&this._integrationMaterial.dispose(),this._cubeMapGenerator.dispose()}static lodToRoughness(t,e){return e>0?1-Math.sqrt(1-t/e):0}_setSize(t){this._cubeSize=Math.max(vu,Zo(t))}_fromTexture(t,e){t.mapping===es||t.mapping===bs?this._setSize(t.image.length===0?vu:t.image[0].width||t.image[0].image.width):this._setSize(t.image.width/4);const n=e||this._allocateTarget();return this._cubeMapGenerator.fromTexture(t,this._getSourceTarget()),this._applyPMREM(n),n}_allocateTarget(){const t=this._cubeSize,e=Qo(t,!1,!1),n=Math.log2(t)-ex;for(let i=0;i<=n;i++)e.texture.mipmaps.push({width:t>>i,height:t>>i});return e.texture.name="PMREM",e.texture.isPMREMTexture=!0,e}_getSourceTarget(t=!1){const e=this._cubeSize,n=this._sourceTarget;return(n===null||n.width!==e||t&&n.depthBuffer===!1)&&(n!==null&&n.dispose(),this._sourceTarget=Qo(e,!0,t)),this._sourceTarget}_applyPMREM(t){this._ggxMaterial===null&&(this._ggxMaterial=rx(),this._integrationMaterial=ox());const e=this._cubeSize,n=t.texture.mipmaps.length-1,i=this._ggxMaterial.uniforms;i.envMap.value=this._sourceTarget.texture;const a=this._integrationMaterial.uniforms;a.envMap.value=this._sourceTarget.texture,a.sourceLod.value=Math.log2(e/Xf);for(let r=0;r<=n;r++){const l=jo.lodToRoughness(r,n);if(r>n-ix)a.roughness.value=l,this._cubeMapGenerator.render(t,r,this._integrationMaterial);else{const o=l>0?Math.log2(e)+.5*Math.log2(6/(Wf*Math.pow(l,4)))+.5:0;i.roughness.value=l,i.lodBias.value=o,this._cubeMapGenerator.render(t,r,this._ggxMaterial)}}}_blur(t,e){this._blurMaterial===null&&(this._blurMaterial=lx());const n=this._blurMaterial,i=n.uniforms,a=this._sourceTarget;i.sigma.value=Math.min(e,Math.PI)/Math.SQRT2,i.envMap.value=a.texture,this._cubeMapGenerator.render(t,0,n),i.envMap.value=t.texture,this._cubeMapGenerator.render(a,0,n)}}function rx(){return ba("PMREMGGXConvolution",{envMap:{value:null},roughness:{value:0},lodBias:{value:0}},`

		#define GGX_SAMPLES ${Wf}u

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float roughness;
		uniform float lodBias;

		#include <common>

		// Van der Corput radical inverse
		float radicalInverse_VdC( uint bits ) {

			bits = ( bits << 16u ) | ( bits >> 16u );
			bits = ( ( bits & 0x55555555u ) << 1u ) | ( ( bits & 0xAAAAAAAAu ) >> 1u );
			bits = ( ( bits & 0x33333333u ) << 2u ) | ( ( bits & 0xCCCCCCCCu ) >> 2u );
			bits = ( ( bits & 0x0F0F0F0Fu ) << 4u ) | ( ( bits & 0xF0F0F0F0u ) >> 4u );
			bits = ( ( bits & 0x00FF00FFu ) << 8u ) | ( ( bits & 0xFF00FF00u ) >> 8u );
			return float( bits ) * 2.3283064365386963e-10; // / 0x100000000

		}

		// Hammersley sequence
		vec2 hammersley( uint i, uint N ) {

			return vec2( float( i ) / float( N ), radicalInverse_VdC( i ) );

		}

		void main() {

			vec3 N = normalize( vWorldDirection );

			// For very low roughness, just sample the environment directly
			if ( roughness < 0.001 ) {

				gl_FragColor = vec4( textureLod( envMap, N, 0.0 ).rgb, 1.0 );
				return;

			}

			float alpha = roughness * roughness;
			float alpha2 = alpha * alpha;

			// Tangent space basis for VNDF sampling
			vec3 up = abs( N.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
			vec3 tangent = normalize( cross( up, N ) );
			vec3 bitangent = cross( N, tangent );

			vec3 prefilteredColor = vec3( 0.0 );
			float totalWeight = 0.0;

			for ( uint i = 0u; i < GGX_SAMPLES; i ++ ) {

				vec2 Xi = hammersley( i, GGX_SAMPLES );

				// With V = N, sample the reflected direction directly.
				float invQ = 1.0 / ( 1.0 - Xi.x + alpha2 * Xi.x );
				float NdotL = ( 1.0 - Xi.x - alpha2 * Xi.x ) * invQ;

				if ( NdotL > 0.0 ) {

					float phi = 2.0 * PI * Xi.y;
					float sinTheta = 2.0 * alpha * sqrt( Xi.x * ( 1.0 - Xi.x ) ) * invQ;
					vec3 L = N * NdotL + ( tangent * cos( phi ) + bitangent * sin( phi ) ) * sinTheta;

					// Match the source mip to the sample's solid angle. The terms
					// independent of the sample are precomputed in lodBias.
					float d = alpha2 * invQ;
					float lod = max( log2( d ) + lodBias, 0.0 );

					// Weight by NdotL for the split-sum approximation
					prefilteredColor += textureLod( envMap, L, lod ).rgb * NdotL;
					totalWeight += NdotL;

				}

			}

			gl_FragColor = vec4( prefilteredColor / totalWeight, 1.0 );

		}
	`)}function ox(){return ba("PMREMGGXIntegration",{envMap:{value:null},roughness:{value:0},sourceLod:{value:0},sourceSize:{value:Xf}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float roughness;
		uniform float sourceLod;
		uniform int sourceSize;

		void main() {

			vec3 N = normalize( vWorldDirection );

			float alpha = roughness * roughness;
			float alpha2 = alpha * alpha;

			float texelSize = 2.0 / float( sourceSize );

			vec3 prefilteredColor = vec3( 0.0 );
			float totalWeight = 0.0;

			// Pair opposite texels: only the one in N's hemisphere contributes.
			for ( int face = 0; face < 3; face ++ ) {

				for ( int y = 0; y < sourceSize; y ++ ) {

					for ( int x = 0; x < sourceSize; x ++ ) {

						vec2 uv = ( vec2( x, y ) + 0.5 ) * texelSize - 1.0;
						vec3 texelDirection = face == 0 ? vec3( 1.0, uv ) : ( face == 1 ? vec3( uv.x, 1.0, uv.y ) : vec3( uv, 1.0 ) );

						float invDistance = inversesqrt( 1.0 + dot( uv, uv ) );
						float NdotL = dot( N, texelDirection );
						texelDirection *= NdotL < 0.0 ? - 1.0 : 1.0;
						NdotL = abs( NdotL ) * invDistance;

						// With V = N, NdotH squared is ( 1 + NdotL ) / 2. Common factors
						// in the GGX distribution and texel solid angle cancel when normalized.
						float d = 1.0 + alpha2 + ( alpha2 - 1.0 ) * NdotL;
						float weight = NdotL * invDistance * invDistance * invDistance / ( d * d );

						prefilteredColor += textureLod( envMap, texelDirection, sourceLod ).rgb * weight;
						totalWeight += weight;

					}

				}

			}

			gl_FragColor = vec4( prefilteredColor / totalWeight, 1.0 );

		}
	`)}function lx(){return ba("PMREMSphericalGaussianBlur",{envMap:{value:null},sigma:{value:0}},`

		#define SAMPLES ${nx}
		#define GOLDEN_ANGLE 2.39996322973

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float sigma;

		#include <common>

		void main() {

			vec3 outputDirection = normalize( vWorldDirection );

			vec3 up = abs( outputDirection.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
			vec3 tangent = normalize( cross( up, outputDirection ) );
			vec3 bitangent = cross( outputDirection, tangent );

			// Truncate the kernel at three standard deviations or at the antipode.
			float thetaMax = min( 3.0 * sigma, PI );
			float truncation = 1.0 - exp( - 0.5 * thetaMax * thetaMax / ( sigma * sigma ) );

			vec3 accumColor = vec3( 0.0 );
			float accumWeight = 0.0;

			for ( int i = 0; i < SAMPLES; i ++ ) {

				// Stratified inverse-CDF sampling of the Gaussian, placed on a golden-angle spiral.
				float stratum = ( float( i ) + 0.5 ) / float( SAMPLES );
				float theta = sigma * sqrt( - 2.0 * log( 1.0 - stratum * truncation ) );
				float phi = float( i ) * GOLDEN_ANGLE;

				vec3 offset = cos( phi ) * tangent + sin( phi ) * bitangent;
				vec3 sampleDirection = cos( theta ) * outputDirection + sin( theta ) * offset;

				// Correct the planar sample density to solid angle.
				float weight = sin( theta ) / theta;

				accumColor += weight * textureLod( envMap, sampleDirection, 0.0 ).rgb;
				accumWeight += weight;

			}

			gl_FragColor = vec4( accumColor / accumWeight, 1.0 );

		}
	`)}function cx(s){let t=new WeakMap,e=new WeakMap,n=null;function i(f,u=!1){return f==null?null:u?r(f):a(f)}function a(f){if(f&&f.isTexture){const u=f.mapping;if(u===Oo||u===Uo)if(t.has(f)){const p=t.get(f).texture;return l(p,f.mapping)}else{const p=f.image;if(p&&p.height>0){const S=new Gh(p.height);return S.fromEquirectangularTexture(s,f),t.set(f,S),f.addEventListener("dispose",c),l(S.texture,f.mapping)}else return null}}return f}function r(f){if(f&&f.isTexture&&f.isPMREMTexture!==!0){const u=f.mapping,p=u===Oo||u===Uo,S=u===es||u===bs;if(p||S){let m=e.get(f);const g=m!==void 0?m.texture.pmremVersion:0;if(f.isRenderTargetTexture&&f.pmremVersion!==g)return n===null&&(n=new jo(s)),m=p?n.fromEquirectangular(f,m):n.fromCubemap(f,m),m.texture.pmremVersion=f.pmremVersion,e.set(f,m),m.texture;if(m!==void 0)return m.texture;{const b=f.image;return p&&b&&b.height>0||S&&b&&o(b)?(n===null&&(n=new jo(s)),m=p?n.fromEquirectangular(f):n.fromCubemap(f),m.texture.pmremVersion=f.pmremVersion,e.set(f,m),f.addEventListener("dispose",h),m.texture):null}}}return f}function l(f,u){return u===Oo?f.mapping=es:u===Uo&&(f.mapping=bs),f}function o(f){let u=0;const p=6;for(let S=0;S<p;S++)f[S]!==void 0&&u++;return u===p}function c(f){const u=f.target;u.removeEventListener("dispose",c);const p=t.get(u);p!==void 0&&(t.delete(u),p.dispose())}function h(f){const u=f.target;u.removeEventListener("dispose",h);const p=e.get(u);p!==void 0&&(e.delete(u),p.dispose())}function d(){t=new WeakMap,e=new WeakMap,n!==null&&(n.dispose(),n=null)}return{get:i,dispose:d}}function hx(s){const t={};function e(n){if(t[n]!==void 0)return t[n];const i=s.getExtension(n);return t[n]=i,i}return{has:function(n){return e(n)!==null},init:function(){e("EXT_color_buffer_float"),e("WEBGL_clip_cull_distance"),e("OES_texture_float_linear"),e("EXT_color_buffer_half_float"),e("WEBGL_multisampled_render_to_texture"),e("WEBGL_render_shared_exponent")},get:function(n){const i=e(n);return i===null&&Ui("WebGLRenderer: "+n+" extension not supported."),i}}}function dx(s,t,e,n){const i={},a=new WeakMap,r=new FinalizationRegistry(p=>delete i[p]);function l(p){o(p.target)}function o(p){p.index!==null&&t.remove(p.index);for(const m in p.attributes)t.remove(p.attributes[m]);p.removeEventListener("dispose",l),delete i[p.id],r.unregister(p);const S=a.get(p);S&&(t.remove(S),a.delete(p)),n.releaseStatesOfGeometry(p),p.isInstancedBufferGeometry===!0&&delete p._maxInstanceCount,e.memory.geometries--}function c(p,S){return i[S.id]!==void 0||(S.addEventListener("dispose",l),i[S.id]=new WeakRef(S),r.register(S,S.id,S),e.memory.geometries++),S}function h(p){const S=p.attributes;for(const m in S)t.update(S[m],s.ARRAY_BUFFER)}function d(p){const S=p.index,m=p.attributes.position;let g=0;if(m===void 0)return;const b=S!==null?S.count:m.count-1,w=m.count>=65535?Af:Rf,y=new w(Math.ceil(b/3)*6,1),R=y.array;if(S!==null){const v=S.array;g=S.version;for(let _=0,N=0;_<b;_+=3){const T=v[_+0],C=v[_+1],z=v[_+2];R[N++]=T,R[N++]=C,R[N++]=C,R[N++]=z,R[N++]=z,R[N++]=T}}else{g=m.version;for(let v=0,_=0;v<b;v+=3){const N=v+0,T=v+1,C=v+2;R[_++]=N,R[_++]=T,R[_++]=T,R[_++]=C,R[_++]=C,R[_++]=N}}y.version=g;const E=a.get(p);E&&t.remove(E),a.set(p,y)}function f(p){const S=a.get(p);if(S){const m=p.index;m!==null&&S.version<m.version&&d(p)}else d(p);return a.get(p)}function u(){for(const p in i){const S=i[p].deref();S!==void 0&&o(S)}}return{get:c,update:h,getWireframeAttribute:f,dispose:u}}function ux(s,t,e){let n;function i(d){n=d}let a,r;function l(d){a=d.type,r=d.bytesPerElement}function o(d,f){s.drawElements(n,f,a,d*r),e.update(f,n,1)}function c(d,f,u){u!==0&&(s.drawElementsInstanced(n,f,a,d*r,u),e.update(f,n,u))}function h(d,f,u){if(u===0)return;t.get("WEBGL_multi_draw").multiDrawElementsWEBGL(n,f,0,a,d,0,u);let S=0;for(let m=0;m<u;m++)S+=f[m];e.update(S,n,1)}this.setMode=i,this.setIndex=l,this.render=o,this.renderInstances=c,this.renderMultiDraw=h}function fx(s){const t={geometries:0,textures:0},e={frame:0,calls:0,triangles:0,points:0,lines:0};function n(a,r,l){switch(e.calls++,r){case s.TRIANGLES:e.triangles+=l*(a/3);break;case s.LINES:e.lines+=l*(a/2);break;case s.LINE_STRIP:e.lines+=l*(a-1);break;case s.LINE_LOOP:e.lines+=l*a;break;case s.POINTS:e.points+=l*a;break;default:Ae("WebGLInfo: Unknown draw mode:",r);break}}function i(){e.calls=0,e.triangles=0,e.points=0,e.lines=0}return{memory:t,render:e,programs:null,autoReset:!0,reset:i,update:n}}function px(s,t,e){const n=new WeakMap,i=new an;function a(r,l,o){const c=r.morphTargetInfluences,h=l.morphAttributes.position||l.morphAttributes.normal||l.morphAttributes.color,d=h!==void 0?h.length:0;let f=n.get(l);if(f===void 0||f.count!==d){let T=function(){_.dispose(),n.delete(l),l.removeEventListener("dispose",T)};var u=T;f!==void 0&&f.texture.dispose();const p=l.morphAttributes.position!==void 0,S=l.morphAttributes.normal!==void 0,m=l.morphAttributes.color!==void 0,g=l.morphAttributes.position||[],b=l.morphAttributes.normal||[],w=l.morphAttributes.color||[];let y=0;p===!0&&(y=1),S===!0&&(y=2),m===!0&&(y=3);let R=l.attributes.position.count*y,E=1;R>t.maxTextureSize&&(E=Math.ceil(R/t.maxTextureSize),R=t.maxTextureSize);const v=new Float32Array(R*E*4*d),_=new bf(v,R,E,d);_.type=ni,_.needsUpdate=!0;const N=y*4;for(let C=0;C<d;C++){const z=g[C],U=b[C],P=w[C],L=R*E*4*C;for(let $=0;$<z.count;$++){const V=$*N;p===!0&&(i.fromBufferAttribute(z,$),v[L+V+0]=i.x,v[L+V+1]=i.y,v[L+V+2]=i.z,v[L+V+3]=0),S===!0&&(i.fromBufferAttribute(U,$),v[L+V+4]=i.x,v[L+V+5]=i.y,v[L+V+6]=i.z,v[L+V+7]=0),m===!0&&(i.fromBufferAttribute(P,$),v[L+V+8]=i.x,v[L+V+9]=i.y,v[L+V+10]=i.z,v[L+V+11]=P.itemSize===4?i.w:1)}}f={count:d,texture:_,size:new Ut(R,E)},n.set(l,f),l.addEventListener("dispose",T)}if(r.isInstancedMesh===!0&&r.morphTexture!==null)o.getUniforms().setValue(s,"morphTexture",r.morphTexture,e);else{let p=0;for(let m=0;m<c.length;m++)p+=c[m];const S=l.morphTargetsRelative?1:1-p;o.getUniforms().setValue(s,"morphTargetBaseInfluence",S),o.getUniforms().setValue(s,"morphTargetInfluences",c)}o.getUniforms().setValue(s,"morphTargetsTexture",f.texture,e),o.getUniforms().setValue(s,"morphTargetsTextureSize",f.size)}return{update:a}}function mx(s,t,e,n,i){let a=new WeakMap;function r(c){const h=i.render.frame,d=c.geometry,f=t.get(c,d);if(a.get(f)!==h&&(t.update(f),a.set(f,h)),c.isInstancedMesh&&(c.hasEventListener("dispose",o)===!1&&c.addEventListener("dispose",o),a.get(c)!==h&&(e.update(c.instanceMatrix,s.ARRAY_BUFFER),c.instanceColor!==null&&e.update(c.instanceColor,s.ARRAY_BUFFER),a.set(c,h))),c.isSkinnedMesh){const u=c.skeleton;a.get(u)!==h&&(u.update(),a.set(u,h))}return f}function l(){a=new WeakMap}function o(c){const h=c.target;h.removeEventListener("dispose",o),n.releaseStatesOfObject(h),e.remove(h.instanceMatrix),h.instanceColor!==null&&e.remove(h.instanceColor)}return{update:r,dispose:l}}const gx={[sf]:"LINEAR_TONE_MAPPING",[af]:"REINHARD_TONE_MAPPING",[rf]:"CINEON_TONE_MAPPING",[of]:"ACES_FILMIC_TONE_MAPPING",[cf]:"AGX_TONE_MAPPING",[hf]:"NEUTRAL_TONE_MAPPING",[lf]:"CUSTOM_TONE_MAPPING"};function vx(s,t,e,n,i,a){const r=new si(t,e,{type:s,depthBuffer:i,stencilBuffer:a,samples:n?4:0,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,resolveDepthBuffer:!1,resolveStencilBuffer:!1});let l=null,o=null,c=null;const h=new Hn;h.setAttribute("position",new on([-1,3,0,-1,-1,0,3,-1,0],3)),h.setAttribute("uv",new on([0,2,0,0,2,0],2));const d=new K0({uniforms:{tDiffuse:{value:null}},vertexShader:`
			precision highp float;

			uniform mat4 modelViewMatrix;
			uniform mat4 projectionMatrix;

			attribute vec3 position;
			attribute vec2 uv;

			varying vec2 vUv;

			void main() {
				vUv = uv;
				gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
			}`,fragmentShader:`
			precision highp float;

			uniform sampler2D tDiffuse;

			varying vec2 vUv;

			#include <tonemapping_pars_fragment>
			#include <colorspace_pars_fragment>

			void main() {
				gl_FragColor = texture2D( tDiffuse, vUv );

				#ifdef LINEAR_TONE_MAPPING
					gl_FragColor.rgb = LinearToneMapping( gl_FragColor.rgb );
				#elif defined( REINHARD_TONE_MAPPING )
					gl_FragColor.rgb = ReinhardToneMapping( gl_FragColor.rgb );
				#elif defined( CINEON_TONE_MAPPING )
					gl_FragColor.rgb = CineonToneMapping( gl_FragColor.rgb );
				#elif defined( ACES_FILMIC_TONE_MAPPING )
					gl_FragColor.rgb = ACESFilmicToneMapping( gl_FragColor.rgb );
				#elif defined( AGX_TONE_MAPPING )
					gl_FragColor.rgb = AgXToneMapping( gl_FragColor.rgb );
				#elif defined( NEUTRAL_TONE_MAPPING )
					gl_FragColor.rgb = NeutralToneMapping( gl_FragColor.rgb );
				#elif defined( CUSTOM_TONE_MAPPING )
					gl_FragColor.rgb = CustomToneMapping( gl_FragColor.rgb );
				#endif

				#ifdef SRGB_TRANSFER
					gl_FragColor = sRGBTransferOETF( gl_FragColor );
				#endif
			}`,depthTest:!1,depthWrite:!1}),f=new J(h,d),u=new nl(-1,1,1,-1,0,1);let p=null,S=null,m=!1,g,b=null,w=[],y=!1,R=performance.now();this.setSize=function(E,v){r.setSize(E,v),l!==null&&l.setSize(E,v),o!==null&&o.setSize(E,v);for(let _=0;_<w.length;_++){const N=w[_];N.setSize&&N.setSize(E,v)}},this.setEffects=function(E){w=E,y=w.length>0&&w[0].isRenderPass===!0;const v=r.width,_=r.height;w.length>0&&l===null&&(l=new si(v,_,{type:mi,depthBuffer:!1,stencilBuffer:!1}),o=new si(v,_,{type:mi,depthBuffer:!1,stencilBuffer:!1}));const N=i===!0&&w.some(T=>T.needsDepthTexture===!0);N!==(r.depthTexture!==null)&&(N===!0&&c===null&&(c=new ns(v,_),a===!0&&(c.format=Ii,c.type=Sa)),r.dispose(),r.depthTexture=N?c:null,r.resolveDepthBuffer=N,r.storeMultisampledDepthBuffer=N);for(let T=0;T<w.length;T++){const C=w[T];C.setSize&&C.setSize(v,_),N&&C.needsDepthTexture===!0&&C.setDepthTexture&&C.setDepthTexture(c)}},this.begin=function(E,v){if(m||E.toneMapping===wi&&w.length===0)return!1;if(b=v,v!==null){const _=v.width,N=v.height;(r.width!==_||r.height!==N)&&this.setSize(_,N)}return y===!1&&E.setRenderTarget(r),g=E.toneMapping,E.toneMapping=wi,!0},this.hasRenderPass=function(){return y},this.end=function(E){E.toneMapping=g,m=!0;const v=performance.now(),_=(v-R)/1e3;R=v;let N=r,T=l;for(let C=0;C<w.length;C++){const z=w[C];z.enabled!==!1&&(z.render(E,T,N,_),z.needsSwap!==!1&&(N=T,T=T===l?o:l))}if(p!==E.outputColorSpace||S!==E.toneMapping){p=E.outputColorSpace,S=E.toneMapping,d.defines={},Se.getTransfer(p)===Be&&(d.defines.SRGB_TRANSFER="");const C=gx[S];C&&(d.defines[C]=""),d.needsUpdate=!0}d.uniforms.tDiffuse.value=N.texture,E.setRenderTarget(b),E.render(f,u),b=null,m=!1},this.isCompositing=function(){return m},this.dispose=function(){r.dispose(),l!==null&&l.dispose(),o!==null&&o.dispose(),c!==null&&c.dispose(),h.dispose(),d.dispose()}}const qf=new Pn,Yf=new ns(1,1),$f=new Nf(1),Zf=new bf,Kf=new c0,Jf=new Lf,Su=[],xu=[],_u=new Float32Array(16),yu=new Float32Array(9),Mu=new Float32Array(4);function Ea(s,t,e){const n=s[0];if(n<=0||n>0)return s;const i=t*e;let a=Su[i];if(a===void 0&&(a=new Float32Array(i),Su[i]=a),t!==0){n.toArray(a,0);for(let r=1,l=0;r!==t;++r)l+=e,s[r].toArray(a,l)}return a}function yn(s,t){if(s.length!==t.length)return!1;for(let e=0,n=s.length;e<n;e++)if(s[e]!==t[e])return!1;return!0}function Mn(s,t){for(let e=0,n=t.length;e<n;e++)s[e]=t[e]}function il(s,t){let e=xu[t];e===void 0&&(e=new Int32Array(t),xu[t]=e);for(let n=0;n!==t;++n)e[n]=s.allocateTextureUnit();return e}function Sx(s,t){const e=this.cache;e[0]!==t&&(s.uniform1f(this.addr,t),e[0]=t)}function xx(s,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(s.uniform2f(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(yn(e,t))return;s.uniform2fv(this.addr,t),Mn(e,t)}}function _x(s,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(s.uniform3f(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else if(t.r!==void 0)(e[0]!==t.r||e[1]!==t.g||e[2]!==t.b)&&(s.uniform3f(this.addr,t.r,t.g,t.b),e[0]=t.r,e[1]=t.g,e[2]=t.b);else{if(yn(e,t))return;s.uniform3fv(this.addr,t),Mn(e,t)}}function yx(s,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(s.uniform4f(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(yn(e,t))return;s.uniform4fv(this.addr,t),Mn(e,t)}}function Mx(s,t){const e=this.cache,n=t.elements;if(n===void 0){if(yn(e,t))return;s.uniformMatrix2fv(this.addr,!1,t),Mn(e,t)}else{if(yn(e,n))return;Mu.set(n),s.uniformMatrix2fv(this.addr,!1,Mu),Mn(e,n)}}function bx(s,t){const e=this.cache,n=t.elements;if(n===void 0){if(yn(e,t))return;s.uniformMatrix3fv(this.addr,!1,t),Mn(e,t)}else{if(yn(e,n))return;yu.set(n),s.uniformMatrix3fv(this.addr,!1,yu),Mn(e,n)}}function Ex(s,t){const e=this.cache,n=t.elements;if(n===void 0){if(yn(e,t))return;s.uniformMatrix4fv(this.addr,!1,t),Mn(e,t)}else{if(yn(e,n))return;_u.set(n),s.uniformMatrix4fv(this.addr,!1,_u),Mn(e,n)}}function wx(s,t){const e=this.cache;t=Number(t),e[0]!==t&&(s.uniform1i(this.addr,t),e[0]=t)}function Tx(s,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(s.uniform2i(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(yn(e,t))return;s.uniform2iv(this.addr,t),Mn(e,t)}}function Rx(s,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(s.uniform3i(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(yn(e,t))return;s.uniform3iv(this.addr,t),Mn(e,t)}}function Ax(s,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(s.uniform4i(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(yn(e,t))return;s.uniform4iv(this.addr,t),Mn(e,t)}}function Cx(s,t){const e=this.cache;e[0]!==t&&(s.uniform1ui(this.addr,t),e[0]=t)}function Px(s,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(s.uniform2ui(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(yn(e,t))return;s.uniform2uiv(this.addr,t),Mn(e,t)}}function Dx(s,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(s.uniform3ui(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(yn(e,t))return;s.uniform3uiv(this.addr,t),Mn(e,t)}}function Lx(s,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(s.uniform4ui(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(yn(e,t))return;s.uniform4uiv(this.addr,t),Mn(e,t)}}function sl(s){return s.version===0&&(s.compareFunction=_f,s.needsUpdate=!0),s}function Nx(s,t,e){const n=this.cache,i=e.allocateTextureUnit();n[0]!==i&&(s.uniform1i(this.addr,i),n[0]=i);let a;this.type===s.SAMPLER_2D_SHADOW?a=sl(Yf):a=qf,e.setTexture2D(t||a,i)}function Ix(s,t,e){const n=this.cache,i=e.allocateTextureUnit();n[0]!==i&&(s.uniform1i(this.addr,i),n[0]=i),e.setTexture3D(t||Kf,i)}function Ox(s,t,e){const n=this.cache,i=e.allocateTextureUnit();n[0]!==i&&(s.uniform1i(this.addr,i),n[0]=i);let a;this.type===s.SAMPLER_CUBE_SHADOW?a=sl($f):a=Jf,e.setTextureCube(t||a,i)}function Ux(s,t,e){const n=this.cache,i=e.allocateTextureUnit();n[0]!==i&&(s.uniform1i(this.addr,i),n[0]=i),e.setTexture2DArray(t||Zf,i)}function Fx(s){switch(s){case 5126:return Sx;case 35664:return xx;case 35665:return _x;case 35666:return yx;case 35674:return Mx;case 35675:return bx;case 35676:return Ex;case 5124:case 35670:return wx;case 35667:case 35671:return Tx;case 35668:case 35672:return Rx;case 35669:case 35673:return Ax;case 5125:return Cx;case 36294:return Px;case 36295:return Dx;case 36296:return Lx;case 35678:case 36198:case 36298:case 36306:case 35682:return Nx;case 35679:case 36299:case 36307:return Ix;case 35680:case 36300:case 36308:case 36293:return Ox;case 36289:case 36303:case 36311:case 36292:return Ux}}function Bx(s,t){s.uniform1fv(this.addr,t)}function kx(s,t){const e=Ea(t,this.size,2);s.uniform2fv(this.addr,e)}function zx(s,t){const e=Ea(t,this.size,3);s.uniform3fv(this.addr,e)}function Gx(s,t){const e=Ea(t,this.size,4);s.uniform4fv(this.addr,e)}function Hx(s,t){const e=Ea(t,this.size,4);s.uniformMatrix2fv(this.addr,!1,e)}function Vx(s,t){const e=Ea(t,this.size,9);s.uniformMatrix3fv(this.addr,!1,e)}function Wx(s,t){const e=Ea(t,this.size,16);s.uniformMatrix4fv(this.addr,!1,e)}function Xx(s,t){s.uniform1iv(this.addr,t)}function qx(s,t){s.uniform2iv(this.addr,t)}function Yx(s,t){s.uniform3iv(this.addr,t)}function $x(s,t){s.uniform4iv(this.addr,t)}function Zx(s,t){s.uniform1uiv(this.addr,t)}function Kx(s,t){s.uniform2uiv(this.addr,t)}function Jx(s,t){s.uniform3uiv(this.addr,t)}function Qx(s,t){s.uniform4uiv(this.addr,t)}function jx(s,t,e){const n=this.cache,i=t.length,a=il(e,i);yn(n,a)||(s.uniform1iv(this.addr,a),Mn(n,a));let r;this.type===s.SAMPLER_2D_SHADOW?r=sl(Yf):r=qf;for(let l=0;l!==i;++l)e.setTexture2D(t[l]||r,a[l])}function t_(s,t,e){const n=this.cache,i=t.length,a=il(e,i);yn(n,a)||(s.uniform1iv(this.addr,a),Mn(n,a));for(let r=0;r!==i;++r)e.setTexture3D(t[r]||Kf,a[r])}function e_(s,t,e){const n=this.cache,i=t.length,a=il(e,i);yn(n,a)||(s.uniform1iv(this.addr,a),Mn(n,a));let r;this.type===s.SAMPLER_CUBE_SHADOW?r=sl($f):r=Jf;for(let l=0;l!==i;++l)e.setTextureCube(t[l]||r,a[l])}function n_(s,t,e){const n=this.cache,i=t.length,a=il(e,i);yn(n,a)||(s.uniform1iv(this.addr,a),Mn(n,a));for(let r=0;r!==i;++r)e.setTexture2DArray(t[r]||Zf,a[r])}function i_(s){switch(s){case 5126:return Bx;case 35664:return kx;case 35665:return zx;case 35666:return Gx;case 35674:return Hx;case 35675:return Vx;case 35676:return Wx;case 5124:case 35670:return Xx;case 35667:case 35671:return qx;case 35668:case 35672:return Yx;case 35669:case 35673:return $x;case 5125:return Zx;case 36294:return Kx;case 36295:return Jx;case 36296:return Qx;case 35678:case 36198:case 36298:case 36306:case 35682:return jx;case 35679:case 36299:case 36307:return t_;case 35680:case 36300:case 36308:case 36293:return e_;case 36289:case 36303:case 36311:case 36292:return n_}}class s_{constructor(t,e,n){this.id=t,this.addr=n,this.cache=[],this.type=e.type,this.setValue=Fx(e.type)}}class a_{constructor(t,e,n){this.id=t,this.addr=n,this.cache=[],this.type=e.type,this.size=e.size,this.setValue=i_(e.type)}}class r_{constructor(t){this.id=t,this.seq=[],this.map={}}setValue(t,e,n){const i=this.seq;for(let a=0,r=i.length;a!==r;++a){const l=i[a];l.setValue(t,e[l.id],n)}}}const fc=/(\w+)(\])?(\[|\.)?/g;function bu(s,t){s.seq.push(t),s.map[t.id]=t}function o_(s,t,e){const n=s.name,i=n.length;for(fc.lastIndex=0;;){const a=fc.exec(n),r=fc.lastIndex;let l=a[1];const o=a[2]==="]",c=a[3];if(o&&(l=l|0),c===void 0||c==="["&&r+2===i){bu(e,c===void 0?new s_(l,s,t):new a_(l,s,t));break}else{let d=e.map[l];d===void 0&&(d=new r_(l),bu(e,d)),e=d}}}class Ho{constructor(t,e){this.seq=[],this.map={};const n=t.getProgramParameter(e,t.ACTIVE_UNIFORMS);for(let r=0;r<n;++r){const l=t.getActiveUniform(e,r),o=t.getUniformLocation(e,l.name);o_(l,o,this)}const i=[],a=[];for(const r of this.seq)r.type===t.SAMPLER_2D_SHADOW||r.type===t.SAMPLER_CUBE_SHADOW||r.type===t.SAMPLER_2D_ARRAY_SHADOW?i.push(r):a.push(r);i.length>0&&(this.seq=i.concat(a))}setValue(t,e,n,i){const a=this.map[e];a!==void 0&&a.setValue(t,n,i)}setOptional(t,e,n){const i=e[n];i!==void 0&&this.setValue(t,n,i)}static upload(t,e,n,i){for(let a=0,r=e.length;a!==r;++a){const l=e[a],o=n[l.id];o.needsUpdate!==!1&&l.setValue(t,o.value,i)}}static seqWithValue(t,e){const n=[];for(let i=0,a=t.length;i!==a;++i){const r=t[i];r.id in e&&n.push(r)}return n}}function Eu(s,t,e){const n=s.createShader(t);return s.shaderSource(n,e),s.compileShader(n),n}const l_=37297;let c_=0;function h_(s,t){const e=s.split(`
`),n=[],i=Math.max(t-6,0),a=Math.min(t+6,e.length);for(let r=i;r<a;r++){const l=r+1;n.push(`${l===t?">":" "} ${l}: ${e[r]}`)}return n.join(`
`)}const wu=new le;function d_(s){Se._getMatrix(wu,Se.workingColorSpace,s);const t=`mat3( ${wu.elements.map(e=>e.toFixed(4))} )`;switch(Se.getTransfer(s)){case Yo:return[t,"LinearTransferOETF"];case Be:return[t,"sRGBTransferOETF"];default:return ie("WebGLProgram: Unsupported color space: ",s),[t,"LinearTransferOETF"]}}function Tu(s,t,e){const n=s.getShaderParameter(t,s.COMPILE_STATUS),a=(s.getShaderInfoLog(t)||"").trim();if(n&&a==="")return"";const r=/ERROR: 0:(\d+)/.exec(a);if(r){const l=parseInt(r[1]);return e.toUpperCase()+`

`+a+`

`+h_(s.getShaderSource(t),l)}else return a}function u_(s,t){const e=d_(t);return[`vec4 ${s}( vec4 value ) {`,`	return ${e[1]}( vec4( ${e[0]} * value.rgb, value.a ) );`,"}"].join(`
`)}const f_={[sf]:"Linear",[af]:"Reinhard",[rf]:"Cineon",[of]:"ACESFilmic",[cf]:"AgX",[hf]:"Neutral",[lf]:"Custom"};function p_(s,t){const e=f_[t];return e===void 0?(ie("WebGLProgram: Unsupported toneMapping:",t),"vec3 "+s+"( vec3 color ) { return LinearToneMapping( color ); }"):"vec3 "+s+"( vec3 color ) { return "+e+"ToneMapping( color ); }"}const Ao=new O;function m_(){Se.getLuminanceCoefficients(Ao);const s=Ao.x.toFixed(4),t=Ao.y.toFixed(4),e=Ao.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${s}, ${t}, ${e} );`,"	return dot( weights, rgb );","}"].join(`
`)}function g_(s){return[s.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",s.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(Ja).join(`
`)}function v_(s){const t=[];for(const e in s){const n=s[e];n!==!1&&t.push("#define "+e+" "+n)}return t.join(`
`)}function S_(s,t){const e={},n=s.getProgramParameter(t,s.ACTIVE_ATTRIBUTES);for(let i=0;i<n;i++){const a=s.getActiveAttrib(t,i),r=a.name;let l=1;a.type===s.FLOAT_MAT2&&(l=2),a.type===s.FLOAT_MAT3&&(l=3),a.type===s.FLOAT_MAT4&&(l=4),e[r]={type:a.type,location:s.getAttribLocation(t,r),locationSize:l}}return e}function Ja(s){return s!==""}function Ru(s,t){const e=t.numSpotLightShadows+t.numSpotLightMaps-t.numSpotLightShadowsWithMaps;return s.replace(/NUM_SUN_LIGHTS/g,t.numSunLights).replace(/NUM_DIR_LIGHTS/g,t.numDirLights).replace(/NUM_SPOT_LIGHTS/g,t.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,t.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,e).replace(/NUM_RECT_AREA_LIGHTS/g,t.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,t.numPointLights).replace(/NUM_HEMI_LIGHTS/g,t.numHemiLights).replace(/NUM_SUN_LIGHT_SHADOWS/g,t.numSunLightShadows).replace(/NUM_DIR_LIGHT_SHADOWS/g,t.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,t.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,t.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,t.numPointLightShadows).replace(/NUM_LIGHT_PROBE_GRIDS/g,t.numLightProbeGrids)}function Au(s,t){return s.replace(/NUM_CLIPPING_PLANES/g,t.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,t.numClippingPlanes-t.numClipIntersection)}const x_=/^[ \t]*#include +<([\w\d./]+)>/gm;function gh(s){return s.replace(x_,__)}function __(s,t){const e=fe[t];if(e===void 0)throw new Error("THREE.WebGLProgram: Can not resolve #include <"+t+">");return gh(e)}const y_=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function Cu(s){return s.replace(y_,M_)}function M_(s,t,e,n){let i="";for(let a=parseInt(t);a<parseInt(e);a++)i+=n.replace(/\[\s*i\s*\]/g,"[ "+a+" ]").replace(/UNROLLED_LOOP_INDEX/g,a);return i}function Pu(s){let t=`precision ${s.precision} float;
	precision ${s.precision} int;
	precision ${s.precision} sampler2D;
	precision ${s.precision} samplerCube;
	precision ${s.precision} sampler3D;
	precision ${s.precision} sampler2DArray;
	precision ${s.precision} sampler2DShadow;
	precision ${s.precision} samplerCubeShadow;
	precision ${s.precision} sampler2DArrayShadow;
	precision ${s.precision} isampler2D;
	precision ${s.precision} isampler3D;
	precision ${s.precision} isamplerCube;
	precision ${s.precision} isampler2DArray;
	precision ${s.precision} usampler2D;
	precision ${s.precision} usampler3D;
	precision ${s.precision} usamplerCube;
	precision ${s.precision} usampler2DArray;
	`;return s.precision==="highp"?t+=`
#define HIGH_PRECISION`:s.precision==="mediump"?t+=`
#define MEDIUM_PRECISION`:s.precision==="lowp"&&(t+=`
#define LOW_PRECISION`),t}const b_={[Io]:"SHADOWMAP_TYPE_PCF",[Ka]:"SHADOWMAP_TYPE_VSM"};function E_(s){return b_[s.shadowMapType]||"SHADOWMAP_TYPE_BASIC"}const w_={[bs]:"ENVMAP_MODE_REFRACTION"};function T_(s){return s.envMap===!1?"ENVMAP_MODE_REFLECTION":w_[s.envMapMode]||"ENVMAP_MODE_REFLECTION"}const R_={[xh]:"ENVMAP_BLENDING_MULTIPLY",[Rm]:"ENVMAP_BLENDING_MIX",[Am]:"ENVMAP_BLENDING_ADD"};function A_(s){return s.envMap===!1?"ENVMAP_BLENDING_NONE":R_[s.combine]||"ENVMAP_BLENDING_NONE"}function C_(s,t,e,n){const i=s.getContext(),a=e.defines;let r=e.vertexShader,l=e.fragmentShader;const o=E_(e),c=e.envMapPMREM===!0?"ENVMAP_TYPE_PMREM":"ENVMAP_TYPE_CUBE",h=T_(e),d=A_(e),f=g_(e),u=v_(a),p=i.createProgram();let S,m,g=e.glslVersion?"#version "+e.glslVersion+`
`:"";e.isRawShaderMaterial?(S=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,u].filter(Ja).join(`
`),S.length>0&&(S+=`
`),m=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,u].filter(Ja).join(`
`),m.length>0&&(m+=`
`)):(S=[Pu(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,u,e.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",e.batching?"#define USE_BATCHING":"",e.batchingColor?"#define USE_BATCHING_COLOR":"",e.instancing?"#define USE_INSTANCING":"",e.instancingColor?"#define USE_INSTANCING_COLOR":"",e.instancingMorph?"#define USE_INSTANCING_MORPH":"",e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.map?"#define USE_MAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+h:"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.displacementMap?"#define USE_DISPLACEMENTMAP":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.mapUv?"#define MAP_UV "+e.mapUv:"",e.alphaMapUv?"#define ALPHAMAP_UV "+e.alphaMapUv:"",e.lightMapUv?"#define LIGHTMAP_UV "+e.lightMapUv:"",e.aoMapUv?"#define AOMAP_UV "+e.aoMapUv:"",e.emissiveMapUv?"#define EMISSIVEMAP_UV "+e.emissiveMapUv:"",e.bumpMapUv?"#define BUMPMAP_UV "+e.bumpMapUv:"",e.normalMapUv?"#define NORMALMAP_UV "+e.normalMapUv:"",e.displacementMapUv?"#define DISPLACEMENTMAP_UV "+e.displacementMapUv:"",e.metalnessMapUv?"#define METALNESSMAP_UV "+e.metalnessMapUv:"",e.roughnessMapUv?"#define ROUGHNESSMAP_UV "+e.roughnessMapUv:"",e.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+e.anisotropyMapUv:"",e.clearcoatMapUv?"#define CLEARCOATMAP_UV "+e.clearcoatMapUv:"",e.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+e.clearcoatNormalMapUv:"",e.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+e.clearcoatRoughnessMapUv:"",e.diffuseRoughnessMapUv?"#define DIFFUSE_ROUGHNESSMAP_UV "+e.diffuseRoughnessMapUv:"",e.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+e.iridescenceMapUv:"",e.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+e.iridescenceThicknessMapUv:"",e.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+e.sheenColorMapUv:"",e.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+e.sheenRoughnessMapUv:"",e.specularMapUv?"#define SPECULARMAP_UV "+e.specularMapUv:"",e.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+e.specularColorMapUv:"",e.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+e.specularIntensityMapUv:"",e.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+e.transmissionMapUv:"",e.thicknessMapUv?"#define THICKNESSMAP_UV "+e.thicknessMapUv:"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexNormals?"#define HAS_NORMAL":"",e.vertexColors?"#define USE_COLOR":"",e.vertexAlphas?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.flatShading?"#define FLAT_SHADED":"",e.skinning?"#define USE_SKINNING":"",e.morphTargets?"#define USE_MORPHTARGETS":"",e.morphNormals&&e.flatShading===!1?"#define USE_MORPHNORMALS":"",e.morphColors?"#define USE_MORPHCOLORS":"",e.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+e.morphTextureStride:"",e.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+e.morphTargetsCount:"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+o:"",e.sizeAttenuation?"#define USE_SIZEATTENUATION":"",e.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",e.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(Ja).join(`
`),m=[Pu(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,u,e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",e.map?"#define USE_MAP":"",e.matcap?"#define USE_MATCAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+c:"",e.envMap?"#define "+h:"",e.envMap?"#define "+d:"",e.envMapPMREM?"#define ENVMAP_MAX_LOD "+e.envMapMaxLod+".0":"",e.envMapPMREM?"#define ENVMAP_SIZE "+e.envMapSize+".0":"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.packedNormalMap?"#define USE_PACKED_NORMALMAP":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoat?"#define USE_CLEARCOAT":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.diffuseRoughness?"#define USE_DIFFUSE_ROUGHNESS":"",e.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",e.dispersion?"#define USE_DISPERSION":"",e.retroreflection?"#define USE_RETROREFLECTION":"",e.iridescence?"#define USE_IRIDESCENCE":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaTest?"#define USE_ALPHATEST":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.sheen?"#define USE_SHEEN":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexColors||e.instancingColor?"#define USE_COLOR":"",e.vertexAlphas||e.batchingColor?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.gradientMap?"#define USE_GRADIENTMAP":"",e.flatShading?"#define FLAT_SHADED":"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+o:"",e.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",e.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",e.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",e.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",e.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",e.toneMapping!==wi?"#define TONE_MAPPING":"",e.toneMapping!==wi?fe.tonemapping_pars_fragment:"",e.toneMapping!==wi?p_("toneMapping",e.toneMapping):"",e.dithering?"#define DITHERING":"",e.opaque?"#define OPAQUE":"",fe.colorspace_pars_fragment,u_("linearToOutputTexel",e.outputColorSpace),m_(),e.useDepthPacking?"#define DEPTH_PACKING "+e.depthPacking:"",`
`].filter(Ja).join(`
`)),r=gh(r),r=Ru(r,e),r=Au(r,e),l=gh(l),l=Ru(l,e),l=Au(l,e),r=Cu(r),l=Cu(l),e.isRawShaderMaterial!==!0&&(g=`#version 300 es
`,S=[f,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+S,m=["#define varying in",e.glslVersion===Ad?"":"layout(location = 0) out highp vec4 pc_fragColor;",e.glslVersion===Ad?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+m);const b=g+S+r,w=g+m+l,y=Eu(i,i.VERTEX_SHADER,b),R=Eu(i,i.FRAGMENT_SHADER,w);i.attachShader(p,y),i.attachShader(p,R),e.index0AttributeName!==void 0?i.bindAttribLocation(p,0,e.index0AttributeName):e.hasPositionAttribute===!0&&i.bindAttribLocation(p,0,"position"),i.linkProgram(p);function E(T){if(s.debug.checkShaderErrors){const C=i.getProgramInfoLog(p)||"",z=i.getShaderInfoLog(y)||"",U=i.getShaderInfoLog(R)||"",P=C.trim(),L=z.trim(),$=U.trim();let V=!0,et=!0;if(i.getProgramParameter(p,i.LINK_STATUS)===!1)if(V=!1,typeof s.debug.onShaderError=="function")s.debug.onShaderError(i,p,y,R);else{const X=Tu(i,y,"vertex"),it=Tu(i,R,"fragment");Ae("WebGLProgram: Shader Error "+i.getError()+" - VALIDATE_STATUS "+i.getProgramParameter(p,i.VALIDATE_STATUS)+`

Material Name: `+T.name+`
Material Type: `+T.type+`

Program Info Log: `+P+`
`+X+`
`+it)}else P!==""?ie("WebGLProgram: Program Info Log:",P):(L===""||$==="")&&(et=!1);et&&(T.diagnostics={runnable:V,programLog:P,vertexShader:{log:L,prefix:S},fragmentShader:{log:$,prefix:m}})}i.deleteShader(y),i.deleteShader(R),v=new Ho(i,p),_=S_(i,p)}let v;this.getUniforms=function(){return v===void 0&&E(this),v};let _;this.getAttributes=function(){return _===void 0&&E(this),_};let N=e.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return N===!1&&(N=i.getProgramParameter(p,l_)),N},this.destroy=function(){n.releaseStatesOfProgram(this),i.deleteProgram(p),this.program=void 0},this.type=e.shaderType,this.name=e.shaderName,this.id=c_++,this.cacheKey=t,this.usedTimes=1,this.program=p,this.vertexShader=y,this.fragmentShader=R,this}let P_=0;class D_{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(t,e,n){const i=this._getShaderCacheForMaterial(t);return i.has(e)===!1&&(i.add(e),e.usedTimes++),i.has(n)===!1&&(i.add(n),n.usedTimes++),this}remove(t){const e=this.materialCache.get(t);for(const n of e)n.usedTimes--,n.usedTimes===0&&this.shaderCache.delete(n.code);return this.materialCache.delete(t),this}getVertexShaderStage(t){return this._getShaderStage(t.vertexShader)}getFragmentShaderStage(t){return this._getShaderStage(t.fragmentShader)}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(t){const e=this.materialCache;let n=e.get(t);return n===void 0&&(n=new Set,e.set(t,n)),n}_getShaderStage(t){const e=this.shaderCache;let n=e.get(t);return n===void 0&&(n=new L_(t),e.set(t,n)),n}}class L_{constructor(t){this.id=P_++,this.code=t,this.usedTimes=0}}function N_(s){return s===ws||s===Wo||s===Xo}function I_(s,t,e,n,i,a){const r=new Ef,l=new D_,o=new Set,c=[],h=new Map,d=n.logarithmicDepthBuffer,f={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distance",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function u(v){return o.add(v),v===0?"uv":`uv${v}`}function p(v,_,N,T,C,z){const U=T.fog,P=C.geometry,L=v.isMeshStandardMaterial||v.isMeshLambertMaterial||v.isMeshPhongMaterial?T.environment:null,$=v.isMeshStandardMaterial||v.isMeshLambertMaterial&&!v.envMap||v.isMeshPhongMaterial&&!v.envMap,V=t.get(v.envMap||L,$),et=f[v.type];let X=n.precision;v.precision!==null&&(X=n.getMaxPrecision(v.precision),X!==v.precision&&ie("WebGLProgram.getParameters:",v.precision,"not supported, using",X,"instead."));const it=P.morphAttributes.position||P.morphAttributes.normal||P.morphAttributes.color,gt=it!==void 0?it.length:0;let yt=0;P.morphAttributes.position!==void 0&&(yt=1),P.morphAttributes.normal!==void 0&&(yt=2),P.morphAttributes.color!==void 0&&(yt=3);let It,Z,ft,Pt;if(et){const ht=bi[et];It=ht.vertexShader,Z=ht.fragmentShader}else{It=v.vertexShader,Z=v.fragmentShader;const ht=l.getVertexShaderStage(v),Ht=l.getFragmentShaderStage(v);l.update(v,ht,Ht),ft=ht.id,Pt=Ht.id}const Lt=s.getRenderTarget(),St=s.state.buffers.depth.getReversed(),Yt=C.isInstancedMesh===!0,_e=C.isBatchedMesh===!0,Ft=!!v.map,Zt=!!v.matcap,ue=!!V,se=ue&&V.isPMREMTexture===!0,Je=!!v.aoMap,Te=!!v.lightMap,ln=!!v.bumpMap&&v.wireframe===!1,Ne=!!v.normalMap,bn=!!v.displacementMap,je=!!v.emissiveMap,cn=!!v.metalnessMap,gn=!!v.roughnessMap,Ve=v.anisotropy>0,G=v.clearcoat>0,vn=v.diffuseRoughness>0,Ie=v.dispersion>0,oe=v.retroreflectivity>0,ut=v.iridescence>0,ae=v.sheen>0,$t=v.transmission>0,Gt=Ve&&!!v.anisotropyMap,A=G&&!!v.clearcoatMap,x=G&&!!v.clearcoatNormalMap,W=G&&!!v.clearcoatRoughnessMap,dt=vn&&!!v.diffuseRoughnessMap,nt=ut&&!!v.iridescenceMap,vt=ut&&!!v.iridescenceThicknessMap,_t=ae&&!!v.sheenColorMap,j=ae&&!!v.sheenRoughnessMap,tt=!!v.specularMap,xt=!!v.specularColorMap,Nt=!!v.specularIntensityMap,I=$t&&!!v.transmissionMap,Q=$t&&!!v.thicknessMap,ct=!!v.gradientMap,pt=!!v.alphaMap,Mt=v.alphaTest>0,wt=!!v.alphaHash,Kt=!!v.extensions;let B=wi;v.toneMapped&&(Lt===null||Lt.isXRRenderTarget===!0)&&(B=s.toneMapping);const st=se?V.isCompressedCubeTexture?V.image[0].mipmaps:V.mipmaps:null,rt={shaderID:et,shaderType:v.type,shaderName:v.name,vertexShader:It,fragmentShader:Z,defines:v.defines,customVertexShaderID:ft,customFragmentShaderID:Pt,isRawShaderMaterial:v.isRawShaderMaterial===!0,glslVersion:v.glslVersion,precision:X,batching:_e,batchingColor:_e&&C._colorsTexture!==null,instancing:Yt,instancingColor:Yt&&C.instanceColor!==null,instancingMorph:Yt&&C.morphTexture!==null,outputColorSpace:Lt===null?s.outputColorSpace:Lt.isXRRenderTarget===!0?Lt.texture.colorSpace:Se.workingColorSpace,alphaToCoverage:!!v.alphaToCoverage,map:Ft,matcap:Zt,envMap:ue,envMapMode:ue&&V.mapping,envMapPMREM:se,envMapMaxLod:se?st.length-1:null,envMapSize:se?st[0].width:null,aoMap:Je,lightMap:Te,bumpMap:ln,normalMap:Ne,displacementMap:bn,emissiveMap:je,normalMapObjectSpace:Ne&&v.normalMapType===Lm,normalMapTangentSpace:Ne&&v.normalMapType===lr,packedNormalMap:Ne&&v.normalMapType===lr&&N_(v.normalMap.format),metalnessMap:cn,roughnessMap:gn,anisotropy:Ve,anisotropyMap:Gt,clearcoat:G,clearcoatMap:A,clearcoatNormalMap:x,clearcoatRoughnessMap:W,diffuseRoughness:vn,diffuseRoughnessMap:dt,dispersion:Ie,retroreflection:oe,iridescence:ut,iridescenceMap:nt,iridescenceThicknessMap:vt,sheen:ae,sheenColorMap:_t,sheenRoughnessMap:j,specularMap:tt,specularColorMap:xt,specularIntensityMap:Nt,transmission:$t,transmissionMap:I,thicknessMap:Q,gradientMap:ct,opaque:v.transparent===!1&&v.blending===Qa&&v.alphaToCoverage===!1,alphaMap:pt,alphaTest:Mt,alphaHash:wt,combine:v.combine,mapUv:Ft&&u(v.map.channel),aoMapUv:Je&&u(v.aoMap.channel),lightMapUv:Te&&u(v.lightMap.channel),bumpMapUv:ln&&u(v.bumpMap.channel),normalMapUv:Ne&&u(v.normalMap.channel),displacementMapUv:bn&&u(v.displacementMap.channel),emissiveMapUv:je&&u(v.emissiveMap.channel),metalnessMapUv:cn&&u(v.metalnessMap.channel),roughnessMapUv:gn&&u(v.roughnessMap.channel),anisotropyMapUv:Gt&&u(v.anisotropyMap.channel),clearcoatMapUv:A&&u(v.clearcoatMap.channel),clearcoatNormalMapUv:x&&u(v.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:W&&u(v.clearcoatRoughnessMap.channel),diffuseRoughnessMapUv:dt&&u(v.diffuseRoughnessMap.channel),iridescenceMapUv:nt&&u(v.iridescenceMap.channel),iridescenceThicknessMapUv:vt&&u(v.iridescenceThicknessMap.channel),sheenColorMapUv:_t&&u(v.sheenColorMap.channel),sheenRoughnessMapUv:j&&u(v.sheenRoughnessMap.channel),specularMapUv:tt&&u(v.specularMap.channel),specularColorMapUv:xt&&u(v.specularColorMap.channel),specularIntensityMapUv:Nt&&u(v.specularIntensityMap.channel),transmissionMapUv:I&&u(v.transmissionMap.channel),thicknessMapUv:Q&&u(v.thicknessMap.channel),alphaMapUv:pt&&u(v.alphaMap.channel),vertexTangents:!!P.attributes.tangent&&(Ne||Ve),vertexNormals:!!P.attributes.normal,vertexColors:v.vertexColors,vertexAlphas:v.vertexColors===!0&&!!P.attributes.color&&P.attributes.color.itemSize===4,pointsUvs:C.isPoints===!0&&!!P.attributes.uv&&(Ft||pt),fog:!!U,useFog:v.fog===!0,fogExp2:!!U&&U.isFogExp2,flatShading:v.wireframe===!1&&(v.flatShading===!0||P.attributes.normal===void 0&&Ne===!1&&(v.isMeshLambertMaterial||v.isMeshPhongMaterial||v.isMeshStandardMaterial||v.isMeshPhysicalMaterial)),sizeAttenuation:v.sizeAttenuation===!0,logarithmicDepthBuffer:d,reversedDepthBuffer:St,skinning:C.isSkinnedMesh===!0,hasPositionAttribute:P.attributes.position!==void 0,morphTargets:P.morphAttributes.position!==void 0,morphNormals:P.morphAttributes.normal!==void 0,morphColors:P.morphAttributes.color!==void 0,morphTargetsCount:gt,morphTextureStride:yt,numSunLights:_.sun.length,numDirLights:_.directional.length,numPointLights:_.point.length,numSpotLights:_.spot.length,numSpotLightMaps:_.spotLightMap.length,numRectAreaLights:_.rectArea.length,numHemiLights:_.hemi.length,numSunLightShadows:_.sunShadowMap.length,numDirLightShadows:_.directionalShadowMap.length,numPointLightShadows:_.pointShadowMap.length,numSpotLightShadows:_.spotShadowMap.length,numSpotLightShadowsWithMaps:_.numSpotLightShadowsWithMaps,numLightProbeGrids:z.filter(ht=>ht.texture!==null).length,numClippingPlanes:a.numPlanes,numClipIntersection:a.numIntersection,dithering:v.dithering,shadowMapEnabled:s.shadowMap.enabled&&N.length>0,shadowMapType:s.shadowMap.type,toneMapping:B,decodeVideoTexture:Ft&&v.map.isVideoTexture===!0&&Se.getTransfer(v.map.colorSpace)===Be,decodeVideoTextureEmissive:je&&v.emissiveMap.isVideoTexture===!0&&Se.getTransfer(v.emissiveMap.colorSpace)===Be,premultipliedAlpha:v.premultipliedAlpha,doubleSided:v.side===Qe,flipSided:v.side===Gn,useDepthPacking:v.depthPacking>=0,depthPacking:v.depthPacking||0,index0AttributeName:v.index0AttributeName,extensionClipCullDistance:Kt&&v.extensions.clipCullDistance===!0&&e.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(Kt&&v.extensions.multiDraw===!0||_e)&&e.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:e.has("KHR_parallel_shader_compile"),customProgramCacheKey:v.customProgramCacheKey()};return rt.vertexUv1s=o.has(1),rt.vertexUv2s=o.has(2),rt.vertexUv3s=o.has(3),o.clear(),rt}function S(v){const _=[];if(v.shaderID?_.push(v.shaderID):(_.push(v.customVertexShaderID),_.push(v.customFragmentShaderID)),v.defines!==void 0)for(const N in v.defines)_.push(N),_.push(v.defines[N]);return v.isRawShaderMaterial===!1&&(m(_,v),g(_,v)),_.push(v.customProgramCacheKey),_.join()}function m(v,_){v.push(_.precision),v.push(_.outputColorSpace),v.push(_.envMapMode),v.push(_.envMapPMREM),v.push(_.envMapMaxLod),v.push(_.envMapSize),v.push(_.mapUv),v.push(_.alphaMapUv),v.push(_.lightMapUv),v.push(_.aoMapUv),v.push(_.bumpMapUv),v.push(_.normalMapUv),v.push(_.displacementMapUv),v.push(_.emissiveMapUv),v.push(_.metalnessMapUv),v.push(_.roughnessMapUv),v.push(_.anisotropyMapUv),v.push(_.clearcoatMapUv),v.push(_.clearcoatNormalMapUv),v.push(_.clearcoatRoughnessMapUv),v.push(_.diffuseRoughnessMapUv),v.push(_.iridescenceMapUv),v.push(_.iridescenceThicknessMapUv),v.push(_.sheenColorMapUv),v.push(_.sheenRoughnessMapUv),v.push(_.specularMapUv),v.push(_.specularColorMapUv),v.push(_.specularIntensityMapUv),v.push(_.transmissionMapUv),v.push(_.thicknessMapUv),v.push(_.combine),v.push(_.fogExp2),v.push(_.sizeAttenuation),v.push(_.morphTargetsCount),v.push(_.numSunLights),v.push(_.numDirLights),v.push(_.numPointLights),v.push(_.numSpotLights),v.push(_.numSpotLightMaps),v.push(_.numHemiLights),v.push(_.numRectAreaLights),v.push(_.numSunLightShadows),v.push(_.numDirLightShadows),v.push(_.numPointLightShadows),v.push(_.numSpotLightShadows),v.push(_.numSpotLightShadowsWithMaps),v.push(_.numLightProbeGrids),v.push(_.shadowMapType),v.push(_.toneMapping),v.push(_.numClippingPlanes),v.push(_.numClipIntersection),v.push(_.depthPacking)}function g(v,_){r.disableAll(),_.instancing&&r.enable(0),_.instancingColor&&r.enable(1),_.instancingMorph&&r.enable(2),_.matcap&&r.enable(3),_.envMap&&r.enable(4),_.normalMapObjectSpace&&r.enable(5),_.normalMapTangentSpace&&r.enable(6),_.clearcoat&&r.enable(7),_.iridescence&&r.enable(8),_.alphaTest&&r.enable(9),_.vertexColors&&r.enable(10),_.vertexAlphas&&r.enable(11),_.vertexUv1s&&r.enable(12),_.vertexUv2s&&r.enable(13),_.vertexUv3s&&r.enable(14),_.vertexTangents&&r.enable(15),_.anisotropy&&r.enable(16),_.alphaHash&&r.enable(17),_.batching&&r.enable(18),_.dispersion&&r.enable(19),_.retroreflection&&r.enable(24),_.diffuseRoughness&&r.enable(25),_.batchingColor&&r.enable(20),_.gradientMap&&r.enable(21),_.packedNormalMap&&r.enable(22),_.vertexNormals&&r.enable(23),v.push(r.mask),r.disableAll(),_.fog&&r.enable(0),_.useFog&&r.enable(1),_.flatShading&&r.enable(2),_.logarithmicDepthBuffer&&r.enable(3),_.reversedDepthBuffer&&r.enable(4),_.skinning&&r.enable(5),_.morphTargets&&r.enable(6),_.morphNormals&&r.enable(7),_.morphColors&&r.enable(8),_.premultipliedAlpha&&r.enable(9),_.shadowMapEnabled&&r.enable(10),_.doubleSided&&r.enable(11),_.flipSided&&r.enable(12),_.useDepthPacking&&r.enable(13),_.dithering&&r.enable(14),_.transmission&&r.enable(15),_.sheen&&r.enable(16),_.opaque&&r.enable(17),_.pointsUvs&&r.enable(18),_.decodeVideoTexture&&r.enable(19),_.decodeVideoTextureEmissive&&r.enable(20),_.alphaToCoverage&&r.enable(21),_.numLightProbeGrids>0&&r.enable(22),_.hasPositionAttribute&&r.enable(23),v.push(r.mask)}function b(v){const _=f[v.type];let N;if(_){const T=bi[_];N=Y0.clone(T.uniforms)}else N=v.uniforms;return N}function w(v,_){let N=h.get(_);return N!==void 0?++N.usedTimes:(N=new C_(s,_,v,i),c.push(N),h.set(_,N)),N}function y(v){if(--v.usedTimes===0){const _=c.indexOf(v);c[_]=c[c.length-1],c.pop(),h.delete(v.cacheKey),v.destroy()}}function R(v){l.remove(v)}function E(){l.dispose()}return{getParameters:p,getProgramCacheKey:S,getUniforms:b,acquireProgram:w,releaseProgram:y,releaseShaderCache:R,programs:c,dispose:E}}function O_(){let s=new WeakMap;function t(r){return s.has(r)}function e(r){let l=s.get(r);return l===void 0&&(l={},s.set(r,l)),l}function n(r){s.delete(r)}function i(r,l,o){s.get(r)[l]=o}function a(){s=new WeakMap}return{has:t,get:e,remove:n,update:i,dispose:a}}function U_(s,t){return s.groupOrder!==t.groupOrder?s.groupOrder-t.groupOrder:s.renderOrder!==t.renderOrder?s.renderOrder-t.renderOrder:s.material.id!==t.material.id?s.material.id-t.material.id:s.materialVariant!==t.materialVariant?s.materialVariant-t.materialVariant:s.z!==t.z?s.z-t.z:s.id-t.id}function Du(s,t){return s.groupOrder!==t.groupOrder?s.groupOrder-t.groupOrder:s.renderOrder!==t.renderOrder?s.renderOrder-t.renderOrder:s.z!==t.z?t.z-s.z:s.id-t.id}function Lu(){const s=[];let t=0;const e=[],n=[],i=[];function a(){t=0,e.length=0,n.length=0,i.length=0}function r(f){let u=0;return f.isInstancedMesh&&(u+=2),f.isSkinnedMesh&&(u+=1),u}function l(f,u,p,S,m,g){let b=s[t];return b===void 0?(b={id:f.id,object:f,geometry:u,material:p,materialVariant:r(f),groupOrder:S,renderOrder:f.renderOrder,z:m,group:g},s[t]=b):(b.id=f.id,b.object=f,b.geometry=u,b.material=p,b.materialVariant=r(f),b.groupOrder=S,b.renderOrder=f.renderOrder,b.z=m,b.group=g),t++,b}function o(f,u,p,S,m,g,b){b.reversedDepth===!0&&(m=-m);const w=l(f,u,p,S,m,g);p.transmission>0?n.push(w):p.transparent===!0?i.push(w):e.push(w)}function c(f,u,p,S,m,g){const b=l(f,u,p,S,m,g);p.transmission>0?n.unshift(b):p.transparent===!0?i.unshift(b):e.unshift(b)}function h(f,u){e.length>1&&e.sort(f||U_),n.length>1&&n.sort(u||Du),i.length>1&&i.sort(u||Du)}function d(){for(let f=t,u=s.length;f<u;f++){const p=s[f];if(p.id===null)break;p.id=null,p.object=null,p.geometry=null,p.material=null,p.group=null}}return{opaque:e,transmissive:n,transparent:i,init:a,push:o,unshift:c,finish:d,sort:h}}function F_(){let s=new WeakMap;function t(n,i){const a=s.get(n);let r;return a===void 0?(r=new Lu,s.set(n,[r])):i>=a.length?(r=new Lu,a.push(r)):r=a[i],r}function e(){s=new WeakMap}return{get:t,dispose:e}}function B_(){const s={};return{get:function(t){if(s[t.id]!==void 0)return s[t.id];let e;switch(t.type){case"SunLight":case"DirectionalLight":e={direction:new O,color:new Dt};break;case"SpotLight":e={position:new O,direction:new O,color:new Dt,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":e={position:new O,color:new Dt,distance:0,decay:0};break;case"HemisphereLight":e={direction:new O,skyColor:new Dt,groundColor:new Dt};break;case"RectAreaLight":e={color:new Dt,position:new O,halfWidth:new O,halfHeight:new O};break}return s[t.id]=e,e}}}function k_(){const s={};return{get:function(t){if(s[t.id]!==void 0)return s[t.id];let e;switch(t.type){case"SunLight":case"DirectionalLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Ut};break;case"SpotLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Ut};break;case"PointLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Ut,shadowCameraNear:1,shadowCameraFar:1e3};break}return s[t.id]=e,e}}}let z_=0;function G_(s,t){return(t.castShadow?2:0)-(s.castShadow?2:0)+(t.map?1:0)-(s.map?1:0)}function H_(s){const t=new B_,e=k_(),n={version:0,hash:{sunLength:-1,directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numSunShadows:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1},ambient:[0,0,0],sun:[],sunShadow:[],sunShadowMap:[],sunShadowMatrix:[],sunShadowCascade:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0},i=new O,a=new ke,r=new ke;function l(c){let h=0,d=0,f=0,u=0,p=0,S=0,m=0,g=0,b=0,w=0,y=0,R=0,E=0,v=0,_=0,N=0;c.sort(G_);for(let C=0,z=c.length;C<z;C++){const U=c[C],P=U.color,L=U.intensity,$=U.distance;let V=null;if(U.shadow&&U.shadow.map&&(U.shadow.map.texture.format===ws?V=U.shadow.map.texture:V=U.shadow.map.depthTexture||U.shadow.map.texture),U.isAmbientLight)h+=P.r*L,d+=P.g*L,f+=P.b*L;else if(U.isSunLight){const et=t.get(U);if(et.color.copy(U.color).multiplyScalar(U.intensity),U.castShadow){const X=U.shadow,it=e.get(U);it.shadowIntensity=X.intensity,it.shadowBias=X.bias,it.shadowNormalBias=X.normalBias,it.shadowRadius=X.radius,it.shadowMapSize.copy(X.mapSize).multiply(X.getFrameExtents()),n.sunShadow[p]=it,n.sunShadowMap[p]=V;const gt=X.getViewportCount();for(let yt=0;yt<gt;yt++)n.sunShadowMatrix[S+yt]=X.getMatrix(yt),n.sunShadowCascade[S+yt]=X._cascadeData[yt];S+=gt,p++}n.sun[u]=et,u++}else if(U.isDirectionalLight){const et=t.get(U);if(et.color.copy(U.color).multiplyScalar(U.intensity),U.castShadow){const X=U.shadow,it=e.get(U);it.shadowIntensity=X.intensity,it.shadowBias=X.bias,it.shadowNormalBias=X.normalBias,it.shadowRadius=X.radius,it.shadowMapSize=X.mapSize,n.directionalShadow[m]=it,n.directionalShadowMap[m]=V,n.directionalShadowMatrix[m]=U.shadow.matrix,R++}n.directional[m]=et,m++}else if(U.isSpotLight){const et=t.get(U);et.position.setFromMatrixPosition(U.matrixWorld),et.color.copy(P).multiplyScalar(L),et.distance=$,et.coneCos=Math.cos(U.angle),et.penumbraCos=Math.cos(U.angle*(1-U.penumbra)),et.decay=U.decay,n.spot[b]=et;const X=U.shadow;if(U.map&&(n.spotLightMap[_]=U.map,_++,X.updateMatrices(U),U.castShadow&&N++),n.spotLightMatrix[b]=X.matrix,U.castShadow){const it=e.get(U);it.shadowIntensity=X.intensity,it.shadowBias=X.bias,it.shadowNormalBias=X.normalBias,it.shadowRadius=X.radius,it.shadowMapSize=X.mapSize,n.spotShadow[b]=it,n.spotShadowMap[b]=V,v++}b++}else if(U.isRectAreaLight){const et=t.get(U);et.color.copy(P).multiplyScalar(L),et.halfWidth.set(U.width*.5,0,0),et.halfHeight.set(0,U.height*.5,0),n.rectArea[w]=et,w++}else if(U.isPointLight){const et=t.get(U);if(et.color.copy(U.color).multiplyScalar(U.intensity),et.distance=U.distance,et.decay=U.decay,U.castShadow){const X=U.shadow,it=e.get(U);it.shadowIntensity=X.intensity,it.shadowBias=X.bias,it.shadowNormalBias=X.normalBias,it.shadowRadius=X.radius,it.shadowMapSize=X.mapSize,it.shadowCameraNear=X.camera.near,it.shadowCameraFar=X.camera.far,n.pointShadow[g]=it,n.pointShadowMap[g]=V,n.pointShadowMatrix[g]=U.shadow.matrix,E++}n.point[g]=et,g++}else if(U.isHemisphereLight){const et=t.get(U);et.skyColor.copy(U.color).multiplyScalar(L),et.groundColor.copy(U.groundColor).multiplyScalar(L),n.hemi[y]=et,y++}}w>0&&(s.has("OES_texture_float_linear")===!0?(n.rectAreaLTC1=Ct.LTC_FLOAT_1,n.rectAreaLTC2=Ct.LTC_FLOAT_2):(n.rectAreaLTC1=Ct.LTC_HALF_1,n.rectAreaLTC2=Ct.LTC_HALF_2)),n.ambient[0]=h,n.ambient[1]=d,n.ambient[2]=f;const T=n.hash;(T.sunLength!==u||T.directionalLength!==m||T.pointLength!==g||T.spotLength!==b||T.rectAreaLength!==w||T.hemiLength!==y||T.numSunShadows!==p||T.numDirectionalShadows!==R||T.numPointShadows!==E||T.numSpotShadows!==v||T.numSpotMaps!==_)&&(n.sun.length=u,n.directional.length=m,n.spot.length=b,n.rectArea.length=w,n.point.length=g,n.hemi.length=y,n.sunShadow.length=p,n.sunShadowMap.length=p,n.sunShadowMatrix.length=S,n.sunShadowCascade.length=S,n.directionalShadow.length=R,n.directionalShadowMap.length=R,n.directionalShadowMatrix.length=R,n.pointShadow.length=E,n.pointShadowMap.length=E,n.pointShadowMatrix.length=E,n.spotShadow.length=v,n.spotShadowMap.length=v,n.spotLightMatrix.length=v+_-N,n.spotLightMap.length=_,n.numSpotLightShadowsWithMaps=N,T.sunLength=u,T.directionalLength=m,T.pointLength=g,T.spotLength=b,T.rectAreaLength=w,T.hemiLength=y,T.numSunShadows=p,T.numDirectionalShadows=R,T.numPointShadows=E,T.numSpotShadows=v,T.numSpotMaps=_,n.version=z_++)}function o(c,h){let d=0,f=0,u=0,p=0,S=0,m=0;const g=h.matrixWorldInverse;for(let b=0,w=c.length;b<w;b++){const y=c[b];if(y.isSunLight){const R=n.sun[d];R.direction.setFromMatrixPosition(y.matrixWorld),R.direction.transformDirection(g),d++}else if(y.isDirectionalLight){const R=n.directional[f];R.direction.setFromMatrixPosition(y.matrixWorld),i.setFromMatrixPosition(y.target.matrixWorld),R.direction.sub(i),R.direction.transformDirection(g),f++}else if(y.isSpotLight){const R=n.spot[p];R.position.setFromMatrixPosition(y.matrixWorld),R.position.applyMatrix4(g),R.direction.setFromMatrixPosition(y.matrixWorld),i.setFromMatrixPosition(y.target.matrixWorld),R.direction.sub(i),R.direction.transformDirection(g),p++}else if(y.isRectAreaLight){const R=n.rectArea[S];R.position.setFromMatrixPosition(y.matrixWorld),R.position.applyMatrix4(g),r.identity(),a.copy(y.matrixWorld),a.premultiply(g),r.extractRotation(a),R.halfWidth.set(y.width*.5,0,0),R.halfHeight.set(0,y.height*.5,0),R.halfWidth.applyMatrix4(r),R.halfHeight.applyMatrix4(r),S++}else if(y.isPointLight){const R=n.point[u];R.position.setFromMatrixPosition(y.matrixWorld),R.position.applyMatrix4(g),u++}else if(y.isHemisphereLight){const R=n.hemi[m];R.direction.setFromMatrixPosition(y.matrixWorld),R.direction.transformDirection(g),m++}}}return{setup:l,setupView:o,state:n}}function Nu(s){const t=new H_(s),e=[],n=[],i=[];function a(d){h.camera=d,e.length=0,n.length=0,i.length=0}function r(d){d.isLightProbeGrid?i.push(d):e.push(d)}function l(d){n.push(d)}function o(){t.setup(e),i.sort((d,f)=>d.priority-f.priority||d.id-f.id)}function c(d){t.setupView(e,d)}const h={lightsArray:e,shadowsArray:n,lightProbeGridArray:i,camera:null,lights:t,transmissionRenderTarget:{},textureUnits:0};return{init:a,state:h,setupLights:o,setupLightsView:c,pushLight:r,pushShadow:l}}function V_(s){let t=new WeakMap;function e(i,a=0){const r=t.get(i);let l;return r===void 0?(l=new Nu(s),t.set(i,[l])):a>=r.length?(l=new Nu(s),r.push(l)):l=r[a],l}function n(){t=new WeakMap}return{get:e,dispose:n}}const W_=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,X_=`uniform sampler2D shadow_pass;
uniform vec2 resolution;
uniform float radius;
void main() {
	const float samples = float( VSM_SAMPLES );
	float mean = 0.0;
	float squared_mean = 0.0;
	float uvStride = samples <= 1.0 ? 0.0 : 2.0 / ( samples - 1.0 );
	float uvStart = samples <= 1.0 ? 0.0 : - 1.0;
	for ( float i = 0.0; i < samples; i ++ ) {
		float uvOffset = uvStart + i * uvStride;
		#ifdef HORIZONTAL_PASS
			vec2 distribution = textureLod( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution, 0.0 ).rg;
			mean += distribution.x;
			squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;
		#else
			float depth = textureLod( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution, 0.0 ).r;
			mean += depth;
			squared_mean += depth * depth;
		#endif
	}
	mean = mean / samples;
	squared_mean = squared_mean / samples;
	float std_dev = sqrt( max( 0.0, squared_mean - mean * mean ) );
	gl_FragColor = vec4( mean, std_dev, 0.0, 1.0 );
}`,q_=[new O(1,0,0),new O(-1,0,0),new O(0,1,0),new O(0,-1,0),new O(0,0,1),new O(0,0,-1)],Y_=[new O(0,-1,0),new O(0,-1,0),new O(0,0,1),new O(0,0,-1),new O(0,-1,0),new O(0,-1,0)],Iu=new ke,Xa=new O,pc=new O;function $_(s,t,e){let n=new dr;const i=new Ut,a=new Ut,r=new an,l=new kf,o=new j0,c={},h=e.maxTextureSize,d={[Ms]:Gn,[Gn]:Ms,[Qe]:Qe},f=new Ti({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new Ut},radius:{value:4}},vertexShader:W_,fragmentShader:X_}),u=f.clone();u.defines.HORIZONTAL_PASS=1;const p=new Hn;p.setAttribute("position",new Un(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));const S=new J(p,f),m=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=Io;let g=this.type;this.render=function(E,v,_){if(m.enabled===!1||m.autoUpdate===!1&&m.needsUpdate===!1||E.length===0)return;this.type===tf&&(ie("WebGLShadowMap: PCFSoftShadowMap has been removed. Using PCFShadowMap instead."),this.type=Io);const N=s.getRenderTarget(),T=s.getActiveCubeFace(),C=s.getActiveMipmapLevel(),z=s.state;z.setBlending(pa),z.buffers.depth.getReversed()===!0?z.buffers.color.setClear(0,0,0,0):z.buffers.color.setClear(1,1,1,1),z.buffers.depth.setTest(!0),z.setScissorTest(!1);const U=g!==this.type;U&&v.traverse(function(P){P.material&&(Array.isArray(P.material)?P.material.forEach(L=>L.needsUpdate=!0):P.material.needsUpdate=!0)});for(let P=0,L=E.length;P<L;P++){const $=E[P],V=$.shadow;if(V===void 0){ie("WebGLShadowMap:",$,"has no shadow.");continue}if(V.autoUpdate===!1&&V.needsUpdate===!1)continue;i.copy(V.mapSize);const et=V.getFrameExtents();i.multiply(et),a.copy(V.mapSize),(i.x>h||i.y>h)&&(i.x>h&&(a.x=Math.floor(h/et.x),i.x=a.x*et.x,V.mapSize.x=a.x),i.y>h&&(a.y=Math.floor(h/et.y),i.y=a.y*et.y,V.mapSize.y=a.y));const X=s.state.buffers.depth.getReversed();if(V.camera._reversedDepth=X,V.map===null||U===!0){if(V.map!==null&&(V.map.depthTexture!==null&&(V.map.depthTexture.dispose(),V.map.depthTexture=null),V.map.dispose()),this.type===Ka){if($.isPointLight){ie("WebGLShadowMap: VSM shadow maps are not supported for PointLights. Use PCF or BasicShadowMap instead.");continue}V.map=new si(i.x,i.y,{format:ws,type:mi,minFilter:mn,magFilter:mn,generateMipmaps:!1}),V.map.texture.name=$.name+".shadowMap",V.map.depthTexture=new ns(i.x,i.y,ni),V.map.depthTexture.name=$.name+".shadowMapDepth",V.map.depthTexture.format=Bi,V.map.depthTexture.compareFunction=null,V.map.depthTexture.minFilter=Me,V.map.depthTexture.magFilter=Me}else $.isPointLight?(V.map=new Gh(i.x),V.map.depthTexture=new Nf(i.x,ai)):(V.map=new si(i.x,i.y),V.map.depthTexture=new ns(i.x,i.y,ai)),V.map.depthTexture.name=$.name+".shadowMap",V.map.depthTexture.format=Bi,this.type===Io?(V.map.depthTexture.compareFunction=X?xf:Sf,V.map.depthTexture.minFilter=mn,V.map.depthTexture.magFilter=mn):(V.map.depthTexture.compareFunction=null,V.map.depthTexture.minFilter=Me,V.map.depthTexture.magFilter=Me);V.camera.updateProjectionMatrix()}V.map.isWebGLCubeRenderTarget!==!0&&(V.map.width!==i.x||V.map.height!==i.y)&&V.map.setSize(i.x,i.y);const it=V.map.isWebGLCubeRenderTarget?6:V.getViewportCount();$.isPointLight!==!0&&V.updateMatrices($,_);const gt=(V.camera.layers.mask&4294967294)!==0?V.camera.layers:_.layers;for(let yt=0;yt<it;yt++){const It=V.getCamera(yt);if($.isPointLight){const Z=V.camera,ft=V.matrix,Pt=$.distance||Z.far;Pt!==Z.far&&(Z.far=Pt,Z.updateProjectionMatrix()),Xa.setFromMatrixPosition($.matrixWorld),Z.position.copy(Xa),pc.copy(Z.position),pc.add(q_[yt]),Z.up.copy(Y_[yt]),Z.lookAt(pc),Z.updateMatrixWorld(),ft.makeTranslation(-Xa.x,-Xa.y,-Xa.z),Iu.multiplyMatrices(Z.projectionMatrix,Z.matrixWorldInverse),V._frustum.setFromProjectionMatrix(Iu,Z.coordinateSystem,Z.reversedDepth)}if(V.map.isWebGLCubeRenderTarget)s.setRenderTarget(V.map,yt),s.clear();else{yt===0&&(s.setRenderTarget(V.map),s.clear());const Z=V.getViewport(yt);r.set(a.x*Z.x,a.y*Z.y,a.x*Z.z,a.y*Z.w),z.viewport(r)}n=V.getFrustum(yt),y(v,_,It,$,gt,this.type)}V.isPointLightShadow!==!0&&this.type===Ka&&b(V,_),V.needsUpdate=!1}g=this.type,m.needsUpdate=!1,s.setRenderTarget(N,T,C)};function b(E,v){const _=t.update(S);f.defines.VSM_SAMPLES!==E.blurSamples&&(f.defines.VSM_SAMPLES=E.blurSamples,u.defines.VSM_SAMPLES=E.blurSamples,f.needsUpdate=!0,u.needsUpdate=!0),E.mapPass===null?E.mapPass=new si(i.x,i.y,{format:ws,type:mi}):(E.mapPass.width!==E.map.width||E.mapPass.height!==E.map.height)&&E.mapPass.setSize(E.map.width,E.map.height),f.uniforms.shadow_pass.value=E.map.depthTexture,f.uniforms.resolution.value.set(E.map.width,E.map.height),f.uniforms.radius.value=E.radius,s.setRenderTarget(E.mapPass),s.clear(),s.renderBufferDirect(v,null,_,f,S,null),u.uniforms.shadow_pass.value=E.mapPass.texture,u.uniforms.resolution.value.set(E.map.width,E.map.height),u.uniforms.radius.value=E.radius,s.setRenderTarget(E.map),s.clear(),s.renderBufferDirect(v,null,_,u,S,null)}function w(E,v,_,N){let T=null;const C=_.isPointLight===!0?E.customDistanceMaterial:E.customDepthMaterial;if(C!==void 0)T=C;else if(T=_.isPointLight===!0?o:l,s.localClippingEnabled&&v.clipShadows===!0&&Array.isArray(v.clippingPlanes)&&v.clippingPlanes.length!==0||v.displacementMap&&v.displacementScale!==0||v.alphaMap&&v.alphaTest>0||v.map&&v.alphaTest>0||v.alphaToCoverage===!0){const z=T.uuid,U=v.uuid;let P=c[z];P===void 0&&(P={},c[z]=P);let L=P[U];L===void 0&&(L=T.clone(),P[U]=L,v.addEventListener("dispose",R)),T=L}if(T.visible=v.visible,T.wireframe=v.wireframe,N===Ka?T.side=v.shadowSide!==null?v.shadowSide:v.side:T.side=v.shadowSide!==null?v.shadowSide:d[v.side],T.alphaMap=v.alphaMap,T.alphaTest=v.alphaToCoverage===!0?.5:v.alphaTest,T.map=v.map,T.clipShadows=v.clipShadows,T.clippingPlanes=v.clippingPlanes,T.clipIntersection=v.clipIntersection,T.displacementMap=v.displacementMap,T.displacementScale=v.displacementScale,T.displacementBias=v.displacementBias,T.wireframeLinewidth=v.wireframeLinewidth,T.linewidth=v.linewidth,_.isPointLight===!0&&T.isMeshDistanceMaterial===!0){const z=s.properties.get(T);z.light=_}return T}function y(E,v,_,N,T,C){if(E.visible===!1)return;if(E.layers.test(T)&&(E.isMesh||E.isLine||E.isPoints)&&(E.castShadow||E.receiveShadow&&C===Ka)&&(!E.frustumCulled||E.intersectsFrustum(n))){E.modelViewMatrix.multiplyMatrices(_.matrixWorldInverse,E.matrixWorld);const P=t.update(E),L=E.material;if(Array.isArray(L)){const $=P.groups;for(let V=0,et=$.length;V<et;V++){const X=$[V],it=L[X.materialIndex];if(it&&it.visible){const gt=w(E,it,N,C);E.onBeforeShadow(s,E,v,_,P,gt,X),s.renderBufferDirect(_,null,P,gt,E,X),E.onAfterShadow(s,E,v,_,P,gt,X)}}}else if(L.visible){const $=w(E,L,N,C);E.onBeforeShadow(s,E,v,_,P,$,null),s.renderBufferDirect(_,null,P,$,E,null),E.onAfterShadow(s,E,v,_,P,$,null)}}const U=E.children;for(let P=0,L=U.length;P<L;P++)y(U[P],v,_,N,T,C)}function R(E){E.target.removeEventListener("dispose",R);for(const _ in c){const N=c[_],T=E.target.uuid;T in N&&(N[T].dispose(),delete N[T])}}}function Z_(s,t){function e(){let I=!1;const Q=new an;let ct=null;const pt=new an(0,0,0,0);return{setMask:function(Mt){ct!==Mt&&!I&&(s.colorMask(Mt,Mt,Mt,Mt),ct=Mt)},setLocked:function(Mt){I=Mt},setClear:function(Mt,wt,Kt,B,st){st===!0&&(Mt*=B,wt*=B,Kt*=B),Q.set(Mt,wt,Kt,B),pt.equals(Q)===!1&&(s.clearColor(Mt,wt,Kt,B),pt.copy(Q))},reset:function(){I=!1,ct=null,pt.set(-1,0,0,0)}}}function n(){let I=!1,Q=!1,ct=null,pt=null,Mt=null;return{setReversed:function(wt){if(Q!==wt){const Kt=t.get("EXT_clip_control");wt?Kt.clipControlEXT(Kt.LOWER_LEFT_EXT,Kt.ZERO_TO_ONE_EXT):Kt.clipControlEXT(Kt.LOWER_LEFT_EXT,Kt.NEGATIVE_ONE_TO_ONE_EXT),Q=wt;const B=Mt;Mt=null,this.setClear(B)}},getReversed:function(){return Q},setTest:function(wt){wt?St(s.DEPTH_TEST):Yt(s.DEPTH_TEST)},setMask:function(wt){ct!==wt&&!I&&(s.depthMask(wt),ct=wt)},setFunc:function(wt){if(Q&&(wt=Hm[wt]),pt!==wt){switch(wt){case Dc:s.depthFunc(s.NEVER);break;case Lc:s.depthFunc(s.ALWAYS);break;case Nc:s.depthFunc(s.LESS);break;case rr:s.depthFunc(s.LEQUAL);break;case Ic:s.depthFunc(s.EQUAL);break;case Oc:s.depthFunc(s.GEQUAL);break;case Uc:s.depthFunc(s.GREATER);break;case Fc:s.depthFunc(s.NOTEQUAL);break;default:s.depthFunc(s.LEQUAL)}pt=wt}},setLocked:function(wt){I=wt},setClear:function(wt){Mt!==wt&&(Mt=wt,Q&&(wt=1-wt),s.clearDepth(wt))},reset:function(){I=!1,ct=null,pt=null,Mt=null,Q=!1}}}function i(){let I=!1,Q=null,ct=null,pt=null,Mt=null,wt=null,Kt=null,B=null,st=null;return{setTest:function(rt){I||(rt?St(s.STENCIL_TEST):Yt(s.STENCIL_TEST))},setMask:function(rt){Q!==rt&&!I&&(s.stencilMask(rt),Q=rt)},setFunc:function(rt,ht,Ht){(ct!==rt||pt!==ht||Mt!==Ht)&&(s.stencilFunc(rt,ht,Ht),ct=rt,pt=ht,Mt=Ht)},setOp:function(rt,ht,Ht){(wt!==rt||Kt!==ht||B!==Ht)&&(s.stencilOp(rt,ht,Ht),wt=rt,Kt=ht,B=Ht)},setLocked:function(rt){I=rt},setClear:function(rt){st!==rt&&(s.clearStencil(rt),st=rt)},reset:function(){I=!1,Q=null,ct=null,pt=null,Mt=null,wt=null,Kt=null,B=null,st=null}}}const a=new e,r=new n,l=new i;let o={};const c=new WeakMap;let h={},d={},f={},u=new WeakMap,p=[],S=null,m=!1,g=null,b=null,w=null,y=null,R=null,E=null,v=null,_=new Dt(0,0,0),N=0,T=!1,C=null,z=null,U=null,P=null,L=null;const $=s.getParameter(s.MAX_COMBINED_TEXTURE_IMAGE_UNITS);let V=!1,et=0;const X=s.getParameter(s.VERSION);X.indexOf("WebGL")!==-1?(et=parseFloat(/^WebGL (\d)/.exec(X)[1]),V=et>=1):X.indexOf("OpenGL ES")!==-1&&(et=parseFloat(/^OpenGL ES (\d)/.exec(X)[1]),V=et>=2);let it=null,gt={};const yt=s.getParameter(s.SCISSOR_BOX),It=s.getParameter(s.VIEWPORT),Z=new an().fromArray(yt),ft=new an().fromArray(It);function Pt(I,Q,ct,pt){const Mt=new Uint8Array(4),wt=s.createTexture();s.bindTexture(I,wt),s.texParameteri(I,s.TEXTURE_MIN_FILTER,s.NEAREST),s.texParameteri(I,s.TEXTURE_MAG_FILTER,s.NEAREST);for(let Kt=0;Kt<ct;Kt++)I===s.TEXTURE_3D||I===s.TEXTURE_2D_ARRAY?s.texImage3D(Q,0,s.RGBA,1,1,pt,0,s.RGBA,s.UNSIGNED_BYTE,Mt):s.texImage2D(Q+Kt,0,s.RGBA,1,1,0,s.RGBA,s.UNSIGNED_BYTE,Mt);return wt}const Lt={};Lt[s.TEXTURE_2D]=Pt(s.TEXTURE_2D,s.TEXTURE_2D,1),Lt[s.TEXTURE_CUBE_MAP]=Pt(s.TEXTURE_CUBE_MAP,s.TEXTURE_CUBE_MAP_POSITIVE_X,6),Lt[s.TEXTURE_2D_ARRAY]=Pt(s.TEXTURE_2D_ARRAY,s.TEXTURE_2D_ARRAY,1,1),Lt[s.TEXTURE_3D]=Pt(s.TEXTURE_3D,s.TEXTURE_3D,1,1),a.setClear(0,0,0,1),r.setClear(1),l.setClear(0),St(s.DEPTH_TEST),r.setFunc(rr),Ne(!1),bn(Ed),St(s.CULL_FACE),Te(pa);function St(I){h[I]!==!0&&(s.enable(I),h[I]=!0)}function Yt(I){h[I]!==!1&&(s.disable(I),h[I]=!1)}function _e(I,Q){return I===s.FRAMEBUFFER?f[s.DRAW_FRAMEBUFFER]===Q&&f[s.READ_FRAMEBUFFER]===Q?!1:(s.bindFramebuffer(s.FRAMEBUFFER,Q),f[s.DRAW_FRAMEBUFFER]=Q,f[s.READ_FRAMEBUFFER]=Q,!0):f[I]===Q?!1:(s.bindFramebuffer(I,Q),f[I]=Q,!0)}function Ft(I){return I===s.FRAMEBUFFER&&(I=s.DRAW_FRAMEBUFFER),f[I]||null}function Zt(I,Q){let ct=p,pt=!1;if(I){ct=u.get(Q),ct===void 0&&(ct=[],u.set(Q,ct));const Mt=I.textures;if(ct.length!==Mt.length||ct[0]!==s.COLOR_ATTACHMENT0){for(let wt=0,Kt=Mt.length;wt<Kt;wt++)ct[wt]=s.COLOR_ATTACHMENT0+wt;ct.length=Mt.length,pt=!0}}else ct[0]!==s.BACK&&(ct[0]=s.BACK,pt=!0);pt&&s.drawBuffers(ct)}function ue(I){return S!==I?(s.useProgram(I),S=I,!0):!1}const se={[da]:s.FUNC_ADD,[hm]:s.FUNC_SUBTRACT,[dm]:s.FUNC_REVERSE_SUBTRACT};se[um]=s.MIN,se[fm]=s.MAX;const Je={[pm]:s.ZERO,[mm]:s.ONE,[gm]:s.SRC_COLOR,[ef]:s.SRC_ALPHA,[Mm]:s.SRC_ALPHA_SATURATE,[_m]:s.DST_COLOR,[Sm]:s.DST_ALPHA,[vm]:s.ONE_MINUS_SRC_COLOR,[nf]:s.ONE_MINUS_SRC_ALPHA,[ym]:s.ONE_MINUS_DST_COLOR,[xm]:s.ONE_MINUS_DST_ALPHA,[bm]:s.CONSTANT_COLOR,[Em]:s.ONE_MINUS_CONSTANT_COLOR,[wm]:s.CONSTANT_ALPHA,[Tm]:s.ONE_MINUS_CONSTANT_ALPHA};function Te(I,Q,ct,pt,Mt,wt,Kt,B,st,rt){if(I===pa){m===!0&&(Yt(s.BLEND),m=!1);return}if(m===!1&&(St(s.BLEND),m=!0),I!==cm){if(I!==g||rt!==T){if((b!==da||R!==da)&&(s.blendEquation(s.FUNC_ADD),b=da,R=da),rt)switch(I){case Qa:s.blendFuncSeparate(s.ONE,s.ONE_MINUS_SRC_ALPHA,s.ONE,s.ONE_MINUS_SRC_ALPHA);break;case ei:s.blendFunc(s.ONE,s.ONE);break;case wd:s.blendFuncSeparate(s.ZERO,s.ONE_MINUS_SRC_COLOR,s.ZERO,s.ONE);break;case Td:s.blendFuncSeparate(s.DST_COLOR,s.ONE_MINUS_SRC_ALPHA,s.ZERO,s.ONE);break;default:Ae("WebGLState: Invalid blending: ",I);break}else switch(I){case Qa:s.blendFuncSeparate(s.SRC_ALPHA,s.ONE_MINUS_SRC_ALPHA,s.ONE,s.ONE_MINUS_SRC_ALPHA);break;case ei:s.blendFuncSeparate(s.SRC_ALPHA,s.ONE,s.ONE,s.ONE);break;case wd:Ae("WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true");break;case Td:Ae("WebGLState: MultiplyBlending requires material.premultipliedAlpha = true");break;default:Ae("WebGLState: Invalid blending: ",I);break}w=null,y=null,E=null,v=null,_.set(0,0,0),N=0,g=I,T=rt}return}Mt=Mt||Q,wt=wt||ct,Kt=Kt||pt,(Q!==b||Mt!==R)&&(s.blendEquationSeparate(se[Q],se[Mt]),b=Q,R=Mt),(ct!==w||pt!==y||wt!==E||Kt!==v)&&(s.blendFuncSeparate(Je[ct],Je[pt],Je[wt],Je[Kt]),w=ct,y=pt,E=wt,v=Kt),(B.equals(_)===!1||st!==N)&&(s.blendColor(B.r,B.g,B.b,st),_.copy(B),N=st),g=I,T=!1}function ln(I,Q){I.side===Qe?Yt(s.CULL_FACE):St(s.CULL_FACE);let ct=I.side===Gn;Q&&(ct=!ct),Ne(ct),I.blending===Qa&&I.transparent===!1?Te(pa):Te(I.blending,I.blendEquation,I.blendSrc,I.blendDst,I.blendEquationAlpha,I.blendSrcAlpha,I.blendDstAlpha,I.blendColor,I.blendAlpha,I.premultipliedAlpha),r.setFunc(I.depthFunc),r.setTest(I.depthTest),r.setMask(I.depthWrite),a.setMask(I.colorWrite);const pt=I.stencilWrite;l.setTest(pt),pt&&(l.setMask(I.stencilWriteMask),l.setFunc(I.stencilFunc,I.stencilRef,I.stencilFuncMask),l.setOp(I.stencilFail,I.stencilZFail,I.stencilZPass)),cn(I.polygonOffset,I.polygonOffsetFactor,I.polygonOffsetUnits),I.alphaToCoverage===!0?St(s.SAMPLE_ALPHA_TO_COVERAGE):Yt(s.SAMPLE_ALPHA_TO_COVERAGE)}function Ne(I){C!==I&&(I?s.frontFace(s.CW):s.frontFace(s.CCW),C=I)}function bn(I){I!==om?(St(s.CULL_FACE),I!==z&&(I===Ed?s.cullFace(s.BACK):I===lm?s.cullFace(s.FRONT):s.cullFace(s.FRONT_AND_BACK))):Yt(s.CULL_FACE),z=I}function je(I){I!==U&&(V&&s.lineWidth(I),U=I)}function cn(I,Q,ct){I?(St(s.POLYGON_OFFSET_FILL),(P!==Q||L!==ct)&&(P=Q,L=ct,r.getReversed()&&(Q=-Q,ct=-ct),s.polygonOffset(Q,ct))):Yt(s.POLYGON_OFFSET_FILL)}function gn(I){I?St(s.SCISSOR_TEST):Yt(s.SCISSOR_TEST)}function Ve(I){I===void 0&&(I=s.TEXTURE0+$-1),it!==I&&(s.activeTexture(I),it=I)}function G(I,Q,ct){ct===void 0&&(it===null?ct=s.TEXTURE0+$-1:ct=it);let pt=gt[ct];pt===void 0&&(pt={type:void 0,texture:void 0},gt[ct]=pt),(pt.type!==I||pt.texture!==Q)&&(it!==ct&&(s.activeTexture(ct),it=ct),s.bindTexture(I,Q||Lt[I]),pt.type=I,pt.texture=Q)}function vn(){const I=gt[it];I!==void 0&&I.type!==void 0&&(s.bindTexture(I.type,null),I.type=void 0,I.texture=void 0)}function Ie(){try{s.compressedTexImage2D(...arguments)}catch(I){Ae("WebGLState:",I)}}function oe(){try{s.compressedTexImage3D(...arguments)}catch(I){Ae("WebGLState:",I)}}function ut(){try{s.texSubImage2D(...arguments)}catch(I){Ae("WebGLState:",I)}}function ae(){try{s.texSubImage3D(...arguments)}catch(I){Ae("WebGLState:",I)}}function $t(){try{s.compressedTexSubImage2D(...arguments)}catch(I){Ae("WebGLState:",I)}}function Gt(){try{s.compressedTexSubImage3D(...arguments)}catch(I){Ae("WebGLState:",I)}}function A(){try{s.texStorage2D(...arguments)}catch(I){Ae("WebGLState:",I)}}function x(){try{s.texStorage3D(...arguments)}catch(I){Ae("WebGLState:",I)}}function W(){try{s.texImage2D(...arguments)}catch(I){Ae("WebGLState:",I)}}function dt(){try{s.texImage3D(...arguments)}catch(I){Ae("WebGLState:",I)}}function nt(I){return d[I]!==void 0?d[I]:s.getParameter(I)}function vt(I,Q){d[I]!==Q&&(s.pixelStorei(I,Q),d[I]=Q)}function _t(I){Z.equals(I)===!1&&(s.scissor(I.x,I.y,I.z,I.w),Z.copy(I))}function j(I){ft.equals(I)===!1&&(s.viewport(I.x,I.y,I.z,I.w),ft.copy(I))}function tt(I,Q){let ct=c.get(Q);ct===void 0&&(ct=new WeakMap,c.set(Q,ct));let pt=ct.get(I);pt===void 0&&(pt=s.getUniformBlockIndex(Q,I.name),s.uniformBlockBinding(Q,pt,pt),ct.set(I,pt))}function xt(I,Q,ct){const Mt=c.get(Q).get(I);o[Mt]!==ct&&(s.bindBufferBase(s.UNIFORM_BUFFER,Mt,ct),o[Mt]=ct)}function Nt(){s.disable(s.BLEND),s.disable(s.CULL_FACE),s.disable(s.DEPTH_TEST),s.disable(s.POLYGON_OFFSET_FILL),s.disable(s.SCISSOR_TEST),s.disable(s.STENCIL_TEST),s.disable(s.SAMPLE_ALPHA_TO_COVERAGE),s.blendEquation(s.FUNC_ADD),s.blendFunc(s.ONE,s.ZERO),s.blendFuncSeparate(s.ONE,s.ZERO,s.ONE,s.ZERO),s.blendColor(0,0,0,0),s.colorMask(!0,!0,!0,!0),s.clearColor(0,0,0,0),s.depthMask(!0),s.depthFunc(s.LESS),r.setReversed(!1),s.clearDepth(1),s.stencilMask(4294967295),s.stencilFunc(s.ALWAYS,0,4294967295),s.stencilOp(s.KEEP,s.KEEP,s.KEEP),s.clearStencil(0),s.cullFace(s.BACK),s.frontFace(s.CCW),s.polygonOffset(0,0),s.activeTexture(s.TEXTURE0),s.bindFramebuffer(s.FRAMEBUFFER,null),s.bindFramebuffer(s.DRAW_FRAMEBUFFER,null),s.bindFramebuffer(s.READ_FRAMEBUFFER,null),s.useProgram(null),s.lineWidth(1),s.scissor(0,0,s.canvas.width,s.canvas.height),s.viewport(0,0,s.canvas.width,s.canvas.height),s.pixelStorei(s.PACK_ALIGNMENT,4),s.pixelStorei(s.UNPACK_ALIGNMENT,4),s.pixelStorei(s.UNPACK_FLIP_Y_WEBGL,!1),s.pixelStorei(s.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),s.pixelStorei(s.UNPACK_COLORSPACE_CONVERSION_WEBGL,s.BROWSER_DEFAULT_WEBGL),s.pixelStorei(s.PACK_ROW_LENGTH,0),s.pixelStorei(s.PACK_SKIP_PIXELS,0),s.pixelStorei(s.PACK_SKIP_ROWS,0),s.pixelStorei(s.UNPACK_ROW_LENGTH,0),s.pixelStorei(s.UNPACK_IMAGE_HEIGHT,0),s.pixelStorei(s.UNPACK_SKIP_PIXELS,0),s.pixelStorei(s.UNPACK_SKIP_ROWS,0),s.pixelStorei(s.UNPACK_SKIP_IMAGES,0),h={},d={},it=null,gt={},f={},o={},u=new WeakMap,p=[],S=null,m=!1,g=null,b=null,w=null,y=null,R=null,E=null,v=null,_=new Dt(0,0,0),N=0,T=!1,C=null,z=null,U=null,P=null,L=null,Z.set(0,0,s.canvas.width,s.canvas.height),ft.set(0,0,s.canvas.width,s.canvas.height),a.reset(),r.reset(),l.reset()}return{buffers:{color:a,depth:r,stencil:l},enable:St,disable:Yt,bindFramebuffer:_e,getBoundFramebuffer:Ft,drawBuffers:Zt,useProgram:ue,setBlending:Te,setMaterial:ln,setFlipSided:Ne,setCullFace:bn,setLineWidth:je,setPolygonOffset:cn,setScissorTest:gn,activeTexture:Ve,bindTexture:G,unbindTexture:vn,compressedTexImage2D:Ie,compressedTexImage3D:oe,texImage2D:W,texImage3D:dt,pixelStorei:vt,getParameter:nt,updateUBOMapping:tt,uniformBlockBinding:xt,texStorage2D:A,texStorage3D:x,texSubImage2D:ut,texSubImage3D:ae,compressedTexSubImage2D:$t,compressedTexSubImage3D:Gt,scissor:_t,viewport:j,reset:Nt}}function K_(s,t,e,n,i,a,r){const l=t.has("WEBGL_multisampled_render_to_texture")?t.get("WEBGL_multisampled_render_to_texture"):null,o=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),c=new Ut,h=new WeakMap,d=new Set;let f;const u=new WeakMap,p=new Set,S=new FinalizationRegistry(A=>p.delete(A));let m=!1;try{m=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function g(A,x){return m?new OffscreenCanvas(A,x):hr("canvas")}function b(A,x,W){let dt=1;const nt=Gt(A);if((nt.width>W||nt.height>W)&&(dt=W/Math.max(nt.width,nt.height)),dt<1)if(typeof HTMLImageElement<"u"&&A instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&A instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&A instanceof ImageBitmap||typeof VideoFrame<"u"&&A instanceof VideoFrame){const vt=Math.floor(dt*nt.width),_t=Math.floor(dt*nt.height);f===void 0&&(f=g(vt,_t));const j=x?g(vt,_t):f;return j.width=vt,j.height=_t,j.getContext("2d").drawImage(A,0,0,vt,_t),ie("WebGLRenderer: Texture has been resized from ("+nt.width+"x"+nt.height+") to ("+vt+"x"+_t+")."),j}else return"data"in A&&ie("WebGLRenderer: Image in DataTexture is too big ("+nt.width+"x"+nt.height+")."),A;return A}function w(A){return A.type===ni&&(t.has("OES_texture_float_linear")===!1||t.has("EXT_color_buffer_float")===!1)?!1:A.generateMipmaps}function y(A){s.generateMipmap(A)}function R(A){return A.isWebGLCubeRenderTarget?s.TEXTURE_CUBE_MAP:A.isWebGL3DRenderTarget?s.TEXTURE_3D:A.isWebGLArrayRenderTarget||A.isCompressedArrayTexture?s.TEXTURE_2D_ARRAY:s.TEXTURE_2D}function E(A,x,W,dt,nt,vt=!1){if(A!==null){if(s[A]!==void 0)return s[A];ie("WebGLRenderer: Attempt to use non-existing WebGL internal format '"+A+"'")}let _t;dt&&(_t=t.get("EXT_texture_norm16"),_t||ie("WebGLRenderer: Unable to use normalized textures without EXT_texture_norm16 extension"));let j=x;if(x===s.RED&&(W===s.FLOAT&&(j=s.R32F),W===s.HALF_FLOAT&&(j=s.R16F),W===s.UNSIGNED_BYTE&&(j=s.R8),W===s.UNSIGNED_SHORT&&_t&&(j=_t.R16_EXT),W===s.SHORT&&_t&&(j=_t.R16_SNORM_EXT)),x===s.RED_INTEGER&&(W===s.UNSIGNED_BYTE&&(j=s.R8UI),W===s.UNSIGNED_SHORT&&(j=s.R16UI),W===s.UNSIGNED_INT&&(j=s.R32UI),W===s.BYTE&&(j=s.R8I),W===s.SHORT&&(j=s.R16I),W===s.INT&&(j=s.R32I)),x===s.RG&&(W===s.FLOAT&&(j=s.RG32F),W===s.HALF_FLOAT&&(j=s.RG16F),W===s.UNSIGNED_BYTE&&(j=s.RG8),W===s.UNSIGNED_SHORT&&_t&&(j=_t.RG16_EXT),W===s.SHORT&&_t&&(j=_t.RG16_SNORM_EXT)),x===s.RG_INTEGER&&(W===s.UNSIGNED_BYTE&&(j=s.RG8UI),W===s.UNSIGNED_SHORT&&(j=s.RG16UI),W===s.UNSIGNED_INT&&(j=s.RG32UI),W===s.BYTE&&(j=s.RG8I),W===s.SHORT&&(j=s.RG16I),W===s.INT&&(j=s.RG32I)),x===s.RGB_INTEGER&&(W===s.UNSIGNED_BYTE&&(j=s.RGB8UI),W===s.UNSIGNED_SHORT&&(j=s.RGB16UI),W===s.UNSIGNED_INT&&(j=s.RGB32UI),W===s.BYTE&&(j=s.RGB8I),W===s.SHORT&&(j=s.RGB16I),W===s.INT&&(j=s.RGB32I)),x===s.RGBA_INTEGER&&(W===s.UNSIGNED_BYTE&&(j=s.RGBA8UI),W===s.UNSIGNED_SHORT&&(j=s.RGBA16UI),W===s.UNSIGNED_INT&&(j=s.RGBA32UI),W===s.BYTE&&(j=s.RGBA8I),W===s.SHORT&&(j=s.RGBA16I),W===s.INT&&(j=s.RGBA32I)),x===s.RGB&&(W===s.UNSIGNED_SHORT&&_t&&(j=_t.RGB16_EXT),W===s.SHORT&&_t&&(j=_t.RGB16_SNORM_EXT),W===s.UNSIGNED_INT_5_9_9_9_REV&&(j=s.RGB9_E5),W===s.UNSIGNED_INT_10F_11F_11F_REV&&(j=s.R11F_G11F_B10F)),x===s.RGBA){const tt=vt?Yo:Se.getTransfer(nt);W===s.FLOAT&&(j=s.RGBA32F),W===s.HALF_FLOAT&&(j=s.RGBA16F),W===s.UNSIGNED_BYTE&&(j=tt===Be?s.SRGB8_ALPHA8:s.RGBA8),W===s.UNSIGNED_SHORT&&_t&&(j=_t.RGBA16_EXT),W===s.SHORT&&_t&&(j=_t.RGBA16_SNORM_EXT),W===s.UNSIGNED_SHORT_4_4_4_4&&(j=s.RGBA4),W===s.UNSIGNED_SHORT_5_5_5_1&&(j=s.RGB5_A1)}return(j===s.R16F||j===s.R32F||j===s.RG16F||j===s.RG32F||j===s.RGBA16F||j===s.RGBA32F)&&t.get("EXT_color_buffer_float"),j}function v(A,x){let W;return A?x===null||x===ai||x===Sa?W=s.DEPTH24_STENCIL8:x===ni?W=s.DEPTH32F_STENCIL8:x===or&&(W=s.DEPTH24_STENCIL8,ie("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):x===null||x===ai||x===Sa?W=s.DEPTH_COMPONENT24:x===ni?W=s.DEPTH_COMPONENT32F:x===or&&(W=s.DEPTH_COMPONENT16),W}function _(A,x){return w(A)===!0||A.isFramebufferTexture&&A.minFilter!==Me&&A.minFilter!==mn?Math.log2(Math.max(x.width,x.height))+1:A.mipmaps.length>0?A.mipmaps.length:A.isCompressedTexture&&Array.isArray(A.image)?x.mipmaps.length:1}function N(A){const x=new WeakRef(A);n.get(A).__ref=x,p.add(x),S.register(A,x,x)}function T(A){const x=n.get(A).__ref;x!==void 0&&(p.delete(x),S.unregister(x))}function C(A){U(A.target)}function z(A){P(A.target)}function U(A){A.removeEventListener("dispose",C),T(A),$(A),A.isVideoTexture&&h.delete(A),A.isHTMLTexture&&d.delete(A)}function P(A){A.removeEventListener("dispose",z),T(A),et(A)}function L(){for(const A of p){const x=A.deref();x!==void 0&&(x.isRenderTarget===!0?P(x):U(x))}p.clear(),d.clear()}function $(A){const x=n.get(A);if(x.__webglInit===void 0)return;const W=A.source,dt=u.get(W);if(dt){const nt=dt[x.__cacheKey];nt.usedTimes--,nt.usedTimes===0&&V(A),Object.keys(dt).length===0&&u.delete(W)}n.remove(A)}function V(A){const x=n.get(A);s.deleteTexture(x.__webglTexture);const W=A.source,dt=u.get(W);delete dt[x.__cacheKey],r.memory.textures--}function et(A){const x=n.get(A);x.__depthDisposeCallback&&x.__depthDisposeCallback();const W=A.depthTexture;if(W&&W.renderTarget===A&&U(W),A.isWebGLCubeRenderTarget)for(let nt=0;nt<6;nt++){if(Array.isArray(x.__webglFramebuffer[nt]))for(let vt=0;vt<x.__webglFramebuffer[nt].length;vt++)s.deleteFramebuffer(x.__webglFramebuffer[nt][vt]);else s.deleteFramebuffer(x.__webglFramebuffer[nt]);x.__webglDepthbuffer&&s.deleteRenderbuffer(x.__webglDepthbuffer[nt])}else{if(Array.isArray(x.__webglFramebuffer))for(let nt=0;nt<x.__webglFramebuffer.length;nt++)s.deleteFramebuffer(x.__webglFramebuffer[nt]);else s.deleteFramebuffer(x.__webglFramebuffer);if(x.__webglDepthbuffer&&s.deleteRenderbuffer(x.__webglDepthbuffer),x.__webglMultisampledFramebuffer&&s.deleteFramebuffer(x.__webglMultisampledFramebuffer),x.__webglColorRenderbuffer)for(let nt=0;nt<x.__webglColorRenderbuffer.length;nt++)x.__webglColorRenderbuffer[nt]&&s.deleteRenderbuffer(x.__webglColorRenderbuffer[nt]);x.__webglDepthRenderbuffer&&s.deleteRenderbuffer(x.__webglDepthRenderbuffer)}const dt=A.textures;for(let nt=0,vt=dt.length;nt<vt;nt++){const _t=n.get(dt[nt]);_t.__webglTexture&&(s.deleteTexture(_t.__webglTexture),r.memory.textures--),n.remove(dt[nt])}n.remove(A)}let X=0;function it(){X=0}function gt(){return X}function yt(A){X=A}function It(){const A=X;return A>=i.maxTextures&&ie("WebGLTextures: Trying to use "+(A+1)+" texture units while this GPU supports only "+i.maxTextures),X+=1,A}function Z(A){const x=[];return x.push(A.wrapS),x.push(A.wrapT),x.push(A.wrapR||0),x.push(A.magFilter),x.push(A.minFilter),x.push(A.anisotropy),x.push(A.internalFormat),x.push(A.format),x.push(A.type),x.push(A.generateMipmaps),x.push(A.mipmapsAutoUpdate),x.push(A.premultiplyAlpha),x.push(A.flipY),x.push(A.unpackAlignment),x.push(A.colorSpace),x.join()}function ft(A,x){const W=n.get(A);if(A.isVideoTexture&&ae(A),A.isRenderTargetTexture===!1&&A.isExternalTexture!==!0&&A.version>0&&W.__version!==A.version){const dt=A.image;if(dt===null)ie("WebGLRenderer: Texture marked for update but no image data found.");else if(dt.complete===!1)ie("WebGLRenderer: Texture marked for update but image is incomplete");else{Te(W,A,x);return}}else A.isExternalTexture&&(W.__webglTexture=A.sourceTexture?A.sourceTexture:null);e.bindTexture(s.TEXTURE_2D,W.__webglTexture,s.TEXTURE0+x)}function Pt(A,x){const W=n.get(A);if(A.isRenderTargetTexture===!1&&A.version>0&&W.__version!==A.version){Te(W,A,x);return}else A.isExternalTexture&&(W.__webglTexture=A.sourceTexture?A.sourceTexture:null);e.bindTexture(s.TEXTURE_2D_ARRAY,W.__webglTexture,s.TEXTURE0+x)}function Lt(A,x){const W=n.get(A);if(A.isRenderTargetTexture===!1&&A.version>0&&W.__version!==A.version){Te(W,A,x);return}e.bindTexture(s.TEXTURE_3D,W.__webglTexture,s.TEXTURE0+x)}function St(A,x){const W=n.get(A);if(A.version>0&&W.__version!==A.version){ln(W,A,x);return}e.bindTexture(s.TEXTURE_CUBE_MAP,W.__webglTexture,s.TEXTURE0+x)}const Yt={[Es]:s.REPEAT,[Xt]:s.CLAMP_TO_EDGE,[Bc]:s.MIRRORED_REPEAT},_e={[Me]:s.NEAREST,[Fl]:s.NEAREST_MIPMAP_NEAREST,[Rd]:s.NEAREST_MIPMAP_LINEAR,[mn]:s.LINEAR,[Cm]:s.LINEAR_MIPMAP_NEAREST,[va]:s.LINEAR_MIPMAP_LINEAR},Ft={[Im]:s.NEVER,[_f]:s.ALWAYS,[Om]:s.LESS,[Sf]:s.LEQUAL,[Um]:s.EQUAL,[xf]:s.GEQUAL,[Fm]:s.GREATER,[Bm]:s.NOTEQUAL};function Zt(A,x){let W=x.magFilter,dt=x.minFilter;if(x.type===ni&&x.format!==Bi&&x.format!==Ii&&t.has("OES_texture_float_linear")===!1&&((W!==Me||dt!==Me&&dt!==Fl)&&Ui("WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device. Falling back to nearest filtering."),W=Me,dt=dt!==Me&&dt!==mn&&x.mipmaps.length>0?Fl:Me),s.texParameteri(A,s.TEXTURE_WRAP_S,Yt[x.wrapS]),s.texParameteri(A,s.TEXTURE_WRAP_T,Yt[x.wrapT]),(A===s.TEXTURE_3D||A===s.TEXTURE_2D_ARRAY)&&s.texParameteri(A,s.TEXTURE_WRAP_R,Yt[x.wrapR]),s.texParameteri(A,s.TEXTURE_MAG_FILTER,_e[W]),s.texParameteri(A,s.TEXTURE_MIN_FILTER,_e[dt]),x.compareFunction&&(s.texParameteri(A,s.TEXTURE_COMPARE_MODE,s.COMPARE_REF_TO_TEXTURE),s.texParameteri(A,s.TEXTURE_COMPARE_FUNC,Ft[x.compareFunction])),t.has("EXT_texture_filter_anisotropic")===!0){if(x.magFilter===Me||x.minFilter!==Rd&&x.minFilter!==va||x.type===ni&&t.has("OES_texture_float_linear")===!1)return;if(x.anisotropy>1||n.get(x).__currentAnisotropy){const nt=t.get("EXT_texture_filter_anisotropic");s.texParameterf(A,nt.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(x.anisotropy,i.getMaxAnisotropy())),n.get(x).__currentAnisotropy=x.anisotropy}}}function ue(A,x){let W=!1;A.__webglInit===void 0&&(A.__webglInit=!0,x.addEventListener("dispose",C),N(x));const dt=x.source;let nt=u.get(dt);nt===void 0&&(nt={},u.set(dt,nt));const vt=Z(x);if(vt!==A.__cacheKey){nt[vt]===void 0&&(nt[vt]={texture:s.createTexture(),usedTimes:0},r.memory.textures++,W=!0),nt[vt].usedTimes++;const _t=nt[A.__cacheKey];_t!==void 0&&(nt[A.__cacheKey].usedTimes--,_t.usedTimes===0&&V(x)),A.__cacheKey=vt,A.__webglTexture=nt[vt].texture}return W}function se(A,x,W){return Math.floor(Math.floor(A/W)/x)}function Je(A,x,W,dt){const vt=A.updateRanges;if(vt.length===0)e.texSubImage2D(s.TEXTURE_2D,0,0,0,x.width,x.height,W,dt,x.data);else{vt.sort((Nt,I)=>Nt.start-I.start);let _t=0;for(let Nt=1;Nt<vt.length;Nt++){const I=vt[_t],Q=vt[Nt],ct=I.start+I.count,pt=se(Q.start,x.width,4),Mt=se(I.start,x.width,4);Q.start<=ct+1&&pt===Mt&&se(Q.start+Q.count-1,x.width,4)===pt?I.count=Math.max(I.count,Q.start+Q.count-I.start):(++_t,vt[_t]=Q)}vt.length=_t+1;const j=e.getParameter(s.UNPACK_ROW_LENGTH),tt=e.getParameter(s.UNPACK_SKIP_PIXELS),xt=e.getParameter(s.UNPACK_SKIP_ROWS);e.pixelStorei(s.UNPACK_ROW_LENGTH,x.width);for(let Nt=0,I=vt.length;Nt<I;Nt++){const Q=vt[Nt],ct=Math.floor(Q.start/4),pt=Math.ceil(Q.count/4),Mt=ct%x.width,wt=Math.floor(ct/x.width),Kt=pt,B=1;e.pixelStorei(s.UNPACK_SKIP_PIXELS,Mt),e.pixelStorei(s.UNPACK_SKIP_ROWS,wt),e.texSubImage2D(s.TEXTURE_2D,0,Mt,wt,Kt,B,W,dt,x.data)}A.clearUpdateRanges(),e.pixelStorei(s.UNPACK_ROW_LENGTH,j),e.pixelStorei(s.UNPACK_SKIP_PIXELS,tt),e.pixelStorei(s.UNPACK_SKIP_ROWS,xt)}}function Te(A,x,W){let dt=s.TEXTURE_2D;(x.isDataArrayTexture||x.isCompressedArrayTexture)&&(dt=s.TEXTURE_2D_ARRAY),x.isData3DTexture&&(dt=s.TEXTURE_3D);const nt=ue(A,x),vt=x.source;e.bindTexture(dt,A.__webglTexture,s.TEXTURE0+W);const _t=n.get(vt);if(vt.version!==_t.__version||nt===!0){if(e.activeTexture(s.TEXTURE0+W),(typeof ImageBitmap<"u"&&x.image instanceof ImageBitmap)===!1){const B=Se.getPrimaries(Se.workingColorSpace),st=x.colorSpace===ji?null:Se.getPrimaries(x.colorSpace),rt=x.colorSpace===ji||B===st?s.NONE:s.BROWSER_DEFAULT_WEBGL;e.pixelStorei(s.UNPACK_FLIP_Y_WEBGL,x.flipY),e.pixelStorei(s.UNPACK_PREMULTIPLY_ALPHA_WEBGL,x.premultiplyAlpha),e.pixelStorei(s.UNPACK_COLORSPACE_CONVERSION_WEBGL,rt)}e.pixelStorei(s.UNPACK_ALIGNMENT,x.unpackAlignment);let tt=b(x.image,!1,i.maxTextureSize);tt=$t(x,tt);const xt=a.convert(x.format,x.colorSpace),Nt=a.convert(x.type);let I=E(x.internalFormat,xt,Nt,x.normalized,x.colorSpace,x.isVideoTexture);Zt(dt,x);let Q;const ct=x.mipmaps,pt=x.isVideoTexture!==!0,Mt=_t.__version===void 0||nt===!0,wt=vt.dataReady,Kt=_(x,tt);if(x.isDepthTexture)I=v(x.format===Ii,x.type),Mt&&(pt?e.texStorage2D(s.TEXTURE_2D,1,I,tt.width,tt.height):e.texImage2D(s.TEXTURE_2D,0,I,tt.width,tt.height,0,xt,Nt,null));else if(x.isDataTexture)if(ct.length>0){pt&&Mt&&e.texStorage2D(s.TEXTURE_2D,Kt,I,ct[0].width,ct[0].height);for(let B=0,st=ct.length;B<st;B++)Q=ct[B],pt?wt&&e.texSubImage2D(s.TEXTURE_2D,B,0,0,Q.width,Q.height,xt,Nt,Q.data):e.texImage2D(s.TEXTURE_2D,B,I,Q.width,Q.height,0,xt,Nt,Q.data);x.generateMipmaps=!1}else pt?(Mt&&e.texStorage2D(s.TEXTURE_2D,Kt,I,tt.width,tt.height),wt&&Je(x,tt,xt,Nt)):e.texImage2D(s.TEXTURE_2D,0,I,tt.width,tt.height,0,xt,Nt,tt.data);else if(x.isCompressedTexture)if(x.isCompressedArrayTexture){pt&&Mt&&e.texStorage3D(s.TEXTURE_2D_ARRAY,Kt,I,ct[0].width,ct[0].height,tt.depth);for(let B=0,st=ct.length;B<st;B++)if(Q=ct[B],x.format!==ii)if(xt!==null)if(pt){if(wt)if(x.layerUpdates.size>0){const rt=fu(Q.width,Q.height,x.format,x.type);for(const ht of x.layerUpdates){const Ht=Q.data.subarray(ht*rt/Q.data.BYTES_PER_ELEMENT,(ht+1)*rt/Q.data.BYTES_PER_ELEMENT);e.compressedTexSubImage3D(s.TEXTURE_2D_ARRAY,B,0,0,ht,Q.width,Q.height,1,xt,Ht)}}else e.compressedTexSubImage3D(s.TEXTURE_2D_ARRAY,B,0,0,0,Q.width,Q.height,tt.depth,xt,Q.data)}else e.compressedTexImage3D(s.TEXTURE_2D_ARRAY,B,I,Q.width,Q.height,tt.depth,0,Q.data,0,0);else ie("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else pt?wt&&e.texSubImage3D(s.TEXTURE_2D_ARRAY,B,0,0,0,Q.width,Q.height,tt.depth,xt,Nt,Q.data):e.texImage3D(s.TEXTURE_2D_ARRAY,B,I,Q.width,Q.height,tt.depth,0,xt,Nt,Q.data);x.layerUpdates.size>0&&x.clearLayerUpdates()}else{pt&&Mt&&e.texStorage2D(s.TEXTURE_2D,Kt,I,ct[0].width,ct[0].height);for(let B=0,st=ct.length;B<st;B++)Q=ct[B],x.format!==ii?xt!==null?pt?wt&&e.compressedTexSubImage2D(s.TEXTURE_2D,B,0,0,Q.width,Q.height,xt,Q.data):e.compressedTexImage2D(s.TEXTURE_2D,B,I,Q.width,Q.height,0,Q.data):ie("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):pt?wt&&e.texSubImage2D(s.TEXTURE_2D,B,0,0,Q.width,Q.height,xt,Nt,Q.data):e.texImage2D(s.TEXTURE_2D,B,I,Q.width,Q.height,0,xt,Nt,Q.data)}else if(x.isDataArrayTexture)if(pt){if(Mt&&e.texStorage3D(s.TEXTURE_2D_ARRAY,Kt,I,tt.width,tt.height,tt.depth),wt)if(x.layerUpdates.size>0){const B=fu(tt.width,tt.height,x.format,x.type);for(const st of x.layerUpdates){const rt=tt.data.subarray(st*B/tt.data.BYTES_PER_ELEMENT,(st+1)*B/tt.data.BYTES_PER_ELEMENT);e.texSubImage3D(s.TEXTURE_2D_ARRAY,0,0,0,st,tt.width,tt.height,1,xt,Nt,rt)}x.clearLayerUpdates()}else e.texSubImage3D(s.TEXTURE_2D_ARRAY,0,0,0,0,tt.width,tt.height,tt.depth,xt,Nt,tt.data)}else e.texImage3D(s.TEXTURE_2D_ARRAY,0,I,tt.width,tt.height,tt.depth,0,xt,Nt,tt.data);else if(x.isData3DTexture)pt?(Mt&&e.texStorage3D(s.TEXTURE_3D,Kt,I,tt.width,tt.height,tt.depth),wt&&e.texSubImage3D(s.TEXTURE_3D,0,0,0,0,tt.width,tt.height,tt.depth,xt,Nt,tt.data)):e.texImage3D(s.TEXTURE_3D,0,I,tt.width,tt.height,tt.depth,0,xt,Nt,tt.data);else if(x.isFramebufferTexture){if(Mt)if(pt)e.texStorage2D(s.TEXTURE_2D,Kt,I,tt.width,tt.height);else{let B=tt.width,st=tt.height;for(let rt=0;rt<Kt;rt++)e.texImage2D(s.TEXTURE_2D,rt,I,B,st,0,xt,Nt,null),B>>=1,st>>=1}}else if(x.isHTMLTexture){if(typeof s.texElementSubImage2D=="function"){const B=s.canvas;if(B.getAttribute("content")!=="drawable"&&B.setAttribute("content","drawable"),tt.hasAttribute("drawable")||tt.setAttribute("drawable",""),tt.parentNode!==B){B.appendChild(tt),d.add(x),B.onpaint=Ht=>{const ee=Ht.changedElements;for(const qt of d)ee.includes(qt.image)&&(qt.needsUpdate=!0)},B.requestPaint();return}let st;try{st=B.getElementImageDefaultSize(tt)}catch(Ht){if(Ht.name!=="InvalidStateError")throw Ht;B.requestPaint();return}const rt=Math.ceil(st.width),ht=Math.ceil(st.height);if(rt===0||ht===0)return;(Mt||A.__width!==rt||A.__height!==ht)&&(e.texImage2D(s.TEXTURE_2D,0,s.RGBA8,rt,ht,0,s.RGBA,s.UNSIGNED_BYTE,null),A.__width=rt,A.__height=ht),s.texElementSubImage2D(s.TEXTURE_2D,0,0,0,tt,{width:rt,height:ht}),s.texParameteri(s.TEXTURE_2D,s.TEXTURE_MIN_FILTER,s.LINEAR),s.texParameteri(s.TEXTURE_2D,s.TEXTURE_WRAP_S,s.CLAMP_TO_EDGE),s.texParameteri(s.TEXTURE_2D,s.TEXTURE_WRAP_T,s.CLAMP_TO_EDGE)}}else if(ct.length>0){if(pt&&Mt){const B=Gt(ct[0]);e.texStorage2D(s.TEXTURE_2D,Kt,I,B.width,B.height)}for(let B=0,st=ct.length;B<st;B++)Q=ct[B],pt?wt&&e.texSubImage2D(s.TEXTURE_2D,B,0,0,xt,Nt,Q):e.texImage2D(s.TEXTURE_2D,B,I,xt,Nt,Q);x.generateMipmaps=!1}else if(pt){if(Mt){const B=Gt(tt);e.texStorage2D(s.TEXTURE_2D,Kt,I,B.width,B.height)}wt&&e.texSubImage2D(s.TEXTURE_2D,0,0,0,xt,Nt,tt)}else e.texImage2D(s.TEXTURE_2D,0,I,xt,Nt,tt);w(x)&&x.mipmapsAutoUpdate===!0&&y(dt),_t.__version=vt.version,x.onUpdate&&x.onUpdate(x)}A.__version=x.version}function ln(A,x,W){if(x.image.length!==6)return;const dt=ue(A,x),nt=x.source;e.bindTexture(s.TEXTURE_CUBE_MAP,A.__webglTexture,s.TEXTURE0+W);const vt=n.get(nt);if(nt.version!==vt.__version||dt===!0){e.activeTexture(s.TEXTURE0+W);const _t=Se.getPrimaries(Se.workingColorSpace),j=x.colorSpace===ji?null:Se.getPrimaries(x.colorSpace),tt=x.colorSpace===ji||_t===j?s.NONE:s.BROWSER_DEFAULT_WEBGL;e.pixelStorei(s.UNPACK_FLIP_Y_WEBGL,x.flipY),e.pixelStorei(s.UNPACK_PREMULTIPLY_ALPHA_WEBGL,x.premultiplyAlpha),e.pixelStorei(s.UNPACK_ALIGNMENT,x.unpackAlignment),e.pixelStorei(s.UNPACK_COLORSPACE_CONVERSION_WEBGL,tt);const xt=x.isCompressedTexture||x.image[0].isCompressedTexture,Nt=x.image[0]&&x.image[0].isDataTexture,I=[];for(let ht=0;ht<6;ht++)!xt&&!Nt?I[ht]=b(x.image[ht],!0,i.maxCubemapSize):I[ht]=Nt?x.image[ht].image:x.image[ht],I[ht]=$t(x,I[ht]);const Q=I[0],ct=a.convert(x.format,x.colorSpace),pt=a.convert(x.type);let Mt=E(x.internalFormat,ct,pt,x.normalized,x.colorSpace);const wt=x.isVideoTexture!==!0,Kt=vt.__version===void 0||dt===!0,B=nt.dataReady;let st=_(x,Q);Zt(s.TEXTURE_CUBE_MAP,x);let rt;if(x.isDepthTexture){if(Mt=v(x.format===Ii,x.type),Kt)if(wt)e.texStorage2D(s.TEXTURE_CUBE_MAP,1,Mt,Q.width,Q.height);else for(let ht=0;ht<6;ht++)e.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+ht,0,Mt,Q.width,Q.height,0,ct,pt,null)}else if(xt){wt&&Kt&&e.texStorage2D(s.TEXTURE_CUBE_MAP,st,Mt,Q.width,Q.height);for(let ht=0;ht<6;ht++){rt=I[ht].mipmaps;for(let Ht=0;Ht<rt.length;Ht++){const ee=rt[Ht];x.format!==ii?ct!==null?wt?B&&e.compressedTexSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+ht,Ht,0,0,ee.width,ee.height,ct,ee.data):e.compressedTexImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+ht,Ht,Mt,ee.width,ee.height,0,ee.data):ie("WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):wt?B&&e.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+ht,Ht,0,0,ee.width,ee.height,ct,pt,ee.data):e.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+ht,Ht,Mt,ee.width,ee.height,0,ct,pt,ee.data)}}}else{if(rt=x.mipmaps,wt&&Kt){rt.length>0&&st++;const ht=Gt(I[0]);e.texStorage2D(s.TEXTURE_CUBE_MAP,st,Mt,ht.width,ht.height)}for(let ht=0;ht<6;ht++)if(Nt){wt?B&&e.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+ht,0,0,0,I[ht].width,I[ht].height,ct,pt,I[ht].data):e.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+ht,0,Mt,I[ht].width,I[ht].height,0,ct,pt,I[ht].data);for(let Ht=0;Ht<rt.length;Ht++){const qt=rt[Ht].image[ht].image;wt?B&&e.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+ht,Ht+1,0,0,qt.width,qt.height,ct,pt,qt.data):e.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+ht,Ht+1,Mt,qt.width,qt.height,0,ct,pt,qt.data)}}else{wt?B&&e.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+ht,0,0,0,ct,pt,I[ht]):e.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+ht,0,Mt,ct,pt,I[ht]);for(let Ht=0;Ht<rt.length;Ht++){const ee=rt[Ht];wt?B&&e.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+ht,Ht+1,0,0,ct,pt,ee.image[ht]):e.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+ht,Ht+1,Mt,ct,pt,ee.image[ht])}}}w(x)&&x.mipmapsAutoUpdate===!0&&y(s.TEXTURE_CUBE_MAP),vt.__version=nt.version,x.onUpdate&&x.onUpdate(x)}A.__version=x.version}function Ne(A,x,W,dt,nt,vt){const _t=a.convert(W.format,W.colorSpace),j=a.convert(W.type),tt=E(W.internalFormat,_t,j,W.normalized,W.colorSpace),xt=n.get(x),Nt=n.get(W);if(Nt.__renderTarget=x,!xt.__hasExternalTextures){const I=Math.max(1,x.width>>vt),Q=Math.max(1,x.height>>vt);nt===s.TEXTURE_3D||nt===s.TEXTURE_2D_ARRAY?e.texImage3D(nt,vt,tt,I,Q,x.depth,0,_t,j,null):e.texImage2D(nt,vt,tt,I,Q,0,_t,j,null)}e.bindFramebuffer(s.FRAMEBUFFER,A),ut(x)?l.framebufferTexture2DMultisampleEXT(s.FRAMEBUFFER,dt,nt,Nt.__webglTexture,0,oe(x)):(nt===s.TEXTURE_2D||nt>=s.TEXTURE_CUBE_MAP_POSITIVE_X&&nt<=s.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&s.framebufferTexture2D(s.FRAMEBUFFER,dt,nt,Nt.__webglTexture,vt),e.bindFramebuffer(s.FRAMEBUFFER,null)}function bn(A,x,W){if(s.bindRenderbuffer(s.RENDERBUFFER,A),x.depthBuffer){const dt=x.depthTexture,nt=dt&&dt.isDepthTexture?dt.type:null,vt=v(x.stencilBuffer,nt),_t=x.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT;ut(x)?l.renderbufferStorageMultisampleEXT(s.RENDERBUFFER,oe(x),vt,x.width,x.height):W?s.renderbufferStorageMultisample(s.RENDERBUFFER,oe(x),vt,x.width,x.height):s.renderbufferStorage(s.RENDERBUFFER,vt,x.width,x.height),s.framebufferRenderbuffer(s.FRAMEBUFFER,_t,s.RENDERBUFFER,A)}else{const dt=x.textures;for(let nt=0;nt<dt.length;nt++){const vt=dt[nt],_t=a.convert(vt.format,vt.colorSpace),j=a.convert(vt.type),tt=E(vt.internalFormat,_t,j,vt.normalized,vt.colorSpace);ut(x)?l.renderbufferStorageMultisampleEXT(s.RENDERBUFFER,oe(x),tt,x.width,x.height):W?s.renderbufferStorageMultisample(s.RENDERBUFFER,oe(x),tt,x.width,x.height):s.renderbufferStorage(s.RENDERBUFFER,tt,x.width,x.height)}}s.bindRenderbuffer(s.RENDERBUFFER,null)}function je(A,x,W){const dt=x.isWebGLCubeRenderTarget===!0;if(e.bindFramebuffer(s.FRAMEBUFFER,A),!(x.depthTexture&&x.depthTexture.isDepthTexture))throw new Error("THREE.WebGLTextures: renderTarget.depthTexture must be an instance of THREE.DepthTexture.");const nt=n.get(x.depthTexture);nt.__renderTarget=x;const vt=dt?x.depthTexture.image[0]:x.depthTexture.image;(!nt.__webglTexture||vt.width!==x.width||vt.height!==x.height)&&(vt.width=x.width,vt.height=x.height,x.depthTexture.needsUpdate=!0),dt?St(x.depthTexture,0):ft(x.depthTexture,0);const _t=nt.__webglTexture,j=oe(x),tt=dt?s.TEXTURE_CUBE_MAP_POSITIVE_X+W:s.TEXTURE_2D,xt=x.depthTexture.format===Ii?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT;if(x.depthTexture.format===Bi)ut(x)?l.framebufferTexture2DMultisampleEXT(s.FRAMEBUFFER,xt,tt,_t,0,j):s.framebufferTexture2D(s.FRAMEBUFFER,xt,tt,_t,0);else if(x.depthTexture.format===Ii)ut(x)?l.framebufferTexture2DMultisampleEXT(s.FRAMEBUFFER,xt,tt,_t,0,j):s.framebufferTexture2D(s.FRAMEBUFFER,xt,tt,_t,0);else throw new Error("THREE.WebGLTextures: Unknown depthTexture format.")}function cn(A){const x=n.get(A),W=A.isWebGLCubeRenderTarget===!0;if(x.__boundDepthTexture!==A.depthTexture){const dt=A.depthTexture;if(x.__depthDisposeCallback&&x.__depthDisposeCallback(),dt){const nt=()=>{delete x.__boundDepthTexture,delete x.__depthDisposeCallback,dt.removeEventListener("dispose",nt)};dt.addEventListener("dispose",nt),x.__depthDisposeCallback=nt}x.__boundDepthTexture=dt}if(A.depthTexture&&!x.__autoAllocateDepthBuffer)if(W)for(let dt=0;dt<6;dt++)je(x.__webglFramebuffer[dt],A,dt);else A.texture.mipmaps.length>0?je(x.__webglFramebuffer[0],A,0):je(x.__webglFramebuffer,A,0);else if(W){x.__webglDepthbuffer=[];for(let dt=0;dt<6;dt++)if(e.bindFramebuffer(s.FRAMEBUFFER,x.__webglFramebuffer[dt]),x.__webglDepthbuffer[dt]===void 0)x.__webglDepthbuffer[dt]=s.createRenderbuffer(),bn(x.__webglDepthbuffer[dt],A,!1);else{const nt=A.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT,vt=x.__webglDepthbuffer[dt];s.bindRenderbuffer(s.RENDERBUFFER,vt),s.framebufferRenderbuffer(s.FRAMEBUFFER,nt,s.RENDERBUFFER,vt)}}else if(A.texture.mipmaps.length>0?e.bindFramebuffer(s.FRAMEBUFFER,x.__webglFramebuffer[0]):e.bindFramebuffer(s.FRAMEBUFFER,x.__webglFramebuffer),x.__webglDepthbuffer===void 0)x.__webglDepthbuffer=s.createRenderbuffer(),bn(x.__webglDepthbuffer,A,!1);else{const nt=A.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT,vt=x.__webglDepthbuffer;s.bindRenderbuffer(s.RENDERBUFFER,vt),s.framebufferRenderbuffer(s.FRAMEBUFFER,nt,s.RENDERBUFFER,vt)}e.bindFramebuffer(s.FRAMEBUFFER,null)}function gn(A,x,W){const dt=n.get(A);x!==void 0&&Ne(dt.__webglFramebuffer,A,A.texture,s.COLOR_ATTACHMENT0,s.TEXTURE_2D,0),W!==void 0&&cn(A)}function Ve(A){const x=A.texture,W=n.get(A),dt=n.get(x);A.addEventListener("dispose",z),N(A);const nt=A.textures,vt=A.isWebGLCubeRenderTarget===!0,_t=nt.length>1;if(_t||(dt.__webglTexture===void 0&&(dt.__webglTexture=s.createTexture()),dt.__version=x.version,r.memory.textures++),vt){W.__webglFramebuffer=[];for(let j=0;j<6;j++)if(x.mipmaps.length>0){W.__webglFramebuffer[j]=[];for(let tt=0;tt<x.mipmaps.length;tt++)W.__webglFramebuffer[j][tt]=s.createFramebuffer()}else W.__webglFramebuffer[j]=s.createFramebuffer()}else{if(x.mipmaps.length>0){W.__webglFramebuffer=[];for(let j=0;j<x.mipmaps.length;j++)W.__webglFramebuffer[j]=s.createFramebuffer()}else W.__webglFramebuffer=s.createFramebuffer();if(_t)for(let j=0,tt=nt.length;j<tt;j++){const xt=n.get(nt[j]);xt.__webglTexture===void 0&&(xt.__webglTexture=s.createTexture(),r.memory.textures++)}if(A.samples>0&&ut(A)===!1){W.__webglMultisampledFramebuffer=s.createFramebuffer(),W.__webglColorRenderbuffer=[],e.bindFramebuffer(s.FRAMEBUFFER,W.__webglMultisampledFramebuffer);for(let j=0;j<nt.length;j++){const tt=nt[j];W.__webglColorRenderbuffer[j]=s.createRenderbuffer(),s.bindRenderbuffer(s.RENDERBUFFER,W.__webglColorRenderbuffer[j]);const xt=a.convert(tt.format,tt.colorSpace),Nt=a.convert(tt.type),I=E(tt.internalFormat,xt,Nt,tt.normalized,tt.colorSpace,A.isXRRenderTarget===!0),Q=oe(A);s.renderbufferStorageMultisample(s.RENDERBUFFER,Q,I,A.width,A.height),s.framebufferRenderbuffer(s.FRAMEBUFFER,s.COLOR_ATTACHMENT0+j,s.RENDERBUFFER,W.__webglColorRenderbuffer[j])}s.bindRenderbuffer(s.RENDERBUFFER,null),A.depthBuffer&&(W.__webglDepthRenderbuffer=s.createRenderbuffer(),bn(W.__webglDepthRenderbuffer,A,!0)),e.bindFramebuffer(s.FRAMEBUFFER,null)}}if(vt){e.bindTexture(s.TEXTURE_CUBE_MAP,dt.__webglTexture),Zt(s.TEXTURE_CUBE_MAP,x);for(let j=0;j<6;j++)if(x.mipmaps.length>0)for(let tt=0;tt<x.mipmaps.length;tt++)Ne(W.__webglFramebuffer[j][tt],A,x,s.COLOR_ATTACHMENT0,s.TEXTURE_CUBE_MAP_POSITIVE_X+j,tt);else Ne(W.__webglFramebuffer[j],A,x,s.COLOR_ATTACHMENT0,s.TEXTURE_CUBE_MAP_POSITIVE_X+j,0);w(x)?y(s.TEXTURE_CUBE_MAP):x.mipmaps.length>0&&s.texParameteri(s.TEXTURE_CUBE_MAP,s.TEXTURE_MAX_LEVEL,x.mipmaps.length-1),e.unbindTexture()}else if(_t){for(let j=0,tt=nt.length;j<tt;j++){const xt=nt[j],Nt=n.get(xt);let I=s.TEXTURE_2D;(A.isWebGL3DRenderTarget||A.isWebGLArrayRenderTarget)&&(I=A.isWebGL3DRenderTarget?s.TEXTURE_3D:s.TEXTURE_2D_ARRAY),e.bindTexture(I,Nt.__webglTexture),Zt(I,xt),Ne(W.__webglFramebuffer,A,xt,s.COLOR_ATTACHMENT0+j,I,0),w(xt)&&y(I)}e.unbindTexture()}else{let j=s.TEXTURE_2D;if((A.isWebGL3DRenderTarget||A.isWebGLArrayRenderTarget)&&(j=A.isWebGL3DRenderTarget?s.TEXTURE_3D:s.TEXTURE_2D_ARRAY),e.bindTexture(j,dt.__webglTexture),Zt(j,x),x.mipmaps.length>0)for(let tt=0;tt<x.mipmaps.length;tt++)Ne(W.__webglFramebuffer[tt],A,x,s.COLOR_ATTACHMENT0,j,tt);else Ne(W.__webglFramebuffer,A,x,s.COLOR_ATTACHMENT0,j,0);w(x)?y(j):x.mipmaps.length>0&&s.texParameteri(j,s.TEXTURE_MAX_LEVEL,x.mipmaps.length-1),e.unbindTexture()}A.depthBuffer&&cn(A)}function G(A){const x=A.textures;for(let W=0,dt=x.length;W<dt;W++){const nt=x[W];if(w(nt)&&nt.mipmapsAutoUpdate===!0){const vt=R(A),_t=n.get(nt).__webglTexture;e.bindTexture(vt,_t),y(vt),e.unbindTexture()}}}const vn=[];function Ie(A){if(A.samples>0){if(ut(A)===!1){const x=A.textures,W=A.width,dt=A.height;let nt=s.COLOR_BUFFER_BIT;const vt=A.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT,_t=n.get(A),j=x.length>1;if(j)for(let xt=0;xt<x.length;xt++)e.bindFramebuffer(s.FRAMEBUFFER,_t.__webglMultisampledFramebuffer),s.framebufferRenderbuffer(s.FRAMEBUFFER,s.COLOR_ATTACHMENT0+xt,s.RENDERBUFFER,null),e.bindFramebuffer(s.FRAMEBUFFER,_t.__webglFramebuffer),s.framebufferTexture2D(s.DRAW_FRAMEBUFFER,s.COLOR_ATTACHMENT0+xt,s.TEXTURE_2D,null,0);e.bindFramebuffer(s.READ_FRAMEBUFFER,_t.__webglMultisampledFramebuffer),A.texture.mipmaps.length>0?e.bindFramebuffer(s.DRAW_FRAMEBUFFER,_t.__webglFramebuffer[0]):e.bindFramebuffer(s.DRAW_FRAMEBUFFER,_t.__webglFramebuffer);for(let xt=0;xt<x.length;xt++){if(A.resolveDepthBuffer&&(A.depthBuffer&&(nt|=s.DEPTH_BUFFER_BIT),A.stencilBuffer&&A.resolveStencilBuffer&&(nt|=s.STENCIL_BUFFER_BIT)),j){s.framebufferRenderbuffer(s.READ_FRAMEBUFFER,s.COLOR_ATTACHMENT0,s.RENDERBUFFER,_t.__webglColorRenderbuffer[xt]);const Nt=n.get(x[xt]).__webglTexture;s.framebufferTexture2D(s.DRAW_FRAMEBUFFER,s.COLOR_ATTACHMENT0,s.TEXTURE_2D,Nt,0)}s.blitFramebuffer(0,0,W,dt,0,0,W,dt,nt,s.NEAREST),o===!0&&(vn.length=0,vn.push(s.COLOR_ATTACHMENT0+xt),A.depthBuffer&&A.storeMultisampledDepthBuffer===!1&&vn.push(vt),s.invalidateFramebuffer(s.READ_FRAMEBUFFER,vn))}if(e.bindFramebuffer(s.READ_FRAMEBUFFER,null),e.bindFramebuffer(s.DRAW_FRAMEBUFFER,null),j)for(let xt=0;xt<x.length;xt++){e.bindFramebuffer(s.FRAMEBUFFER,_t.__webglMultisampledFramebuffer),s.framebufferRenderbuffer(s.FRAMEBUFFER,s.COLOR_ATTACHMENT0+xt,s.RENDERBUFFER,_t.__webglColorRenderbuffer[xt]);const Nt=n.get(x[xt]).__webglTexture;e.bindFramebuffer(s.FRAMEBUFFER,_t.__webglFramebuffer),s.framebufferTexture2D(s.DRAW_FRAMEBUFFER,s.COLOR_ATTACHMENT0+xt,s.TEXTURE_2D,Nt,0)}e.bindFramebuffer(s.DRAW_FRAMEBUFFER,_t.__webglMultisampledFramebuffer)}else if(A.depthBuffer&&A.storeMultisampledDepthBuffer===!1&&o){const x=A.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT;s.invalidateFramebuffer(s.DRAW_FRAMEBUFFER,[x])}}}function oe(A){return Math.min(i.maxSamples,A.samples)}function ut(A){const x=n.get(A);return A.samples>0&&t.has("WEBGL_multisampled_render_to_texture")===!0&&x.__useRenderToTexture!==!1}function ae(A){const x=r.render.frame;h.get(A)!==x&&(h.set(A,x),A.update())}function $t(A,x){const W=A.colorSpace,dt=A.format,nt=A.type;return A.isCompressedTexture===!0||A.isVideoTexture===!0||W!==qo&&W!==ji&&(Se.getTransfer(W)===Be?(dt!==ii||nt!==zn)&&ie("WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):Ae("WebGLTextures: Unsupported texture color space:",W)),x}function Gt(A){return typeof HTMLImageElement<"u"&&A instanceof HTMLImageElement?(c.width=A.naturalWidth||A.width,c.height=A.naturalHeight||A.height):typeof VideoFrame<"u"&&A instanceof VideoFrame?(c.width=A.displayWidth,c.height=A.displayHeight):(c.width=A.width,c.height=A.height),c}this.allocateTextureUnit=It,this.resetTextureUnits=it,this.getTextureUnits=gt,this.setTextureUnits=yt,this.setTexture2D=ft,this.setTexture2DArray=Pt,this.setTexture3D=Lt,this.setTextureCube=St,this.rebindTextures=gn,this.setupRenderTarget=Ve,this.updateRenderTargetMipmap=G,this.updateMultisampleRenderTarget=Ie,this.setupDepthRenderbuffer=cn,this.setupFrameBufferTexture=Ne,this.useMultisampledRTT=ut,this.dispose=L}function J_(s,t){function e(n,i=ji){let a;const r=Se.getTransfer(i);if(n===zn)return s.UNSIGNED_BYTE;if(n===yh)return s.UNSIGNED_SHORT_4_4_4_4;if(n===Mh)return s.UNSIGNED_SHORT_5_5_5_1;if(n===pf)return s.UNSIGNED_INT_5_9_9_9_REV;if(n===mf)return s.UNSIGNED_INT_10F_11F_11F_REV;if(n===uf)return s.BYTE;if(n===ff)return s.SHORT;if(n===or)return s.UNSIGNED_SHORT;if(n===_h)return s.INT;if(n===ai)return s.UNSIGNED_INT;if(n===ni)return s.FLOAT;if(n===mi)return s.HALF_FLOAT;if(n===gf)return s.ALPHA;if(n===vf)return s.RGB;if(n===ii)return s.RGBA;if(n===Bi)return s.DEPTH_COMPONENT;if(n===Ii)return s.DEPTH_STENCIL;if(n===bh)return s.RED;if(n===Eh)return s.RED_INTEGER;if(n===ws)return s.RG;if(n===wh)return s.RG_INTEGER;if(n===Th)return s.RGBA_INTEGER;if(n===Fo||n===Bo||n===ko||n===zo)if(r===Be)if(a=t.get("WEBGL_compressed_texture_s3tc_srgb"),a!==null){if(n===Fo)return a.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===Bo)return a.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===ko)return a.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===zo)return a.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(a=t.get("WEBGL_compressed_texture_s3tc"),a!==null){if(n===Fo)return a.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===Bo)return a.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===ko)return a.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===zo)return a.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(n===kc||n===zc||n===Gc||n===Hc)if(a=t.get("WEBGL_compressed_texture_pvrtc"),a!==null){if(n===kc)return a.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===zc)return a.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===Gc)return a.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===Hc)return a.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(n===Vc||n===Wc||n===Xc||n===qc||n===Yc||n===Wo||n===$c)if(a=t.get("WEBGL_compressed_texture_etc"),a!==null){if(n===Vc||n===Wc)return r===Be?a.COMPRESSED_SRGB8_ETC2:a.COMPRESSED_RGB8_ETC2;if(n===Xc)return r===Be?a.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:a.COMPRESSED_RGBA8_ETC2_EAC;if(n===qc)return a.COMPRESSED_R11_EAC;if(n===Yc)return a.COMPRESSED_SIGNED_R11_EAC;if(n===Wo)return a.COMPRESSED_RG11_EAC;if(n===$c)return a.COMPRESSED_SIGNED_RG11_EAC}else return null;if(n===Zc||n===Kc||n===Jc||n===Qc||n===jc||n===th||n===eh||n===nh||n===ih||n===sh||n===ah||n===rh||n===oh||n===lh)if(a=t.get("WEBGL_compressed_texture_astc"),a!==null){if(n===Zc)return r===Be?a.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:a.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===Kc)return r===Be?a.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:a.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===Jc)return r===Be?a.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:a.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===Qc)return r===Be?a.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:a.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===jc)return r===Be?a.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:a.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===th)return r===Be?a.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:a.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===eh)return r===Be?a.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:a.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===nh)return r===Be?a.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:a.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===ih)return r===Be?a.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:a.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===sh)return r===Be?a.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:a.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===ah)return r===Be?a.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:a.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===rh)return r===Be?a.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:a.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===oh)return r===Be?a.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:a.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===lh)return r===Be?a.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:a.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(n===ch||n===hh||n===dh)if(a=t.get("EXT_texture_compression_bptc"),a!==null){if(n===ch)return r===Be?a.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:a.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===hh)return a.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===dh)return a.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(n===uh||n===fh||n===Xo||n===ph)if(a=t.get("EXT_texture_compression_rgtc"),a!==null){if(n===uh)return a.COMPRESSED_RED_RGTC1_EXT;if(n===fh)return a.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===Xo)return a.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===ph)return a.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return n===Sa?s.UNSIGNED_INT_24_8:s[n]!==void 0?s[n]:null}return{convert:e}}const Q_=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,j_=`
uniform sampler2DArray depthColor;
uniform float depthWidth;
uniform float depthHeight;

void main() {

	vec2 coord = vec2( gl_FragCoord.x / depthWidth, gl_FragCoord.y / depthHeight );

	if ( coord.x >= 1.0 ) {

		gl_FragDepth = texture( depthColor, vec3( coord.x - 1.0, coord.y, 1 ) ).r;

	} else {

		gl_FragDepth = texture( depthColor, vec3( coord.x, coord.y, 0 ) ).r;

	}

}`;class ty{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(t,e){if(this.texture===null){const n=new If(t.texture);(t.depthNear!==e.depthNear||t.depthFar!==e.depthFar)&&(this.depthNear=t.depthNear,this.depthFar=t.depthFar),this.texture=n}}getMesh(t){if(this.texture!==null&&this.mesh===null){const e=t.cameras[0].viewport,n=new Ti({vertexShader:Q_,fragmentShader:j_,uniforms:{depthColor:{value:this.texture},depthWidth:{value:e.z},depthHeight:{value:e.w}}});this.mesh=new J(new De(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}}class ey extends Ts{constructor(t,e){super();const n=this;let i=null,a=1,r=null,l="local-floor",o=1,c=null,h=null,d=null,f=null,u=null,p=null;const S=typeof XRWebGLBinding<"u",m=new ty,g={},b=e.getContextAttributes();let w=null,y=null;const R=[],E=[],v=new Ut;let _=null,N=null;const T=new Yn;T.viewport=new an;const C=new Yn;C.viewport=new an;const z=[T,C],U=new cg;let P=null,L=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(Z){let ft=R[Z];return ft===void 0&&(ft=new ql,R[Z]=ft),ft.getTargetRaySpace()},this.getControllerGrip=function(Z){let ft=R[Z];return ft===void 0&&(ft=new ql,R[Z]=ft),ft.getGripSpace()},this.getHand=function(Z){let ft=R[Z];return ft===void 0&&(ft=new ql,R[Z]=ft),ft.getHandSpace()};function $(Z){const ft=E.indexOf(Z.inputSource);if(ft===-1)return;const Pt=R[ft];Pt!==void 0&&(Pt.update(Z.inputSource,Z.frame,c||r),Pt.dispatchEvent({type:Z.type,data:Z.inputSource}))}function V(){i.removeEventListener("select",$),i.removeEventListener("selectstart",$),i.removeEventListener("selectend",$),i.removeEventListener("squeeze",$),i.removeEventListener("squeezestart",$),i.removeEventListener("squeezeend",$),i.removeEventListener("end",V),i.removeEventListener("inputsourceschange",et);for(let Z=0;Z<R.length;Z++){const ft=E[Z];ft!==null&&(E[Z]=null,R[Z].disconnect(ft))}P=null,L=null,m.reset();for(const Z in g)delete g[Z];if(t.setRenderTarget(w),u=null,f=null,d=null,i=null,y=null,It.stop(),n.isPresenting=!1,t.setPixelRatio(_),t.setSize(v.width,v.height,!1),N!==null){const Z=N.camera;Z.fov=N.fov,Z.zoom=N.zoom,Z.updateProjectionMatrix(),N=null}n.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(Z){a=Z,n.isPresenting===!0&&ie("WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(Z){l=Z,n.isPresenting===!0&&ie("WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return c||r},this.setReferenceSpace=function(Z){c=Z},this.getBaseLayer=function(){return f!==null?f:u},this.getBinding=function(){return d===null&&S&&(d=new XRWebGLBinding(i,e)),d},this.getFrame=function(){return p},this.getSession=function(){return i},this.setSession=async function(Z){if(i=Z,i!==null){if(w=t.getRenderTarget(),i.addEventListener("select",$),i.addEventListener("selectstart",$),i.addEventListener("selectend",$),i.addEventListener("squeeze",$),i.addEventListener("squeezestart",$),i.addEventListener("squeezeend",$),i.addEventListener("end",V),i.addEventListener("inputsourceschange",et),b.xrCompatible!==!0&&await e.makeXRCompatible(),_=t.getPixelRatio(),t.getSize(v),S&&"createProjectionLayer"in XRWebGLBinding.prototype){let Pt=null,Lt=null,St=null;b.depth&&(St=b.stencil?e.DEPTH24_STENCIL8:e.DEPTH_COMPONENT24,Pt=b.stencil?Ii:Bi,Lt=b.stencil?Sa:ai);const Yt={colorFormat:e.RGBA8,depthFormat:St,scaleFactor:a};d=this.getBinding(),f=d.createProjectionLayer(Yt),i.updateRenderState({layers:[f]}),t.setPixelRatio(1),t.setSize(f.textureWidth,f.textureHeight,!1),y=new si(f.textureWidth,f.textureHeight,{format:ii,type:zn,depthTexture:new ns(f.textureWidth,f.textureHeight,Lt,void 0,void 0,void 0,void 0,void 0,void 0,Pt),stencilBuffer:b.stencil,colorSpace:t.outputColorSpace,samples:b.antialias?4:0,resolveDepthBuffer:f.ignoreDepthValues===!1,resolveStencilBuffer:f.ignoreDepthValues===!1,storeMultisampledDepthBuffer:f.ignoreDepthValues===!1,storeMultisampledStencilBuffer:f.ignoreDepthValues===!1})}else{const Pt={antialias:b.antialias,alpha:!0,depth:b.depth,stencil:b.stencil,framebufferScaleFactor:a};u=new XRWebGLLayer(i,e,Pt),i.updateRenderState({baseLayer:u}),t.setPixelRatio(1),t.setSize(u.framebufferWidth,u.framebufferHeight,!1),y=new si(u.framebufferWidth,u.framebufferHeight,{format:ii,type:zn,colorSpace:t.outputColorSpace,stencilBuffer:b.stencil,resolveDepthBuffer:u.ignoreDepthValues===!1,resolveStencilBuffer:u.ignoreDepthValues===!1,storeMultisampledDepthBuffer:u.ignoreDepthValues===!1,storeMultisampledStencilBuffer:u.ignoreDepthValues===!1})}y.isXRRenderTarget=!0,this.setFoveation(o),c=null,r=await i.requestReferenceSpace(l),It.setContext(i),It.start(),n.isPresenting=!0,n.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(i!==null)return i.environmentBlendMode},this.getDepthTexture=function(){return m.getDepthTexture()};function et(Z){for(let ft=0;ft<Z.removed.length;ft++){const Pt=Z.removed[ft],Lt=E.indexOf(Pt);Lt>=0&&(E[Lt]=null,R[Lt].disconnect(Pt))}for(let ft=0;ft<Z.added.length;ft++){const Pt=Z.added[ft];let Lt=E.indexOf(Pt);if(Lt===-1){for(let Yt=0;Yt<R.length;Yt++)if(Yt>=E.length){E.push(Pt),Lt=Yt;break}else if(E[Yt]===null){E[Yt]=Pt,Lt=Yt;break}if(Lt===-1)break}const St=R[Lt];St&&St.connect(Pt)}}function X(Z,ft){ft===null?Z.matrixWorld.copy(Z.matrix):Z.matrixWorld.multiplyMatrices(ft.matrixWorld,Z.matrix),Z.matrixWorldInverse.copy(Z.matrixWorld).invert()}this.updateCamera=function(Z){if(i===null)return;let ft=Z.near,Pt=Z.far;m.texture!==null&&(m.depthNear>0&&(ft=m.depthNear),m.depthFar>0&&(Pt=m.depthFar)),U.near=C.near=T.near=ft,U.far=C.far=T.far=Pt,(P!==U.near||L!==U.far)&&(i.updateRenderState({depthNear:U.near,depthFar:U.far}),P=U.near,L=U.far),U.layers.mask=Z.layers.mask|6,T.layers.mask=U.layers.mask&-5,C.layers.mask=U.layers.mask&-3;const Lt=Z.parent,St=U.cameras;X(U,Lt);for(let Yt=0;Yt<St.length;Yt++)X(St[Yt],Lt);U.projectionMatrix.copy(T.projectionMatrix),U.projectionMatrixInverse.copy(T.projectionMatrixInverse),N===null&&Z.isPerspectiveCamera&&(N={camera:Z,fov:Z.fov,zoom:Z.zoom}),it(Z,U,Lt)};function it(Z,ft,Pt){Pt===null?Z.matrix.copy(ft.matrixWorld):(Z.matrix.copy(Pt.matrixWorld),Z.matrix.invert(),Z.matrix.multiply(ft.matrixWorld)),Z.matrix.decompose(Z.position,Z.quaternion,Z.scale),Z.updateMatrixWorld(!0),Z.projectionMatrix.copy(ft.projectionMatrix),Z.projectionMatrixInverse.copy(ft.projectionMatrixInverse),Z.isPerspectiveCamera&&(Z.fov=xa*2*Math.atan(1/Z.projectionMatrix.elements[5]),Z.zoom=1)}this.getCamera=function(){return U},this.getFoveation=function(){if(!(f===null&&u===null))return o},this.setFoveation=function(Z){o=Z,f!==null&&(f.fixedFoveation=Z),u!==null&&u.fixedFoveation!==void 0&&(u.fixedFoveation=Z)},this.hasDepthSensing=function(){return m.texture!==null},this.getDepthSensingMesh=function(){return m.getMesh(U)},this.getCameraTexture=function(Z){return g[Z]};let gt=null;function yt(Z,ft){if(h=ft.getViewerPose(c||r),p=ft,h!==null){const Pt=h.views;u!==null&&(t.setRenderTargetFramebuffer(y,u.framebuffer),t.setRenderTarget(y));let Lt=!1;Pt.length!==U.cameras.length&&(U.cameras.length=0,Lt=!0);for(let Ft=0;Ft<Pt.length;Ft++){const Zt=Pt[Ft];let ue=null;if(u!==null)ue=u.getViewport(Zt);else{const Je=d.getViewSubImage(f,Zt);ue=Je.viewport,Ft===0&&(t.setRenderTargetTextures(y,Je.colorTexture,Je.depthStencilTexture),t.setRenderTarget(y))}let se=z[Ft];se===void 0&&(se=new Yn,se.layers.enable(Ft),se.viewport=new an,z[Ft]=se),se.matrix.fromArray(Zt.transform.matrix),se.matrix.decompose(se.position,se.quaternion,se.scale),se.projectionMatrix.fromArray(Zt.projectionMatrix),se.projectionMatrixInverse.copy(se.projectionMatrix).invert(),se.viewport.set(ue.x,ue.y,ue.width,ue.height),Ft===0&&(U.matrix.copy(se.matrix),U.matrix.decompose(U.position,U.quaternion,U.scale)),Lt===!0&&U.cameras.push(se)}const St=i.enabledFeatures;if(St&&St.includes("depth-sensing")&&i.depthUsage=="gpu-optimized"&&S){d=n.getBinding();const Ft=d.getDepthInformation(Pt[0]);Ft&&Ft.isValid&&Ft.texture&&m.init(Ft,i.renderState)}if(St&&St.includes("camera-access")&&S){t.state.unbindTexture(),d=n.getBinding();for(let Ft=0;Ft<Pt.length;Ft++){const Zt=Pt[Ft].camera;if(Zt){let ue=g[Zt];ue||(ue=new If,g[Zt]=ue);const se=d.getCameraImage(Zt);ue.sourceTexture=se}}}}for(let Pt=0;Pt<R.length;Pt++){const Lt=E[Pt],St=R[Pt];Lt!==null&&St!==void 0&&St.update(Lt,ft,c||r)}gt&&gt(Z,ft),ft.detectedPlanes&&n.dispatchEvent({type:"planesdetected",data:ft}),p=null}const It=new Gf;It.setAnimationLoop(yt),this.setAnimationLoop=function(Z){gt=Z},this.dispose=function(){}}}const ny=new ke,Qf=new le;Qf.set(-1,0,0,0,1,0,0,0,1);function iy(s,t){function e(m,g){m.matrixAutoUpdate===!0&&m.updateMatrix(),g.value.copy(m.matrix)}function n(m,g){g.color.getRGB(m.fogColor.value,Bf(s)),g.isFog?(m.fogNear.value=g.near,m.fogFar.value=g.far):g.isFogExp2&&(m.fogDensity.value=g.density)}function i(m,g,b,w,y){g.isNodeMaterial?g.uniformsNeedUpdate=!1:g.isMeshBasicMaterial?a(m,g):g.isMeshLambertMaterial?(a(m,g),g.envMap&&(m.envMapIntensity.value=g.envMapIntensity)):g.isMeshToonMaterial?(a(m,g),d(m,g)):g.isMeshPhongMaterial?(a(m,g),h(m,g),g.envMap&&(m.envMapIntensity.value=g.envMapIntensity)):g.isMeshStandardMaterial?(a(m,g),f(m,g),g.isMeshPhysicalMaterial&&u(m,g,y)):g.isMeshMatcapMaterial?(a(m,g),p(m,g)):g.isMeshDepthMaterial?a(m,g):g.isMeshDistanceMaterial?(a(m,g),S(m,g)):g.isMeshNormalMaterial?a(m,g):g.isLineBasicMaterial?(r(m,g),g.isLineDashedMaterial&&l(m,g)):g.isPointsMaterial?o(m,g,b,w):g.isSpriteMaterial?c(m,g):g.isShadowMaterial?(m.color.value.copy(g.color),m.opacity.value=g.opacity):g.isShaderMaterial&&(g.uniformsNeedUpdate=!1)}function a(m,g){m.opacity.value=g.opacity,g.color&&m.diffuse.value.copy(g.color),g.emissive&&m.emissive.value.copy(g.emissive).multiplyScalar(g.emissiveIntensity),g.map&&(m.map.value=g.map,e(g.map,m.mapTransform)),g.alphaMap&&(m.alphaMap.value=g.alphaMap,e(g.alphaMap,m.alphaMapTransform)),g.bumpMap&&(m.bumpMap.value=g.bumpMap,e(g.bumpMap,m.bumpMapTransform),m.bumpScale.value=g.bumpScale,g.side===Gn&&(m.bumpScale.value*=-1)),g.normalMap&&(m.normalMap.value=g.normalMap,e(g.normalMap,m.normalMapTransform),m.normalScale.value.copy(g.normalScale),g.side===Gn&&m.normalScale.value.negate()),g.displacementMap&&(m.displacementMap.value=g.displacementMap,e(g.displacementMap,m.displacementMapTransform),m.displacementScale.value=g.displacementScale,m.displacementBias.value=g.displacementBias),g.emissiveMap&&(m.emissiveMap.value=g.emissiveMap,e(g.emissiveMap,m.emissiveMapTransform)),g.specularMap&&(m.specularMap.value=g.specularMap,e(g.specularMap,m.specularMapTransform)),g.alphaTest>0&&(m.alphaTest.value=g.alphaTest);const b=t.get(g),w=b.envMap,y=b.envMapRotation;w&&(m.envMap.value=w,m.envMapRotation.value.setFromMatrix4(ny.makeRotationFromEuler(y)).transpose(),w.isCubeTexture&&w.isRenderTargetTexture===!1&&m.envMapRotation.value.premultiply(Qf),m.reflectivity.value=g.reflectivity,m.ior.value=g.ior,m.refractionRatio.value=g.refractionRatio),g.lightMap&&(m.lightMap.value=g.lightMap,m.lightMapIntensity.value=g.lightMapIntensity,e(g.lightMap,m.lightMapTransform)),g.aoMap&&(m.aoMap.value=g.aoMap,m.aoMapIntensity.value=g.aoMapIntensity,e(g.aoMap,m.aoMapTransform))}function r(m,g){m.diffuse.value.copy(g.color),m.opacity.value=g.opacity,g.map&&(m.map.value=g.map,e(g.map,m.mapTransform))}function l(m,g){m.dashSize.value=g.dashSize,m.totalSize.value=g.dashSize+g.gapSize,m.scale.value=g.scale}function o(m,g,b,w){m.diffuse.value.copy(g.color),m.opacity.value=g.opacity,m.size.value=g.size*b,m.scale.value=w*.5,g.map&&(m.map.value=g.map,e(g.map,m.uvTransform)),g.alphaMap&&(m.alphaMap.value=g.alphaMap,e(g.alphaMap,m.alphaMapTransform)),g.alphaTest>0&&(m.alphaTest.value=g.alphaTest)}function c(m,g){m.diffuse.value.copy(g.color),m.opacity.value=g.opacity,m.rotation.value=g.rotation,g.map&&(m.map.value=g.map,e(g.map,m.mapTransform)),g.alphaMap&&(m.alphaMap.value=g.alphaMap,e(g.alphaMap,m.alphaMapTransform)),g.alphaTest>0&&(m.alphaTest.value=g.alphaTest)}function h(m,g){m.specular.value.copy(g.specular),m.shininess.value=Math.max(g.shininess,1e-4)}function d(m,g){g.gradientMap&&(m.gradientMap.value=g.gradientMap)}function f(m,g){m.metalness.value=g.metalness,g.metalnessMap&&(m.metalnessMap.value=g.metalnessMap,e(g.metalnessMap,m.metalnessMapTransform)),m.roughness.value=g.roughness,g.roughnessMap&&(m.roughnessMap.value=g.roughnessMap,e(g.roughnessMap,m.roughnessMapTransform)),g.envMap&&(m.envMapIntensity.value=g.envMapIntensity)}function u(m,g,b){m.ior.value=g.ior,g.diffuseRoughness>0&&(m.diffuseRoughness.value=g.diffuseRoughness,g.diffuseRoughnessMap&&(m.diffuseRoughnessMap.value=g.diffuseRoughnessMap,e(g.diffuseRoughnessMap,m.diffuseRoughnessMapTransform))),g.sheen>0&&(m.sheenColor.value.copy(g.sheenColor).multiplyScalar(g.sheen),m.sheenRoughness.value=g.sheenRoughness,g.sheenColorMap&&(m.sheenColorMap.value=g.sheenColorMap,e(g.sheenColorMap,m.sheenColorMapTransform)),g.sheenRoughnessMap&&(m.sheenRoughnessMap.value=g.sheenRoughnessMap,e(g.sheenRoughnessMap,m.sheenRoughnessMapTransform))),g.clearcoat>0&&(m.clearcoat.value=g.clearcoat,m.clearcoatRoughness.value=g.clearcoatRoughness,g.clearcoatMap&&(m.clearcoatMap.value=g.clearcoatMap,e(g.clearcoatMap,m.clearcoatMapTransform)),g.clearcoatRoughnessMap&&(m.clearcoatRoughnessMap.value=g.clearcoatRoughnessMap,e(g.clearcoatRoughnessMap,m.clearcoatRoughnessMapTransform)),g.clearcoatNormalMap&&(m.clearcoatNormalMap.value=g.clearcoatNormalMap,e(g.clearcoatNormalMap,m.clearcoatNormalMapTransform),m.clearcoatNormalScale.value.copy(g.clearcoatNormalScale),g.side===Gn&&m.clearcoatNormalScale.value.negate())),g.dispersion>0&&(m.dispersion.value=g.dispersion),g.retroreflectivity>0&&(m.retroreflectivity.value=g.retroreflectivity),g.iridescence>0&&(m.iridescence.value=g.iridescence,m.iridescenceIOR.value=g.iridescenceIOR,m.iridescenceThicknessMinimum.value=g.iridescenceThicknessMinimum,m.iridescenceThicknessMaximum.value=g.iridescenceThicknessMaximum,g.iridescenceMap&&(m.iridescenceMap.value=g.iridescenceMap,e(g.iridescenceMap,m.iridescenceMapTransform)),g.iridescenceThicknessMap&&(m.iridescenceThicknessMap.value=g.iridescenceThicknessMap,e(g.iridescenceThicknessMap,m.iridescenceThicknessMapTransform))),g.transmission>0&&(m.transmission.value=g.transmission,m.transmissionSamplerMap.value=b.texture,m.transmissionSamplerSize.value.set(b.width,b.height),g.transmissionMap&&(m.transmissionMap.value=g.transmissionMap,e(g.transmissionMap,m.transmissionMapTransform)),m.thickness.value=g.thickness,g.thicknessMap&&(m.thicknessMap.value=g.thicknessMap,e(g.thicknessMap,m.thicknessMapTransform)),m.attenuationDistance.value=g.attenuationDistance,m.attenuationColor.value.copy(g.attenuationColor)),g.anisotropy>0&&(m.anisotropyVector.value.set(g.anisotropy*Math.cos(g.anisotropyRotation),g.anisotropy*Math.sin(g.anisotropyRotation)),g.anisotropyMap&&(m.anisotropyMap.value=g.anisotropyMap,e(g.anisotropyMap,m.anisotropyMapTransform))),m.specularIntensity.value=g.specularIntensity,m.specularColor.value.copy(g.specularColor),g.specularColorMap&&(m.specularColorMap.value=g.specularColorMap,e(g.specularColorMap,m.specularColorMapTransform)),g.specularIntensityMap&&(m.specularIntensityMap.value=g.specularIntensityMap,e(g.specularIntensityMap,m.specularIntensityMapTransform))}function p(m,g){g.matcap&&(m.matcap.value=g.matcap)}function S(m,g){const b=t.get(g).light;m.referencePosition.value.setFromMatrixPosition(b.matrixWorld),m.nearDistance.value=b.shadow.camera.near,m.farDistance.value=b.shadow.camera.far}return{refreshFogUniforms:n,refreshMaterialUniforms:i}}function sy(s,t,e,n){let i={},a={};function r(b,w){const y=w.program;n.uniformBlockBinding(b,y,i[b.id])}function l(b,w){let y=i[b.id];y===void 0&&(p(b),y=o(b),i[b.id]=y,b.addEventListener("dispose",m));const R=w.program;n.updateUBOMapping(b,R);const E=t.render.frame;a[b.id]!==E&&(c(b),a[b.id]=E)}function o(b){const w=s.createBuffer(),y=b.__size,R=b.usage;return s.bindBuffer(s.UNIFORM_BUFFER,w),s.bufferData(s.UNIFORM_BUFFER,y,R),s.bindBuffer(s.UNIFORM_BUFFER,null),w}function c(b){const w=i[b.id],y=b.uniforms,R=b.__cache;s.bindBuffer(s.UNIFORM_BUFFER,w);for(let E=0,v=y.length;E<v;E++){const _=y[E];if(Array.isArray(_))for(let N=0,T=_.length;N<T;N++)h(_[N],E,N,R);else h(_,E,0,R)}s.bindBuffer(s.UNIFORM_BUFFER,null)}function h(b,w,y,R){if(f(b,w,y,R)===!0){const E=b.__offset,v=b.value;if(Array.isArray(v)){let _=0;for(let N=0;N<v.length;N++){const T=v[N],C=S(T,!0);d(T,b.__data,_),_+=C.storage/Float32Array.BYTES_PER_ELEMENT}}else d(v,b.__data,0);s.bufferSubData(s.UNIFORM_BUFFER,E,b.__data)}}function d(b,w,y){typeof b=="number"||typeof b=="boolean"?w[y]=b:b.isMatrix3?(w[y]=b.elements[0],w[y+1]=b.elements[1],w[y+2]=b.elements[2],w[y+3]=0,w[y+4]=b.elements[3],w[y+5]=b.elements[4],w[y+6]=b.elements[5],w[y+7]=0,w[y+8]=b.elements[6],w[y+9]=b.elements[7],w[y+10]=b.elements[8],w[y+11]=0):ArrayBuffer.isView(b)?w.set(b.subarray(0,w.length-y),y):b.toArray(w,y)}function f(b,w,y,R){const E=b.value,v=w+"_"+y;if(Array.isArray(E)){R[v]===void 0&&(R[v]=[]);const _=R[v];let N=!1;for(let T=0;T<E.length;T++)u(E[T],_,T)===!0&&(N=!0);return N}return u(E,R,v)}function u(b,w,y){if(w[y]===void 0)return typeof b=="number"||typeof b=="boolean"?w[y]=b:ArrayBuffer.isView(b)?w[y]=b.slice():w[y]=b.clone(),!0;{const R=w[y];if(typeof b=="number"||typeof b=="boolean"){if(R!==b)return w[y]=b,!0}else{if(ArrayBuffer.isView(b))return!0;if(R.equals(b)===!1)return R.copy(b),!0}}return!1}function p(b){const w=b.uniforms;let y=0;const R=16;for(let v=0,_=w.length;v<_;v++){const N=Array.isArray(w[v])?w[v]:[w[v]];for(let T=0,C=N.length;T<C;T++){const z=N[T],U=Array.isArray(z.value)?z.value:[z.value],P=Array.isArray(w[v])||Array.isArray(z.value);let L=y;for(let V=0,et=U.length;V<et;V++){const X=U[V],it=S(X,P),gt=y%R,yt=gt%it.boundary,It=gt+yt;y+=yt,It!==0&&R-It<it.storage&&(y+=R-It),V===0&&(L=y),y+=it.storage}const $=z.type==="int"?Int32Array:z.type==="uint"?Uint32Array:Float32Array;z.__data=new $((y-L)/Float32Array.BYTES_PER_ELEMENT),z.__offset=L}}const E=y%R;return E>0&&(y+=R-E),b.__size=y,b.__cache={},this}function S(b,w){const y={boundary:0,storage:0};return typeof b=="number"||typeof b=="boolean"?(y.boundary=4,y.storage=4):b.isVector2?(y.boundary=8,y.storage=8):b.isVector3||b.isColor?(y.boundary=16,y.storage=12):b.isVector4?(y.boundary=16,y.storage=16):b.isMatrix3?(y.boundary=16,y.storage=48):b.isMatrix4?(y.boundary=16,y.storage=64):b.isTexture?ie("WebGLRenderer: Texture samplers can not be part of an uniforms group."):ArrayBuffer.isView(b)?(y.boundary=16,y.storage=b.byteLength):ie("WebGLRenderer: Unsupported uniform value type.",b),w===!0&&(y.boundary=16,y.storage=Math.ceil(y.storage/16)*16),y}function m(b){const w=b.target;w.removeEventListener("dispose",m),s.deleteBuffer(i[w.id]),delete i[w.id],delete a[w.id]}function g(){for(const b in i)s.deleteBuffer(i[b]);i={},a={}}return{bind:r,update:l,dispose:g}}const ay=new Uint16Array([12469,15057,12620,14925,13266,14620,13807,14376,14323,13990,14545,13625,14713,13328,14840,12882,14931,12528,14996,12233,15039,11829,15066,11525,15080,11295,15085,10976,15082,10705,15073,10495,13880,14564,13898,14542,13977,14430,14158,14124,14393,13732,14556,13410,14702,12996,14814,12596,14891,12291,14937,11834,14957,11489,14958,11194,14943,10803,14921,10506,14893,10278,14858,9960,14484,14039,14487,14025,14499,13941,14524,13740,14574,13468,14654,13106,14743,12678,14818,12344,14867,11893,14889,11509,14893,11180,14881,10751,14852,10428,14812,10128,14765,9754,14712,9466,14764,13480,14764,13475,14766,13440,14766,13347,14769,13070,14786,12713,14816,12387,14844,11957,14860,11549,14868,11215,14855,10751,14825,10403,14782,10044,14729,9651,14666,9352,14599,9029,14967,12835,14966,12831,14963,12804,14954,12723,14936,12564,14917,12347,14900,11958,14886,11569,14878,11247,14859,10765,14828,10401,14784,10011,14727,9600,14660,9289,14586,8893,14508,8533,15111,12234,15110,12234,15104,12216,15092,12156,15067,12010,15028,11776,14981,11500,14942,11205,14902,10752,14861,10393,14812,9991,14752,9570,14682,9252,14603,8808,14519,8445,14431,8145,15209,11449,15208,11451,15202,11451,15190,11438,15163,11384,15117,11274,15055,10979,14994,10648,14932,10343,14871,9936,14803,9532,14729,9218,14645,8742,14556,8381,14461,8020,14365,7603,15273,10603,15272,10607,15267,10619,15256,10631,15231,10614,15182,10535,15118,10389,15042,10167,14963,9787,14883,9447,14800,9115,14710,8665,14615,8318,14514,7911,14411,7507,14279,7198,15314,9675,15313,9683,15309,9712,15298,9759,15277,9797,15229,9773,15166,9668,15084,9487,14995,9274,14898,8910,14800,8539,14697,8234,14590,7790,14479,7409,14367,7067,14178,6621,15337,8619,15337,8631,15333,8677,15325,8769,15305,8871,15264,8940,15202,8909,15119,8775,15022,8565,14916,8328,14804,8009,14688,7614,14569,7287,14448,6888,14321,6483,14088,6171,15350,7402,15350,7419,15347,7480,15340,7613,15322,7804,15287,7973,15229,8057,15148,8012,15046,7846,14933,7611,14810,7357,14682,7069,14552,6656,14421,6316,14251,5948,14007,5528,15356,5942,15356,5977,15353,6119,15348,6294,15332,6551,15302,6824,15249,7044,15171,7122,15070,7050,14949,6861,14818,6611,14679,6349,14538,6067,14398,5651,14189,5311,13935,4958,15359,4123,15359,4153,15356,4296,15353,4646,15338,5160,15311,5508,15263,5829,15188,6042,15088,6094,14966,6001,14826,5796,14678,5543,14527,5287,14377,4985,14133,4586,13869,4257,15360,1563,15360,1642,15358,2076,15354,2636,15341,3350,15317,4019,15273,4429,15203,4732,15105,4911,14981,4932,14836,4818,14679,4621,14517,4386,14359,4156,14083,3795,13808,3437,15360,122,15360,137,15358,285,15355,636,15344,1274,15322,2177,15281,2765,15215,3223,15120,3451,14995,3569,14846,3567,14681,3466,14511,3305,14344,3121,14037,2800,13753,2467,15360,0,15360,1,15359,21,15355,89,15346,253,15325,479,15287,796,15225,1148,15133,1492,15008,1749,14856,1882,14685,1886,14506,1783,14324,1608,13996,1398,13702,1183]);let Mi=null;function ry(){return Mi===null&&(Mi=new Df(ay,16,16,ws,mi),Mi.name="DFG_LUT",Mi.minFilter=mn,Mi.magFilter=mn,Mi.wrapS=Xt,Mi.wrapT=Xt,Mi.generateMipmaps=!1,Mi.needsUpdate=!0),Mi}class oy{constructor(t={}){const{canvas:e=zm(),context:n=null,depth:i=!0,stencil:a=!1,alpha:r=!1,antialias:l=!1,premultipliedAlpha:o=!0,preserveDrawingBuffer:c=!1,powerPreference:h="default",failIfMajorPerformanceCaveat:d=!1,reversedDepthBuffer:f=!1,outputBufferType:u=zn}=t;this.isWebGLRenderer=!0;let p;if(n!==null){if(typeof WebGLRenderingContext<"u"&&n instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");p=n.getContextAttributes().alpha}else p=r;const S=u,m=new Set([Th,wh,Eh]),g=new Set([zn,ai,or,Sa,yh,Mh]),b=new Uint32Array(4),w=new Int32Array(4),y={textures:[],min:[],max:[],resolution:[],intensity:[]};let R=null,E=null;const v=[],_=[];let N=null;this.domElement=e,this.debug={checkShaderErrors:!0,diagnostics:{keywords:!1},onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=wi,this.toneMappingExposure=1,this.transmissionResolutionScale=1;const T=this;let C=!1,z=null,U=null,P=null,L=null;this._outputColorSpace=Cn;let $=0,V=0,et=null,X=-1,it=null;const gt=new an,yt=new an;let It=null;const Z=new Dt(0);let ft=0,Pt=e.width,Lt=e.height,St=1,Yt=null,_e=null;const Ft=new an(0,0,Pt,Lt),Zt=new an(0,0,Pt,Lt);let ue=!1;const se=new dr,Je=new Lh;let Te=!1,ln=!1;const Ne=new ke,bn=new O,je=new an,cn={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0};let gn=!1;function Ve(){return et===null?St:1}let G=n;function vn(M,k){return e.getContext(M,k)}let Ie,oe,ut,ae,$t,Gt,A,x,W,dt,nt,vt,_t,j,tt,xt,Nt,I,Q,ct,pt,Mt,wt;try{const M={alpha:!0,depth:i,stencil:a,antialias:l,premultipliedAlpha:o,preserveDrawingBuffer:c,powerPreference:h,failIfMajorPerformanceCaveat:d};if("setAttribute"in e&&e.setAttribute("data-engine",`three.js r${Sh}`),e.addEventListener("webglcontextlost",st,!1),e.addEventListener("webglcontextrestored",rt,!1),e.addEventListener("webglcontextcreationerror",ht,!1),G===null){const k="webgl2";if(G=vn(k,M),G===null)throw vn(k)?new Error("THREE.WebGLRenderer: Error creating WebGL context with your selected attributes."):new Error("THREE.WebGLRenderer: Error creating WebGL context.")}Kt()}catch(M){throw e.removeEventListener("webglcontextlost",st,!1),e.removeEventListener("webglcontextrestored",rt,!1),e.removeEventListener("webglcontextcreationerror",ht,!1),Ae("WebGLRenderer: "+M.message),M}function Kt(){Ie=new hx(G),Ie.init(),pt=new J_(G,Ie),oe=new jS(G,Ie,t,pt),ut=new Z_(G,Ie),oe.reversedDepthBuffer&&f&&ut.buffers.depth.setReversed(!0),U=G.createFramebuffer(),P=G.createFramebuffer(),L=G.createFramebuffer(),ae=new fx(G),$t=new O_,Gt=new K_(G,Ie,ut,$t,oe,pt,ae),A=new cx(T),x=new dg(G),Mt=new JS(G,x),W=new dx(G,x,ae,Mt),dt=new mx(G,W,x,Mt,ae),I=new px(G,oe,Gt),tt=new tx($t),nt=new I_(T,A,Ie,oe,Mt,tt),vt=new iy(T,$t),_t=new F_,j=new V_(Ie),Nt=new KS(T,A,ut,dt,p,o),xt=new $_(T,dt,oe),wt=new sy(G,ae,oe,ut),Q=new QS(G,Ie,ae),ct=new ux(G,Ie,ae),ae.programs=nt.programs,T.capabilities=oe,T.extensions=Ie,T.properties=$t,T.renderLists=_t,T.shadowMap=xt,T.state=ut,T.info=ae}S!==zn&&(N=new vx(S,e.width,e.height,l,i,a));const B=new ey(T,G);this.xr=B,this.getContext=function(){return G},this.getContextAttributes=function(){return G.getContextAttributes()},this.forceContextLoss=function(){const M=Ie.get("WEBGL_lose_context");M&&M.loseContext()},this.forceContextRestore=function(){const M=Ie.get("WEBGL_lose_context");M&&M.restoreContext()},this.getPixelRatio=function(){return St},this.setPixelRatio=function(M){M===void 0||M===St||(St=M,this.setSize(Pt,Lt,!1))},this.getSize=function(M){return M.set(Pt,Lt)},this.setSize=function(M,k,K=!0){if(B.isPresenting){ie("WebGLRenderer: Can't change size while VR device is presenting.");return}Pt=M,Lt=k,e.width=Math.floor(M*St),e.height=Math.floor(k*St),K===!0&&(e.style.width=M+"px",e.style.height=k+"px"),N!==null&&N.setSize(e.width,e.height),this.setViewport(0,0,M,k)},this.getDrawingBufferSize=function(M){return M.set(Pt*St,Lt*St).floor()},this.setDrawingBufferSize=function(M,k,K){Pt=M,Lt=k,St=K,e.width=Math.floor(M*K),e.height=Math.floor(k*K),N!==null&&N.setSize(e.width,e.height),this.setViewport(0,0,M,k)},this.setEffects=function(M){if(S===zn){Ae("WebGLRenderer: setEffects() requires outputBufferType set to HalfFloatType or FloatType.");return}if(M){for(let k=0;k<M.length;k++)if(M[k].isOutputPass===!0){ie("WebGLRenderer: OutputPass is not needed in setEffects(). Tone mapping and color space conversion are applied automatically.");break}}N.setEffects(M||[])},this.getCurrentViewport=function(M){return M.copy(gt)},this.getViewport=function(M){return M.copy(Ft)},this.setViewport=function(M,k,K,q){M.isVector4?Ft.set(M.x,M.y,M.z,M.w):Ft.set(M,k,K,q),ut.viewport(gt.copy(Ft).multiplyScalar(Ve()).round())},this.getScissor=function(M){return M.copy(Zt)},this.setScissor=function(M,k,K,q){M.isVector4?Zt.set(M.x,M.y,M.z,M.w):Zt.set(M,k,K,q),ut.scissor(yt.copy(Zt).multiplyScalar(Ve()).round())},this.getScissorTest=function(){return ue},this.setScissorTest=function(M){ut.setScissorTest(ue=M)},this.setOpaqueSort=function(M){Yt=M},this.setTransparentSort=function(M){_e=M},this.getClearColor=function(M){return M.copy(Nt.getClearColor())},this.setClearColor=function(){Nt.setClearColor(...arguments)},this.getClearAlpha=function(){return Nt.getClearAlpha()},this.setClearAlpha=function(){Nt.setClearAlpha(...arguments)},this.clear=function(M=!0,k=!0,K=!0){let q=0;if(M){let Y=!1;if(et!==null){const Et=et.texture.format;Y=m.has(Et)}if(Y){const Et=et.texture.type,Ot=g.has(Et),bt=Nt.getClearColor(),Rt=Nt.getClearAlpha(),Vt=bt.r,Qt=bt.g,me=bt.b;Ot?(b[0]=Vt,b[1]=Qt,b[2]=me,b[3]=Rt,G.clearBufferuiv(G.COLOR,0,b)):(w[0]=Vt,w[1]=Qt,w[2]=me,w[3]=Rt,G.clearBufferiv(G.COLOR,0,w))}else q|=G.COLOR_BUFFER_BIT}k&&(q|=G.DEPTH_BUFFER_BIT,this.state.buffers.depth.setMask(!0)),K&&(q|=G.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),q!==0&&G.clear(q)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.setNodesHandler=function(M){M.setRenderer(this),z=M},this.dispose=function(){e.removeEventListener("webglcontextlost",st,!1),e.removeEventListener("webglcontextrestored",rt,!1),e.removeEventListener("webglcontextcreationerror",ht,!1),N!==null&&N.dispose(),Nt.dispose(),_t.dispose(),j.dispose(),Gt.dispose(),$t.dispose(),A.dispose(),dt.dispose(),W.dispose(),Mt.dispose(),wt.dispose(),nt.dispose(),B.dispose(),B.removeEventListener("sessionstart",Sn),B.removeEventListener("sessionend",Ge),Re.stop()};function st(M){M.preventDefault(),$o("WebGLRenderer: Context Lost."),C=!0}function rt(){$o("WebGLRenderer: Context Restored."),C=!1;const M=ae.autoReset,k=xt.enabled,K=xt.autoUpdate,q=xt.needsUpdate,Y=xt.type;Kt(),ae.autoReset=M,xt.enabled=k,xt.autoUpdate=K,xt.needsUpdate=q,xt.type=Y}function ht(M){Ae("WebGLRenderer: A WebGL context could not be created. Reason: ",M.statusMessage)}function Ht(M){const k=M.target;k.removeEventListener("dispose",Ht),ee(k)}function ee(M){qt(M),$t.remove(M)}function qt(M){const k=$t.get(M).programs;k!==void 0&&(k.forEach(function(K){nt.releaseProgram(K)}),(M.isShaderMaterial||M.isNodeMaterial)&&nt.releaseShaderCache(M))}this.renderBufferDirect=function(M,k,K,q,Y,Et){k===null&&(k=cn);const Ot=Y.isMesh&&Y.matrixWorld.determinantAffine()<0,bt=Oe(M,k,K,q,Y);ut.setMaterial(q,Ot);let Rt=K.index,Vt=1;if(q.wireframe===!0){if(Rt=W.getWireframeAttribute(K),Rt===void 0)return;Vt=2}const Qt=K.drawRange,me=K.attributes.position;let zt=Qt.start*Vt,he=(Qt.start+Qt.count)*Vt;Et!==null&&(zt=Math.max(zt,Et.start*Vt),he=Math.min(he,(Et.start+Et.count)*Vt)),Rt!==null?(zt=Math.max(zt,0),he=Math.min(he,Rt.count)):me!=null&&(zt=Math.max(zt,0),he=Math.min(he,me.count));const Ye=he-zt;if(Ye<0||Ye===1/0)return;Mt.setup(Y,q,bt,K,Rt);let Ue,ye=Q;if(Rt!==null&&(Ue=x.get(Rt),ye=ct,ye.setIndex(Ue)),Y.isMesh)q.wireframe===!0?(ut.setLineWidth(q.wireframeLinewidth*Ve()),ye.setMode(G.LINES)):ye.setMode(G.TRIANGLES);else if(Y.isLine){let xn=q.linewidth;xn===void 0&&(xn=1),ut.setLineWidth(xn*Ve()),Y.isLineSegments?ye.setMode(G.LINES):Y.isLineLoop?ye.setMode(G.LINE_LOOP):ye.setMode(G.LINE_STRIP)}else Y.isPoints?ye.setMode(G.POINTS):Y.isSprite&&ye.setMode(G.TRIANGLES);if(Y.isBatchedMesh)if(Ie.get("WEBGL_multi_draw"))ye.renderMultiDraw(Y._multiDrawStarts,Y._multiDrawCounts,Y._multiDrawCount);else{const xn=Y._multiDrawStarts,Bt=Y._multiDrawCounts,En=Y._multiDrawCount,be=Rt?x.get(Rt).bytesPerElement:1,Bn=$t.get(q).currentProgram.getUniforms();for(let wn=0;wn<En;wn++)Bn.setValue(G,"_gl_DrawID",wn),ye.render(xn[wn]/be,Bt[wn])}else if(Y.isInstancedMesh)ye.renderInstances(zt,Ye,Y.count);else if(K.isInstancedBufferGeometry){const xn=K._maxInstanceCount!==void 0?K._maxInstanceCount:1/0,Bt=Math.min(K.instanceCount,xn);ye.renderInstances(zt,Ye,Bt)}else ye.render(zt,Ye)};function ce(M,k,K,q){z!==null&&M.isNodeMaterial&&z.setObject(q,M),Te===!0&&tt.setState(M,K,!1),M.transparent===!0&&M.side===Qe&&M.forceSinglePass===!1?(M.side=Gn,M.needsUpdate=!0,qe(M,k,q),M.side=Ms,M.needsUpdate=!0,qe(M,k,q),M.side=Qe):qe(M,k,q)}this.compile=function(M,k,K=null){K===null&&(K=M),z!==null&&z.renderStart(M,k,K),E=j.get(K),E.init(k),_.push(E),K.traverseVisible(function(Y){Y.isLight&&Y.layers.test(k.layers)&&(E.pushLight(Y),Y.castShadow&&E.pushShadow(Y))}),M!==K&&M.traverseVisible(function(Y){Y.isLight&&Y.layers.test(k.layers)&&(E.pushLight(Y),Y.castShadow&&E.pushShadow(Y))}),E.setupLights(),z!==null&&z.updateLights(E.state.lightsArray),ln=this.localClippingEnabled,Te=tt.init(this.clippingPlanes,ln),Te===!0&&tt.setGlobalState(this.clippingPlanes,k),z!==null&&xt.render(E.state.shadowsArray,K,k);const q=new Set;return M.traverse(function(Y){if(!(Y.isMesh||Y.isPoints||Y.isLine||Y.isSprite))return;const Et=Y.material;if(Et)if(Array.isArray(Et))for(let Ot=0;Ot<Et.length;Ot++){const bt=Et[Ot];ce(bt,K,k,Y),q.add(bt)}else ce(Et,K,k,Y),q.add(Et)}),E=_.pop(),z!==null&&z.renderEnd(),q},this.compileAsync=function(M,k,K=null){const q=this.compile(M,k,K);return new Promise(Y=>{function Et(){if(q.forEach(function(Ot){const Rt=$t.get(Ot).currentProgram;(Rt===void 0||Rt.isReady())&&q.delete(Ot)}),q.size===0){Y(M);return}setTimeout(Et,10)}Ie.get("KHR_parallel_shader_compile")!==null?Et():setTimeout(Et,10)})};let We=null;function Ce(M){We&&We(M)}function Sn(){Re.stop()}function Ge(){Re.start()}const Re=new Gf;Re.setAnimationLoop(Ce),typeof self<"u"&&Re.setContext(self),this.setAnimationLoop=function(M){We=M,B.setAnimationLoop(M),M===null?Re.stop():Re.start()},B.addEventListener("sessionstart",Sn),B.addEventListener("sessionend",Ge),this.render=function(M,k){if(k!==void 0&&k.isCamera!==!0){Ae("WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(C===!0)return;z!==null&&z.renderStart(M,k);const K=B.enabled===!0&&B.isPresenting===!0,q=N!==null&&(et===null||K)&&N.begin(T,et);if(M.matrixWorldAutoUpdate===!0&&M.updateMatrixWorld(),k.parent===null&&k.matrixWorldAutoUpdate===!0&&k.updateMatrixWorld(),B.enabled===!0&&B.isPresenting===!0&&(N===null||N.isCompositing()===!1)&&(B.cameraAutoUpdate===!0&&B.updateCamera(k),k=B.getCamera()),M.isScene===!0&&M.onBeforeRender(T,M,k,et),E=j.get(M,_.length),E.init(k),E.state.textureUnits=Gt.getTextureUnits(),_.push(E),Ne.multiplyMatrices(k.projectionMatrix,k.matrixWorldInverse),k.isArrayCamera?Je.setFromArrayCamera(k):se.setFromProjectionMatrix(Ne,pi,k.reversedDepth),ln=this.localClippingEnabled,Te=tt.init(this.clippingPlanes,ln),R=_t.get(M,v.length),R.init(),v.push(R),this.info.render.frame++,B.enabled===!0&&B.isPresenting===!0){const Ot=T.xr.getDepthSensingMesh();Ot!==null&&Zn(Ot,k,-1/0,T.sortObjects)}Zn(M,k,0,T.sortObjects),R.finish(),z!==null&&z.updateLights(E.state.lightsArray),T.sortObjects===!0&&R.sort(Yt,_e),gn=B.enabled===!1||B.isPresenting===!1||B.hasDepthSensing()===!1,gn&&Nt.addToRenderList(R,M),this.info.autoReset===!0&&this.info.reset(),Te===!0&&tt.beginShadows();const Y=E.state.shadowsArray;if(xt.render(Y,M,k),Te===!0&&tt.endShadows(),(q&&N.hasRenderPass())===!1){const Ot=R.opaque,bt=R.transmissive;if(E.setupLights(),k.isArrayCamera){const Rt=k.cameras;if(bt.length>0)for(let Vt=0,Qt=Rt.length;Vt<Qt;Vt++){const me=Rt[Vt];oi(Ot,bt,M,me)}gn&&Nt.render(M);for(let Vt=0,Qt=Rt.length;Vt<Qt;Vt++){const me=Rt[Vt];ri(R,M,me,me.viewport)}}else bt.length>0&&oi(Ot,bt,M,k),gn&&Nt.render(M),ri(R,M,k)}et!==null&&V===0&&(Gt.updateMultisampleRenderTarget(et),Gt.updateRenderTargetMipmap(et)),q&&N.end(T),M.isScene===!0&&M.onAfterRender(T,M,k),Mt.resetDefaultState(),X=-1,it=null,_.pop(),_.length>0?(E=_[_.length-1],Gt.setTextureUnits(E.state.textureUnits),Te===!0&&tt.setGlobalState(T.clippingPlanes,E.state.camera)):E=null,v.pop(),v.length>0?R=v[v.length-1]:R=null,z!==null&&z.renderEnd()};function Zn(M,k,K,q){if(M.visible===!1)return;if(M.layers.test(k.layers)){if(M.isGroup)K=M.renderOrder;else if(M.isLOD)M.autoUpdate===!0&&M.update(k);else if(M.isLight)E.pushLight(M),M.castShadow&&E.pushShadow(M);else if(M.isSprite){const Ot=k.isArrayCamera?Je:se;if(!M.frustumCulled||M.intersectsFrustum(Ot)){q&&je.setFromMatrixPosition(M.matrixWorld).applyMatrix4(Ne);const bt=dt.update(M),Rt=M.material;Rt.visible&&R.push(M,bt,Rt,K,je.z,null,k)}}else if(M.isMesh||M.isLine||M.isPoints){const Ot=k.isArrayCamera?Je:se;if(!M.frustumCulled||M.intersectsFrustum(Ot)){const bt=dt.update(M),Rt=M.material;if(q&&(M.boundingSphere!==void 0?(M.boundingSphere===null&&M.computeBoundingSphere(),je.copy(M.boundingSphere.center)):(bt.boundingSphere===null&&bt.computeBoundingSphere(),je.copy(bt.boundingSphere.center)),je.applyMatrix4(M.matrixWorld).applyMatrix4(Ne)),Array.isArray(Rt)){const Vt=bt.groups;for(let Qt=0,me=Vt.length;Qt<me;Qt++){const zt=Vt[Qt],he=Rt[zt.materialIndex];he&&he.visible&&R.push(M,bt,he,K,je.z,zt,k)}}else Rt.visible&&R.push(M,bt,Rt,K,je.z,null,k)}}}const Et=M.children;for(let Ot=0,bt=Et.length;Ot<bt;Ot++)Zn(Et[Ot],k,K,q)}function ri(M,k,K,q){const{opaque:Y,transmissive:Et,transparent:Ot}=M;E.setupLightsView(K),Te===!0&&tt.setGlobalState(T.clippingPlanes,K),q&&ut.viewport(gt.copy(q)),Y.length>0&&Fn(Y,k,K),Et.length>0&&Fn(Et,k,K),Ot.length>0&&Fn(Ot,k,K),ut.buffers.depth.setTest(!0),ut.buffers.depth.setMask(!0),ut.buffers.color.setMask(!0),ut.setPolygonOffset(!1)}function oi(M,k,K,q){if((K.isScene===!0?K.overrideMaterial:null)!==null)return;if(E.state.transmissionRenderTarget[q.id]===void 0){const zt=Ie.has("EXT_color_buffer_half_float")||Ie.has("EXT_color_buffer_float");E.state.transmissionRenderTarget[q.id]=new si(1,1,{generateMipmaps:!0,type:zt?mi:zn,minFilter:va,samples:Math.max(4,oe.samples),stencilBuffer:a,resolveDepthBuffer:!1,resolveStencilBuffer:!1,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,colorSpace:Se.workingColorSpace})}const Et=E.state.transmissionRenderTarget[q.id],Ot=q.viewport||gt;Et.setSize(Ot.z*T.transmissionResolutionScale,Ot.w*T.transmissionResolutionScale);const bt=T.getRenderTarget(),Rt=T.getActiveCubeFace(),Vt=T.getActiveMipmapLevel();T.setRenderTarget(Et),T.getClearColor(Z),ft=T.getClearAlpha(),ft<1&&T.setClearColor(16777215,.5),T.clear(),gn&&Nt.render(K);const Qt=T.toneMapping;T.toneMapping=wi;const me=q.viewport;if(q.viewport!==void 0&&(q.viewport=void 0),E.setupLightsView(q),Te===!0&&tt.setGlobalState(T.clippingPlanes,q),Fn(M,K,q),Gt.updateMultisampleRenderTarget(Et),Gt.updateRenderTargetMipmap(Et),Ie.has("WEBGL_multisampled_render_to_texture")===!1){let zt=!1;for(let he=0,Ye=k.length;he<Ye;he++){const Ue=k[he],{object:ye,geometry:xn,material:Bt,group:En}=Ue;if(Bt.side===Qe&&ye.layers.test(q.layers)){const be=Bt.side;Bt.side=Gn,Bt.needsUpdate=!0,gi(ye,K,q,xn,Bt,En),Bt.side=be,Bt.needsUpdate=!0,zt=!0}}zt===!0&&(Gt.updateMultisampleRenderTarget(Et),Gt.updateRenderTargetMipmap(Et))}T.setRenderTarget(bt,Rt,Vt),T.setClearColor(Z,ft),me!==void 0&&(q.viewport=me),T.toneMapping=Qt}function Fn(M,k,K){const q=k.isScene===!0?k.overrideMaterial:null;for(let Y=0,Et=M.length;Y<Et;Y++){const Ot=M[Y],{object:bt,geometry:Rt,group:Vt}=Ot;let Qt=Ot.material;Qt.allowOverride===!0&&q!==null&&(Qt=q),bt.layers.test(K.layers)&&gi(bt,k,K,Rt,Qt,Vt)}}function gi(M,k,K,q,Y,Et){z!==null&&Y.isNodeMaterial&&z.setObject(M,Y),M.onBeforeRender(T,k,K,q,Y,Et),M.modelViewMatrix.multiplyMatrices(K.matrixWorldInverse,M.matrixWorld),M.normalMatrix.getNormalMatrix(M.modelViewMatrix),Y.onBeforeRender(T,k,K,q,M,Et),Y.transparent===!0&&Y.side===Qe&&Y.forceSinglePass===!1?(Y.side=Gn,Y.needsUpdate=!0,T.renderBufferDirect(K,k,q,Y,M,Et),Y.side=Ms,Y.needsUpdate=!0,T.renderBufferDirect(K,k,q,Y,M,Et),Y.side=Qe):T.renderBufferDirect(K,k,q,Y,M,Et),M.onAfterRender(T,k,K,q,Y,Et)}function vi(M){let k=0;for(const K of M)K.texture!==null&&k++;return k}function qe(M,k,K){k.isScene!==!0&&(k=cn);const q=$t.get(M),Y=E.state.lights,Et=E.state.shadowsArray,Ot=Y.state.version,bt=nt.getParameters(M,Y.state,Et,k,K,E.state.lightProbeGridArray),Rt=nt.getProgramCacheKey(bt);let Vt=q.programs;q.environment=M.isMeshStandardMaterial||M.isMeshLambertMaterial||M.isMeshPhongMaterial?k.environment:null,q.fog=k.fog;const Qt=M.isMeshStandardMaterial||M.isMeshLambertMaterial&&!M.envMap||M.isMeshPhongMaterial&&!M.envMap;q.envMap=A.get(M.envMap||q.environment,Qt),q.envMapRotation=q.environment!==null&&M.envMap===null?k.environmentRotation:M.envMapRotation,Vt===void 0&&(M.addEventListener("dispose",Ht),Vt=new Map,q.programs=Vt,q.programVariants=new Map);let me=Vt.get(Rt);if(me!==void 0){if(q.currentProgram===me&&q.lightsStateVersion===Ot)return ve(M,bt),me}else bt.uniforms=nt.getUniforms(M),z!==null&&M.isNodeMaterial&&z.build(M,K,bt),M.onBeforeCompile(bt,T),me=nt.acquireProgram(bt,Rt),Vt.set(Rt,me),q.uniforms=bt.uniforms;const zt=q.uniforms;return(!M.isShaderMaterial&&!M.isRawShaderMaterial||M.clipping===!0)&&(zt.clippingPlanes=tt.uniform),ve(M,bt),q.needsLights=as(M),q.lightsStateVersion=Ot,q.needsLights&&(zt.ambientLightColor.value=Y.state.ambient,zt.sunLights.value=Y.state.sun,zt.sunLightShadows.value=Y.state.sunShadow,zt.directionalLights.value=Y.state.directional,zt.directionalLightShadows.value=Y.state.directionalShadow,zt.spotLights.value=Y.state.spot,zt.spotLightShadows.value=Y.state.spotShadow,zt.rectAreaLights.value=Y.state.rectArea,zt.ltc_1.value=Y.state.rectAreaLTC1,zt.ltc_2.value=Y.state.rectAreaLTC2,zt.pointLights.value=Y.state.point,zt.pointLightShadows.value=Y.state.pointShadow,zt.hemisphereLights.value=Y.state.hemi,zt.sunShadowMatrix.value=Y.state.sunShadowMatrix,zt.sunShadowCascade.value=Y.state.sunShadowCascade,zt.directionalShadowMatrix.value=Y.state.directionalShadowMatrix,zt.spotLightMatrix.value=Y.state.spotLightMatrix,zt.spotLightMap.value=Y.state.spotLightMap,zt.pointShadowMatrix.value=Y.state.pointShadowMatrix),q.numLightProbeGrids=vi(E.state.lightProbeGridArray),q.currentProgram=me,q.uniformsList=null,me}function Kn(M,k,K,q,Y){const Et=$t.get(M),Ot=Et.currentProgram.id+","+q+","+Y;let bt=Et.programVariants.get(Ot);return bt===void 0?(bt=qe(M,k,K),Et.programVariants.set(Ot,bt)):(Et.currentProgram=bt,Et.uniformsList=null,Et.outputColorSpace=q,Et.toneMapping=Y),bt}function Jt(M){if(M.uniformsList===null){const k=M.currentProgram.getUniforms();M.uniformsList=Ho.seqWithValue(k.seq,M.uniforms)}return M.uniformsList}function ve(M,k){const K=$t.get(M);K.outputColorSpace=k.outputColorSpace,K.batching=k.batching,K.batchingColor=k.batchingColor,K.instancing=k.instancing,K.instancingColor=k.instancingColor,K.instancingMorph=k.instancingMorph,K.skinning=k.skinning,K.morphTargets=k.morphTargets,K.morphNormals=k.morphNormals,K.morphColors=k.morphColors,K.morphTargetsCount=k.morphTargetsCount,K.numClippingPlanes=k.numClippingPlanes,K.numIntersection=k.numClipIntersection,K.vertexAlphas=k.vertexAlphas,K.vertexTangents=k.vertexTangents,K.toneMapping=k.toneMapping}function Oe(M,k,K,q,Y){k.isScene!==!0&&(k=cn),Gt.resetTextureUnits();const Et=k.fog,Ot=q.isMeshStandardMaterial||q.isMeshLambertMaterial||q.isMeshPhongMaterial?k.environment:null,bt=et===null?T.outputColorSpace:et.isXRRenderTarget===!0?et.texture.colorSpace:Se.workingColorSpace,Rt=q.isMeshStandardMaterial||q.isMeshLambertMaterial&&!q.envMap||q.isMeshPhongMaterial&&!q.envMap,Vt=A.get(q.envMap||Ot,Rt),Qt=q.vertexColors===!0&&!!K.attributes.color&&K.attributes.color.itemSize===4,me=!!K.attributes.tangent&&(!!q.normalMap||q.anisotropy>0),zt=!!K.morphAttributes.position,he=!!K.morphAttributes.normal,Ye=!!K.morphAttributes.color;let Ue=wi;q.toneMapped&&(et===null||et.isXRRenderTarget===!0)&&(Ue=T.toneMapping);const ye=K.morphAttributes.position||K.morphAttributes.normal||K.morphAttributes.color,xn=ye!==void 0?ye.length:0,Bt=$t.get(q),En=E.state.lights;if(Te===!0&&(ln===!0||M!==it)){const ze=M===it&&q.id===X;tt.setState(q,M,ze)}let be=!1,Bn=!1;q.version===Bt.__version?Bt.needsLights&&Bt.lightsStateVersion!==En.state.version||Y.isBatchedMesh&&Bt.batching===!1||!Y.isBatchedMesh&&Bt.batching===!0||Y.isBatchedMesh&&Bt.batchingColor===!0&&Y._colorsTexture===null||Y.isBatchedMesh&&Bt.batchingColor===!1&&Y._colorsTexture!==null||Y.isInstancedMesh&&Bt.instancing===!1||!Y.isInstancedMesh&&Bt.instancing===!0||Y.isSkinnedMesh&&Bt.skinning===!1||!Y.isSkinnedMesh&&Bt.skinning===!0||Y.isInstancedMesh&&Bt.instancingColor===!0&&Y.instanceColor===null||Y.isInstancedMesh&&Bt.instancingColor===!1&&Y.instanceColor!==null||Y.isInstancedMesh&&Bt.instancingMorph===!0&&Y.morphTexture===null||Y.isInstancedMesh&&Bt.instancingMorph===!1&&Y.morphTexture!==null||Bt.envMap!==Vt||q.fog===!0&&Bt.fog!==Et||Bt.numClippingPlanes!==void 0&&(Bt.numClippingPlanes!==tt.numPlanes||Bt.numIntersection!==tt.numIntersection)||Bt.vertexAlphas!==Qt||Bt.vertexTangents!==me||Bt.morphTargets!==zt||Bt.morphNormals!==he||Bt.morphColors!==Ye||Bt.morphTargetsCount!==xn||Bt.numLightProbeGrids!==vi(E.state.lightProbeGridArray)?be=!0:(Bt.outputColorSpace!==bt||Bt.toneMapping!==Ue)&&(Bn=!0):(be=!0,Bt.__version=q.version);let wn=Bt.currentProgram;(be===!0||Bn===!0)&&(wn=Bn===!0?Kn(q,k,Y,bt,Ue):qe(q,k,Y),z&&q.isNodeMaterial&&z.onUpdateProgram(q,wn,Bt));let Hi=!1,Si=!1,Ri=!1;const ge=wn.getUniforms(),hn=Bt.uniforms;if(ut.useProgram(wn.program)&&(Hi=!0,Si=!0,Ri=!0),q.id!==X&&(X=q.id,Si=!0),Hi||it!==M){ut.buffers.depth.getReversed()&&M.reversedDepth!==!0&&(M._reversedDepth=!0,M.updateProjectionMatrix()),ge.setValue(G,"projectionMatrix",M.projectionMatrix),ge.setValue(G,"viewMatrix",M.matrixWorldInverse);const rn=ge.map.cameraPosition;rn!==void 0&&rn.setValue(G,bn.setFromMatrixPosition(M.matrixWorld)),oe.logarithmicDepthBuffer&&ge.setValue(G,"logDepthBufFC",2/(Math.log(M.far+1)/Math.LN2)),(q.isMeshPhongMaterial||q.isMeshToonMaterial||q.isMeshLambertMaterial||q.isMeshBasicMaterial||q.isMeshStandardMaterial||q.isShaderMaterial)&&ge.setValue(G,"isOrthographic",M.isOrthographicCamera===!0),it!==M&&(it=M,Si=!0,Ri=!0)}if(Bt.needsLights&&(En.state.sunShadowMap.length>0&&ge.setValue(G,"sunShadowMap",En.state.sunShadowMap,Gt),En.state.directionalShadowMap.length>0&&ge.setValue(G,"directionalShadowMap",En.state.directionalShadowMap,Gt),En.state.spotShadowMap.length>0&&ge.setValue(G,"spotShadowMap",En.state.spotShadowMap,Gt),En.state.pointShadowMap.length>0&&ge.setValue(G,"pointShadowMap",En.state.pointShadowMap,Gt)),Y.isSkinnedMesh){ge.setOptional(G,Y,"bindMatrix"),ge.setOptional(G,Y,"bindMatrixInverse");const ze=Y.skeleton;ze&&(ze.boneTexture===null&&ze.computeBoneTexture(),ge.setValue(G,"boneTexture",ze.boneTexture,Gt))}Y.isBatchedMesh&&(ge.setOptional(G,Y,"batchingTexture"),ge.setValue(G,"batchingTexture",Y._matricesTexture,Gt),ge.setOptional(G,Y,"batchingIdTexture"),ge.setValue(G,"batchingIdTexture",Y._indirectTexture,Gt),ge.setOptional(G,Y,"batchingColorTexture"),Y._colorsTexture!==null&&ge.setValue(G,"batchingColorTexture",Y._colorsTexture,Gt));const kn=K.morphAttributes;if((kn.position!==void 0||kn.normal!==void 0||kn.color!==void 0)&&I.update(Y,K,wn),(Si||Bt.receiveShadow!==Y.receiveShadow)&&(Bt.receiveShadow=Y.receiveShadow,ge.setValue(G,"receiveShadow",Y.receiveShadow)),(q.isMeshStandardMaterial||q.isMeshLambertMaterial||q.isMeshPhongMaterial)&&q.envMap===null&&k.environment!==null&&(hn.envMapIntensity.value=k.environmentIntensity),hn.dfgLUT!==void 0&&(hn.dfgLUT.value=ry()),Si){if(ge.setValue(G,"toneMappingExposure",T.toneMappingExposure),Bt.needsLights&&li(hn,Ri),Et&&q.fog===!0&&vt.refreshFogUniforms(hn,Et),vt.refreshMaterialUniforms(hn,q,St,Lt,E.state.transmissionRenderTarget[M.id]),Bt.needsLights&&Bt.numLightProbeGrids>0){const ze=y;let rn=0;for(const Jn of E.state.lightProbeGridArray)Jn.texture!==null&&(ze.textures[rn]=Jn.texture,ze.min[rn]=Jn.boundingBox.min,ze.max[rn]=Jn.boundingBox.max,ze.resolution[rn]=Jn.resolution,ze.intensity[rn]=Jn.intensity,rn++);for(const Jn in ze)ze[Jn].length=rn;hn.probesSH.value=ze.textures,hn.probesMin.value=ze.min,hn.probesMax.value=ze.max,hn.probesResolution.value=ze.resolution,hn.probesIntensity.value=ze.intensity}Ho.upload(G,Jt(Bt),hn,Gt)}if(q.isShaderMaterial&&q.uniformsNeedUpdate===!0&&(Ho.upload(G,Jt(Bt),hn,Gt),q.uniformsNeedUpdate=!1),q.isSpriteMaterial&&ge.setValue(G,"center",Y.center),ge.setValue(G,"modelViewMatrix",Y.modelViewMatrix),ge.setValue(G,"normalMatrix",Y.normalMatrix),ge.setValue(G,"modelMatrix",Y.matrixWorld),q.uniformsGroups!==void 0){const ze=q.uniformsGroups;for(let rn=0,Jn=ze.length;rn<Jn;rn++){const al=ze[rn];wt.update(al,wn),wt.bind(al,wn)}}return wn}function li(M,k){M.ambientLightColor.needsUpdate=k,M.sunLights.needsUpdate=k,M.sunLightShadows.needsUpdate=k,M.directionalLights.needsUpdate=k,M.directionalLightShadows.needsUpdate=k,M.pointLights.needsUpdate=k,M.pointLightShadows.needsUpdate=k,M.spotLights.needsUpdate=k,M.spotLightShadows.needsUpdate=k,M.rectAreaLights.needsUpdate=k,M.hemisphereLights.needsUpdate=k}function as(M){return M.isMeshLambertMaterial||M.isMeshToonMaterial||M.isMeshPhongMaterial||M.isMeshStandardMaterial||M.isShadowMaterial||M.isShaderMaterial&&M.lights===!0}this.getActiveCubeFace=function(){return $},this.getActiveMipmapLevel=function(){return V},this.getRenderTarget=function(){return et},this.setRenderTargetTextures=function(M,k,K){const q=$t.get(M);q.__autoAllocateDepthBuffer=M.resolveDepthBuffer===!1,q.__autoAllocateDepthBuffer===!1&&(q.__useRenderToTexture=!1),$t.get(M.texture).__webglTexture=k,$t.get(M.depthTexture).__webglTexture=q.__autoAllocateDepthBuffer?void 0:K,q.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(M,k){const K=$t.get(M);K.__webglFramebuffer=k,K.__useDefaultFramebuffer=k===void 0},this.setRenderTarget=function(M,k=0,K=0){et=M,$=k,V=K;let q=null,Y=!1,Et=!1;if(M){const bt=$t.get(M);if(bt.__useDefaultFramebuffer!==void 0){ut.bindFramebuffer(G.FRAMEBUFFER,bt.__webglFramebuffer),gt.copy(M.viewport),yt.copy(M.scissor),It=M.scissorTest,ut.viewport(gt),ut.scissor(yt),ut.setScissorTest(It),X=-1;return}else if(bt.__webglFramebuffer===void 0)Gt.setupRenderTarget(M);else if(bt.__hasExternalTextures)Gt.rebindTextures(M,$t.get(M.texture).__webglTexture,$t.get(M.depthTexture).__webglTexture);else if(M.depthBuffer){const Qt=M.depthTexture;if(bt.__boundDepthTexture!==Qt){if(Qt!==null&&$t.has(Qt)&&(M.width!==Qt.image.width||M.height!==Qt.image.height))throw new Error("THREE.WebGLRenderer: Attached DepthTexture is initialized to the incorrect size.");Gt.setupDepthRenderbuffer(M)}}const Rt=M.texture;(Rt.isData3DTexture||Rt.isDataArrayTexture||Rt.isCompressedArrayTexture)&&(Et=!0);const Vt=$t.get(M).__webglFramebuffer;M.isWebGLCubeRenderTarget?(Array.isArray(Vt[k])?q=Vt[k][K]:q=Vt[k],Y=!0):M.samples>0&&Gt.useMultisampledRTT(M)===!1?q=$t.get(M).__webglMultisampledFramebuffer:Array.isArray(Vt)?q=Vt[K]:q=Vt,gt.copy(M.viewport),yt.copy(M.scissor),It=M.scissorTest}else gt.copy(Ft).multiplyScalar(St).round(),yt.copy(Zt).multiplyScalar(St).round(),It=ue;if(K!==0&&(q=U),ut.bindFramebuffer(G.FRAMEBUFFER,q)&&ut.drawBuffers(M,q),ut.viewport(gt),ut.scissor(yt),ut.setScissorTest(It),Y){const bt=$t.get(M.texture);G.framebufferTexture2D(G.FRAMEBUFFER,G.COLOR_ATTACHMENT0,G.TEXTURE_CUBE_MAP_POSITIVE_X+k,bt.__webglTexture,K)}else if(Et){const bt=k;for(let Rt=0;Rt<M.textures.length;Rt++){const Vt=$t.get(M.textures[Rt]);G.framebufferTextureLayer(G.FRAMEBUFFER,G.COLOR_ATTACHMENT0+Rt,Vt.__webglTexture,K,bt)}}else if(M!==null&&K!==0){const bt=$t.get(M.texture);G.framebufferTexture2D(G.FRAMEBUFFER,G.COLOR_ATTACHMENT0,G.TEXTURE_2D,bt.__webglTexture,K)}X=-1};function rs(M){const k=$t.get(M);return(k.__readFormat!==M.format||k.__readType!==M.type)&&(k.__readFormat=M.format,k.__readType=M.type,k.__formatReadable=oe.textureFormatReadable(M.format),k.__typeReadable=oe.textureTypeReadable(M.type)),k}this.readRenderTargetPixels=function(M,k,K,q,Y,Et,Ot,bt=0){if(!(M&&M.isWebGLRenderTarget)){Ae("WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let Rt=$t.get(M).__webglFramebuffer;if(M.isWebGLCubeRenderTarget&&Ot!==void 0&&(Rt=Rt[Ot]),Array.isArray(Rt)&&(Rt=Rt[0]),Rt){const Vt=ut.getBoundFramebuffer(G.READ_FRAMEBUFFER);ut.bindFramebuffer(G.READ_FRAMEBUFFER,Rt);try{const Qt=M.textures[bt],me=Qt.format,zt=Qt.type;M.textures.length>1&&G.readBuffer(G.COLOR_ATTACHMENT0+bt);const he=rs(Qt);if(he.__formatReadable===!1){Ae("WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(he.__typeReadable===!1){Ae("WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}k>=0&&k<=M.width-q&&K>=0&&K<=M.height-Y&&G.readPixels(k,K,q,Y,pt.convert(me),pt.convert(zt),Et)}finally{ut.bindFramebuffer(G.READ_FRAMEBUFFER,Vt)}}},this.readRenderTargetPixelsAsync=async function(M,k,K,q,Y,Et,Ot,bt=0){if(!(M&&M.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let Rt=$t.get(M).__webglFramebuffer;if(M.isWebGLCubeRenderTarget&&Ot!==void 0&&(Rt=Rt[Ot]),Array.isArray(Rt)&&(Rt=Rt[0]),Rt)if(k>=0&&k<=M.width-q&&K>=0&&K<=M.height-Y){const Vt=ut.getBoundFramebuffer(G.READ_FRAMEBUFFER);ut.bindFramebuffer(G.READ_FRAMEBUFFER,Rt);const Qt=M.textures[bt],me=Qt.format,zt=Qt.type;M.textures.length>1&&G.readBuffer(G.COLOR_ATTACHMENT0+bt);const he=rs(Qt);if(he.__formatReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(he.__typeReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");const Ye=G.createBuffer();G.bindBuffer(G.PIXEL_PACK_BUFFER,Ye),G.bufferData(G.PIXEL_PACK_BUFFER,Et.byteLength,G.STREAM_READ),G.readPixels(k,K,q,Y,pt.convert(me),pt.convert(zt),0),G.bindBuffer(G.PIXEL_PACK_BUFFER,null),ut.bindFramebuffer(G.READ_FRAMEBUFFER,Vt);const Ue=G.fenceSync(G.SYNC_GPU_COMMANDS_COMPLETE,0);return G.flush(),await Gm(G,Ue,4),G.bindBuffer(G.PIXEL_PACK_BUFFER,Ye),G.getBufferSubData(G.PIXEL_PACK_BUFFER,0,Et),G.bindBuffer(G.PIXEL_PACK_BUFFER,null),G.deleteBuffer(Ye),G.deleteSync(Ue),Et}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")},this.copyFramebufferToTexture=function(M,k=null,K=0){const q=Math.pow(2,-K),Y=Math.floor(M.image.width*q),Et=Math.floor(M.image.height*q),Ot=k!==null?k.x:0,bt=k!==null?k.y:0;Gt.setTexture2D(M,0),ut.activeTexture(G.TEXTURE0),G.copyTexSubImage2D(G.TEXTURE_2D,K,0,0,Ot,bt,Y,Et),ut.unbindTexture()},this.copyTextureToTexture=function(M,k,K=null,q=null,Y=0,Et=0){let Ot,bt,Rt,Vt,Qt,me,zt,he,Ye;const Ue=M.isCompressedTexture?M.mipmaps[Et]:M.image;if(K!==null)Ot=K.max.x-K.min.x,bt=K.max.y-K.min.y,Rt=K.isBox3?K.max.z-K.min.z:1,Vt=K.min.x,Qt=K.min.y,me=K.isBox3?K.min.z:0;else{const ge=Math.pow(2,-Y);Ot=Math.floor(M.width*ge),bt=Math.floor(M.height*ge),M.isDataArrayTexture?Rt=Ue.depth:M.isData3DTexture?Rt=Math.floor(Ue.depth*ge):Rt=1,Vt=0,Qt=0,me=0}q!==null?(zt=q.x,he=q.y,Ye=q.z):(zt=0,he=0,Ye=0);const ye=pt.convert(k.format),xn=pt.convert(k.type);let Bt;k.isData3DTexture?(Gt.setTexture3D(k,0),Bt=G.TEXTURE_3D):k.isDataArrayTexture||k.isCompressedArrayTexture?(Gt.setTexture2DArray(k,0),Bt=G.TEXTURE_2D_ARRAY):(Gt.setTexture2D(k,0),Bt=G.TEXTURE_2D),ut.activeTexture(G.TEXTURE0),ut.pixelStorei(G.UNPACK_FLIP_Y_WEBGL,k.flipY),ut.pixelStorei(G.UNPACK_PREMULTIPLY_ALPHA_WEBGL,k.premultiplyAlpha),ut.pixelStorei(G.UNPACK_ALIGNMENT,k.unpackAlignment);const En=ut.getParameter(G.UNPACK_ROW_LENGTH),be=ut.getParameter(G.UNPACK_IMAGE_HEIGHT),Bn=ut.getParameter(G.UNPACK_SKIP_PIXELS),wn=ut.getParameter(G.UNPACK_SKIP_ROWS),Hi=ut.getParameter(G.UNPACK_SKIP_IMAGES);ut.pixelStorei(G.UNPACK_ROW_LENGTH,Ue.width),ut.pixelStorei(G.UNPACK_IMAGE_HEIGHT,Ue.height),ut.pixelStorei(G.UNPACK_SKIP_PIXELS,Vt),ut.pixelStorei(G.UNPACK_SKIP_ROWS,Qt),ut.pixelStorei(G.UNPACK_SKIP_IMAGES,me);const Si=M.isDataArrayTexture||M.isData3DTexture,Ri=k.isDataArrayTexture||k.isData3DTexture;if(M.isDepthTexture){const ge=$t.get(M),hn=$t.get(k),kn=$t.get(ge.__renderTarget),ze=$t.get(hn.__renderTarget);ut.bindFramebuffer(G.READ_FRAMEBUFFER,kn.__webglFramebuffer),ut.bindFramebuffer(G.DRAW_FRAMEBUFFER,ze.__webglFramebuffer);for(let rn=0;rn<Rt;rn++)Si&&(G.framebufferTextureLayer(G.READ_FRAMEBUFFER,G.COLOR_ATTACHMENT0,$t.get(M).__webglTexture,Y,me+rn),G.framebufferTextureLayer(G.DRAW_FRAMEBUFFER,G.COLOR_ATTACHMENT0,$t.get(k).__webglTexture,Et,Ye+rn)),G.blitFramebuffer(Vt,Qt,Vt+Ot,Qt+bt,zt,he,zt+Ot,he+bt,G.DEPTH_BUFFER_BIT,G.NEAREST);ut.bindFramebuffer(G.READ_FRAMEBUFFER,null),ut.bindFramebuffer(G.DRAW_FRAMEBUFFER,null)}else if(Y!==0||M.isRenderTargetTexture||$t.has(M)){const ge=$t.get(M),hn=$t.get(k);ut.bindFramebuffer(G.READ_FRAMEBUFFER,P),ut.bindFramebuffer(G.DRAW_FRAMEBUFFER,L);for(let kn=0;kn<Rt;kn++)Si?G.framebufferTextureLayer(G.READ_FRAMEBUFFER,G.COLOR_ATTACHMENT0,ge.__webglTexture,Y,me+kn):G.framebufferTexture2D(G.READ_FRAMEBUFFER,G.COLOR_ATTACHMENT0,G.TEXTURE_2D,ge.__webglTexture,Y),Ri?G.framebufferTextureLayer(G.DRAW_FRAMEBUFFER,G.COLOR_ATTACHMENT0,hn.__webglTexture,Et,Ye+kn):G.framebufferTexture2D(G.DRAW_FRAMEBUFFER,G.COLOR_ATTACHMENT0,G.TEXTURE_2D,hn.__webglTexture,Et),Y!==0?G.blitFramebuffer(Vt,Qt,Vt+Ot,Qt+bt,zt,he,zt+Ot,he+bt,G.COLOR_BUFFER_BIT,G.NEAREST):Ri?G.copyTexSubImage3D(Bt,Et,zt,he,Ye+kn,Vt,Qt,Ot,bt):G.copyTexSubImage2D(Bt,Et,zt,he,Vt,Qt,Ot,bt);ut.bindFramebuffer(G.READ_FRAMEBUFFER,null),ut.bindFramebuffer(G.DRAW_FRAMEBUFFER,null)}else Ri?M.isDataTexture||M.isData3DTexture?G.texSubImage3D(Bt,Et,zt,he,Ye,Ot,bt,Rt,ye,xn,Ue.data):k.isCompressedArrayTexture?G.compressedTexSubImage3D(Bt,Et,zt,he,Ye,Ue.width,Ue.height,Rt,ye,Ue.data):G.texSubImage3D(Bt,Et,zt,he,Ye,Ot,bt,Rt,ye,xn,Ue):M.isDataTexture?G.texSubImage2D(G.TEXTURE_2D,Et,zt,he,Ot,bt,ye,xn,Ue.data):M.isCompressedTexture?G.compressedTexSubImage2D(G.TEXTURE_2D,Et,zt,he,Ue.width,Ue.height,ye,Ue.data):G.texSubImage2D(G.TEXTURE_2D,Et,zt,he,Ot,bt,ye,xn,Ue);ut.pixelStorei(G.UNPACK_ROW_LENGTH,En),ut.pixelStorei(G.UNPACK_IMAGE_HEIGHT,be),ut.pixelStorei(G.UNPACK_SKIP_PIXELS,Bn),ut.pixelStorei(G.UNPACK_SKIP_ROWS,wn),ut.pixelStorei(G.UNPACK_SKIP_IMAGES,Hi),Et===0&&k.generateMipmaps===!0&&k.mipmapsAutoUpdate===!0&&G.generateMipmap(Bt),ut.unbindTexture()},this.initRenderTarget=function(M){$t.get(M).__webglFramebuffer===void 0&&Gt.setupRenderTarget(M)},this.initTexture=function(M){M.isCubeTexture?Gt.setTextureCube(M,0):M.isData3DTexture?Gt.setTexture3D(M,0):M.isDataArrayTexture||M.isCompressedArrayTexture?Gt.setTexture2DArray(M,0):Gt.setTexture2D(M,0),ut.unbindTexture()},this.resetState=function(){$=0,V=0,et=null,ut.reset(),Mt.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return pi}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(t){this._outputColorSpace=t;const e=this.getContext();e.drawingBufferColorSpace=Se._getDrawingBufferColorSpace(t),e.unpackColorSpace=Se._getUnpackColorSpace()}}const F={atmosphere:{skyColor:1448499,fogColor:1185067,fogDensity:.0155},lights:{hemisphere:{skyColor:3751536,groundColor:1580086,intensity:1.02},moon:{color:9016539,intensity:.5,position:[-7.5,11.5,6.5],shadowMapSize:1024,shadowFrustumHalf:9.8,shadowNear:1,shadowFar:27,shadowBias:-7e-4,shadowNormalBias:.022},streetLamp:{color:16764812,intensity:39,distance:19,angle:Math.PI*.45,penumbra:.68,decay:1.28,bulbColor:16770227,bulbHdrBoost:1.55,coneColor:16766100,coneOpacity:.04,haloOpacity:.22},interior:{ceilingWashColor:16770498,ceilingWashIntensity:6.2,ceilingWashDistance:10.6,ceilingWashDecay:1.46,ceilingLedHdrBoost:1.32,coolerColor:14217727,coolerIntensity:3.1,coolerDistance:5.6,coolerDecay:1.5,hotSnackColor:16752202,hotSnackIntensity:4.2,hotSnackDistance:4.6,hotSnackDecay:1.5},doorSpill:{color:16767646,closedIntensity:4.8,openBoostIntensity:19.5,distance:13,angle:Math.PI*.38,penumbra:.72,decay:1.32},canopyWash:{color:16768944,intensity:5.8,distance:10.4,decay:1.46},rightLotFill:{color:11186915,intensity:7.4,distance:15,decay:1.55},vendingMachine:{lightColor:10413787,lightIntensity:3.5,lightDistance:6.4,lightDecay:1.55,displayEmissiveColor:13235948,displayEmissiveIntensity:.34,floorSpillOpacity:.145}},materials:{asphalt:{color:13817580,roughness:.93,metalness:0},stoneApron:{color:14343400,roughness:.88,metalness:0},apronTrim:{color:7107217,roughness:.9,metalness:0},brick:{color:16772322,emissive:2497048,emissiveIntensity:.14,roughness:.93,metalness:0},darkMetal:{color:3488082,roughness:.62,metalness:.24},wallBase:{color:4541030,roughness:.88,metalness:.04},roofParapet:{roofColor:2632778,hvacColor:2172224,roughness:.92,metalness:0},canopy:{color:4080224,emissive:4009504,emissiveIntensity:.34,roughness:.84,metalness:.04},signboard:{frontEmissive:16768936,frontEmissiveIntensity:.48,breathAmplitude:.016,matteTopColor:1843256,housingColor:2106690,roughness:.95},interiorFloor:{color:15129803,emissive:16244416,emissiveIntensity:.22,roughness:.52,metalness:.04},interiorCeiling:{color:15590614,emissive:15916738,emissiveIntensity:.24,roughness:.9,metalness:0},interiorWall:{color:14998478,emissive:15720134,emissiveIntensity:.19,roughness:.88,metalness:0},interiorProps:{roughness:.8,metalness:.08},chiller:{color:14477042,emissive:14217727,emissiveIntensity:.38,roughness:.68,metalness:.1},hotSnack:{color:16773078,emissive:16752202,emissiveIntensity:.66,sideColor:14263390,sideEmissive:10705946,sideEmissiveIntensity:.4,roughness:.52,metalness:.12},uPipe:{color:13357798,roughness:.35,metalness:.58},glass:{windowColor:14085375,windowOpacity:.13,doorColor:14348031,doorOpacity:.15,roughness:.16,metalness:.08},roadPaint:{color:13949680,emissive:2369605,emissiveIntensity:.32,roughness:.9,metalness:0},wheelStop:{concreteColor:9015467,reflectColor:15911518,reflectEmissive:5192466,reflectEmissiveIntensity:.3,roughness:.88,metalness:0},vendingMachine:{casingColor:15919836,trimColor:4146785,roughness:.58,metalness:.12},shrub:{roughness:.92,metalness:0,coreEmissiveColor:1454390,coreEmissiveIntensity:.25,cardEmissiveColor:1916994,cardEmissiveIntensity:.26,leftShadowLiftTint:13298400,vendingCoolTint:13168616,wallWarmTint:15590090,curbColor:13686248,curbRoughness:.91,soilColor:13946585,soilRoughness:.96,planterColor:14212328,planterRoughness:.89},fenceWall:{wallColor:4146534,capColor:5397120,postColor:3883617,roughness:.9,metalness:.04},distantTown:{houseA:2172485,houseB:2633298,roof:1580086,warmWindow:8547147,coolWindow:4938880,pole:2567500,wire:1909309,roughness:.95}},shadowsAndSpills:{doorSpillSidewalkClosedOpacity:.048,doorSpillSidewalkOpenBoost:.115,doorSpillAsphaltClosedOpacity:.022,doorSpillAsphaltOpenBoost:.062,streetLampFloorSpillOpacity:.135,canopyGlowClosedOpacity:.045,canopyGlowOpenBoost:.095,propContactShadowOpacity:.44,umaContactShadowOpacity:.84,umaEmissiveColor:6904939,umaEmissiveIntensity:.45,phoneLightColor:10215679},postProcess:{enableBloom:!0,enableDof:!0,enableOutline:!0,exposure:1.02,maxDpr:1.5,maxRenderLongEdge:1920,maxRenderShortEdge:1080,bloom:{threshold:1.12,kneeEnd:1.7,strengthNative:.2,strengthLowRes:.16,radiusNative:2.8,radiusLowRes:1.7,charBleedRatio:.1},dof:{focusDistance:16,focusRange:7.5,farTransition:12,edgeTopStart:.92,edgeBottomEnd:.08,blurStrength:.28,maxBlurRadiusNative:1.9,maxBlurRadiusLowRes:1},outline:{color:1580086,nativeMaxOpacity:.24,lowResMaxOpacity:.72},vignette:{color:1185067,strength:.082},cameraFilter:{defaultIntensity:.22,vignetteMin:0,vignetteDefault:.082,vignetteMax:.34,scanlineDefaultOpacity:.11,scanlineMaxOpacity:.68,grainDefaultOpacity:.035,grainMaxOpacity:.24}},ambientMotion:{reducedMotionDefault:!1,maxDeltaSec:.05,enableAmbientParticles:!0,particles:{count:16,maxLumaScale:.78,baseOpacity:.21,pointSizePx:4.2,driftSpeed:.34,driftRadiusX:.28,driftRadiusY:.16,driftRadiusZ:.2,mothCount:5},foliage:{speed:.92,swayAmpZRad:.024,swayAmpXRad:.012},lightFlicker:{signBreathSpeed:1.12,signMicroDipPeriodSec:22,signMicroDipDurationSec:.12,signMicroDipAmount:.032,interiorBreathAmp:.022,interiorBreathSpeed:.82,vendingBreathAmp:.026,vendingBreathSpeed:.96,streetLampBreathAmp:.035,streetLampBreathSpeed:1.18},cameraBreathing:{ampY:.028,ampLookY:.016,speed:.52,zoomCutoff:1.05}}},_s={signalBaseAnchor:[0,3.2,-2.5],signalDist4BarMax:8.2,signalDist3BarMax:11.6,signalDist2BarMax:14.6,signalHysteresisM:.35,signalBuildingOcclusionPenaltyM:4.2,signalBoundaryEdgePenaltyM:1.8,batteryInitialPct:96,batteryMinReservePct:15,batteryLowCautionPct:25,batteryHoverDrainPerSec:.12,batteryMotorDrainPerSec:1.15,batteryDollyDrainPerSec:.45,batteryShutterCostPct:1.2,batteryIdleRechargeDelaySec:1.2,batteryIdleSafeRechargePerSec:.65,batteryDockedRechargePerSec:2.4},mc=new O(0,1.05,-1.35),gc=.24,vc=.34,Sc=7.6,Ou=-.14,Uu=1.04,la=2.05,qa=16.2,qn={minX:-5.74,maxX:5.74,minZ:-7.65,maxZ:-2.52,maxY:4.65},Fu=-7.45,Bu=-4.22,xc=.56,ku=6;class ly{targetEl;active=!1;modalOpen=!1;targetFocus=mc.clone();targetYaw=gc;targetPitch=vc;targetDist=Sc;curFocus=mc.clone();curYaw=gc;curPitch=vc;curDist=Sc;curRoll=0;motorActivity=0;dollyActivity=0;wheelVelocity=0;lastCamPos=new O;hasInitLastPos=!1;signalBars=4;batteryPct=_s.batteryInitialPct;stationarySec=0;dragMode="none";lastPtrX=0;lastPtrY=0;dragStartX=0;dragStartY=0;totalDragPx=0;suppressClickUntilMs=0;keysDown=new Set;boundKeyDown;boundKeyUp;boundPointerDown;boundPointerMove;boundPointerUp;boundWheel;boundContextMenu;boundWindowBlur;boundVisibilityChange;outPos=new O;outLook=new O;prevFocus=new O;tmpOffset=new O;tmpCamPos=new O;tmpClampedPos=new O;tmpRawOutPos=new O;lastValidFwdX=0;lastValidFwdZ=-1;constructor(t){this.targetEl=t,this.boundKeyDown=e=>this.onKeyDown(e),this.boundKeyUp=e=>this.onKeyUp(e),this.boundPointerDown=e=>this.onPointerDown(e),this.boundPointerMove=e=>this.onPointerMove(e),this.boundPointerUp=()=>this.onPointerUp(),this.boundWheel=e=>this.onWheel(e),this.boundContextMenu=e=>this.onContextMenu(e),this.boundWindowBlur=()=>this.clearTransientInputs(),this.boundVisibilityChange=()=>{document.hidden&&this.clearTransientInputs()},window.addEventListener("keydown",this.boundKeyDown),window.addEventListener("keyup",this.boundKeyUp),this.targetEl.addEventListener("pointerdown",this.boundPointerDown),window.addEventListener("pointermove",this.boundPointerMove),window.addEventListener("pointerup",this.boundPointerUp),this.targetEl.addEventListener("wheel",this.boundWheel,{passive:!1}),this.targetEl.addEventListener("contextmenu",this.boundContextMenu),window.addEventListener("blur",this.boundWindowBlur),document.addEventListener("visibilitychange",this.boundVisibilityChange)}clearTransientInputs(){this.keysDown.clear(),this.dragMode="none",this.wheelVelocity=0}setActive(t,e){const n=this.active;if(this.active=t,!t){this.clearTransientInputs();return}!n&&e&&(this.targetFocus.set(Math.max(-6.5,Math.min(6.5,e.x)),Math.max(.65,Math.min(2.4,e.y+.55)),Math.max(-2.6,Math.min(4.2,e.z))),this.targetDist=6.6,this.targetPitch=.28,this.syncTargetFocusToValidCameraPos())}setModalOpen(t){this.modalOpen=t,t&&this.clearTransientInputs()}reset(){this.targetFocus.copy(mc),this.targetYaw=gc,this.targetPitch=vc,this.targetDist=Sc,this.wheelVelocity=0,this.syncTargetFocusToValidCameraPos()}wasRecentDrag(){return this.totalDragPx>=ku||performance.now()<this.suppressClickUntilMs}notifyShutterCapture(){this.active&&(this.stationarySec=0,this.batteryPct=Math.max(_s.batteryMinReservePct,this.batteryPct-_s.batteryShutterCostPct))}updateDockedBattery(t){const e=Math.min(.05,Math.max(0,t));return this.stationarySec=0,this.batteryPct=Math.min(100,this.batteryPct+_s.batteryDockedRechargePerSec*e),this.batteryPct}getBatteryPct(){return this.batteryPct}getSignalBars(){return this.signalBars}update(t,e){const n=Math.min(.05,Math.max(1e-4,t));let i=0,a=0,r=0;if(this.active&&!this.modalOpen){(this.keysDown.has("KeyA")||this.keysDown.has("ArrowLeft"))&&(i-=1),(this.keysDown.has("KeyD")||this.keysDown.has("ArrowRight"))&&(i+=1),(this.keysDown.has("KeyW")||this.keysDown.has("ArrowUp"))&&(a+=1),(this.keysDown.has("KeyS")||this.keysDown.has("ArrowDown"))&&(a-=1),this.keysDown.has("KeyE")&&(r+=1),this.keysDown.has("KeyQ")&&(r-=1);let X=0;if((this.keysDown.has("Equal")||this.keysDown.has("NumpadAdd"))&&(X-=1),(this.keysDown.has("Minus")||this.keysDown.has("NumpadSubtract"))&&(X+=1),X!==0){const it=4.2+this.curDist*.45;this.targetDist+=X*it*n}Math.abs(this.wheelVelocity)>.002&&(this.targetDist+=this.wheelVelocity*n,this.targetDist<=la&&this.wheelVelocity<0?(this.targetDist=la,this.wheelVelocity=0):this.targetDist>=qa&&this.wheelVelocity>0?(this.targetDist=qa,this.wheelVelocity=0):(this.wheelVelocity*=Math.exp(-n*10.5),Math.abs(this.wheelVelocity)<.004&&(this.wheelVelocity=0)))}else this.wheelVelocity=0;if(this.targetPitch=Math.max(Ou,Math.min(Uu,this.targetPitch)),this.targetDist=Math.max(la,Math.min(qa,this.targetDist)),this.syncTargetFocusToValidCameraPos(),this.active&&!this.modalOpen){const{fwdX:X,fwdZ:it,rightX:gt,rightZ:yt}=this.getHorizontalBasis(),It=2.6+this.curDist*.42,Z=2.4+this.curDist*.16;let ft=0,Pt=0,Lt=0;if(Math.abs(a)>0||Math.abs(i)>0){const St=Math.hypot(a,i),Yt=a/St,_e=i/St;ft=(X*Yt+gt*_e)*It*n,Lt=(it*Yt+yt*_e)*It*n}Math.abs(r)>0&&(Pt=r*Z*n),(ft!==0||Pt!==0||Lt!==0)&&this.applySlidTargetTranslation(ft,Pt,Lt)}this.prevFocus.copy(this.curFocus);const l=this.curYaw,o=this.curDist,c=1-Math.exp(-n*8.8),h=1-Math.exp(-n*11.2),d=1-Math.exp(-n*9.2);this.curFocus.lerp(this.targetFocus,c),this.curYaw+=(this.targetYaw-this.curYaw)*h,this.curPitch+=(this.targetPitch-this.curPitch)*h,this.curDist+=(this.targetDist-this.curDist)*d;const f=Math.cos(this.curPitch),u=Math.sin(this.curPitch),p=Math.sin(this.curYaw),S=Math.cos(this.curYaw);this.outPos.set(this.curFocus.x+p*f*this.curDist,this.curFocus.y+u*this.curDist,this.curFocus.z+S*f*this.curDist);const m=Math.sin(e*1.15)*.012,g=Math.sin(e*1.75+.6)*.016,b=Math.cos(e*.95)*.01;this.outPos.x+=m,this.outPos.y+=g,this.outPos.z+=b,this.tmpRawOutPos.copy(this.outPos),this.clampCameraPosition(this.outPos);const w=this.outPos.x-this.tmpRawOutPos.x,y=this.outPos.y-this.tmpRawOutPos.y,R=this.outPos.z-this.tmpRawOutPos.z;this.outLook.set(this.curFocus.x+w,this.curFocus.y+y+g*.35,this.curFocus.z+R);const E=(this.curFocus.x-this.prevFocus.x)/n,v=(this.curFocus.z-this.prevFocus.z)/n,_=E*S+v*-p,N=(this.curYaw-l)/n,T=er.degToRad(3.4),C=er.clamp(-_*.012+N*.028,-T,T);this.curRoll+=(C-this.curRoll)*(1-Math.exp(-n*7.5)),this.hasInitLastPos||(this.lastCamPos.copy(this.outPos),this.hasInitLastPos=!0);const z=this.outPos.distanceTo(this.lastCamPos)/n;this.lastCamPos.copy(this.outPos);const U=Math.abs(this.curDist-o)/n,P=this.active?Math.min(1,(z+Math.abs(N)*1.5)/8.5):0,L=this.active&&U>.12?Math.min(1,(U-.1)/4.2):0;this.motorActivity+=(P-this.motorActivity)*(1-Math.exp(-n*8.5)),this.dollyActivity+=(L-this.dollyActivity)*(1-Math.exp(-n*11.5)),this.dollyActivity<.008&&L===0&&(this.dollyActivity=0);const $=1-(this.curDist-la)/(qa-la),V=1+Math.pow(Math.max(0,Math.min(1,$)),1.15)*2,et=37.5-$*4.5;return this.signalBars=this.computeSignalBars(this.outPos),this.updateAirborneBattery(n),{position:this.outPos,lookAt:this.outLook,fov:et,rollRad:this.curRoll,effectiveZoom:V,motorActivity:this.motorActivity,dollyActivity:this.dollyActivity,signalBars:this.signalBars,batteryPct:this.batteryPct}}computeSignalBars(t){const e=_s,n=t.x-e.signalBaseAnchor[0],i=t.y-e.signalBaseAnchor[1],a=t.z-e.signalBaseAnchor[2];let r=Math.hypot(n,i,a);const l=t.z<-2.9&&Math.abs(t.x)<6.4&&t.y<5,o=Math.abs(t.x)>5.4&&t.z<-3.3&&t.y<4.5;(l||o)&&(r+=e.signalBuildingOcclusionPenaltyM),(Math.abs(t.x)>10.4||t.z>13.8||t.y>7.8)&&(r+=e.signalBoundaryEdgePenaltyM);const h=e.signalHysteresisM,d=this.signalBars,f=e.signalDist4BarMax+(d===4?h:-h),u=e.signalDist3BarMax+(d>=3?h:-h),p=e.signalDist2BarMax+(d>=2?h:-h);return r<=f?4:r<=u?3:r<=p?2:1}updateAirborneBattery(t){const e=_s;if(this.motorActivity>.06||this.dollyActivity>.06||this.dragMode!=="none"){this.stationarySec=0;const i=e.batteryHoverDrainPerSec+this.motorActivity*e.batteryMotorDrainPerSec+this.dollyActivity*e.batteryDollyDrainPerSec;this.batteryPct=Math.max(e.batteryMinReservePct,this.batteryPct-i*t)}else this.stationarySec+=t,this.stationarySec>=e.batteryIdleRechargeDelaySec&&this.signalBars>=3?this.batteryPct=Math.min(100,this.batteryPct+e.batteryIdleSafeRechargePerSec*t):this.batteryPct=Math.max(e.batteryMinReservePct,this.batteryPct-e.batteryHoverDrainPerSec*t)}getHorizontalBasis(){const t=this.outLook.x-this.outPos.x,e=this.outLook.z-this.outPos.z,n=Math.hypot(t,e);let i,a;if(n>1e-4)i=t/n,a=e/n,this.lastValidFwdX=i,this.lastValidFwdZ=a;else{const r=-Math.sin(this.curYaw),l=-Math.cos(this.curYaw),o=Math.hypot(r,l);o>1e-4?(i=r/o,a=l/o,this.lastValidFwdX=i,this.lastValidFwdZ=a):(i=this.lastValidFwdX,a=this.lastValidFwdZ)}return{fwdX:i,fwdZ:a,rightX:-a,rightZ:i}}computeTargetOrbitalOffset(t){const e=Math.cos(this.targetPitch),n=Math.sin(this.targetPitch),i=Math.sin(this.targetYaw),a=Math.cos(this.targetYaw);return t.set(i*e*this.targetDist,n*this.targetDist,a*e*this.targetDist)}syncTargetFocusToValidCameraPos(){this.computeTargetOrbitalOffset(this.tmpOffset),this.tmpCamPos.copy(this.targetFocus).add(this.tmpOffset),this.tmpClampedPos.copy(this.tmpCamPos),this.clampCameraPosition(this.tmpClampedPos),this.targetFocus.add(this.tmpClampedPos).sub(this.tmpCamPos),this.targetFocus.y=Math.max(.25,Math.min(6.2,this.targetFocus.y)),this.tmpCamPos.copy(this.targetFocus).add(this.tmpOffset),this.tmpCamPos.y<.45?this.targetFocus.y+=.45-this.tmpCamPos.y:this.tmpCamPos.y>9.2&&(this.targetFocus.y-=this.tmpCamPos.y-9.2)}applySlidTargetTranslation(t,e,n){if(this.computeTargetOrbitalOffset(this.tmpOffset),this.tmpCamPos.copy(this.targetFocus).add(this.tmpOffset),this.clampCameraPosition(this.tmpCamPos),t!==0){this.tmpClampedPos.set(this.tmpCamPos.x+t,this.tmpCamPos.y,this.tmpCamPos.z),this.clampCameraPosition(this.tmpClampedPos);const i=this.tmpClampedPos.x-this.tmpCamPos.x;this.tmpCamPos.x+=i,this.targetFocus.x+=i}if(n!==0){this.tmpClampedPos.set(this.tmpCamPos.x,this.tmpCamPos.y,this.tmpCamPos.z+n),this.clampCameraPosition(this.tmpClampedPos);const i=this.tmpClampedPos.z-this.tmpCamPos.z;this.tmpCamPos.z+=i,this.targetFocus.z+=i}if(e!==0){const a=Math.max(.25,Math.min(6.2,this.targetFocus.y+e))-this.targetFocus.y;this.tmpClampedPos.set(this.tmpCamPos.x,this.tmpCamPos.y+a,this.tmpCamPos.z),this.clampCameraPosition(this.tmpClampedPos);const r=this.tmpClampedPos.y-this.tmpCamPos.y;this.tmpCamPos.y+=r,this.targetFocus.y+=r}}clampCameraPosition(t){if(t.y=Math.max(.45,Math.min(9.2,t.y)),t.x=Math.max(-11.8,Math.min(11.8,t.x)),t.z=Math.max(-4.5,Math.min(15.8,t.z)),t.x>qn.minX&&t.x<qn.maxX&&t.z>qn.minZ&&t.z<qn.maxZ&&t.y<qn.maxY){const a=qn.maxZ-t.z,r=t.x-qn.minX,l=qn.maxX-t.x,o=qn.maxY-t.y,c=Math.min(a,r,l,o);c===a?t.z=qn.maxZ:c===r?t.x=qn.minX:c===l?t.x=qn.maxX:t.y=qn.maxY}const e=t.x-Fu,n=t.z-Bu,i=Math.hypot(e,n);if(i<xc&&t.y<5.7){const a=Math.max(.001,i);t.x=Fu+e/a*xc,t.z=Bu+n/a*xc}}onKeyDown(t){const e=document.activeElement?.tagName;if(!(e==="INPUT"||e==="TEXTAREA"||e==="SELECT")){if(this.active&&!this.modalOpen&&((t.code==="ArrowUp"||t.code==="ArrowDown"||t.code==="ArrowLeft"||t.code==="ArrowRight")&&t.preventDefault(),!t.repeat&&t.code==="KeyR")){t.preventDefault(),this.reset();return}this.keysDown.add(t.code)}}onKeyUp(t){this.keysDown.delete(t.code)}onPointerDown(t){if(!(!this.active||this.modalOpen)){if(t.button===0)this.dragMode="orbit";else if(t.button===2||t.button===1)this.dragMode="pan",t.preventDefault();else return;this.dragStartX=t.clientX,this.dragStartY=t.clientY,this.lastPtrX=t.clientX,this.lastPtrY=t.clientY,this.totalDragPx=0}}onPointerMove(t){if(!this.active||this.modalOpen||this.dragMode==="none")return;const e=t.clientX-this.lastPtrX,n=t.clientY-this.lastPtrY;if(this.lastPtrX=t.clientX,this.lastPtrY=t.clientY,this.totalDragPx=Math.max(this.totalDragPx,Math.hypot(t.clientX-this.dragStartX,t.clientY-this.dragStartY)),this.dragMode==="orbit")this.targetYaw-=e*.0056,this.targetPitch=Math.max(Ou,Math.min(Uu,this.targetPitch+n*.0044));else if(this.dragMode==="pan"){const i=.0022*this.curDist,{rightX:a,rightZ:r}=this.getHorizontalBasis();this.applySlidTargetTranslation(-e*i*a,n*i*.85,-e*i*r)}}onPointerUp(){this.dragMode!=="none"&&this.totalDragPx>=ku&&(this.suppressClickUntilMs=performance.now()+180),this.dragMode="none"}onWheel(t){if(!this.active||this.modalOpen)return;t.preventDefault();const e=Math.sign(t.deltaY);if(e===0)return;if(e<0&&this.targetDist<=la+.001||e>0&&this.targetDist>=qa-.001){this.wheelVelocity=0;return}Math.sign(this.wheelVelocity)!==0&&Math.sign(this.wheelVelocity)!==e&&(this.wheelVelocity=0);const n=(1.6+this.curDist*.24)*e;this.wheelVelocity=er.clamp(this.wheelVelocity+n*3.8,-22,22)}onContextMenu(t){this.active&&t.preventDefault()}dispose(){window.removeEventListener("keydown",this.boundKeyDown),window.removeEventListener("keyup",this.boundKeyUp),this.targetEl.removeEventListener("pointerdown",this.boundPointerDown),window.removeEventListener("pointermove",this.boundPointerMove),window.removeEventListener("pointerup",this.boundPointerUp),this.targetEl.removeEventListener("wheel",this.boundWheel),this.targetEl.removeEventListener("contextmenu",this.boundContextMenu),window.removeEventListener("blur",this.boundWindowBlur),document.removeEventListener("visibilitychange",this.boundVisibilityChange)}}function cy(s,t,e,n=!1){const i={...t};let a=n,r=t.doorOpen;const l=document.createElement("div");l.id="hd2d-debug-overlay-root",l.className="hd2d-debug-root",l.style.display=a?"block":"none",l.innerHTML=`
    <aside class="hd2d-debug-panel" id="hd2d-debug-panel">
      <div class="hd2d-debug-header">
        <span class="hd2d-debug-title">
          <span class="hd2d-debug-rec-dot"></span>
          HD-2D DEBUG (F9)
        </span>
        <button class="hd2d-debug-close-btn" id="hd2d-btn-close" title="閉じる (F9)">×</button>
      </div>

      <div class="hd2d-debug-body">
        <div class="hd2d-debug-res-block">
          <div class="hd2d-debug-row">
            <span class="hd2d-debug-label">レンダリング解像度</span>
            <span class="hd2d-debug-res-live" id="hd2d-meta-res">--×--</span>
          </div>
          <div class="hd2d-debug-res-grid">
            <button class="hd2d-btn" data-res="384x216">384×216</button>
            <button class="hd2d-btn" data-res="640x360">640×360</button>
            <button class="hd2d-btn" data-res="960x540">960×540</button>
            <button class="hd2d-btn hd2d-btn-native" data-res="hd2d-native">HD-2D Native</button>
          </div>
        </div>

        <div class="hd2d-debug-row">
          <span class="hd2d-debug-label">アウトライン</span>
          <button class="hd2d-toggle" id="hd2d-btn-outline">ON</button>
        </div>

        <div class="hd2d-debug-row">
          <span class="hd2d-debug-label">ディザリング減色</span>
          <button class="hd2d-toggle" id="hd2d-btn-dither">ON</button>
        </div>

        <div class="hd2d-debug-row">
          <span class="hd2d-debug-label">空気感エフェクト</span>
          <button class="hd2d-toggle" id="hd2d-btn-atmo">ON</button>
        </div>

        <div class="hd2d-debug-row">
          <span class="hd2d-debug-label">選択的Bloom</span>
          <button class="hd2d-toggle" id="hd2d-btn-bloom">ON</button>
        </div>

        <div class="hd2d-debug-row">
          <span class="hd2d-debug-label">被写界深度 (DoF)</span>
          <button class="hd2d-toggle" id="hd2d-btn-dof">ON</button>
        </div>

        <div class="hd2d-debug-row">
          <span class="hd2d-debug-label">モーション軽減</span>
          <button class="hd2d-toggle" id="hd2d-btn-reduced">OFF</button>
        </div>

        <div class="hd2d-debug-row">
          <span class="hd2d-debug-label">自動ドア開閉</span>
          <button class="hd2d-toggle" id="hd2d-btn-door">閉 CLOSED</button>
        </div>

        <div class="hd2d-action-row">
          <button class="hd2d-action-btn" id="hd2d-btn-door-test">▶ 登場（出る）</button>
          <button class="hd2d-action-btn" id="hd2d-btn-enter-store">◀ 入店（入る）</button>
        </div>

        <div class="hd2d-action-row">
          <button class="hd2d-sub-btn" id="hd2d-btn-exit-side">→ 石畳退場</button>
          <button class="hd2d-sub-btn" id="hd2d-btn-exit-crosswalk">↓ 横断歩道退場</button>
        </div>

        <button class="hd2d-sub-btn hd2d-secret-btn" id="hd2d-btn-secret">
          ★ シークレットおつかい (Shift+S)
        </button>

        <div class="hd2d-debug-row">
          <span class="hd2d-debug-label">カメラ微パン</span>
          <button class="hd2d-toggle" id="hd2d-btn-pan">ON</button>
        </div>

        <div class="hd2d-slider-block">
          <div class="hd2d-slider-head">
            <span class="hd2d-debug-label">つちのくん傾き角度</span>
            <span class="hd2d-slider-val" id="hd2d-val-tilt">22°</span>
          </div>
          <input type="range" id="hd2d-slider-tilt" min="0" max="50" step="1" value="${i.umaTiltDeg}" />
        </div>

        <div class="hd2d-debug-row">
          <span class="hd2d-debug-label">投影カメラ</span>
          <div class="hd2d-seg">
            <button class="hd2d-btn" data-proj="perspective">遠近 Persp</button>
            <button class="hd2d-btn" data-proj="orthographic">平行 Ortho</button>
          </div>
        </div>

        <div class="hd2d-debug-meta">
          <span id="hd2d-meta-fps">FPS --</span>
          <span id="hd2d-meta-uma">UMA-001 :: IDLE</span>
        </div>
      </div>
    </aside>
  `,s.appendChild(l);const o=l.querySelector("#hd2d-btn-close"),c=l.querySelector("#hd2d-btn-outline"),h=l.querySelector("#hd2d-btn-dither"),d=l.querySelector("#hd2d-btn-atmo"),f=l.querySelector("#hd2d-btn-bloom"),u=l.querySelector("#hd2d-btn-dof"),p=l.querySelector("#hd2d-btn-reduced"),S=l.querySelector("#hd2d-btn-door"),m=l.querySelector("#hd2d-btn-door-test"),g=l.querySelector("#hd2d-btn-enter-store"),b=l.querySelector("#hd2d-btn-exit-side"),w=l.querySelector("#hd2d-btn-exit-crosswalk"),y=l.querySelector("#hd2d-btn-secret"),R=l.querySelector("#hd2d-btn-pan"),E=l.querySelector("#hd2d-slider-tilt"),v=l.querySelector("#hd2d-val-tilt"),_=l.querySelector("#hd2d-meta-res"),N=l.querySelector("#hd2d-meta-fps"),T=l.querySelector("#hd2d-meta-uma"),C=Array.from(l.querySelectorAll("[data-res]")),z=Array.from(l.querySelectorAll("[data-proj]")),U=()=>{l.style.display=a?"block":"none",C.forEach(L=>L.classList.toggle("active",L.dataset.res===i.resolution)),z.forEach(L=>L.classList.toggle("active",L.dataset.proj===i.projection)),c.textContent=i.outlineEnabled?"ON":"OFF",c.classList.toggle("on",i.outlineEnabled),h.textContent=i.ditherEnabled?"ON":"OFF",h.classList.toggle("on",i.ditherEnabled),d.textContent=i.atmosphereEnabled?"ON":"OFF",d.classList.toggle("on",i.atmosphereEnabled),f.textContent=i.bloomEnabled?"ON":"OFF",f.classList.toggle("on",i.bloomEnabled),u.textContent=i.dofEnabled?"ON":"OFF",u.classList.toggle("on",i.dofEnabled),p.textContent=i.reducedMotion?"ON":"OFF",p.classList.toggle("on",i.reducedMotion),S.textContent=r?"開 OPEN":"閉 CLOSED",S.classList.toggle("door-open",r),R.textContent=i.cameraMicroPanEnabled?"ON":"OFF",R.classList.toggle("on",i.cameraMicroPanEnabled),E.value=String(i.umaTiltDeg),v.textContent=`${i.umaTiltDeg}°`},P=()=>{U(),e.onChange({...i})};return l.addEventListener("pointerdown",L=>L.stopPropagation()),l.addEventListener("wheel",L=>L.stopPropagation()),o.addEventListener("click",()=>{a=!1,U()}),C.forEach(L=>{L.addEventListener("click",()=>{i.resolution=L.dataset.res,P()})}),z.forEach(L=>{L.addEventListener("click",()=>{i.projection=L.dataset.proj,P()})}),c.addEventListener("click",()=>{i.outlineEnabled=!i.outlineEnabled,P()}),h.addEventListener("click",()=>{i.ditherEnabled=!i.ditherEnabled,P()}),d.addEventListener("click",()=>{i.atmosphereEnabled=!i.atmosphereEnabled,P()}),f.addEventListener("click",()=>{i.bloomEnabled=!i.bloomEnabled,P()}),u.addEventListener("click",()=>{i.dofEnabled=!i.dofEnabled,P()}),p.addEventListener("click",()=>{i.reducedMotion=!i.reducedMotion,P()}),S.addEventListener("click",()=>{i.doorOpen=!i.doorOpen,r=i.doorOpen,P()}),m.addEventListener("click",()=>e.onTriggerDoorTest()),g.addEventListener("click",()=>e.onTriggerStoreEntry()),b.addEventListener("click",()=>e.onTriggerSideExit()),w.addEventListener("click",()=>e.onTriggerCrosswalkExit()),y.addEventListener("click",()=>e.onTriggerSecretShopping()),R.addEventListener("click",()=>{i.cameraMicroPanEnabled=!i.cameraMicroPanEnabled,P()}),E.addEventListener("input",()=>{i.umaTiltDeg=Number(E.value),P()}),U(),{setVisible:L=>{a=L,U()},isVisible:()=>a,toggleVisible:()=>(a=!a,U(),a),syncFromSettings:L=>{Object.assign(i,L),U()},updateTelemetry:(L,$,V,et,X,it)=>{if(!a)return;const gt=typeof X=="number"?` · DC ${X}`:"";N.textContent=`FPS ${Math.round(L)}${gt}`,T.textContent=it?`CAM ${it}`:`UMA-001 :: ${$}`,_.textContent=`${V}×${et}`},setDoorOpenDisplay:L=>{r!==L&&(r=L,S.textContent=r?"開 OPEN":"閉 CLOSED",S.classList.toggle("door-open",r))},setActiveRouteMode:L=>{m.classList.toggle("running",L==="door_enter"),g.classList.toggle("running",L==="enter_store"),b.classList.toggle("running",L==="exit_side"),w.classList.toggle("running",L==="exit_crosswalk"),y.classList.toggle("running",L==="secret_shopping")},dispose:()=>{l.remove()}}}function we(s,t=1,e=1){return s.colorSpace=Cn,s.magFilter=Me,s.minFilter=Me,s.generateMipmaps=!1,(t!==1||e!==1)&&(s.wrapS=Es,s.wrapT=Es,s.repeat.set(t,e)),s.needsUpdate=!0,s}function is(s,t,e=17){let n=Math.imul(s,374761393)+Math.imul(t,668265263)+Math.imul(e,1442695041);return n=(n^n>>>13)*1274126177,((n^n>>>16)>>>0)/4294967296}function $n(s,t){const e=s.length,i=(Math.floor(Number.isFinite(t)?t:0)%e+e)%e;return s[i]}function Le(s,t){const e=document.createElement("canvas");e.width=s,e.height=t;const n=e.getContext("2d");return n.imageSmoothingEnabled=!1,[e,n]}function hy(s=6,t=5){const[e,n]=Le(128,128);n.fillStyle="#232a3d",n.fillRect(0,0,128,128);for(let a=0;a<128;a+=8)for(let r=0;r<128;r+=8){const l=is(r,a,3);l<.25?(n.fillStyle="#1f2537",n.fillRect(r,a,8,8)):l>.78&&(n.fillStyle="#283046",n.fillRect(r,a,8,8))}for(let a=0;a<128;a+=2)for(let r=0;r<128;r+=2){const l=is(r,a,11);l<.085?(n.fillStyle="#1b2131",n.fillRect(r,a,2,2)):l>.915?(n.fillStyle="#313a52",n.fillRect(r,a,2,2)):l>.87&&l<=.9&&(n.fillStyle="#2b344a",n.fillRect(r,a,2,1))}n.fillStyle="rgba(12, 16, 28, 0.42)",n.fillRect(0,44,128,1),n.fillRect(72,44,1,84);for(let a=0;a<22;a++){const r=18+a*2+(a%3===0?1:0),l=92+Math.floor(Math.sin(a*.45)*4);n.fillStyle="rgba(13, 17, 29, 0.55)",n.fillRect(r,l,2,1)}const i=new xe(e);return we(i,s,t),i}function dy(s=6,t=2){const[e,n]=Le(128,128),i=32,a=["#515c74","#4d576e","#556078","#4a546a","#535e75"];for(let o=0;o<4;o++)for(let c=0;c<4;c++){const h=c*i,d=o*i,f=$n(a,c*3+o*5);n.fillStyle=f,n.fillRect(h,d,i,i);for(let u=2;u<i-2;u+=2)for(let p=2;p<i-2;p+=2){const S=is(h+p,d+u,29);S<.08?(n.fillStyle="rgba(24, 30, 44, 0.22)",n.fillRect(h+p,d+u,2,2)):S>.92&&(n.fillStyle="rgba(170, 188, 218, 0.14)",n.fillRect(h+p,d+u,2,1))}n.fillStyle="rgba(182, 198, 224, 0.22)",n.fillRect(h+2,d+2,i-4,1),n.fillRect(h+2,d+2,1,i-4),n.fillStyle="rgba(22, 28, 42, 0.35)",n.fillRect(h+1,d+i-2,i-2,1),n.fillRect(h+i-2,d+1,1,i-2),n.fillStyle="#30384b",n.fillRect(h,d,i,1),n.fillRect(h,d,1,i)}n.fillStyle="#2d3446";const r=[[18,12],[20,13],[22,15],[23,17],[25,19],[26,22],[28,24],[82,74],[84,75],[86,75],[88,77],[90,79],[91,82]];for(const[o,c]of r)n.fillRect(o,c,2,1);n.fillStyle="#384055",n.fillRect(63,31,4,3);const l=new xe(e);return we(l,s,t),l}const _c=1.04,yc=.8;function uy(s=1,t=1){const[o,c]=Le(160,128);c.fillStyle="#332226",c.fillRect(0,0,160,128);const h=["#74463f","#693e39","#7e4e45","#623936","#774941","#6e423c"];for(let f=0;f<8;f++){const u=f%2*20;for(let p=-1;p<=4;p++){const S=(p%4+4)%4,m=p*40+u,g=f*16,b=Math.floor(is(S+10,f+20,53)*h.length),w=$n(h,b);c.fillStyle="#25181b",c.fillRect(m+1,g+1,38,15),c.fillStyle=w,c.fillRect(m+1,g+2,37,13);for(let y=3;y<14;y+=2)for(let R=3;R<37;R+=3){const E=is(S*40+R,g+y,61);E<.14?(c.fillStyle="rgba(28, 15, 18, 0.2)",c.fillRect(m+R,g+y,2,2)):E>.87&&(c.fillStyle="rgba(255, 222, 198, 0.12)",c.fillRect(m+R,g+y,2,1))}c.fillStyle="rgba(255, 218, 190, 0.18)",c.fillRect(m+2,g+2,35,1),c.fillRect(m+2,g+2,1,11),c.fillStyle="rgba(25, 14, 18, 0.32)",c.fillRect(m+2,g+16-2,36,1)}}const d=new xe(o);return we(d,s,t),d.wrapS=Es,d.wrapT=Es,d.magFilter=Me,d.minFilter=Me,d.generateMipmaps=!1,d.needsUpdate=!0,d}function fy(){const[s,t]=Le(256,64);t.fillStyle="#182640",t.fillRect(0,0,256,17),t.fillStyle="#131f36",t.fillRect(0,0,256,5),t.fillStyle="#25395c",t.fillRect(0,15,256,2);const e=t.createLinearGradient(0,17,0,45);e.addColorStop(0,"#e3d3b2"),e.addColorStop(.22,"#f7ecd4"),e.addColorStop(.55,"#fbf3e0"),e.addColorStop(.84,"#f0e0bf"),e.addColorStop(1,"#d7c29c"),t.fillStyle=e,t.fillRect(0,17,256,28);const n=t.createLinearGradient(0,45,0,54);n.addColorStop(0,"#eeab4c"),n.addColorStop(.5,"#f7be65"),n.addColorStop(1,"#d48d34"),t.fillStyle=n,t.fillRect(0,45,256,9),t.fillStyle="#43b3a4",t.fillRect(0,54,256,7),t.fillStyle="#68d4c5",t.fillRect(0,55,256,2),t.fillStyle="#1b2638",t.fillRect(0,61,256,3);const i=(g,b,w,y,R=2,E=!0)=>{for(let v=0;v<w.length;v++)for(let _=0;_<w[v].length;_++)w[v][_]==="#"&&(E&&(t.fillStyle="rgba(24, 34, 54, 0.22)",t.fillRect(g+_*R+1,b+v*R+1,R,R)),t.fillStyle=y,t.fillRect(g+_*R,b+v*R,R,R))},a=["##..##","##..##","##..##","##..##","##..##","##..##","######",".####."],r=["##...##","###.###","#######","##.#.##","##...##","##...##","##...##","##...##"],l=[".####.","######","##..##","##..##","######","######","##..##","##..##"],o=["#####.","######","##..##","######","#####.","##.##.","##..##","##..##"],c=["######","######","..##..","..##..","..##..","..##..","..##..","..##.."],h="#e8731e",d="#1f3352",f=23;i(64,f,a,h,2,!0),i(84,f,r,h,2,!0),i(101,f,l,h,2,!0),i(116,f,o,d,2,!0),i(131,f,c,d,2,!0),t.fillStyle="#1f3352",t.fillRect(150,26,26,12),t.fillStyle="#334d76",t.fillRect(151,27,24,1);const u=["####","...#","####","#...","####"],p=["#..#","#..#","####","...#","...#"],S=["#..#","#..#","####","#..#","#..#"];i(153,29,u,"#f5c56b",1,!1),i(159,29,p,"#f5c56b",1,!1),i(165,29,S,"#78ded0",1,!1),t.fillStyle="#78ded0",t.fillRect(171,30,2,2);for(const g of[28,56,186,222])t.fillStyle="rgba(20, 32, 54, 0.22)",t.fillRect(g,2,2,59),t.fillStyle="rgba(255, 252, 240, 0.12)",t.fillRect(g+2,17,1,43);t.fillStyle="rgba(24, 34, 56, 0.16)",t.fillRect(0,17,256,2);const m=new xe(s);return we(m),m.wrapS=Xt,m.wrapT=Xt,m.needsUpdate=!0,m}function py(s=4,t=2){const[e,n]=Le(128,128),i=32;for(let r=0;r<4;r++)for(let l=0;l<4;l++){const o=(l+r)%2===0;n.fillStyle=o?"#f2eadc":"#e6ddcd",n.fillRect(l*i,r*i,i,i),n.fillStyle="rgba(255, 255, 255, 0.35)",n.fillRect(l*i+2,r*i+2,i-5,2),n.fillStyle="#c5baaa",n.fillRect(l*i,r*i,i,1),n.fillRect(l*i,r*i,1,i)}const a=new xe(e);return we(a,s,t),a}function my(){const[s,t]=Le(256,160);t.fillStyle="#d7dde6",t.fillRect(0,0,256,160);for(const u of[0,84,168,250])t.fillStyle="#8b96aa",t.fillRect(u,0,6,160),t.fillStyle="#b4bfd1",t.fillRect(u+1,0,2,160),t.fillStyle="#5c6678",t.fillRect(u+5,0,1,160);const e=[32,68,106,144],n=u=>{t.fillStyle="#737f94",t.fillRect(6,u+6,244,4),t.fillStyle="#a4b0c4",t.fillRect(6,u,244,2),t.fillStyle="#f4f7fc",t.fillRect(6,u+2,244,4);let p=0;for(let S=12;S<244;S+=18,p++)t.fillStyle=p%3===0?"#e05a5a":"#4b78b8",t.fillRect(S,u+3,7,2),t.fillStyle="#333d4f",t.fillRect(S+8,u+3,4,2)},i=["#ee7d4b","#52b8c8","#df5462","#e8b948"];let a=0;for(let u=10;u<164;u+=14,a++)t.fillStyle="#f8f6f0",t.fillRect(u+3,14,4,2),t.fillRect(u+2,16,6,3),t.fillRect(u+1,19,8,5),t.fillRect(u,24,10,8),t.fillStyle="#25332b",t.fillRect(u+2,22,6,10),t.fillStyle=$n(i,a),t.fillRect(u+4,17,2,2);for(let u=176;u<244;u+=22)t.fillStyle="#2c2f3a",t.fillRect(u,20,18,12),t.fillStyle="#f5f1e6",t.fillRect(u+2,22,7,7),t.fillStyle="#d96b43",t.fillRect(u+10,22,6,4),t.fillStyle="#6db365",t.fillRect(u+10,27,6,2),t.fillStyle="rgba(255,255,255,0.35)",t.fillRect(u+1,21,16,1);n(e[0]);const r=[["#5ca864","#2e6b36","#e8f5dc"],["#d4524a","#8c2a26","#ffe4dc"],["#5898d4","#2c5c8c","#e4f2ff"],["#e0a44b","#996722","#fff3d6"],["#75c4b4","#397c70","#e6fff9"]];let l=0;for(let u=10;u<244;u+=11,l++){if(Math.abs(u-84)<5||Math.abs(u-168)<5)continue;const[p,S,m]=$n(r,l);t.fillStyle="#f2f5fa",t.fillRect(u+2,46,4,2),t.fillStyle=m,t.fillRect(u+2,48,4,3),t.fillStyle=p,t.fillRect(u+1,51,6,17),t.fillStyle=S,t.fillRect(u+1,56,6,6),t.fillStyle=m,t.fillRect(u+2,52,1,14)}n(e[1]);const o=["#e87d48","#e8c448","#569ad6","#d6586b","#69b87a","#9c75cf"];let c=0;for(let u=10;u<164;u+=16,c++){if(Math.abs(u-84)<6)continue;const p=$n(o,c);t.fillStyle="#f0ede4",t.fillRect(u+1,82,11,2),t.fillStyle=p,t.fillRect(u,84,13,20),t.fillStyle="#fff5dc",t.fillRect(u+3,89,7,7),t.fillStyle="rgba(255,255,255,0.35)",t.fillRect(u+2,85,2,17),t.fillStyle="rgba(20,25,38,0.28)",t.fillRect(u+1,104,11,2)}let h=0;for(let u=176;u<246;u+=15,h++)t.fillStyle="#f5f0e4",t.fillRect(u+1,86,11,20),t.fillStyle=h%2===0?"#d84a42":"#3d7ec4",t.fillRect(u+1,91,11,6),t.fillStyle="#e5b84b",t.fillRect(u,84,13,2);n(e[2]);let d=0;for(let u=10;u<244;u+=18,d++){if(Math.abs(u-84)<6||Math.abs(u-168)<6)continue;const p=$n(o,d+2);t.fillStyle=p,t.fillRect(u,119,14,25),t.fillStyle="#f7f3ea",t.fillRect(u+2,122,10,8),t.fillStyle="rgba(0,0,0,0.22)",t.fillRect(u+12,119,2,25)}n(e[3]);const f=new xe(s);return we(f),f.wrapS=Xt,f.wrapT=Xt,f.needsUpdate=!0,f}function gy(){const[s,t]=Le(256,128),e=t.createLinearGradient(0,0,0,128);e.addColorStop(0,"#eef7ff"),e.addColorStop(.5,"#f7fbff"),e.addColorStop(1,"#dce8f5"),t.fillStyle=e,t.fillRect(0,0,256,128),t.fillStyle="#ffffff",t.fillRect(0,0,256,10),t.fillStyle="#89b4e0",t.fillRect(0,10,256,3);const n=["#4ea862","#e05c52","#5296dc","#f0b84c","#58c2b2","#f0e8d4","#b86ec8","#d97e42"];for(let a=0;a<5;a++){const r=30+a*21;t.fillStyle="#a3b5c9",t.fillRect(4,r,248,2),t.fillStyle="#6f8299",t.fillRect(4,r+2,248,2);for(let l=8;l<248;l+=8){const o=$n(n,a*5+Math.floor(l/16)),h=a>=2?14:11;t.fillStyle=o,t.fillRect(l,r-h,6,h),t.fillStyle="#ffffff",t.fillRect(l+1,r-h-1,4,2),t.fillStyle="rgba(255,255,255,0.45)",t.fillRect(l+1,r-h+2,1,h-4)}}for(const a of[0,63,127,191,252])t.fillStyle="#4f5d73",t.fillRect(a,0,4,128),t.fillStyle="#8b9bb3",t.fillRect(a+1,0,1,128),a>0&&a<250&&(t.fillStyle="#cfd9e8",t.fillRect(a-4,48,2,30));const i=new xe(s);return we(i),i.wrapS=Xt,i.wrapT=Xt,i.needsUpdate=!0,i}function zu(s){const[t,e]=Le(64,96);e.fillStyle="#738096",e.fillRect(0,0,64,96),e.fillStyle="#8390a8",e.fillRect(4,2,56,90),e.fillStyle="#5a657a",e.fillRect(0,0,4,96),e.fillRect(60,0,4,96),e.fillStyle="#4c576c",e.fillRect(0,0,64,30),e.fillStyle="#626f87",e.fillRect(4,2,56,4),e.fillStyle="#141926",e.fillRect(10,9,44,16),e.fillStyle="#252e42",e.fillRect(10,23,44,2),e.fillStyle="#e8edf5",e.fillRect(12,38,40,28),e.fillStyle="#b4bfd1",e.fillRect(12,64,40,2),s==="burnable"?(e.fillStyle="#d96248",e.fillRect(12,38,40,8),e.fillStyle="#d96248",e.fillRect(28,49,8,12),e.fillRect(26,53,12,8),e.fillStyle="#f2be54",e.fillRect(30,54,4,6)):(e.fillStyle="#4899bd",e.fillRect(12,38,40,8),e.fillStyle="#3d86ab",e.fillRect(22,49,4,3),e.fillRect(20,52,8,10),e.fillStyle="#5ab0a0",e.fillRect(35,53,7,9),e.fillStyle="#ffffff",e.fillRect(36,55,5,2)),e.fillStyle="rgba(20, 26, 38, 0.35)",e.fillRect(0,82,64,14);const n=new xe(t);return we(n),n.wrapS=Xt,n.wrapT=Xt,n.needsUpdate=!0,n}function vy(){const[s,t]=Le(96,72);t.fillStyle="#adb6c4",t.fillRect(0,0,96,72),t.fillStyle="#bcc5d2",t.fillRect(2,2,92,66),t.fillStyle="rgba(24, 32, 46, 0.24)",t.fillRect(0,0,96,3);const e=t.createLinearGradient(0,56,0,72);e.addColorStop(0,"rgba(26, 32, 44, 0)"),e.addColorStop(1,"rgba(22, 28, 40, 0.28)"),t.fillStyle=e,t.fillRect(0,56,96,16),t.fillStyle="#737d8f",t.fillRect(62,3,1,66),t.fillStyle="#d0d8e6",t.fillRect(63,3,1,66);const n=31,i=37,a=23;t.fillStyle="#8b95a6",t.beginPath(),t.arc(n,i,a+2,0,Math.PI*2),t.fill(),t.fillStyle="#181e2c",t.beginPath(),t.arc(n,i,a,0,Math.PI*2),t.fill(),t.fillStyle="#283145";for(let l=0;l<3;l++){const o=l*(Math.PI*2/3)+.35;t.save(),t.translate(n,i),t.rotate(o),t.fillRect(2,-4,17,7),t.restore()}t.fillStyle="#39445c",t.beginPath(),t.arc(n,i,5,0,Math.PI*2),t.fill();for(let l=i-a+2;l<=i+a-2;l+=3){const o=l-i,c=Math.floor(Math.sqrt(Math.max(0,a*a-o*o)));t.fillStyle="#475266",t.fillRect(n-c,l,c*2,1)}t.strokeStyle="#606c82",t.lineWidth=1;for(const l of[9,16,22])t.beginPath(),t.arc(n,i,l,0,Math.PI*2),t.stroke();t.fillStyle="#58647a",t.fillRect(n-1,i-a,2,a*2),t.fillRect(n-a,i-1,a*2,2),t.fillStyle="#dfe6f0",t.fillRect(68,9,20,8),t.fillStyle="#4a648a",t.fillRect(70,11,10,2),t.fillStyle="#c86c48",t.fillRect(82,11,4,2),t.fillStyle="#68758c",t.fillRect(70,14,14,1);for(let l=68;l<=88;l+=4)t.fillStyle="#4f586b",t.fillRect(l,24,2,30),t.fillStyle="#cfd7e6",t.fillRect(l+2,24,1,30);t.fillStyle="#9aa4b5",t.fillRect(67,58,23,9),t.fillStyle="#636e82",t.fillRect(69,60,2,2),t.fillRect(86,60,2,2);const r=new xe(s);return we(r),r.wrapS=Xt,r.wrapT=Xt,r.needsUpdate=!0,r}function Sy(){const[s,t]=Le(48,72);t.fillStyle="#9fa9b8",t.fillRect(0,0,48,72),t.fillStyle="#aeb8c7",t.fillRect(2,2,44,68);for(let n=10;n<56;n+=4)t.fillStyle="#3b4457",t.fillRect(6,n,36,2),t.fillStyle="#c5cedd",t.fillRect(6,n+2,36,1);t.fillStyle="#5c667a",t.fillRect(16,58,16,10);const e=new xe(s);return we(e),e.wrapS=Xt,e.wrapT=Xt,e.needsUpdate=!0,e}function Mc(s,t,e,n=.72){const i=document.createElement("canvas");i.width=128,i.height=128;const a=i.getContext("2d"),r=a.createRadialGradient(64,64,0,64,64,64);r.addColorStop(0,`rgba(${s}, ${t}, ${e}, ${n.toFixed(3)})`),r.addColorStop(.18,`rgba(${s}, ${t}, ${e}, ${(n*.56).toFixed(3)})`),r.addColorStop(.42,`rgba(${s}, ${t}, ${e}, ${(n*.2).toFixed(3)})`),r.addColorStop(.68,`rgba(${s}, ${t}, ${e}, ${(n*.05).toFixed(3)})`),r.addColorStop(.88,`rgba(${s}, ${t}, ${e}, ${(n*.008).toFixed(3)})`),r.addColorStop(1,`rgba(${s}, ${t}, ${e}, 0.0)`),a.fillStyle=r,a.fillRect(0,0,128,128);const l=new xe(i);return l.colorSpace=Cn,l.minFilter=mn,l.magFilter=mn,l.generateMipmaps=!1,l.needsUpdate=!0,l}function bc(s){const[t,e]=Le(32,48);e.fillStyle="#e8e4da",e.fillRect(0,0,32,48),s==="warm"?(e.fillStyle="#f5e8cf",e.fillRect(2,2,28,44),e.fillStyle="#d95b3c",e.fillRect(2,2,28,12),e.fillStyle="#ffe299",e.fillRect(5,5,14,3),e.fillRect(5,9,20,2),e.fillStyle="#ffffff",e.fillRect(12,18,8,3),e.fillRect(10,21,12,4),e.fillRect(8,25,16,7),e.fillStyle="#24322b",e.fillRect(12,24,8,8),e.fillStyle="#e88b35",e.fillRect(4,36,24,7),e.fillStyle="#fff9e6",e.fillRect(7,38,12,3)):s==="cool"?(e.fillStyle="#dff2fa",e.fillRect(2,2,28,44),e.fillStyle="#2b7ba8",e.fillRect(2,2,28,11),e.fillStyle="#c8f6ff",e.fillRect(5,5,18,2),e.fillRect(5,8,12,2),e.fillStyle="#50b8a8",e.fillRect(13,16,6,3),e.fillRect(11,19,10,14),e.fillStyle="#ffffff",e.fillRect(12,23,8,4),e.fillStyle="#316a99",e.fillRect(4,37,24,6),e.fillStyle="#f5faff",e.fillRect(8,39,14,2)):(e.fillStyle="#362724",e.fillRect(2,2,28,44),e.fillStyle="#d99848",e.fillRect(2,2,28,10),e.fillStyle="#2b1e1b",e.fillRect(5,5,18,3),e.fillStyle="#f2e8d8",e.fillRect(11,22,10,12),e.fillStyle="#c97d38",e.fillRect(11,26,10,4),e.fillStyle="#d8d2c8",e.fillRect(13,16,2,4),e.fillRect(17,15,2,4),e.fillStyle="#e5b25c",e.fillRect(5,38,22,5));const n=new xe(t);return we(n),n.wrapS=Xt,n.wrapT=Xt,n.needsUpdate=!0,n}function xy(){const[s,t]=Le(32,40);t.clearRect(0,0,32,40),t.fillStyle="rgba(240, 244, 250, 0.92)",t.fillRect(2,2,28,36),t.fillStyle="#243554",t.fillRect(2,2,28,7),t.fillStyle="#ffcf6e",t.fillRect(5,4,14,3);const e=[[4,11,"#4ca862"],[12,11,"#4488cc"],[20,11,"#d9584a"],[4,20,"#e59f38"],[12,20,"#4bb3a6"],[20,20,"#6e65b8"]];for(const[i,a,r]of e)t.fillStyle=r,t.fillRect(i,a,7,6),t.fillStyle="rgba(255,255,255,0.65)",t.fillRect(i+1,a+1,3,2);t.fillStyle="#485975",t.fillRect(4,30,24,5),t.fillStyle="#e4edf7",t.fillRect(6,32,10,1),t.fillRect(18,32,8,1);const n=new xe(s);return we(n),n.wrapS=Xt,n.wrapT=Xt,n.needsUpdate=!0,n}function _y(s,t){const[e,n]=Le(24,24);n.clearRect(0,0,24,24),n.fillStyle="#8b96a8",n.fillRect(11,0,2,4),n.fillStyle=s,n.fillRect(2,4,20,16),n.fillStyle=t,n.fillRect(2,4,20,4),n.fillStyle="#fff9ee",n.fillRect(5,10,14,2),n.fillRect(6,14,11,2),n.fillStyle="rgba(18, 24, 38, 0.28)",n.fillRect(2,19,20,1);const i=new xe(e);return we(i),i.wrapS=Xt,i.wrapT=Xt,i.needsUpdate=!0,i}function yy(s=6,t=1){const[e,n]=Le(64,64);n.clearRect(0,0,64,64),n.fillStyle="#384359",n.fillRect(0,1,64,3),n.fillRect(0,60,64,3),n.fillStyle="#536280",n.fillRect(0,1,64,1),n.fillRect(0,60,64,1),n.fillStyle="rgba(72, 86, 114, 0.85)";for(let a=0;a<64;a+=8)n.fillRect(a,4,1,56);for(let a=12;a<60;a+=12)n.fillRect(0,a,64,1);n.fillStyle="rgba(130, 150, 185, 0.45)";for(let a=0;a<64;a+=8)for(let r=12;r<60;r+=12)n.fillRect(a,r,1,1);const i=new xe(e);return we(i,s,t),i}function My(){const[s,t]=Le(48,128);t.fillStyle="#dfd4be",t.fillRect(0,0,48,128),t.fillStyle="#c86c2a",t.fillRect(0,0,48,22),t.fillStyle="#245866",t.fillRect(0,108,48,20),t.fillStyle="#f2e8d4",t.fillRect(3,25,42,80),t.fillStyle="#fff5e0",t.fillRect(10,7,28,3),t.fillRect(14,13,20,3),t.fillStyle="#40342e",t.fillRect(15,42,18,22),t.fillStyle="#d98a4a",t.fillRect(17,48,14,7),t.fillStyle="#efe7d8",t.fillRect(14,38,20,4),t.fillStyle="#b4aa98",t.fillRect(19,31,2,5),t.fillRect(26,29,2,7),t.fillStyle="#2d3b52",t.fillRect(19,71,10,5),t.fillRect(17,80,14,5),t.fillRect(19,89,10,5),t.fillRect(16,98,16,3),t.fillStyle="#d6e6e8",t.fillRect(12,115,24,3),t.fillStyle="rgba(26, 32, 46, 0.22)",t.fillRect(0,0,3,128),t.fillRect(46,0,2,128);const e=new xe(s);return we(e),e.wrapS=Xt,e.wrapT=Xt,e.needsUpdate=!0,e}function jf(){const s=document.createElement("canvas");s.width=64,s.height=32;const t=s.getContext("2d");t.clearRect(0,0,64,32);const e=t.createRadialGradient(32,32,2,32,32,29);e.addColorStop(0,"rgba(14, 17, 38, 0.86)"),e.addColorStop(.45,"rgba(18, 22, 46, 0.56)"),e.addColorStop(.78,"rgba(22, 26, 52, 0.18)"),e.addColorStop(1,"rgba(24, 28, 54, 0.0)"),t.save(),t.scale(1,.5),t.fillStyle=e,t.fillRect(0,0,64,64),t.restore();const n=new xe(s);return n.colorSpace=Cn,n.minFilter=mn,n.magFilter=mn,n.generateMipmaps=!1,n.wrapS=Xt,n.wrapT=Xt,n.needsUpdate=!0,n}function by(s=5,t=2){const[e,n]=Le(128,128);n.fillStyle="#dce2ec",n.fillRect(0,0,128,128);for(let a=0;a<128;a+=32)for(let r=0;r<128;r+=32)n.fillStyle=(r+a)%64===0?"#e1e7f0":"#d8dfe9",n.fillRect(r+1,a+1,30,30),n.fillStyle="#b4bece",n.fillRect(r,a,32,1),n.fillRect(r,a,1,32);const i=new xe(e);return we(i,s,t),i}function Ey(){const[s,t]=Le(192,96);t.fillStyle="#2c3445",t.fillRect(0,0,192,96);const e=[["#e65c5c","#ffe86e","#fff6e8"],["#4895d9","#ffffff","#ff7854"],["#f2b844","#26334a","#ffffff"],["#54b584","#fff5d6","#283645"],["#d96ca8","#fff0f7","#35263d"],["#f0f3f8","#d94848","#253147"],["#7468c8","#ffe278","#f2f6ff"],["#eb7c3c","#252e40","#fff7e6"]];[6,36,66].forEach((a,r)=>{t.fillStyle="#4f5b73",t.fillRect(0,a+24,192,4),t.fillStyle="#8b98b0",t.fillRect(0,a+24,192,1);let l=r*5;for(let o=4;o<186;o+=15,l++){const[c,h,d]=$n(e,l),f=13,u=r===2?21:23,p=a+(24-u);t.fillStyle=c,t.fillRect(o,p,f,u),t.fillStyle=h,t.fillRect(o+1,p+2,f-2,4),t.fillStyle=d,t.fillRect(o+2,p+8,f-4,8),t.fillStyle="rgba(20, 26, 38, 0.32)",t.fillRect(o+f-1,p,1,u),t.fillRect(o+2,p+18,f-5,2)}t.fillStyle="rgba(210, 228, 250, 0.35)",t.fillRect(0,a+18,192,1)});const i=new xe(s);return we(i),i.wrapS=Xt,i.wrapT=Xt,i.needsUpdate=!0,i}function wy(){const[s,t]=Le(96,80),e=t.createLinearGradient(0,0,0,80);e.addColorStop(0,"#ffe39c"),e.addColorStop(.55,"#f5b858"),e.addColorStop(1,"#c97e2c"),t.fillStyle=e,t.fillRect(0,0,96,80),t.fillStyle="#474f5e",t.fillRect(0,0,96,7),t.fillRect(0,72,96,8),t.fillStyle="#737f94",t.fillRect(0,1,96,2),t.fillStyle="#8b683b",t.fillRect(6,34,84,3);for(let i=12;i<=74;i+=18)t.fillStyle="#fff5e0",t.fillRect(i+2,22,10,4),t.fillRect(i,26,14,8),t.fillStyle="#e6d3b3",t.fillRect(i+1,31,12,3),t.fillStyle="#d4b88c",t.fillRect(i+5,24,4,2);t.fillStyle="#8b683b",t.fillRect(6,63,84,3);for(let i=10;i<=76;i+=14)t.fillStyle="#b5561d",t.fillRect(i,52,11,10),t.fillStyle="#d97a2b",t.fillRect(i+1,51,9,8),t.fillStyle="#f2a74b",t.fillRect(i+2,52,5,3);for(const i of[37,66])for(let a=12;a<=74;a+=22)t.fillStyle="#fff7e6",t.fillRect(a,i,12,4),t.fillStyle="#d9483b",t.fillRect(a+2,i+1,6,2);t.fillStyle="rgba(255, 250, 232, 0.22)";for(let i=0;i<64;i+=2)t.fillRect(10+i*.4,8+i,4,2);const n=new xe(s);return we(n),n.wrapS=Xt,n.wrapT=Xt,n.needsUpdate=!0,n}function Ty(){const[s,t]=Le(64,80);t.fillStyle="#202633",t.fillRect(0,0,64,80),t.fillStyle="#8d99ad",t.fillRect(2,2,60,12),t.fillStyle="#b8c3d6",t.fillRect(4,4,56,3),t.fillStyle="#141924",t.fillRect(6,18,52,18),["#f0883e","#f5b84c","#5ce1e6","#4aa8e0"].forEach((i,a)=>{t.fillStyle=i,t.fillRect(10+a*12,22,8,9),t.fillStyle="#ffffff",t.fillRect(12+a*12,24,4,2)}),t.fillStyle="#111520",t.fillRect(10,40,44,30),t.fillStyle="#a8b4c7",t.fillRect(26,40,12,8),t.fillStyle="#2f384a",t.fillRect(12,65,40,5);for(let i=14;i<50;i+=4)t.fillStyle="#737f96",t.fillRect(i,66,2,3);const n=new xe(s);return we(n),n.wrapS=Xt,n.wrapT=Xt,n.needsUpdate=!0,n}function Gu(s){const[t,e]=Le(64,96);if(e.fillStyle=s==="atm"?"#d4dce8":"#dde2ea",e.fillRect(0,0,64,96),e.fillStyle="#9aa6ba",e.fillRect(0,0,4,96),e.fillRect(60,0,4,96),s==="atm")e.fillStyle="#24668c",e.fillRect(4,4,56,14),e.fillStyle="#a6e8f2",e.fillRect(12,9,40,4),e.fillStyle="#1a2436",e.fillRect(10,24,44,26),e.fillStyle="#48a8d8",e.fillRect(13,27,38,20),e.fillStyle="#d4f6ff",e.fillRect(16,30,18,4),e.fillRect(16,37,28,3),e.fillStyle="#525f75",e.fillRect(10,55,44,14),e.fillStyle="#5de4b5",e.fillRect(42,58,8,3),e.fillStyle="#283142",e.fillRect(14,74,36,10);else{e.fillStyle="#5c687d",e.fillRect(4,4,56,12),e.fillStyle="#1b2232",e.fillRect(36,20,20,14),e.fillStyle="#6ec8e8",e.fillRect(38,22,16,10),e.fillStyle="#313a4d",e.fillRect(8,22,24,14);for(const i of[42,58,74])e.fillStyle="#c2cbd9",e.fillRect(8,i,48,12),e.fillStyle="#738099",e.fillRect(24,i+4,16,3)}const n=new xe(t);return we(n),n.wrapS=Xt,n.wrapT=Xt,n.needsUpdate=!0,n}function Ry(s){const[t,e]=Le(96,28);e.fillStyle="#1e2c45",e.fillRect(0,0,96,28),e.fillStyle=s,e.fillRect(0,0,96,6),e.fillStyle="#eef4fc",e.fillRect(2,8,92,18),e.fillStyle="#24344d",e.fillRect(12,12,14,4),e.fillRect(30,12,22,4),e.fillRect(56,12,16,4),e.fillRect(76,12,8,4),e.fillStyle=s,e.fillRect(18,19,60,3);const n=new xe(t);return we(n),n.wrapS=Xt,n.wrapT=Xt,n.needsUpdate=!0,n}function Ay(){const[s,t]=Le(64,48);t.fillStyle="#f5e8cc",t.fillRect(0,0,64,48),t.fillStyle="#d95438",t.fillRect(0,0,64,14),t.fillStyle="#fff5db",t.fillRect(10,4,44,5),t.fillStyle="#f2b838",t.fillRect(6,19,24,22),t.fillStyle="#293448",t.fillRect(10,24,16,12),t.fillStyle="#fff6e0",t.fillRect(12,26,12,8),t.fillStyle="#2b3952",t.fillRect(34,20,24,4),t.fillRect(34,28,20,4),t.fillStyle="#d95438",t.fillRect(34,36,22,5);const e=new xe(s);return we(e),e.wrapS=Xt,e.wrapT=Xt,e.needsUpdate=!0,e}function Co(s){if(s==="bento")return my();const[t,e]=Le(256,160);e.fillStyle="#d6dce6",e.fillRect(0,0,256,160);for(const r of[0,84,168,250])e.fillStyle="#8b96aa",e.fillRect(r,0,6,160),e.fillStyle="#b4bfd1",e.fillRect(r+1,0,2,160),e.fillStyle="#5c6678",e.fillRect(r+5,0,1,160);const n=[32,68,106,144],i=r=>{e.fillStyle="#737f94",e.fillRect(6,r+6,244,4),e.fillStyle="#a4b0c4",e.fillRect(6,r,244,2),e.fillStyle="#f4f7fc",e.fillRect(6,r+2,244,4);let l=0;for(let o=12;o<244;o+=18,l++)e.fillStyle=l%3===0?"#e05a5a":"#4b78b8",e.fillRect(o,r+3,7,2),e.fillStyle="#333d4f",e.fillRect(o+8,r+3,4,2)};if(s==="noodles"){const r=[["#e8524a","#fff5e4","#d9a434"],["#4b8ec8","#eef7ff","#e86e4b"],["#e8ae38","#422c1e","#fff0c2"],["#56a868","#f2fae8","#d9483b"],["#9464b8","#f5ecff","#f0c44d"]];n.forEach((l,o)=>{let c=o*4;for(let h=10;h<242;h+=o===2?22:16,c++){if(Math.abs(h-84)<6||Math.abs(h-168)<6)continue;const[d,f,u]=$n(r,c),p=o===2?19:13,S=o===2?14:21,m=l-S;e.fillStyle=d,e.fillRect(h,m,p,S),e.fillStyle=f,e.fillRect(h-1,m,p+2,3),e.fillStyle=u,e.fillRect(h+2,m+Math.floor(S*.45),p-4,4),e.fillStyle="rgba(20, 26, 38, 0.24)",e.fillRect(h+p-2,m+3,2,S-3)}i(l)})}else if(s==="snacks"){const r=[["#eb6b48","#ffe478","#fff8e6"],["#4ea874","#d8f5c8","#234a34"],["#4b88cf","#d6ecff","#fff5cc"],["#e0b438","#4a2b1c","#fff3cf"],["#d6547e","#ffe4ee","#3b2434"],["#6b4738","#f5d293","#fff7e8"]];n.forEach((l,o)=>{let c=o*3;for(let h=10;h<242;h+=17,c++){if(Math.abs(h-84)<7||Math.abs(h-168)<7)continue;const[d,f,u]=$n(r,c),p=o<2?24:22,S=l-p;e.fillStyle=d,e.fillRect(h,S+2,14,p-4),e.fillStyle=f,e.fillRect(h-1,S,16,2),e.fillRect(h-1,l-2,16,2),e.fillRect(h+2,S+6,10,7),e.fillStyle=u,e.fillRect(h+4,S+8,6,3),e.fillStyle="rgba(255,255,255,0.28)",e.fillRect(h+1,S+3,2,p-6)}i(l)})}else{const r=[["#82b8de","#eef7ff","#3a668c"],["#e6a8b8","#fff2f6","#8c445c"],["#88c4a4","#effaf4","#346e50"],["#f0ebe0","#486082","#d48642"],["#b0a4d8","#f5f2ff","#4b4075"]];n.forEach((l,o)=>{let c=o*5;for(let h=10;h<240;h+=o===0?24:18,c++){if(Math.abs(h-84)<7||Math.abs(h-168)<7)continue;const[d,f,u]=$n(r,c),p=o===0?21:14,S=o===0?15:22,m=l-S;e.fillStyle=d,e.fillRect(h,m,p,S),e.fillStyle=f,e.fillRect(h+2,m+3,p-4,5),e.fillStyle=u,e.fillRect(h+3,m+10,p-6,3),e.fillStyle="rgba(20, 28, 42, 0.18)",e.fillRect(h+p-2,m,2,S)}i(l)})}const a=new xe(t);return we(a),a.wrapS=Xt,a.wrapT=Xt,a.needsUpdate=!0,a}function Cy(){const s=t=>{const[e,n]=Le(32,22);n.clearRect(0,0,32,22);const i="#3e2929",a="#f8e2b6",r="#fff3d8",l="#cca06e",o="#f5a5a5";n.fillStyle=i,n.fillRect(5,3,10,16),n.fillRect(3,5,14,12),n.fillRect(14,7,13,12),n.fillRect(25,11,5,6),n.fillRect(4,17,22,3),n.fillStyle=a,n.fillRect(6,4,8,14),n.fillRect(4,6,12,10),n.fillRect(14,8,12,10),n.fillRect(25,12,4,4),n.fillStyle=r,n.fillRect(6,14,16,4),n.fillStyle=l,n.fillRect(16,8,3,4),n.fillRect(21,9,3,3),n.fillRect(19,13,2,2),n.fillStyle=i,n.fillRect(6,9,2,1),n.fillRect(11,9,2,1),n.fillRect(8,11,3,1),n.fillStyle=o,n.fillRect(4,10,2,2),n.fillRect(12,10,2,2),n.fillStyle=i,n.fillRect(3+t,15,4,4),n.fillStyle=a,n.fillRect(4+t,16,2,2);const c=new xe(e);return we(c),c};return[s(0),s(1)]}function Py(){const[s,t]=Le(96,144),[e,n]=Le(96,144);n.fillStyle="#000000",n.fillRect(0,0,96,144),t.fillStyle="#e5dccb",t.fillRect(0,0,96,144),t.fillStyle="#f2eadc",t.fillRect(3,3,90,136),t.fillStyle="#d3c8b6",t.fillRect(0,0,3,144),t.fillRect(93,0,3,144),t.fillRect(0,139,96,5),t.fillStyle="#4f9c96",t.fillRect(6,6,84,10),t.fillStyle="#b9f0e6",t.fillRect(10,9,34,4),t.fillStyle="#ffe2a6",t.fillRect(70,9,14,4),n.fillStyle="#427870",n.fillRect(10,9,34,4),n.fillStyle="#806844",n.fillRect(70,9,14,4),t.fillStyle="#364157",t.fillRect(6,18,84,72);const i=t.createLinearGradient(0,20,0,88);i.addColorStop(0,"#dcfcf4"),i.addColorStop(.5,"#c9f6ec"),i.addColorStop(1,"#a9e6dc"),t.fillStyle=i,t.fillRect(8,20,80,68),n.fillStyle="#b4eee2",n.fillRect(8,20,80,68),t.fillStyle="#f5fffc",t.fillRect(10,21,76,3),n.fillStyle="#e8fff9",n.fillRect(10,21,76,3);const a=["#57a872","#e37a52","#5d9ed6","#f0c259","#66bfb2","#d96c82","#8b634b"];[41,63,84].forEach((c,h)=>{t.fillStyle="#5f7385",t.fillRect(8,c,80,2),n.fillStyle="#243038",n.fillRect(8,c,80,2),t.fillStyle="#dde8e6",t.fillRect(8,c+2,80,4),n.fillStyle="#689990",n.fillRect(8,c+2,80,4);let d=h*3;for(let f=11;f<=79;f+=9,d++){const u=$n(a,d),S=h===2?15:12,m=c-S;t.fillStyle=u,t.fillRect(f,m,6,S),t.fillStyle="#f8f8f5",t.fillRect(f+1,m-1,4,2),t.fillStyle="rgba(255,255,255,0.45)",t.fillRect(f+1,m+2,1,S-4),n.fillStyle="#527874",n.fillRect(f,m,6,S);const g=h===0&&f>=56;t.fillStyle=g?"#e87342":"#3a90c4",t.fillRect(f+1,c+3,4,2),n.fillStyle=g?"#ffaa66":"#8ae4ff",n.fillRect(f+1,c+3,4,2)}}),t.fillStyle="rgba(255, 255, 255, 0.22)";for(let c=0;c<42;c+=2)t.fillRect(14+c,24+c,3,2);t.fillStyle="#525b73",t.fillRect(62,95,26,16),t.fillStyle="#1f2436",t.fillRect(65,98,12,5),t.fillStyle="#ffcf78",t.fillRect(67,99,8,2),n.fillStyle="#ffbe66",n.fillRect(67,99,8,2),t.fillStyle="#252b40",t.fillRect(80,98,5,9),t.fillStyle="#4f9c96",t.fillRect(10,96,44,14),t.fillStyle="#f7efe0",t.fillRect(14,100,22,3),t.fillStyle="#ffbe6b",t.fillRect(14,105,32,2),t.fillStyle="#363d54",t.fillRect(10,115,76,20),t.fillStyle="#1b1f33",t.fillRect(13,118,70,14),t.fillStyle="#4e5875",t.fillRect(13,118,70,2);const l=new xe(s);we(l),l.wrapS=Xt,l.wrapT=Xt,l.needsUpdate=!0;const o=new xe(e);return we(o),o.wrapS=Xt,o.wrapT=Xt,o.needsUpdate=!0,{map:l,emissiveMap:o}}function Dy(s){if(s==="weed"){const[a,r]=Le(16,16);r.clearRect(0,0,16,16);const l=(c,h)=>{r.fillStyle=h;for(const[d,f]of c)r.fillRect(d,f,2,2)};l([[6,14],[6,12],[5,10],[4,8],[3,6]],"#1e3f35"),l([[8,14],[8,12],[8,10],[9,8],[10,6],[11,4]],"#336243"),l([[10,14],[11,12],[12,10],[13,8]],"#1e3f35"),l([[7,13],[7,11],[6,9],[6,7]],"#5c8c50"),r.fillStyle="#7ba159",r.fillRect(10,4,2,2),r.fillRect(5,6,2,1);const o=new xe(a);return we(o),o.wrapS=Xt,o.wrapT=Xt,o.needsUpdate=!0,o}const[t,e]=Le(24,24);e.clearRect(0,0,24,24);const n=(a,r,l,o)=>{e.fillStyle=o,l<=1?e.fillRect(a,r,2,2):l===2?(e.fillRect(a-1,r-2,3,4),e.fillRect(a-2,r-1,5,2)):(e.fillRect(a-2,r-3,5,6),e.fillRect(a-3,r-2,7,4))};if(s==="planter"){e.fillStyle="#4a3a33",e.fillRect(11,16,2,8),e.fillRect(9,17,2,6),e.fillRect(13,18,2,5);const a=[{x0:10,y0:18,dx:-1.4,dy:-1.6,steps:6,col:"#1e3f35",tip:"#336243"},{x0:13,y0:18,dx:1.4,dy:-1.5,steps:6,col:"#1e3f35",tip:"#336243"},{x0:10,y0:17,dx:-1,dy:-2,steps:7,col:"#336243",tip:"#5c8c50"},{x0:13,y0:17,dx:1,dy:-2,steps:7,col:"#336243",tip:"#5c8c50"},{x0:11,y0:16,dx:-.35,dy:-2.2,steps:7,col:"#336243",tip:"#7ba159"},{x0:12,y0:16,dx:.45,dy:-2.1,steps:7,col:"#5c8c50",tip:"#7ba159"},{x0:9,y0:19,dx:-1.8,dy:-.9,steps:5,col:"#12262b",tip:"#336243"},{x0:14,y0:19,dx:1.8,dy:-.8,steps:5,col:"#12262b",tip:"#336243"}];for(const r of a)for(let l=0;l<r.steps;l++){const o=Math.round(r.x0+r.dx*l),c=Math.round(r.y0+r.dy*l),h=l>=r.steps-2;e.fillStyle=h?r.tip:r.col,e.fillRect(o,c,h?2:3,2)}e.fillStyle="#d9d8c4",e.fillRect(10,3,2,2),e.fillRect(15,5,2,2)}else n(7,16,3,"#12262b"),n(13,17,3,"#12262b"),n(17,15,3,"#12262b"),n(5,11,2,"#12262b"),n(18,10,2,"#12262b"),n(6,14,3,"#1e3f35"),n(12,14,3,"#1e3f35"),n(17,13,2,"#1e3f35"),n(9,9,3,"#1e3f35"),n(15,9,3,"#1e3f35"),n(5,10,2,"#336243"),n(10,12,3,"#336243"),n(15,11,3,"#336243"),n(8,7,2,"#336243"),n(13,6,3,"#336243"),n(18,8,2,"#336243"),n(8,6,2,"#5c8c50"),n(13,5,2,"#5c8c50"),n(16,8,2,"#5c8c50"),n(11,9,2,"#5c8c50"),e.fillStyle="#7ba159",e.fillRect(7,4,2,2),e.fillRect(13,3,3,2),e.fillRect(16,6,2,2),e.fillRect(10,8,2,1),s==="hedge_bloom"&&(e.fillStyle="#4c3b34",e.fillRect(11,18,2,4),e.fillStyle="#d9d8c4",e.fillRect(6,8,2,2),e.fillRect(14,6,2,2),e.fillRect(16,11,2,2),e.fillStyle="#f2f0df",e.fillRect(14,6,1,1));const i=new xe(t);return we(i),i.wrapS=Xt,i.wrapT=Xt,i.needsUpdate=!0,i}function Hu(s=3,t=1){const[e,n]=Le(64,64);n.fillStyle="#23202a",n.fillRect(0,0,64,64);const i=["#1b1922","#26232e","#2d2834","#201d27"];for(let r=0;r<64;r+=2)for(let l=0;l<64;l+=2){const o=is(l,r,101);o<.32?(n.fillStyle=$n(i,Math.floor(o*16)),n.fillRect(l,r,2,2)):o>.945?(n.fillStyle=o>.975?"#66636e":"#4d4c59",n.fillRect(l,r,2,2)):o>.92&&o<=.945&&(n.fillStyle=o>.932?"#59473a":"#2e453b",n.fillRect(l,r,3,2))}n.fillStyle="rgba(12, 13, 22, 0.32)",n.fillRect(0,0,64,4),n.fillRect(0,60,64,4);const a=new xe(e);return we(a,s,t),a}function Vu(s=4,t=1){const[e,n]=Le(64,32);n.fillStyle="#5c627d",n.fillRect(0,0,64,32),n.fillStyle="#78809e",n.fillRect(0,0,64,4),n.fillStyle="#8b94b3",n.fillRect(0,0,64,2),n.fillStyle="#3f455c",n.fillRect(0,26,64,6);for(const a of[0,32])n.fillStyle="#2d3247",n.fillRect(a,0,2,32),n.fillStyle="#727a96",n.fillRect(a+2,4,1,22);for(let a=4;a<26;a+=2)for(let r=3;r<62;r+=2){const l=is(r,a,131);l<.08?(n.fillStyle="#4c526b",n.fillRect(r,a,2,2)):l>.92&&(n.fillStyle="#707894",n.fillRect(r,a,2,1))}const i=new xe(e);return we(i,s,t),i}function Ly(){const[s,t]=Le(64,48);t.fillStyle="#666d87",t.fillRect(0,0,64,48),t.fillStyle="#8189a6",t.fillRect(0,0,64,8),t.fillStyle="#929bb8",t.fillRect(2,1,60,2),t.fillStyle="#3d4359",t.fillRect(0,8,64,2),t.fillStyle="#555b73",t.fillRect(6,13,52,24),t.fillStyle="#41475e",t.fillRect(6,13,52,2),t.fillRect(6,13,2,24),t.fillStyle="#767e9c",t.fillRect(8,35,50,2),t.fillRect(56,15,2,22);for(let n=15;n<35;n+=2)for(let i=8;i<56;i+=2){const a=is(i,n,157);a<.09?(t.fillStyle="#484e66",t.fillRect(i,n,2,2)):a>.92&&(t.fillStyle="#6d7591",t.fillRect(i,n,2,2))}t.fillStyle="#444a61",t.fillRect(0,41,64,7),t.fillStyle="#202436",t.fillRect(29,43,6,5);const e=new xe(s);return we(e),e.wrapS=Xt,e.wrapT=Xt,e.needsUpdate=!0,e}const At=.025,ar=-.6,ga=5.85,nn=-1.62,Vo=-.78,Ec=.46,tp=-1.26,ep=1.26,sn=(tp+ep)*.5,wc=-3.35,Qi={DOOR_OPEN_DURATION:1.32,DOOR_CLOSE_DURATION:2.2,EMERGE_READY_OPEN_PROGRESS:.92,POST_EXIT_CLOSE_DELAY_SEC:.75};function Wu(s){const t=Math.max(0,Math.min(1,s)),e=.8;if(t<=.15)return t*t/(2*.15)/e;if(t<=.75)return(.075+(t-.15))/e;const n=(t-.75)/.25,i=.25*.5*(n+Math.sin(Math.PI*n)/Math.PI);return Math.min(1,(.675+i)/e)}function Xu(s){const t=Math.max(0,Math.min(1,s)),e=.18,n=.06,i=.52,a=.18*(1+e)*.5,r=.18*e*.5,l=n+i+a+r;if(t<=.12)return t*t/(2*.12)/l;if(t<=.64)return(n+(t-.12))/l;if(t<=.82){const h=(t-.64)/.18,d=.18*(e*h+(1-e)*.5*(h+Math.sin(Math.PI*h)/Math.PI));return(n+i+d)/l}const o=(t-.82)/.18,c=.18*e*.5*(o+Math.sin(Math.PI*o)/Math.PI);return Math.min(1,(n+i+a+c)/l)}function qu(s,t){let e=0,n=1;for(let i=0;i<10;i++){const a=(e+n)*.5;s(a)<t?e=a:n=a}return(e+n)*.5}function Ny(s){const t=new Ke,e=[],n=[],i=(D,H,at,ot,lt)=>{n.push({id:D,minX:H-ot,maxX:H+ot,minZ:at-lt,maxZ:at+lt})},a=[],r=[],l=[],o=D=>(a.push(D),D),c=D=>(r.push(D),D),h=D=>(l.push(D),D),d=D=>c(new sa({roughness:.88,metalness:.02,...D})),f=h(jf()),u=(D,H,at,ot,lt,Tt=F.shadowsAndSpills.propContactShadowOpacity)=>{const Wt=c(new fn({map:f,transparent:!0,opacity:Tt,depthWrite:!1})),te=new J(o(new De(ot,lt)),Wt);te.rotation.x=-Math.PI/2,te.position.set(D,H,at),t.add(te),e.push(te)};s.background=new Dt(F.atmosphere.skyColor),s.fog=new Dh(F.atmosphere.fogColor,F.atmosphere.fogDensity);const p=h(hy(15,11)),S=new J(o(new De(76,54)),d({map:p,color:F.materials.asphalt.color,roughness:F.materials.asphalt.roughness,metalness:F.materials.asphalt.metalness}));S.rotation.x=-Math.PI/2,S.position.set(0,0,1.5),S.receiveShadow=!0,t.add(S);const m=ar- -7.3,g=(-7.3+ar)*.5,b=h(dy(4.15,2.38)),w=new J(o(new mt(ga*2,At,m)),d({map:b,color:F.materials.stoneApron.color,roughness:F.materials.stoneApron.roughness,metalness:F.materials.stoneApron.metalness}));w.position.set(0,At*.5,g),w.receiveShadow=!0,t.add(w);const y=d({color:F.materials.apronTrim.color,roughness:F.materials.apronTrim.roughness,metalness:F.materials.apronTrim.metalness}),R=new J(o(new mt(ga*2+.04,At+.004,.08)),y);R.position.set(0,(At+.004)*.5,ar),R.receiveShadow=!0,t.add(R);const E=d({color:F.materials.roadPaint.color,emissive:F.materials.roadPaint.emissive,emissiveIntensity:F.materials.roadPaint.emissiveIntensity,roughness:F.materials.roadPaint.roughness,metalness:F.materials.roadPaint.metalness});for(let D=0;D<7;D++){const H=-.22+D*.62,at=new J(o(new mt(2.08,.006,.34)),E);at.position.set(sn,.003,H),at.receiveShadow=!0,t.add(at),e.push(at)}for(const D of[-1.22,1.22]){const H=new J(o(new mt(.08,.006,4.18)),E);H.position.set(D,.003,1.64),H.receiveShadow=!0,t.add(H),e.push(H)}const v=[-14.15,-11.6,-9.05,-6.5,-3.95,-1.4,1.4,3.95,6.5,9.05,11.6,14.15];for(const D of v){const H=new J(o(new mt(.12,.006,4.86)),E);H.position.set(D,.003,1.94),H.receiveShadow=!0,t.add(H),e.push(H)}for(const D of[{x:-7.775,w:12.87},{x:7.775,w:12.87}]){const H=new J(o(new mt(D.w,.006,.12)),E);H.position.set(D.x,.003,-.46),H.receiveShadow=!0,t.add(H),e.push(H)}const _=d({color:F.materials.wheelStop.concreteColor,roughness:F.materials.wheelStop.roughness,metalness:F.materials.wheelStop.metalness}),N=d({color:F.materials.wheelStop.reflectColor,emissive:F.materials.wheelStop.reflectEmissive,emissiveIntensity:F.materials.wheelStop.reflectEmissiveIntensity,roughness:.65,metalness:.08});[-12.875,-10.325,-7.775,-5.225,-2.675,2.675,5.225,7.775,10.325,12.875].forEach((D,H)=>{for(const at of[-.56,.56]){const ot=new J(o(new mt(.62,.11,.18)),_);ot.position.set(D+at,.055,Ec),ot.castShadow=!0,ot.receiveShadow=!0,t.add(ot);const lt=new J(o(new mt(.42,.014,.065)),N);lt.position.set(D+at,.113,Ec),t.add(lt)}i(`wheel_stop_${H}`,D,Ec,.9,.12)});const C=-3.1,z=4.2,U=3.55,P=h(uy(1,1)),L=d({map:P,color:F.materials.brick.color,emissive:F.materials.brick.emissive,emissiveIntensity:F.materials.brick.emissiveIntensity,roughness:F.materials.brick.roughness,metalness:F.materials.brick.metalness}),$=d({color:F.materials.darkMetal.color,roughness:F.materials.darkMetal.roughness,metalness:F.materials.darkMetal.metalness}),V=d({color:F.materials.wallBase.color,roughness:F.materials.wallBase.roughness,metalness:F.materials.wallBase.metalness}),et=(D,H,at,ot,lt,Tt)=>{const Wt=new mt(D,H,at),te=Wt.attributes.position,Ze=Wt.attributes.normal,tn=Wt.attributes.uv;for(let ne=0;ne<te.count;ne++){const Xe=te.getX(ne),dn=te.getY(ne),Tn=te.getZ(ne),en=Math.abs(Ze.getX(ne)),kt=Math.abs(Ze.getY(ne)),jt=lt+(dn+H*.5);if(en>.5){const Pe=(Tt+Tn)/_c,Fe=jt/yc;tn.setXY(ne,Pe,Fe)}else if(kt>.5){const Pe=(ot+Xe)/_c,Fe=(Tt+Tn)/yc;tn.setXY(ne,Pe,Fe)}else{const Pe=(ot+Xe)/_c,Fe=jt/yc;tn.setXY(ne,Pe,Fe)}}return tn.needsUpdate=!0,o(Wt)},X=new J(o(new mt(10.8,.72,z+.3)),d({color:F.materials.roofParapet.roofColor,roughness:F.materials.roofParapet.roughness,metalness:F.materials.roofParapet.metalness}));X.position.set(0,At+U+.36,C-z*.5),X.castShadow=!0,X.receiveShadow=!0,t.add(X);const it=d({color:F.materials.roofParapet.hvacColor,roughness:F.materials.roofParapet.roughness,metalness:F.materials.roofParapet.metalness});for(const D of[{x:-2.4,w:1.5,h:.58,d:1.1},{x:2.1,w:1.15,h:.44,d:.9}]){const H=new J(o(new mt(D.w,D.h,D.d)),it);H.position.set(D.x,At+U+.72+D.h*.5,C-2.65),t.add(H)}const gt=new J(o(new mt(11.1,.2,1.38)),d({color:F.materials.canopy.color,emissive:F.materials.canopy.emissive,emissiveIntensity:F.materials.canopy.emissiveIntensity,roughness:F.materials.canopy.roughness,metalness:F.materials.canopy.metalness}));gt.position.set(0,At+2.95,C+.55),gt.castShadow=!0,gt.receiveShadow=!0,t.add(gt);const yt=h(fy()),It=d({map:yt,emissiveMap:yt,emissive:new Dt(F.materials.signboard.frontEmissive),emissiveIntensity:F.materials.signboard.frontEmissiveIntensity,roughness:.88,metalness:0}),Z=d({color:F.materials.signboard.matteTopColor,roughness:F.materials.signboard.roughness,metalness:0}),ft=d({color:F.materials.signboard.housingColor,roughness:.9,metalness:.04}),Pt=[ft,ft,Z,ft,It,ft],Lt=new J(o(new mt(11.16,.9,.28)),Pt);Lt.position.set(0,At+3.45,C+1.12),Lt.castShadow=!0,t.add(Lt);const St=new J(o(new mt(11.2,.08,1.48)),Z);St.position.set(0,At+3.91,C+.54),t.add(St);for(const D of[{x:-5.1,w:.72},{x:-1.48,w:.44},{x:1.48,w:.44},{x:5.1,w:.72}]){const ot=C+.08,lt=new J(et(D.w,2.92,.52,D.x,At,ot),L);lt.position.set(D.x,At+2.92*.5,ot),lt.castShadow=!0,lt.receiveShadow=!0,t.add(lt)}for(const D of[-1,1]){const lt=D*3.22,Tt=C+.02,Wt=new J(et(3.04,.58,.34,lt,At,Tt),L);Wt.position.set(lt,At+.58*.5,Tt),Wt.castShadow=!0,Wt.receiveShadow=!0,t.add(Wt);const te=new J(o(new mt(3.22,.09,.4)),$);te.position.set(D*3.29,At+.61,C+.04),t.add(te);const Ze=new J(o(new mt(3.22,.14,.36)),$);Ze.position.set(D*3.29,At+2.82,C+.04),t.add(Ze);const tn=new J(o(new mt(.08,2.22,.12)),$);tn.position.set(D*3.29,At+1.72,C+.04),t.add(tn);const ne=new J(o(new mt(3.14,.16,.05)),d({color:4940421,emissive:1713213,emissiveIntensity:.34,roughness:.55,metalness:.08}));ne.position.set(D*3.29,At+1.18,C+.07),t.add(ne);const Xe=new J(o(new De(3.14,2.16)),c(new sa({color:F.materials.glass.windowColor,transparent:!0,opacity:F.materials.glass.windowOpacity,roughness:F.materials.glass.roughness,metalness:F.materials.glass.metalness,depthWrite:!1,side:Qe})));Xe.position.set(D*3.29,At+1.72,C+.05),t.add(Xe),e.push(Xe)}const Yt=h(bc("warm")),_e=h(bc("cool")),Ft=h(bc("coffee")),Zt=h(xy()),ue=[{x:-4.34,y:At+1.76,w:.56,h:.84,tex:Yt},{x:-3.72,y:At+1.66,w:.48,h:.72,tex:_e},{x:4.38,y:At+1.74,w:.54,h:.8,tex:Ft}];for(const D of ue){const H=d({map:D.tex,emissiveMap:D.tex,emissive:new Dt(16771528),emissiveIntensity:.28,roughness:.86,metalness:0,side:Qe}),at=new J(o(new De(D.w,D.h)),H);at.position.set(D.x,D.y,C+.08),t.add(at)}for(const D of[-1.92,1.92]){const H=c(new fn({map:Zt,transparent:!0,alphaTest:.4,side:Qe})),at=new J(o(new De(.28,.36)),H);at.position.set(D,At+1.48,C+.085),t.add(at),e.push(at)}i("store_wall_left",-3.38,-5.05,2.1,2.3),i("store_wall_right",3.38,-5.05,2.1,2.3);const se=new Ke;se.position.set(-1.96,At,C+.36),i("umbrella_stand",-1.96,C+.36,.24,.16),u(-1.96,At+.008,C+.36,.64,.42);const Je=d({color:3949404,roughness:.65,metalness:.22}),Te=new J(o(new mt(.42,.06,.24)),Je);Te.position.y=.03,Te.castShadow=!0,Te.receiveShadow=!0,se.add(Te);const ln=new J(o(new mt(.42,.04,.24)),Je);ln.position.y=.46,se.add(ln);for(const D of[-.19,.19])for(const H of[-.1,.1]){const at=new J(o(new mt(.03,.46,.03)),Je);at.position.set(D,.23,H),se.add(at)}const Ne=d({color:14411506,emissive:2764872,emissiveIntensity:.2,roughness:.55}),bn=d({color:13165792,emissive:2110010,emissiveIntensity:.2,roughness:.55}),je=d({color:15134197,roughness:.62}),cn=d({color:6203552,roughness:.62});for(const D of[{x:-.07,tiltZ:.14,tiltX:-.08,bodyMat:Ne,hMat:je},{x:.08,tiltZ:-.11,tiltX:.06,bodyMat:bn,hMat:cn}]){const H=new Ke;H.position.set(D.x,.06,0),H.rotation.set(D.tiltX,0,D.tiltZ);const at=new J(o(new Rn(.042,.022,.56,7)),D.bodyMat);at.position.y=.28,at.castShadow=!0,H.add(at);const ot=new J(o(new Rn(.01,.01,.22,6)),$);ot.position.y=.65,H.add(ot);const lt=new J(o(new mt(.08,.026,.026)),D.hMat);lt.position.set(.03,.76,0),H.add(lt);const Tt=new J(o(new mt(.026,.07,.026)),D.hMat);Tt.position.set(.065,.725,0),H.add(Tt),se.add(H)}t.add(se);const gn=C+.08-.26,Ve=C-z,G=gn-Ve,vn=(gn+Ve)*.5;for(const D of[-5.27,5.27]){const H=new J(et(.38,U,G,D,At,vn),L);H.position.set(D,At+U*.5,vn),H.castShadow=!0,H.receiveShadow=!0,t.add(H)}const Ie=Ve-.13,oe=new J(et(10.92,U,.16,0,At,Ie),L);oe.position.set(0,At+U*.5,Ie),oe.castShadow=!0,oe.receiveShadow=!0,t.add(oe);const ut=new Ke;ut.position.set(-5.98,0,C-.52),ut.rotation.y=0,i("ac_unit",-5.98,C-.52,.52,.28),u(-5.98,.008,C-.52,1.28,.78);const ae=d({color:6120576,roughness:.9});for(const D of[-.3,.3]){const H=new J(o(new mt(.14,.1,.48)),ae);H.position.set(D,.05,0),H.castShadow=!0,H.receiveShadow=!0,ut.add(H)}const $t=h(vy()),Gt=h(Sy()),A=d({map:$t,color:15395052,roughness:.78,metalness:.1}),x=d({map:Gt,color:14737642,roughness:.8,metalness:.1}),W=d({color:8291740,roughness:.82,metalness:.1}),dt=[x,x,W,W,A,W],nt=new J(o(new mt(.94,.68,.4)),dt);nt.position.set(0,.1+.34,0),nt.castShadow=!0,nt.receiveShadow=!0,ut.add(nt);const vt=new J(o(new mt(.98,.045,.44)),d({color:12962777,roughness:.72,metalness:.14}));vt.position.set(0,.1+.68+.022,0),vt.castShadow=!0,vt.receiveShadow=!0,ut.add(vt);const _t=d({color:12239055,roughness:.82}),j=new J(o(new mt(.28,.075,.075)),_t);j.position.set(.57,.24,-.06),j.castShadow=!0,ut.add(j);const tt=new J(o(new mt(.08,.92,.075)),_t);tt.position.set(.67,.66,-.06),tt.castShadow=!0,ut.add(tt),t.add(ut);const xt=C-z,Nt=wc-xt,I=(wc+xt)*.5,Q=h(py(5,2)),ct=new J(o(new De(10.2,Nt)),c(new sa({map:Q,color:F.materials.interiorFloor.color,emissiveMap:Q,emissive:new Dt(F.materials.interiorFloor.emissive),emissiveIntensity:F.materials.interiorFloor.emissiveIntensity,roughness:F.materials.interiorFloor.roughness,metalness:F.materials.interiorFloor.metalness})));ct.rotation.x=-Math.PI/2,ct.position.set(0,At+.012,I),ct.receiveShadow=!0,t.add(ct);const pt=h(by(5,2)),Mt=new J(o(new De(10.3,z+.15)),d({map:pt,color:F.materials.interiorCeiling.color,emissiveMap:pt,emissive:new Dt(F.materials.interiorCeiling.emissive),emissiveIntensity:F.materials.interiorCeiling.emissiveIntensity,roughness:F.materials.interiorCeiling.roughness,metalness:F.materials.interiorCeiling.metalness}));Mt.rotation.x=Math.PI/2,Mt.position.set(0,At+2.88,C-z*.5),t.add(Mt);const wt=d({color:F.materials.interiorWall.color,emissive:new Dt(F.materials.interiorWall.emissive),emissiveIntensity:F.materials.interiorWall.emissiveIntensity,roughness:F.materials.interiorWall.roughness,metalness:F.materials.interiorWall.metalness}),Kt=d({color:3236472,roughness:.78}),B=d({color:4541286,roughness:.85}),st=new J(o(new mt(10.4,U,.24)),wt);st.position.set(0,At+U*.5,xt),t.add(st);for(const D of[-1,1]){const H=new J(o(new mt(.12,2.9,z)),wt);H.position.set(D*5.02,At+1.45,C-z*.5),t.add(H);const at=new J(o(new mt(.14,.14,z-.1)),Kt);at.position.set(D*5,At+2.52,C-z*.5),t.add(at);const ot=new J(o(new mt(.14,.14,z-.1)),B);ot.position.set(D*5,At+.08,C-z*.5),t.add(ot)}const rt=new J(o(new mt(10.2,.34,.18)),wt);rt.position.set(0,At+2.86,C-.14),t.add(rt);const ht=d({color:9542064,roughness:.65,metalness:.16}),Ht=c(new fn({color:new Dt(16773852).multiplyScalar(F.lights.interior.ceilingLedHdrBoost)}));for(const D of[C-1.05,C-2.65])for(const H of[-3,0,3]){const at=new J(o(new mt(1.88,.05,.24)),ht);at.position.set(H,At+2.85,D),t.add(at);const ot=new J(o(new mt(1.78,.035,.16)),Ht);ot.position.set(H,At+2.815,D),t.add(ot)}const ee=h(gy()),qt=d({map:ee,color:F.materials.chiller.color,emissiveMap:ee,emissive:new Dt(F.materials.chiller.emissive),emissiveIntensity:F.materials.chiller.emissiveIntensity,roughness:F.materials.chiller.roughness,metalness:F.materials.chiller.metalness}),ce=1.72,We=5.9,Ce=2.24,Sn=xt+.36,Ge=d({color:8950960,roughness:.52,metalness:.22}),Re=d({color:13687016,roughness:.38,metalness:.42}),Zn=new J(o(new mt(We,Ce,.48)),qt);Zn.position.set(ce,At+Ce*.5,Sn),t.add(Zn);const ri=new J(o(new mt(We+.08,.2,.54)),d({color:3162723,roughness:.72,metalness:.14}));ri.position.set(ce,At+Ce+.08,Sn+.02),t.add(ri);const oi=new J(o(new mt(We+.06,.16,.54)),$);oi.position.set(ce,At+.08,Sn+.02),t.add(oi);const Fn=5,gi=We/Fn;for(let D=0;D<=Fn;D++){const H=ce-We*.5+D*gi,at=new J(o(new mt(.055,Ce,.07)),Ge);if(at.position.set(H,At+Ce*.5,Sn+.255),t.add(at),D<Fn){const ot=new J(o(new mt(.026,.44,.055)),Re);ot.position.set(H+gi-.12,At+1.18,Sn+.295),t.add(ot)}}const vi=new J(o(new De(We-.1,Ce-.24)),c(new fn({color:14217471,transparent:!0,opacity:.11,depthWrite:!1})));vi.position.set(ce,At+Ce*.5,Sn+.265),t.add(vi),e.push(vi);const qe=new Ke;qe.position.set(-3.28,At,C-2.66);const Kn=d({color:15130320,roughness:F.materials.interiorProps.roughness,metalness:F.materials.interiorProps.metalness}),Jt=d({color:4014940,roughness:.7,metalness:.12}),ve=d({color:3103344,roughness:.78}),Oe=new J(o(new mt(3.05,.88,.64)),Kn);Oe.position.set(0,.44,0),Oe.castShadow=!0,Oe.receiveShadow=!0,qe.add(Oe);const li=new J(o(new mt(3.07,.1,.66)),ve);li.position.set(0,.72,0),qe.add(li);const as=new J(o(new mt(3.12,.06,.74)),Jt);as.position.set(0,.91,.03),as.castShadow=!0,as.receiveShadow=!0,qe.add(as);const rs=d({color:2567490,roughness:.72,metalness:.14}),M=c(new fn({color:6478286})),k=c(new fn({color:14217471,transparent:!0,opacity:.16,depthWrite:!1,side:Qe}));for(const D of[-.95,-.05]){const H=new J(o(new mt(.32,.1,.34)),rs);H.position.set(D,.99,-.04),qe.add(H);const at=new J(o(new mt(.28,.24,.06)),rs);at.position.set(D,1.18,-.08),at.rotation.x=-.22,qe.add(at);const ot=new J(o(new De(.23,.18)),M);ot.position.set(D,1.18,-.048),ot.rotation.x=-.22,qe.add(ot);const lt=new J(o(new De(.56,.44)),k);lt.position.set(D,1.24,.24),qe.add(lt),e.push(lt)}const K=h(wy()),q=d({map:K,color:F.materials.hotSnack.color,emissiveMap:K,emissive:new Dt(F.materials.hotSnack.emissive),emissiveIntensity:F.materials.hotSnack.emissiveIntensity,roughness:F.materials.hotSnack.roughness,metalness:F.materials.hotSnack.metalness}),Y=d({color:F.materials.hotSnack.sideColor,emissive:new Dt(F.materials.hotSnack.sideEmissive),emissiveIntensity:F.materials.hotSnack.sideEmissiveIntensity,roughness:.6,metalness:.1}),Et=[Y,Y,$,$,q,Y],Ot=new J(o(new mt(.66,.56,.42)),Et);Ot.position.set(.74,1.22,.1),Ot.castShadow=!0,qe.add(Ot);const bt=h(Ty()),Rt=d({map:bt,color:15396597,emissiveMap:bt,emissive:new Dt(10143968),emissiveIntensity:.28,roughness:.68,metalness:.14}),Vt=d({color:2369853,roughness:.72,metalness:.15}),Qt=d({color:5594744,roughness:.62,metalness:.22}),me=[Vt,Vt,Qt,Vt,Rt,Vt],zt=new J(o(new mt(.42,.6,.44)),me);zt.position.set(1.36,1.24,.06),zt.castShadow=!0,qe.add(zt);const he=new J(o(new Rn(.085,.065,.18,8)),d({color:4140582,roughness:.76}));he.position.set(1.36,1.62,.02),qe.add(he),t.add(qe);const Ye=h(Ey()),Ue=d({map:Ye,color:15460582,emissiveMap:Ye,emissive:new Dt(16114372),emissiveIntensity:.22,roughness:.84,metalness:.02,side:Qe}),ye=d({color:4278625,roughness:.78,metalness:.1}),xn=(D,H)=>{const at=new Ke;at.position.set(D,At,C-.34);const ot=new J(o(new mt(H,.2,.36)),ye);ot.position.set(0,.1,0),ot.receiveShadow=!0,at.add(ot);const lt=new J(o(new mt(H-.06,.88,.08)),[ye,ye,ye,ye,Ue,Ue]);lt.position.set(0,.6,-.04),lt.rotation.x=-.2,lt.castShadow=!0,at.add(lt);for(const Tt of[-1,1]){const Wt=new J(o(new mt(.04,.96,.34)),ye);Wt.position.set(Tt*(H*.5-.02),.48,0),at.add(Wt)}return at};t.add(xn(-3.32,2.55)),t.add(xn(2.88,2.02));const Bt={bento:h(Co("bento")),noodles:h(Co("noodles")),snacks:h(Co("snacks")),daily:h(Co("daily"))},En=h(Ay()),be=d({map:En,color:16051940,emissiveMap:En,emissive:new Dt(16244664),emissiveIntensity:.24,roughness:.86,metalness:0,side:Qe}),Bn=d({color:12764884,emissive:new Dt(4867919),emissiveIntensity:.18,roughness:F.materials.interiorProps.roughness,metalness:F.materials.interiorProps.metalness}),wn=d({color:15789800,roughness:.72,metalness:.08}),Hi=D=>{const H=new Ke;H.position.set(D.x,At,D.z);const at=Tt=>d({map:Bt[Tt],color:14868441,emissiveMap:Bt[Tt],emissive:new Dt(15916216),emissiveIntensity:.22,roughness:F.materials.interiorProps.roughness,metalness:.04}),ot=new J(o(new mt(D.w,D.h,D.d)),[Bn,Bn,Bn,Bn,at(D.frontVariant),at(D.backVariant)]);ot.position.y=D.h*.5,ot.castShadow=!0,ot.receiveShadow=!0,H.add(ot);for(const Tt of[-1,1]){const Wt=new J(o(new mt(.05,D.h+.04,D.d+.12)),Bn);Wt.position.set(Tt*(D.w*.5+.01),D.h*.5,0),H.add(Wt)}const lt=new J(o(new mt(D.w+.06,.05,D.d+.12)),Bn);lt.position.set(0,D.h+.025,0),H.add(lt);for(const Tt of[.1,.34,.58,.8]){const Wt=D.h*Tt,te=new J(o(new mt(D.w-.02,.032,D.d+.1)),wn);te.position.set(0,Wt,0),H.add(te)}if(D.hasEndPop){const Tt=new J(o(new De(.46,.34)),be);Tt.position.set(-D.w*.32,D.h+.22,D.d*.32),H.add(Tt),e.push(Tt)}return H};t.add(Hi({x:.05,z:C-2.48,w:2.15,h:1.46,d:.52,frontVariant:"bento",backVariant:"daily",hasEndPop:!0})),t.add(Hi({x:2.48,z:C-1.62,w:1.98,h:1.46,d:.52,frontVariant:"noodles",backVariant:"snacks",hasEndPop:!0})),t.add(Hi({x:2.52,z:C-2.86,w:2.02,h:1.46,d:.52,frontVariant:"snacks",backVariant:"daily"}));const Si=h(Gu("atm")),Ri=h(Gu("copy")),ge=d({color:12963033,roughness:.78,metalness:.08}),hn=d({color:9542320,roughness:.74,metalness:.1}),kn=(D,H,at)=>{const ot=d({map:H,color:15396853,emissiveMap:H,emissive:new Dt(10279152),emissiveIntensity:.28,roughness:.72,metalness:.08}),lt=new J(o(new mt(.62,at,.72)),[ge,ot,hn,ge,ge,ge]);return lt.position.set(4.56,At+at*.5,D),lt.castShadow=!0,lt.receiveShadow=!0,lt};t.add(kn(C-1.15,Si,1.48)),t.add(kn(C-2.05,Ri,1.18));const ze=new J(o(new mt(.42,.09,.12)),d({color:1974838,roughness:.75}));ze.position.set(0,At+2.72,C-.38),t.add(ze);const rn=new J(o(new mt(.03,.03,.02)),c(new fn({color:16734822})));rn.position.set(.14,At+2.72,C-.44),t.add(rn);const Jn=d({color:7568793,roughness:.52,metalness:.3});for(const D of[{x:-3.2,z:C-1.9,accent:"#e87a2e"},{x:.15,z:C-1.85,accent:"#3d9c8e"},{x:2.55,z:C-1.75,accent:"#4b88cf"}]){const H=h(Ry(D.accent)),at=d({map:H,color:15921128,emissiveMap:H,emissive:new Dt(15720648),emissiveIntensity:.24,roughness:.85,metalness:0,side:Qe}),ot=new J(o(new De(.92,.25)),at);ot.position.set(D.x,At+2.48,D.z),t.add(ot),e.push(ot);for(const lt of[-.36,.36]){const Tt=new J(o(new Rn(.008,.008,.36,4)),Jn);Tt.position.set(D.x+lt,At+2.7,D.z),t.add(Tt)}}const Hh=[["#e87338","#f5c56b"],["#3d8ec4","#8ce0f0"],["#54a872","#d2f299"],["#d95868","#ffd299"]].map(([D,H])=>h(_y(D,H)));[-4.15,-3.35,-2.55,2.45,3.3,4.12].forEach((D,H)=>{const at=Hh[H%Hh.length],ot=c(new fn({map:at,transparent:!0,alphaTest:.4,side:Qe})),lt=new J(o(new De(.42,.42)),ot);lt.position.set(D,At+2.55,C-.36),t.add(lt),e.push(lt)});const Vh=tp,Wh=ep,os=sn,ur=Wh-Vh,fr=wc,Xh=new J(o(new mt(ur+.12,.36,.42)),$);Xh.position.set(os,At+2.74,C-.02),t.add(Xh);for(const D of[Vh+.03,Wh-.03]){const H=new J(o(new mt(.08,2.58,.38)),$);H.position.set(D,At+1.29,C-.04),t.add(H)}const rl=new J(o(new mt(ur,.008,.12)),d({color:6384002,roughness:.45,metalness:.35}));rl.position.set(os,At+.004,fr),rl.receiveShadow=!0,t.add(rl);const qh=new J(o(new mt(.46,.1,.14)),d({color:1974838,roughness:.72}));qh.position.set(os,At+2.73,C+.22),t.add(qh);const ol=new J(o(new mt(2.35,.008,.85)),d({color:2895944,roughness:.96,metalness:0}));ol.position.set(os,At+.004,C+.65),ol.receiveShadow=!0,t.add(ol);const np=.14,pr=.01,ls=ur*.5+np+pr,wa=2.58,ip=d({color:4940421,emissive:1910852,emissiveIntensity:.34,roughness:.55,metalness:.08}),sp=c(new sa({color:F.materials.glass.doorColor,transparent:!0,opacity:F.materials.glass.doorOpacity,roughness:F.materials.glass.roughness,metalness:F.materials.glass.metalness,depthWrite:!1,side:Qe})),Yh=()=>{const D=new Ke,H=.075,at=new J(o(new mt(ls,.12,H)),$);at.position.set(0,wa-.06,0),D.add(at);const ot=new J(o(new mt(ls,.26,H)),$);ot.position.set(0,.13,0),D.add(ot);for(const Wt of[-1,1]){const te=new J(o(new mt(.09,wa,H)),$);te.position.set(Wt*(ls*.5-.045),wa*.5,0),D.add(te)}const lt=new J(o(new mt(ls-.16,.16,.04)),ip);lt.position.set(0,1.18,.015),D.add(lt);const Tt=new J(o(new De(ls-.16,wa-.36)),sp);return Tt.position.set(0,.26+(wa-.38)*.5,0),D.add(Tt),e.push(Tt),D},$h=new J(o(new mt(5.8,.08,.12)),$);$h.position.set(os,At+2.6,fr),t.add($h);const ll=Yh(),cl=Yh(),Zh=os+pr-ls*.5,Kh=os-pr+ls*.5;ll.position.set(Zh,At,fr),cl.position.set(Kh,At,fr),t.add(ll,cl);const hl=h(Mc(255,214,150,.8)),Jh=c(new fn({map:hl,transparent:!0,opacity:F.shadowsAndSpills.doorSpillSidewalkClosedOpacity,blending:ei,depthWrite:!1})),mr=new J(o(new De(4.6,3.6)),Jh);mr.rotation.x=-Math.PI/2,mr.position.set(0,At+.018,-1.25),t.add(mr),e.push(mr);const Qh=c(new fn({map:hl,transparent:!0,opacity:F.shadowsAndSpills.doorSpillAsphaltClosedOpacity,blending:ei,depthWrite:!1})),gr=new J(o(new De(5.6,2.8)),Qh);gr.rotation.x=-Math.PI/2,gr.position.set(0,.02,2.25),t.add(gr),e.push(gr);const vr=c(new sa({color:F.materials.uPipe.color,roughness:F.materials.uPipe.roughness,metalness:F.materials.uPipe.metalness})),ap=d({color:15780962,emissive:4535567,emissiveIntensity:.25,roughness:.58,metalness:.1}),rp=d({color:4607078,roughness:.8}),op=(D,H)=>{const at=new Ke;at.position.set(D,At,H);const ot=.032,lt=.42,Tt=.63,Wt=.095;for(const Xe of[-1,1]){const dn=Xe*lt,Tn=new J(o(new Rn(ot,ot,Tt,10)),vr);Tn.position.set(dn,Tt*.5,0),Tn.castShadow=!0,Tn.receiveShadow=!0,at.add(Tn);const en=new J(o(new Rn(.068,.072,.022,10)),rp);en.position.set(dn,.011,0),en.receiveShadow=!0,at.add(en);const kt=new J(o(new Rn(ot+.003,ot+.003,.07,10)),ap);kt.position.set(dn,Tt-.12,0),at.add(kt)}const te=new J(o(new Jo(Wt,ot,8,10,Math.PI/2)),vr);te.position.set(-lt+Wt,Tt,0),te.rotation.z=Math.PI/2,te.castShadow=!0,at.add(te);const Ze=new J(o(new Jo(Wt,ot,8,10,Math.PI/2)),vr);Ze.position.set(lt-Wt,Tt,0),Ze.rotation.z=0,Ze.castShadow=!0,at.add(Ze);const tn=(lt-Wt)*2,ne=new J(o(new Rn(ot,ot,tn,10)),vr);return ne.rotation.z=Math.PI/2,ne.position.set(0,Tt+Wt,0),ne.castShadow=!0,ne.receiveShadow=!0,at.add(ne),at};[2.15,3.4,4.65].forEach((D,H)=>{t.add(op(D,Vo)),i(`u_pipe_right_${H}`,D,Vo,.48,.09),u(D,At+.007,Vo,1.05,.26,.34)});const dl=-5.22,ul=C+.5,As=new Ke;As.position.set(dl,At,ul),i("nobori_flag",dl,ul,.22,.22),u(dl,At+.008,ul,.56,.52,.4);const lp=d({color:4015456,roughness:.85}),jh=d({color:14476016,roughness:.55,metalness:.2}),Sr=new J(o(new mt(.34,.22,.34)),lp);Sr.position.y=.11,Sr.castShadow=!0,Sr.receiveShadow=!0,As.add(Sr);const fl=new J(o(new Rn(.014,.018,2.24,8)),jh);fl.position.y=1.2,fl.castShadow=!0,As.add(fl);const pl=new J(o(new Rn(.011,.011,.56,8)),jh);pl.rotation.z=Math.PI/2,pl.position.set(-.27,2.28,0),As.add(pl);const td=h(My()),ed=o(new De(.52,1.44,4,8)),Vi=ed.attributes.position,cs=new Float32Array(Vi.array.length);cs.set(Vi.array);const cp=d({map:td,color:15919836,emissiveMap:td,emissive:new Dt(4865326),emissiveIntensity:.25,roughness:.92,metalness:0,side:Qe}),xr=new J(ed,cp);xr.position.set(-.27,1.54,.01),xr.castShadow=!0,As.add(xr),e.push(xr),t.add(As);const _r=-7.45,yr=-4.22,Cs=new Ke;Cs.position.set(_r,0,yr),i("light_pole_left",_r,yr,.26,.26),u(_r,.008,yr,.72,.72,.48);const hp=d({color:4804457,roughness:.78,metalness:.14}),nd=d({color:3685975,roughness:.82,metalness:.12}),Mr=new J(o(new mt(.4,.56,.4)),d({color:6449798,roughness:.9}));Mr.position.y=.28,Mr.castShadow=!0,Mr.receiveShadow=!0,Cs.add(Mr);const br=new J(o(new Rn(.095,.13,5.4,10)),hp);br.position.y=3.2,br.castShadow=!0,br.receiveShadow=!0,Cs.add(br);const id=new J(o(new Rn(.132,.132,.22,10)),d({color:14596180,roughness:.7}));id.position.y=1.12,Cs.add(id);const ml=-.86,Er=1.1,Ps=new Ke;Ps.position.set(0,5.38,0),Ps.rotation.y=ml;const gl=new J(o(new mt(1.22,.08,.08)),nd);gl.position.set(.56,0,0),gl.castShadow=!0,Ps.add(gl);const sd=new J(o(new mt(.56,.13,.28)),nd);sd.position.set(Er,-.05,0),Ps.add(sd);const ad=new J(o(new mt(.44,.065,.2)),c(new fn({color:new Dt(F.lights.streetLamp.bulbColor).multiplyScalar(F.lights.streetLamp.bulbHdrBoost)})));ad.position.set(Er,-.12,0),Ps.add(ad),Cs.add(Ps),t.add(Cs);const wr=new Ke;t.add(wr);const Ds=_r+Math.cos(-ml)*Er,vl=5.22,Ls=yr+Math.sin(-ml)*Er,Sl=h(Mc(255,207,140,.72)),Ns=new Go(c(new nr({map:Sl,transparent:!0,opacity:F.lights.streetLamp.haloOpacity,blending:ei,depthWrite:!1})));Ns.position.set(Ds,vl,Ls),Ns.scale.set(2.35,2.35,1),t.add(Ns),e.push(Ns);const Is=new J(o(new De(5.6,5.2)),c(new fn({map:Sl,transparent:!0,opacity:F.shadowsAndSpills.streetLampFloorSpillOpacity,blending:ei,depthWrite:!1})));Is.rotation.x=-Math.PI/2,Is.position.set(Ds+.9,.014,Ls+1.55),t.add(Is),e.push(Is);const dp=c(new Ti({uniforms:{uColor:{value:new Dt(F.lights.streetLamp.coneColor)},uOpacity:{value:F.lights.streetLamp.coneOpacity}},vertexShader:`
        varying vec2 vUv;
        varying vec3 vNormalView;
        varying vec3 vViewPos;
        void main() {
          vUv = uv;
          vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
          vViewPos = -mvPos.xyz;
          vNormalView = normalize(normalMatrix * normal);
          gl_Position = projectionMatrix * mvPos;
        }
      `,fragmentShader:`
        precision mediump float;
        uniform vec3 uColor;
        uniform float uOpacity;
        varying vec2 vUv;
        varying vec3 vNormalView;
        varying vec3 vViewPos;
        void main() {
          vec3 N = normalize(vNormalView);
          vec3 V = normalize(vViewPos);
          float facing = abs(dot(N, V));
          float edgeSoft = pow(facing, 2.75);
          float bottomFade = smoothstep(0.0, 0.62, vUv.y);
          float topFade = smoothstep(1.0, 0.78, vUv.y);
          float alpha = edgeSoft * bottomFade * topFade * uOpacity;
          gl_FragColor = vec4(uColor, alpha);
        }
      `,transparent:!0,blending:ei,depthWrite:!1,side:Qe})),xl=new J(o(new Rn(.28,3.05,5.18,24,1,!0)),dp);xl.position.set(Ds+.28,2.62,Ls+.34),t.add(xl),e.push(xl);const _l=[],up=(D,H,at,ot)=>{for(let lt=0;lt<H;lt++){const Tt=new Go(c(new nr({map:Sl,color:lt%2===0?16770206:16774096,transparent:!0,opacity:ot,blending:ei,depthWrite:!1}))),Wt=(.055+lt%3*.018)*at;Tt.scale.set(Wt,Wt,1),wr.add(Tt),e.push(Tt),_l.push({sprite:Tt,anchor:D.clone(),rx:(.2+lt*.09)*at,ry:(.12+lt%2*.1)*at,rz:(.18+(lt+1)%3*.08)*at,speed:(lt%2===0?1:-1)*(1.2+lt*.28),phase:lt*1.55+D.x,baseOpacity:ot})}},He=F.ambientMotion;up(new O(Ds,vl-.18,Ls),He.particles.mothCount,1,.72);const Os=He.particles.count,Us=o(new Hn),Tr=new Float32Array(Os*3),Rr=new Float32Array(Os*3),rd=new Float32Array(Os),od=new Float32Array(Os),Ar=new Float32Array(Os*3),fp=new Dt(16769456).multiplyScalar(He.particles.maxLumaScale),pp=new Dt(11463906).multiplyScalar(He.particles.maxLumaScale),mp=new Dt(16050388).multiplyScalar(He.particles.maxLumaScale);for(let D=0;D<Os;D++){let H,at,ot,lt;if(D<6)H=Ds+.3+(D%3-1)*.92,at=1.45+D%4*.78,ot=Ls+.35+(Math.floor(D/3)-.5)*1.1,lt=fp;else if(D<12){const Tt=D-6;H=-3.8+Tt*1.52,at=2.55+Tt%3*.42,ot=C+.95+(Tt%2-.5)*.75,lt=mp}else{const Tt=D-12;H=-8.58+(Tt%2-.5)*1.15,at=.75+Tt*.34,ot=-3.35+(Tt%3-1)*.55,lt=pp}Tr[D*3+0]=H,Tr[D*3+1]=at,Tr[D*3+2]=ot,Rr[D*3+0]=He.particles.driftRadiusX*(.75+D%4*.18),Rr[D*3+1]=He.particles.driftRadiusY*(.7+D%3*.22),Rr[D*3+2]=He.particles.driftRadiusZ*(.75+D%2*.25),rd[D]=D*1.37+.4,od[D]=He.particles.pointSizePx*(.82+D%3*.16),Ar[D*3+0]=lt.r,Ar[D*3+1]=lt.g,Ar[D*3+2]=lt.b}Us.setAttribute("position",new Un(Tr,3)),Us.setAttribute("aDrift",new Un(Rr,3)),Us.setAttribute("aPhase",new Un(rd,1)),Us.setAttribute("aSize",new Un(od,1)),Us.setAttribute("aColor",new Un(Ar,3));const yl=c(new Ti({uniforms:{uTime:{value:0},uSpeed:{value:He.particles.driftSpeed},uOpacity:{value:He.particles.baseOpacity},uDoorBoost:{value:0}},vertexShader:`
        attribute vec3 aDrift;
        attribute float aPhase;
        attribute float aSize;
        attribute vec3 aColor;

        uniform float uTime;
        uniform float uSpeed;

        varying vec3 vColor;
        varying float vPulse;

        void main() {
          float t = uTime * uSpeed;
          vec3 p = position;
          p.x += sin(t * 1.05 + aPhase) * aDrift.x;
          p.y += cos(t * 0.82 + aPhase * 1.3) * aDrift.y;
          p.z += sin(t * 0.68 + aPhase * 0.7) * aDrift.z;

          vec4 mvPosition = modelViewMatrix * vec4(p, 1.0);
          gl_Position = projectionMatrix * mvPosition;
          float distScale = clamp(15.0 / max(2.5, -mvPosition.z), 0.55, 1.65);
          gl_PointSize = aSize * distScale;

          vColor = aColor;
          vPulse = 0.45 + 0.55 * sin(uTime * 0.88 + aPhase);
        }
      `,fragmentShader:`
        precision mediump float;
        uniform float uOpacity;
        uniform float uDoorBoost;
        varying vec3 vColor;
        varying float vPulse;

        void main() {
          vec2 c = gl_PointCoord - vec2(0.5);
          float d = length(c) * 2.0;
          if (d > 1.0) discard;
          float soft = pow(1.0 - d, 2.2);
          float alpha = soft * uOpacity * vPulse * (0.88 + uDoorBoost * 0.24);
          gl_FragColor = vec4(vColor, alpha);
        }
      `,transparent:!0,blending:ei,depthWrite:!1})),Ml=new P0(Us,yl);Ml.frustumCulled=!1,wr.add(Ml),e.push(Ml);const Cr=d({color:6779020,roughness:.8}),gp=d({color:5134192,roughness:.82}),vp=h(zu("burnable")),Sp=h(zu("cans")),bl=C+.42,xp=[{x:2.68,tex:vp},{x:3.28,tex:Sp}];for(const D of xp){const H=d({map:D.tex,color:15462133,roughness:.78,metalness:.06}),at=[Cr,Cr,gp,Cr,H,Cr],ot=new J(o(new mt(.54,1,.44)),at);ot.position.set(D.x,At+.5,bl),ot.castShadow=!0,ot.receiveShadow=!0,t.add(ot)}i("trash_bins",2.98,bl,.6,.25),u(2.98,At+.008,bl,1.42,.68,.46);const Ta=-8.58,Ra=-4.28,Pr=1.06,El=1.88,Dr=.68,Aa=new Ke;Aa.position.set(Ta,0,Ra),i("vending_machine_left",Ta,Ra,Pr*.5+.08,Dr*.5+.08),u(Ta,.008,Ra+.04,1.48,1.06,.52);const{map:ld,emissiveMap:cd}=Py();h(ld),h(cd);const Lr=d({color:F.materials.vendingMachine.casingColor,roughness:F.materials.vendingMachine.roughness,metalness:F.materials.vendingMachine.metalness}),wl=d({color:F.materials.vendingMachine.trimColor,roughness:.72,metalness:.16}),Tl=d({map:ld,color:16777215,emissiveMap:cd,emissive:new Dt(F.lights.vendingMachine.displayEmissiveColor),emissiveIntensity:F.lights.vendingMachine.displayEmissiveIntensity,roughness:.42,metalness:.1}),Rl=new J(o(new mt(Pr-.08,.08,Dr-.08)),wl);Rl.position.y=.04,Rl.receiveShadow=!0,Aa.add(Rl);const Nr=new J(o(new mt(Pr,El-.12,Dr)),[Lr,Lr,Lr,wl,Tl,Lr]);Nr.position.y=.08+(El-.12)*.5,Nr.castShadow=!0,Nr.receiveShadow=!0,Aa.add(Nr);const Al=new J(o(new mt(Pr+.06,.06,Dr+.08)),wl);Al.position.set(0,El-.01,.02),Al.castShadow=!0,Aa.add(Al),t.add(Aa);const Ir=new xs(F.lights.vendingMachine.lightColor,F.lights.vendingMachine.lightIntensity,F.lights.vendingMachine.lightDistance,F.lights.vendingMachine.lightDecay);Ir.position.set(Ta,1.24,Ra+.86),t.add(Ir);const _p=h(Mc(158,230,219,.72)),Or=new J(o(new De(3.6,3.2)),c(new fn({map:_p,transparent:!0,opacity:F.lights.vendingMachine.floorSpillOpacity,blending:ei,depthWrite:!1})));Or.rotation.x=-Math.PI/2,Or.position.set(Ta+.05,.015,Ra+1.38),t.add(Or),e.push(Or);const Ee=F.materials.shrub,Ur=[],Fs=[],$e=D=>{const H=Math.sin(D*127.1+311.7)*43758.5453123;return H-Math.floor(H)},yp=h(Vu(4,1)),Mp=h(Vu(1,1)),bp=d({map:yp,color:Ee.curbColor,roughness:Ee.curbRoughness,metalness:0}),Ep=d({map:Mp,color:Ee.curbColor,roughness:Ee.curbRoughness,metalness:0}),wp=h(Hu(4,1)),Tp=h(Hu(1,1)),Rp=d({map:wp,color:Ee.soilColor,roughness:Ee.soilRoughness,metalness:0}),Ap=d({map:Tp,color:Ee.soilColor,roughness:Ee.soilRoughness,metalness:0}),Cp=h(Ly()),Fr=d({map:Cp,color:Ee.planterColor,roughness:Ee.planterRoughness,metalness:0}),Br=d({color:7765401,roughness:Ee.planterRoughness,metalness:0}),Pp=d({color:4930356,roughness:.94,metalness:0}),hd=d({vertexColors:!0,flatShading:!0,roughness:Ee.roughness,metalness:Ee.metalness,emissive:new Dt(Ee.coreEmissiveColor),emissiveIntensity:Ee.coreEmissiveIntensity}),dd=(D,H,at,ot,lt)=>{const Tt=new Uh(.5,1),Wt=Tt.toNonIndexed();Tt.dispose();const te=Wt.attributes.position,Ze=new Float32Array(te.count*3),tn=new Dt(1189419),ne=new Dt(1982261),Xe=new Dt(3367491),dn=new Dt(6065232),Tn=new Dt(lt),en=new Dt;for(let kt=0;kt<te.count;kt++){const jt=te.getX(kt),Pe=te.getY(kt),Fe=te.getZ(kt),re=Math.round(jt*20)*13.7+Math.round(Pe*20)*29.3+Math.round(Fe*20)*47.1+D*7.3,Vn=.8+$e(re)*.36,ci=1+($e(re+3.1)-.5)*.24,Hs=1+($e(re+6.7)-.5)*.24;let Il=jt*Vn*ci*H,Wi=Pe*Vn*at,Ol=Fe*Vn*Hs*ot;Wi<-at*.26&&(Wi=-at*.26+(Wi+at*.26)*.22),Wi+=at*.3,te.setXYZ(kt,Il,Wi,Ol);const Xi=Math.max(0,Math.min(1,Wi/Math.max(.15,at*.82)));Xi<.35?en.copy(tn).lerp(ne,Xi/.35):Xi<.72?en.copy(ne).lerp(Xe,(Xi-.35)/.37):en.copy(Xe).lerp(dn,(Xi-.72)/.28),en.multiply(Tn),Ze[kt*3+0]=en.r,Ze[kt*3+1]=en.g,Ze[kt*3+2]=en.b}return Wt.setAttribute("color",new Un(Ze,3)),Wt.computeVertexNormals(),o(Wt)},ud=[],fd=[],pd=[],Cl=[],kr=(D,H,at,ot)=>{const lt=new Dt(at).multiplyScalar(ot);D.push({rec:H,color:lt})},md=D=>{const H=D.maxX-D.minX,at=D.frontZ-D.backZ,ot=(D.minX+D.maxX)*.5,lt=(D.backZ+D.frontZ)*.5,Tt=.14,Wt=.085,te=.095,Ze=new J(o(new mt(H,Tt,Wt)),bp);Ze.position.set(ot,Tt*.5,D.frontZ-Wt*.5),Ze.castShadow=!0,Ze.receiveShadow=!0,t.add(Ze);for(const ne of[D.minX+Wt*.5,D.maxX-Wt*.5]){const Xe=new J(o(new mt(Wt,Tt,at-Wt)),Ep);Xe.position.set(ne,Tt*.5,lt-Wt*.5),Xe.castShadow=!0,Xe.receiveShadow=!0,t.add(Xe)}const tn=new J(o(new De(H-Wt*1.9,at-Wt*1.1)),Rp);tn.rotation.x=-Math.PI/2,tn.position.set(ot,te,lt-Wt*.45),tn.receiveShadow=!0,t.add(tn),u(ot,.008,D.frontZ+.06,H+.24,.34,.48),i(D.id,ot,lt,H*.5+.06,at*.5+.06),D.cores.forEach((ne,Xe)=>{const dn=new Ke;dn.position.set(ne.x,te-.015,ne.z);const Tn=new J(dd(ne.seed,ne.sx,ne.sy,ne.sz,ne.tintHex),hd);Tn.castShadow=!0,Tn.receiveShadow=!0,dn.add(Tn),t.add(dn);const en=ne.seed*.91+Xe*.77,kt=He.foliage.speed*(.86+Xe%4*.08),jt=He.foliage.swayAmpZRad*(.85+Xe%3*.14),Pe=He.foliage.swayAmpXRad*(.82+Xe%2*.22);Ur.push({group:dn,phase:en,ampZ:jt,ampX:Pe,speed:kt});for(let Fe=0;Fe<ne.cardCount;Fe++){const re=ne.seed*37+Fe*13.3,Vn=-Math.PI*.14+$e(re+1.1)*Math.PI*1.28,ci=.04+$e(re+2.3)*.92,Hs=.45+$e(re+3.7)*.17,Il=ne.x+Math.cos(Vn)*Math.cos(ci*1.05)*ne.sx*Hs,Wi=te+.06+ci*ne.sy*.72,Ol=ne.z+Math.sin(Vn)*Math.cos(ci*.95)*ne.sz*Hs+.055,Xi=(.28+$e(re+4.9)*.15)*(.86+ne.sy*.34),Vp=-.26+($e(re+5.7)-.5)*.48,Wp=($e(re+6.9)-.5)*1.35,Xp=($e(re+8.1)-.5)*.62,qp=ci>.42&&$e(re+9.3)<ne.bloomChance,Yp=.84+ci*.3;kr(qp?fd:ud,{px:Il,py:Wi,pz:Ol,rx:Vp,ry:Wp,rz:Xp,sx:Xi,sy:Xi*(.88+$e(re+10.5)*.24),sz:1,phase:en+Fe*.23,ampZ:jt*1.15,ampX:Pe*1.15,speed:kt},ne.tintHex,Yp)}}),D.weedXs.forEach((ne,Xe)=>{const dn=ne*19.3+Xe*5.7,Tn=D.frontZ-Wt-.05-$e(dn)*.12,en=.14+$e(dn+2.1)*.08;for(const kt of[-.35+$e(dn+4.2)*.4,.85+$e(dn+6.1)*.4])kr(Cl,{px:ne,py:te+en*.42,pz:Tn,rx:-.1,ry:kt,rz:($e(dn+8.3)-.5)*.25,sx:en,sy:en,sz:1,phase:dn,ampZ:He.foliage.swayAmpZRad*1.35,ampX:He.foliage.swayAmpXRad*1.2,speed:He.foliage.speed*1.18},Ee.leftShadowLiftTint,.95)})};md({id:"left_planting_bed",minX:-12.35,maxX:-9.28,backZ:-4.74,frontZ:-4.08,cores:[{x:-11.98,z:-4.44,sx:.72,sy:.5,sz:.46,seed:11,tintHex:Ee.leftShadowLiftTint,cardCount:15,bloomChance:.18},{x:-11.34,z:-4.46,sx:.82,sy:.64,sz:.5,seed:23,tintHex:Ee.leftShadowLiftTint,cardCount:19,bloomChance:.22},{x:-10.72,z:-4.42,sx:.62,sy:.46,sz:.42,seed:37,tintHex:Ee.leftShadowLiftTint,cardCount:14,bloomChance:.16},{x:-10.24,z:-4.5,sx:.44,sy:.3,sz:.34,seed:49,tintHex:Ee.vendingCoolTint,cardCount:9,bloomChance:.12},{x:-9.74,z:-4.43,sx:.68,sy:.54,sz:.46,seed:61,tintHex:Ee.vendingCoolTint,cardCount:16,bloomChance:.24},{x:-9.44,z:-4.48,sx:.36,sy:.34,sz:.34,seed:73,tintHex:Ee.vendingCoolTint,cardCount:9,bloomChance:.16}],weedXs:[-12.12,-11.55,-10.94,-10.34,-10.08,-9.52]});const hs=-6.82,ds=-4.34,Bs=.56,Ca=.3,ks=.5,Pl=Ca-.045,zs=new Ke;zs.position.set(hs,0,ds);const zr=new J(o(new mt(Bs,Ca,ks)),[Fr,Fr,Br,Br,Fr,Fr]);zr.position.y=Ca*.5,zr.castShadow=!0,zr.receiveShadow=!0,zs.add(zr);const us=.045,Gr=.042;for(const D of[-.232,ks*.5-us*.4]){const H=new J(o(new mt(Bs+.03,Gr,us)),Br);H.position.set(0,Ca+Gr*.35,D),H.castShadow=!0,H.receiveShadow=!0,zs.add(H)}for(const D of[-.262,Bs*.5-us*.4]){const H=new J(o(new mt(us,Gr,ks-us*1.4)),Br);H.position.set(D,Ca+Gr*.35,0),H.castShadow=!0,H.receiveShadow=!0,zs.add(H)}const Hr=new J(o(new De(Bs-us*2.1,ks-us*2.1)),Ap);Hr.rotation.x=-Math.PI/2,Hr.position.set(0,Pl+.055,0),Hr.receiveShadow=!0,zs.add(Hr),t.add(zs),u(hs,.008,ds+.03,Bs+.24,ks+.22,.5),i("planter_pole_ac",hs,ds,Bs*.5+.05,ks*.5+.05);const Pa=new Ke;Pa.position.set(hs,Pl+.05,ds);for(const D of[{x:-.05,z:.02,tiltZ:.22,tiltX:.1,h:.24},{x:.04,z:-.02,tiltZ:-.18,tiltX:-.08,h:.28},{x:0,z:.03,tiltZ:.04,tiltX:.16,h:.22}]){const H=new J(o(new Rn(.012,.017,D.h,5)),Pp);H.position.set(D.x,D.h*.45,D.z),H.rotation.set(D.tiltX,0,D.tiltZ),H.castShadow=!0,Pa.add(H)}const Vr=new J(dd(97,.36,.38,.34,Ee.wallWarmTint),hd);Vr.position.set(0,.11,0),Vr.castShadow=!0,Vr.receiveShadow=!0,Pa.add(Vr),t.add(Pa);const gd=4.2,Dl=He.foliage.speed*1.06;Ur.push({group:Pa,phase:gd,ampZ:He.foliage.swayAmpZRad*1.1,ampX:He.foliage.swayAmpXRad*1.05,speed:Dl});const vd=Pl+.05;for(let D=0;D<16;D++){const H=131+D*17.3,at=D/16*Math.PI*2+($e(H)-.5)*.35,ot=D%2===0,lt=ot?.14+$e(H+1.2)*.08:.04+$e(H+1.2)*.07,Tt=ot?.34+$e(H+2.4)*.12:.38+$e(H+2.4)*.14,Wt=Tt*(.82+$e(H+3.6)*.24);kr(pd,{px:hs+Math.cos(at)*lt,py:vd+.14+(ot?.06:.14)+$e(H+4.8)*.08,pz:ds+Math.sin(at)*lt,rx:(ot?.24:.08)*Math.sin(at),ry:at+Math.PI*.5+($e(H+5.9)-.5)*.5,rz:(ot?-.24:-.08)*Math.cos(at),sx:Wt,sy:Tt,sz:1,phase:gd+D*.28,ampZ:He.foliage.swayAmpZRad*1.25,ampX:He.foliage.swayAmpXRad*1.15,speed:Dl},Ee.wallWarmTint,ot?.94:1.08)}for(const[D,H]of[[hs-.14,ds+.11],[hs+.15,ds+.09]])kr(Cl,{px:D,py:vd+.06,pz:H,rx:-.08,ry:D*3.1,rz:.06,sx:.13,sy:.13,sz:1,phase:D*4,ampZ:He.foliage.swayAmpZRad*1.2,ampX:He.foliage.swayAmpXRad,speed:Dl},Ee.wallWarmTint,.92);md({id:"right_planting_bed",minX:6.95,maxX:9.95,backZ:-4.74,frontZ:-4.08,cores:[{x:7.36,z:-4.44,sx:.68,sy:.52,sz:.44,seed:109,tintHex:Ee.wallWarmTint,cardCount:10,bloomChance:.18},{x:8.08,z:-4.46,sx:.84,sy:.62,sz:.48,seed:127,tintHex:Ee.leftShadowLiftTint,cardCount:12,bloomChance:.22},{x:8.76,z:-4.48,sx:.48,sy:.34,sz:.36,seed:139,tintHex:Ee.leftShadowLiftTint,cardCount:7,bloomChance:.14},{x:9.42,z:-4.43,sx:.72,sy:.5,sz:.44,seed:151,tintHex:Ee.leftShadowLiftTint,cardCount:10,bloomChance:.2}],weedXs:[7.18,7.72,8.56,9.12,9.68]});const Dp=o(new De(1,1)),Nn=new An,Wr=(D,H)=>{if(H.length===0)return;const at=h(Dy(D)),ot=c(new sa({map:at,color:16777215,emissiveMap:at,emissive:new Dt(Ee.cardEmissiveColor),emissiveIntensity:Ee.cardEmissiveIntensity,alphaTest:.5,transparent:!1,roughness:Ee.roughness,metalness:Ee.metalness,side:Qe})),lt=new R0(Dp,ot,H.length);lt.castShadow=!1,lt.receiveShadow=!0;const Tt=[];for(let Wt=0;Wt<H.length;Wt++){const{rec:te,color:Ze}=H[Wt];Nn.position.set(te.px,te.py,te.pz),Nn.rotation.set(te.rx,te.ry,te.rz),Nn.scale.set(te.sx,te.sy,te.sz),Nn.updateMatrix(),lt.setMatrixAt(Wt,Nn.matrix),lt.setColorAt(Wt,Ze),Tt.push(te)}lt.instanceMatrix.needsUpdate=!0,lt.instanceColor&&(lt.instanceColor.needsUpdate=!0),t.add(lt),e.push(lt),Fs.push({mesh:lt,records:Tt})};Wr("hedge",ud),Wr("hedge_bloom",fd),Wr("planter",pd),Wr("weed",Cl);for(const D of[{x:-3.38,w:4.16},{x:3.38,w:4.16}]){const H=new J(o(new mt(D.w,.12,.45)),V);H.position.set(D.x,At+.06,C-.12),t.add(H)}const Sd=d({color:F.materials.fenceWall.wallColor,roughness:F.materials.fenceWall.roughness,metalness:F.materials.fenceWall.metalness}),Lp=d({color:F.materials.fenceWall.capColor,roughness:F.materials.fenceWall.roughness,metalness:F.materials.fenceWall.metalness}),Np=d({color:F.materials.fenceWall.postColor,roughness:.78,metalness:.16}),Ip=h(yy(14,1)),Op=c(new fn({map:Ip,transparent:!0,alphaTest:.25,side:Qe})),Da=-4.85;for(const D of[{id:"left_fence",x:-16.4,w:19.1,startX:-25.95,endX:-6.85},{id:"right_fence",x:16.4,w:19.1,startX:6.85,endX:25.95}]){const H=new J(o(new mt(D.w,.52,.2)),Sd);H.position.set(D.x,.26,Da),H.receiveShadow=!0,H.castShadow=!0,t.add(H);const at=new J(o(new mt(D.w+.06,.07,.25)),Lp);at.position.set(D.x,.54,Da),t.add(at);const ot=new J(o(new De(D.w,.96)),Op);ot.position.set(D.x,1.04,Da),t.add(ot),e.push(ot);for(let lt=D.startX;lt<=D.endX+.05;lt+=2.38){const Tt=new J(o(new mt(.05,1.02,.05)),Np);Tt.position.set(lt,1.06,Da),t.add(Tt)}i(D.id,D.x,Da,D.w*.5+.08,.18)}for(const D of[{id:"left_alley_gate",x:-6.15},{id:"right_alley_gate",x:6.15}]){const H=new J(o(new mt(1.38,1.25,.14)),Sd);H.position.set(D.x,.625,-7.15),t.add(H),i(D.id,D.x,-7.15,.72,.15)}const Up=d({color:F.materials.distantTown.houseA,roughness:F.materials.distantTown.roughness,metalness:0}),Fp=d({color:F.materials.distantTown.houseB,roughness:F.materials.distantTown.roughness,metalness:0}),Bp=d({color:F.materials.distantTown.roof,roughness:F.materials.distantTown.roughness,metalness:0}),kp=c(new fn({color:F.materials.distantTown.warmWindow})),zp=c(new fn({color:F.materials.distantTown.coolWindow})),La=D=>{const H=new Ke;H.position.set(D.x,0,D.z),D.rotY&&(H.rotation.y=D.rotY);const at=new J(o(new mt(D.w,D.h,D.d)),D.altTone?Fp:Up);at.position.y=D.h*.5,H.add(at);const ot=new J(o(new Nh(Math.max(D.w,D.d)*.72,1.45,4)),Bp);if(ot.rotation.y=Math.PI/4,ot.position.y=D.h+.72,H.add(ot),D.windows)for(const lt of D.windows){const Tt=new J(o(new De(.42,.44)),lt.cool?zp:kp);Tt.position.set(lt.x,lt.y,D.d*.5+.03),H.add(Tt)}t.add(H)};La({x:-11.4,z:-11.2,w:5.4,h:5.2,d:4.5,rotY:.08,altTone:!0,windows:[{x:.9,y:3.7,cool:!0}]}),La({x:-5.8,z:-12.6,w:5.2,h:5.6,d:4.4,windows:[{x:-.9,y:4.1}]}),La({x:-.4,z:-13.6,w:6.2,h:5.8,d:4.6,altTone:!0,windows:[{x:-1.5,y:4.4},{x:1.4,y:4.4,cool:!0}]}),La({x:5.8,z:-11.8,w:5.2,h:5.1,d:4.4,windows:[{x:-.7,y:3.6}]}),La({x:11,z:-9.8,w:4.8,h:4.6,d:4.4,rotY:-.12,altTone:!0,windows:[{x:-.8,y:3.1}]});const xd=d({color:F.materials.distantTown.pole,roughness:F.materials.distantTown.roughness,metalness:0}),_d=(D,H,at)=>{const ot=new Ke;ot.position.set(D,0,H);const lt=new J(o(new Rn(.085,.125,at,8)),xd);lt.position.y=at*.5,ot.add(lt);const Tt=new J(o(new mt(1.3,.07,.08)),xd);Tt.position.y=at-.55,ot.add(Tt),t.add(ot)};_d(-10.8,-6.2,6.6),_d(10.2,-6,6.5);const Gp=c(new fn({color:F.materials.distantTown.wire})),Xr=(D,H,at)=>{const ot=D.clone().lerp(H,.5);ot.y-=at;const lt=new Uf([D,ot,H]),Tt=new J(o(new Fh(lt,16,.017,4,!1)),Gp);t.add(Tt)};Xr(new O(-10.8,6.05,-6.2),new O(10.2,5.95,-6),.72),Xr(new O(-10.8,5.75,-6.2),new O(10.2,5.65,-6),.85),Xr(new O(-22,6.1,-6.3),new O(-10.8,6.05,-6.2),.55),Xr(new O(10.2,5.95,-6),new O(22,5.9,-5.8),.55);const Hp=new sg(F.lights.hemisphere.skyColor,F.lights.hemisphere.groundColor,F.lights.hemisphere.intensity);t.add(Hp);const Qn=new lg(F.lights.moon.color,F.lights.moon.intensity);Qn.position.set(F.lights.moon.position[0],F.lights.moon.position[1],F.lights.moon.position[2]),Qn.castShadow=!0,Qn.shadow.mapSize.set(F.lights.moon.shadowMapSize,F.lights.moon.shadowMapSize),Qn.shadow.camera.near=F.lights.moon.shadowNear,Qn.shadow.camera.far=F.lights.moon.shadowFar,Qn.shadow.camera.left=-9.8,Qn.shadow.camera.right=F.lights.moon.shadowFrustumHalf,Qn.shadow.camera.top=F.lights.moon.shadowFrustumHalf,Qn.shadow.camera.bottom=-9.8,Qn.shadow.bias=F.lights.moon.shadowBias,Qn.shadow.normalBias=F.lights.moon.shadowNormalBias,t.add(Qn);const Na=new uu(F.lights.streetLamp.color,F.lights.streetLamp.intensity,F.lights.streetLamp.distance,F.lights.streetLamp.angle,F.lights.streetLamp.penumbra,F.lights.streetLamp.decay);Na.position.set(Ds,vl,Ls),Na.target.position.set(-3.8,0,-.5),Na.castShadow=!1,t.add(Na,Na.target);const qr=new xs(F.lights.interior.ceilingWashColor,F.lights.interior.ceilingWashIntensity,F.lights.interior.ceilingWashDistance,F.lights.interior.ceilingWashDecay);qr.position.set(.4,At+2.52,C-1.75),t.add(qr);const yd=new xs(F.lights.interior.coolerColor,F.lights.interior.coolerIntensity,F.lights.interior.coolerDistance,F.lights.interior.coolerDecay);yd.position.set(1.75,At+1.55,C-3.35),t.add(yd);const Yr=new xs(F.lights.interior.hotSnackColor,F.lights.interior.hotSnackIntensity,F.lights.interior.hotSnackDistance,F.lights.interior.hotSnackDecay);Yr.position.set(-2.54,At+1.38,C-2.38),t.add(Yr);const Gs=new uu(F.lights.doorSpill.color,F.lights.doorSpill.closedIntensity,F.lights.doorSpill.distance,F.lights.doorSpill.angle,F.lights.doorSpill.penumbra,F.lights.doorSpill.decay);Gs.position.set(0,At+2.52,C+.12),Gs.target.position.set(0,0,1.55),Gs.castShadow=!1,t.add(Gs,Gs.target);const Md=new xs(F.lights.canopyWash.color,F.lights.canopyWash.intensity,F.lights.canopyWash.distance,F.lights.canopyWash.decay);Md.position.set(0,At+2.75,C+1.55),t.add(Md);const bd=new xs(F.lights.rightLotFill.color,F.lights.rightLotFill.intensity,F.lights.rightLotFill.distance,F.lights.rightLotFill.decay);bd.position.set(4.5,4.35,1.45),t.add(bd);const Ia=new Go(c(new nr({map:hl,transparent:!0,opacity:.16,blending:ei,depthWrite:!1})));Ia.position.set(0,At+1.75,C+.55),Ia.scale.set(4.8,3.2,1),t.add(Ia),e.push(Ia),s.add(t);let Ai=0,xi=0,$r="closing",Ll=!1,Nl=!1;return{group:t,outlineExcluded:e,obstacles:n,update:(D,H,at,ot,lt=!1)=>{const Tt=Math.min(He.maxDeltaSec,Math.max(0,D)),Wt=at?"opening":"closing";let te=!1,Ze=!1;Wt!==$r&&($r=Wt,$r==="opening"?(te=!0,xi=qu(Wu,Ai)):(Ze=!0,xi=qu(Xu,1-Ai))),$r==="opening"?xi<1?(xi=Math.min(1,xi+Tt/Qi.DOOR_OPEN_DURATION),Ai=Wu(xi)):Ai=1:xi<1?(xi=Math.min(1,xi+Tt/Qi.DOOR_CLOSE_DURATION),Ai=Math.max(0,1-Xu(xi))):Ai=0;const tn=Ai,Xe=(ur*.5+pr+.16)*tn;if(ll.position.x=Zh-Xe,cl.position.x=Kh+Xe,Gs.intensity=F.lights.doorSpill.closedIntensity+tn*F.lights.doorSpill.openBoostIntensity,Jh.opacity=F.shadowsAndSpills.doorSpillSidewalkClosedOpacity+tn*F.shadowsAndSpills.doorSpillSidewalkOpenBoost,Qh.opacity=F.shadowsAndSpills.doorSpillAsphaltClosedOpacity+tn*F.shadowsAndSpills.doorSpillAsphaltOpenBoost,Ia.material.opacity=F.shadowsAndSpills.canopyGlowClosedOpacity+tn*F.shadowsAndSpills.canopyGlowOpenBoost,!lt){const kt=He.lightFlicker,jt=H%kt.signMicroDipPeriodSec,Pe=jt<kt.signMicroDipDurationSec?Math.sin(jt/kt.signMicroDipDurationSec*Math.PI)*kt.signMicroDipAmount:0;It.emissiveIntensity=F.materials.signboard.frontEmissiveIntensity+Math.sin(H*kt.signBreathSpeed)*F.materials.signboard.breathAmplitude-Pe;const Fe=1+Math.sin(H*kt.interiorBreathSpeed+.6)*kt.interiorBreathAmp;qr.intensity=F.lights.interior.ceilingWashIntensity*Fe,Yr.intensity=F.lights.interior.hotSnackIntensity*(1+Math.sin(H*(kt.interiorBreathSpeed*1.15)+2.1)*kt.interiorBreathAmp);const re=1+Math.sin(H*kt.vendingBreathSpeed+1.4)*kt.vendingBreathAmp;Ir.intensity=F.lights.vendingMachine.lightIntensity*re,Tl.emissiveIntensity=F.lights.vendingMachine.displayEmissiveIntensity*(1+Math.sin(H*kt.vendingBreathSpeed+1.4)*(kt.vendingBreathAmp*.65));const Vn=1+Math.sin(H*kt.streetLampBreathSpeed)*kt.streetLampBreathAmp;Ns.material.opacity=F.lights.streetLamp.haloOpacity*Vn,Is.material.opacity=F.shadowsAndSpills.streetLampFloorSpillOpacity*Vn}else It.emissiveIntensity=F.materials.signboard.frontEmissiveIntensity,qr.intensity=F.lights.interior.ceilingWashIntensity,Yr.intensity=F.lights.interior.hotSnackIntensity,Ir.intensity=F.lights.vendingMachine.lightIntensity,Tl.emissiveIntensity=F.lights.vendingMachine.displayEmissiveIntensity,Ns.material.opacity=F.lights.streetLamp.haloOpacity,Is.material.opacity=F.shadowsAndSpills.streetLampFloorSpillOpacity;const Tn=!lt;for(let kt=0;kt<Ur.length;kt++){const jt=Ur[kt];if(Tn){const Pe=Math.sin(H*jt.speed+jt.phase),Fe=Math.sin(H*(jt.speed*1.68)+jt.phase*1.7)*.42;jt.group.rotation.z=(Pe+Fe)*jt.ampZ,jt.group.rotation.x=Math.cos(H*(jt.speed*.84)+jt.phase)*jt.ampX}else jt.group.rotation.z=0,jt.group.rotation.x=0}if(Tn){Nl=!1;for(let kt=0;kt<Fs.length;kt++){const jt=Fs[kt],Pe=jt.records;for(let Fe=0;Fe<Pe.length;Fe++){const re=Pe[Fe],Vn=Math.sin(H*re.speed+re.phase),ci=Math.sin(H*(re.speed*1.68)+re.phase*1.7)*.42;Nn.position.set(re.px,re.py,re.pz),Nn.rotation.set(re.rx+Math.cos(H*(re.speed*.84)+re.phase)*re.ampX,re.ry,re.rz+(Vn+ci)*re.ampZ),Nn.scale.set(re.sx,re.sy,re.sz),Nn.updateMatrix(),jt.mesh.setMatrixAt(Fe,Nn.matrix)}jt.mesh.instanceMatrix.needsUpdate=!0}}else if(!Nl){for(let kt=0;kt<Fs.length;kt++){const jt=Fs[kt],Pe=jt.records;for(let Fe=0;Fe<Pe.length;Fe++){const re=Pe[Fe];Nn.position.set(re.px,re.py,re.pz),Nn.rotation.set(re.rx,re.ry,re.rz),Nn.scale.set(re.sx,re.sy,re.sz),Nn.updateMatrix(),jt.mesh.setMatrixAt(Fe,Nn.matrix)}jt.mesh.instanceMatrix.needsUpdate=!0}Nl=!0}if(lt){if(!Ll){for(let kt=0;kt<Vi.count;kt++)Vi.setXYZ(kt,cs[kt*3],cs[kt*3+1],cs[kt*3+2]);Vi.needsUpdate=!0,Ll=!0}}else{Ll=!1;for(let kt=0;kt<Vi.count;kt++){const jt=cs[kt*3],Pe=cs[kt*3+1],Fe=cs[kt*3+2],re=Math.max(0,(.26-jt)/.52),Vn=Math.max(0,(.72-Pe)/1.44),ci=re*(.28+.72*Vn),Hs=Math.sin(H*2.1+Pe*3.1-jt*4)*.045+Math.sin(H*.85+Pe*1.4)*.025;Vi.setXYZ(kt,jt,Pe,Fe+Hs*ci)}Vi.needsUpdate=!0}const en=ot&&He.enableAmbientParticles&&!lt;if(wr.visible=en,en){yl.uniforms.uTime.value=H,yl.uniforms.uDoorBoost.value=tn;for(let kt=0;kt<_l.length;kt++){const jt=_l[kt],Pe=H*jt.speed+jt.phase;jt.sprite.position.set(jt.anchor.x+Math.cos(Pe)*jt.rx+Math.sin(Pe*2.1)*jt.rx*.25,jt.anchor.y+Math.sin(Pe*1.45)*jt.ry,jt.anchor.z+Math.sin(Pe*.9)*jt.rz),jt.sprite.material.opacity=jt.baseOpacity*(.55+.45*Math.sin(H*14+jt.phase))}}return{doorJustOpened:te,doorJustClosed:Ze,doorOpenRatio:Ai}},getDoorOpenRatio:()=>Ai,dispose:()=>{for(const D of Fs)D.mesh.dispose();for(const D of a)D.dispose();for(const D of r)D.dispose();for(const D of l)D.dispose()}}}const Iy={"384x216":{w:384,h:216},"640x360":{w:640,h:360},"960x540":{w:960,h:540}},Oy=`
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`,Uy=`
  precision highp float;

  uniform sampler2D tColor;
  uniform sampler2D tSceneDepth;
  uniform sampler2D tBgNormal;
  uniform sampler2D tBgDepth;

  uniform vec2 uResolution;
  uniform float uCameraNear;
  uniform float uCameraFar;
  uniform float uIsOrtho;
  uniform float uIsNativeHD2D;

  // Master pass enable flags (driven by LOOKDEV_CONFIG.postProcess & F9 QA toggles)
  uniform float uOutlineEnabled;
  uniform float uDitherEnabled;
  uniform float uNativeDitherEnabled;
  uniform float uAtmosphereEnabled;
  uniform float uBloomEnabled;
  uniform float uDofEnabled;
  uniform float uVignetteEnabled;
  uniform float uFxaaNativeEnabled;

  // Single-application ACES Filmic exposure
  uniform float uExposure;

  // Selective HDR Bloom controls
  uniform float uBloomThreshold;
  uniform float uBloomKneeEnd;
  uniform float uBloomStrengthNative;
  uniform float uBloomStrengthLowRes;
  uniform float uBloomRadiusNative;
  uniform float uBloomRadiusLowRes;
  uniform float uBloomCharBleedRatio;

  // Subject-protected DoF / Tilt-Shift controls
  uniform float uDofFocusDistance;
  uniform float uDofFocusRange;
  uniform float uDofFarTransition;
  uniform float uDofEdgeTopStart;
  uniform float uDofEdgeBottomEnd;
  uniform float uDofBlurStrength;
  uniform float uDofMaxRadiusNative;
  uniform float uDofMaxRadiusLowRes;

  // Plum-navy subtle 3D outline & plum corner vignette controls
  uniform vec3 uOutlineColor;
  uniform float uOutlineNativeMax;
  uniform float uOutlineLowResMax;
  uniform vec3 uVignetteColor;
  uniform float uVignetteStrength;

  varying vec2 vUv;

  float getViewZ(float fragCoordZ) {
    if (uIsOrtho > 0.5) {
      return mix(uCameraNear, uCameraFar, fragCoordZ);
    }
    float zNdc = fragCoordZ * 2.0 - 1.0;
    return (2.0 * uCameraNear * uCameraFar) /
           max(0.0001, (uCameraFar + uCameraNear - zNdc * (uCameraFar - uCameraNear)));
  }

  vec3 decodeNormal(vec3 encoded) {
    return normalize(encoded * 2.0 - 1.0);
  }

  float luma(vec3 c) {
    return dot(c, vec3(0.299, 0.587, 0.114));
  }

  bool isCharAt(vec2 uv) {
    float sD = texture2D(tSceneDepth, uv).r;
    float bD = texture2D(tBgDepth, uv).r;
    return (sD < bD - 0.000015);
  }

  // Single-pass ACES Filmic tone mapping + exact linear -> sRGB conversion
  vec3 acesFilm(vec3 x) {
    const float a = 2.51;
    const float b = 0.03;
    const float c = 2.43;
    const float d = 0.59;
    const float e = 0.14;
    return clamp((x * (a * x + b)) / (x * (c * x + d) + e), 0.0, 1.0);
  }

  vec3 linearToSrgbSafe(vec3 c) {
    vec3 toned = acesFilm(max(c, vec3(0.0)) * uExposure);
    vec3 lower = toned * 12.92;
    vec3 higher = 1.055 * pow(toned, vec3(1.0 / 2.4)) - 0.055;
    return mix(lower, higher, step(vec3(0.0031308), toned));
  }

  // High-threshold HDR bright-pass extraction:
  // Only true HDR light emitters (U MART signboard, lamp bulb, LEDs, hot snack, vending display) pass.
  vec3 extractBloom(vec3 c) {
    float b = max(max(c.r, c.g), c.b);
    float knee = smoothstep(uBloomThreshold, uBloomKneeEnd, b);
    return max(c - vec3(uBloomThreshold * 0.25), vec3(0.0)) * knee;
  }

  // Lightweight FXAA strictly for HD-2D Native mode on 3D geometry edges (never touches 2D sprite pixels!)
  vec3 sampleFxaaLinear(vec2 uv, vec2 texel) {
    vec3 cM  = texture2D(tColor, uv).rgb;
    vec3 cNW = texture2D(tColor, uv + vec2(-texel.x,  texel.y)).rgb;
    vec3 cNE = texture2D(tColor, uv + vec2( texel.x,  texel.y)).rgb;
    vec3 cSW = texture2D(tColor, uv + vec2(-texel.x, -texel.y)).rgb;
    vec3 cSE = texture2D(tColor, uv + vec2( texel.x, -texel.y)).rgb;

    float lM  = luma(cM);
    float lNW = luma(cNW);
    float lNE = luma(cNE);
    float lSW = luma(cSW);
    float lSE = luma(cSE);

    float lMin = min(lM, min(min(lNW, lNE), min(lSW, lSE)));
    float lMax = max(lM, max(max(lNW, lNE), max(lSW, lSE)));
    float range = lMax - lMin;
    if (range < max(0.045, lMax * 0.11)) {
      return cM;
    }

    vec2 dir;
    dir.x = -((lNW + lNE) - (lSW + lSE));
    dir.y =  ((lNW + lSW) - (lNE + lSE));
    float dirReduce = max((lNW + lNE + lSW + lSE) * 0.03125, 0.0078125);
    float rcpDirMin = 1.0 / (min(abs(dir.x), abs(dir.y)) + dirReduce);
    dir = clamp(dir * rcpDirMin, vec2(-4.0), vec2(4.0)) * texel;

    vec3 rgbA = 0.5 * (
      texture2D(tColor, uv + dir * (1.0 / 3.0 - 0.5)).rgb +
      texture2D(tColor, uv + dir * (2.0 / 3.0 - 0.5)).rgb
    );
    vec3 rgbB = rgbA * 0.5 + 0.25 * (
      texture2D(tColor, uv + dir * -0.5).rgb +
      texture2D(tColor, uv + dir *  0.5).rgb
    );
    float lB = luma(rgbB);
    return (lB < lMin || lB > lMax) ? rgbA : rgbB;
  }

  float bayer4x4(ivec2 p) {
    int x = p.x & 3;
    int y = p.y & 3;
    int idx = y * 4 + x;
    float v = 0.0;
    if (idx == 0) v = 0.0;
    else if (idx == 1) v = 8.0;
    else if (idx == 2) v = 2.0;
    else if (idx == 3) v = 10.0;
    else if (idx == 4) v = 12.0;
    else if (idx == 5) v = 4.0;
    else if (idx == 6) v = 14.0;
    else if (idx == 7) v = 6.0;
    else if (idx == 8) v = 3.0;
    else if (idx == 9) v = 11.0;
    else if (idx == 10) v = 1.0;
    else if (idx == 11) v = 9.0;
    else if (idx == 12) v = 15.0;
    else if (idx == 13) v = 7.0;
    else if (idx == 14) v = 13.0;
    else v = 5.0;
    return (v + 0.5) / 16.0 - 0.5;
  }

  void main() {
    vec2 pixCoordF = floor(vUv * uResolution);
    vec2 snappedUv = (pixCoordF + 0.5) / uResolution;
    vec2 texel = 1.0 / uResolution;

    float sceneRawD = texture2D(tSceneDepth, snappedUv).r;
    float bgRawD = texture2D(tBgDepth, snappedUv).r;

    // Exact 2D-character pixel detection:
    // Opaque alpha-tested Tsuchinoko pixels write to tSceneDepth but are excluded from tBgDepth.
    bool isCharPixel = (sceneRawD < bgRawD - 0.000015);

    // 1. Base HDR color sample (3D-edge FXAA strictly in HD-2D Native; 2D character stays 100% raw NearestFilter!)
    bool applyFxaa = (uIsNativeHD2D > 0.5) && (uFxaaNativeEnabled > 0.5) && !isCharPixel;
    vec3 linearCol = applyFxaa
      ? sampleFxaaLinear(snappedUv, texel)
      : texture2D(tColor, snappedUv).rgb;

    // 2. Subject-Protected Gentle DoF + Tilt-Shift Soft Focus (Linear HDR):
    //    - Keeps Tsuchinoko, crosswalk, U MART storefront, interior shelves & left vending machine 100% tack-sharp.
    //    - Gently softens only extreme top (>92%) / bottom (<8%) frame edges and distant skyline (>23.5m).
    //    - Protects Tsuchinoko AND its 1px silhouette border so background bokeh never bleeds over pixel art!
    if (uDofEnabled > 0.5 && uAtmosphereEnabled > 0.5 && !isCharPixel) {
      float topEdge = smoothstep(uDofEdgeTopStart, 1.0, vUv.y);
      float botEdge = smoothstep(uDofEdgeBottomEnd, 0.0, vUv.y);
      float edgeBlur = max(topEdge, botEdge);

      float viewZ = (bgRawD < 0.9995) ? getViewZ(bgRawD) : uCameraFar;
      float farStart = uDofFocusDistance + uDofFocusRange;
      float farBlur = smoothstep(farStart, farStart + uDofFarTransition, viewZ) * 0.72;

      float blurFactor = clamp(max(edgeBlur, farBlur), 0.0, 1.0);
      if (blurFactor > 0.01) {
        bool nearChar =
          isCharAt(snappedUv + vec2( texel.x, 0.0)) ||
          isCharAt(snappedUv + vec2(-texel.x, 0.0)) ||
          isCharAt(snappedUv + vec2(0.0,  texel.y)) ||
          isCharAt(snappedUv + vec2(0.0, -texel.y));

        if (!nearChar) {
          float maxRad = mix(uDofMaxRadiusLowRes, uDofMaxRadiusNative, uIsNativeHD2D);
          vec2 stepR = texel * maxRad * blurFactor;
          vec2 diagR = stepR * 0.7071;

          // 8-tap circular bokeh gather excluding any character pixels from contaminating the sample
          vec3 accum = linearCol;
          float wSum = 1.0;

          vec2 offsets[8];
          offsets[0] = vec2( stepR.x,  0.0);
          offsets[1] = vec2(-stepR.x,  0.0);
          offsets[2] = vec2( 0.0,  stepR.y);
          offsets[3] = vec2( 0.0, -stepR.y);
          offsets[4] = vec2( diagR.x,  diagR.y);
          offsets[5] = vec2(-diagR.x,  diagR.y);
          offsets[6] = vec2( diagR.x, -diagR.y);
          offsets[7] = vec2(-diagR.x, -diagR.y);

          for (int i = 0; i < 8; i++) {
            vec2 sUv = clamp(snappedUv + offsets[i], vec2(0.001), vec2(0.999));
            if (!isCharAt(sUv)) {
              float w = (i < 4) ? 1.0 : 0.75;
              accum += texture2D(tColor, sUv).rgb * w;
              wSum += w;
            }
          }
          linearCol = mix(linearCol, accum / wSum, blurFactor * uDofBlurStrength);
        }
      }
    }

    // 3. Selective HDR Bloom (Linear HalfFloatType; 12-tap dual-ring soft glow strictly on true light emitters)
    if (uBloomEnabled > 0.5) {
      float rad = mix(uBloomRadiusLowRes, uBloomRadiusNative, uIsNativeHD2D);
      vec2 inner = texel * rad * 0.65;
      vec2 outer = texel * rad * 1.35;
      vec2 diag = texel * rad * 0.95;

      vec3 bloom = vec3(0.0);
      bloom += extractBloom(texture2D(tColor, clamp(snappedUv + vec2( inner.x, 0.0), 0.0, 1.0)).rgb) * 1.15;
      bloom += extractBloom(texture2D(tColor, clamp(snappedUv + vec2(-inner.x, 0.0), 0.0, 1.0)).rgb) * 1.15;
      bloom += extractBloom(texture2D(tColor, clamp(snappedUv + vec2(0.0,  inner.y), 0.0, 1.0)).rgb) * 1.15;
      bloom += extractBloom(texture2D(tColor, clamp(snappedUv + vec2(0.0, -inner.y), 0.0, 1.0)).rgb) * 1.15;

      bloom += extractBloom(texture2D(tColor, clamp(snappedUv + vec2( diag.x,  diag.y), 0.0, 1.0)).rgb) * 0.8;
      bloom += extractBloom(texture2D(tColor, clamp(snappedUv + vec2(-diag.x,  diag.y), 0.0, 1.0)).rgb) * 0.8;
      bloom += extractBloom(texture2D(tColor, clamp(snappedUv + vec2( diag.x, -diag.y), 0.0, 1.0)).rgb) * 0.8;
      bloom += extractBloom(texture2D(tColor, clamp(snappedUv + vec2(-diag.x, -diag.y), 0.0, 1.0)).rgb) * 0.8;

      bloom += extractBloom(texture2D(tColor, clamp(snappedUv + vec2( outer.x, 0.0), 0.0, 1.0)).rgb) * 0.45;
      bloom += extractBloom(texture2D(tColor, clamp(snappedUv + vec2(-outer.x, 0.0), 0.0, 1.0)).rgb) * 0.45;
      bloom += extractBloom(texture2D(tColor, clamp(snappedUv + vec2(0.0,  outer.y), 0.0, 1.0)).rgb) * 0.45;
      bloom += extractBloom(texture2D(tColor, clamp(snappedUv + vec2(0.0, -outer.y), 0.0, 1.0)).rgb) * 0.45;

      bloom /= 9.6;
      float bloomWeight = mix(uBloomStrengthLowRes, uBloomStrengthNative, uIsNativeHD2D);
      linearCol += bloom * (isCharPixel ? bloomWeight * uBloomCharBleedRatio : bloomWeight);
    }

    // 4. Single-pass ACES Filmic Tone Mapping + Linear -> sRGB conversion (no renderer double-application!)
    vec3 col = linearToSrgbSafe(linearCol);

    // 5. Depth & Normal based 1px 3D outline (deep plum-navy #181c36, strictly <= 0.25 in HD-2D Native!)
    if (uOutlineEnabled > 0.5 && !isCharPixel && bgRawD < 0.9995) {
      float zC = getViewZ(bgRawD);
      vec3 nC = decodeNormal(texture2D(tBgNormal, snappedUv).rgb);

      float zL = getViewZ(texture2D(tBgDepth, snappedUv + vec2(-texel.x, 0.0)).r);
      float zR = getViewZ(texture2D(tBgDepth, snappedUv + vec2( texel.x, 0.0)).r);
      float zU = getViewZ(texture2D(tBgDepth, snappedUv + vec2(0.0,  texel.y)).r);
      float zD = getViewZ(texture2D(tBgDepth, snappedUv + vec2(0.0, -texel.y)).r);

      float maxDepthJump = max(max(zL - zC, zR - zC), max(zU - zC, zD - zC));
      float depthThresh = mix(0.22 + zC * 0.015, 0.28, uIsOrtho);
      float depthEdge = smoothstep(depthThresh, depthThresh * 1.45, maxDepthJump);

      vec3 nL = decodeNormal(texture2D(tBgNormal, snappedUv + vec2(-texel.x, 0.0)).rgb);
      vec3 nR = decodeNormal(texture2D(tBgNormal, snappedUv + vec2( texel.x, 0.0)).rgb);
      vec3 nU = decodeNormal(texture2D(tBgNormal, snappedUv + vec2(0.0,  texel.y)).rgb);
      vec3 nD = decodeNormal(texture2D(tBgNormal, snappedUv + vec2(0.0, -texel.y)).rgb);

      float nDiffL = (abs(zL - zC) < 0.45) ? (1.0 - dot(nC, nL)) : 0.0;
      float nDiffR = (abs(zR - zC) < 0.45) ? (1.0 - dot(nC, nR)) : 0.0;
      float nDiffU = (abs(zU - zC) < 0.45) ? (1.0 - dot(nC, nU)) : 0.0;
      float nDiffD = (abs(zD - zC) < 0.45) ? (1.0 - dot(nC, nD)) : 0.0;

      float distAtten = 1.0 - smoothstep(13.0, 25.0, zC);
      float normalCrease = max(nDiffR, nDiffD);
      float normalEdge = smoothstep(0.28, 0.46, normalCrease) * 0.44 * distAtten;
      float minorCrease = smoothstep(0.45, 0.72, max(nDiffL, nDiffU)) * 0.18 * distAtten;

      float rawEdge = max(depthEdge * 0.85, max(normalEdge, minorCrease));
      float maxOpacity = mix(uOutlineLowResMax, uOutlineNativeMax, uIsNativeHD2D);
      float edgeStrength = clamp(rawEdge * maxOpacity, 0.0, maxOpacity);
      col = mix(col, uOutlineColor, edgeStrength);
    }

    // 6. Bayer 4x4 ordered dithering (OFF by default in HD-2D Native per docs/lookdev.md; active in low-res pixel tiers)
    bool applyDither = (uDitherEnabled > 0.5) && (uIsNativeHD2D < 0.5 || uNativeDitherEnabled > 0.5);
    if (applyDither) {
      ivec2 ditherCoord = (uIsNativeHD2D > 0.5) ? ivec2(floor(pixCoordF * 0.5)) : ivec2(pixCoordF);
      float bayer = bayer4x4(ditherCoord);

      if (isCharPixel) {
        float charLevels = mix(48.0, 76.0, uIsNativeHD2D);
        float charSpread = mix(0.2, 0.1, uIsNativeHD2D);
        col = floor((col + bayer * (charSpread / charLevels)) * charLevels + 0.5) / charLevels;
      } else {
        float bgLevels = mix(28.0, 56.0, uIsNativeHD2D);
        float bgSpread = mix(0.52, 0.22, uIsNativeHD2D);
        col = floor((col + bayer * (bgSpread / bgLevels)) * bgLevels + 0.5) / bgLevels;
      }
      col = clamp(col, 0.0, 1.0);
    }

    // 7. Gentle plum-tinted lens corner vignette (scales smoothly via player camera filter slider; 0% = clean)
    if (uVignetteEnabled > 0.5 && uVignetteStrength > 0.0005) {
      vec2 centered = (vUv - 0.5) * vec2(1.12, 1.0);
      float vigMask = smoothstep(0.38, 0.98, dot(centered, centered)) * uVignetteStrength;
      col = mix(col, uVignetteColor, vigMask);
    }

    gl_FragColor = vec4(col, 1.0);
  }
`;class Fy{renderer;colorTarget;normalTarget;normalMaterial;postScene;postCamera;postMaterial;postQuad;preset;renderW=640;renderH=360;displayW=1280;displayH=720;lastFrameDrawCalls=0;constructor(t,e){this.renderer=t,this.preset=e.resolution,this.normalMaterial=new J0,this.postScene=new Tf,this.postCamera=new nl(-1,1,1,-1,0,1);const n=F.postProcess,i=l=>new O((l>>16&255)/255,(l>>8&255)/255,(l&255)/255),a=i(n.outline.color),r=i(n.vignette.color);this.postMaterial=new Ti({vertexShader:Oy,fragmentShader:Uy,uniforms:{tColor:{value:null},tSceneDepth:{value:null},tBgNormal:{value:null},tBgDepth:{value:null},uResolution:{value:new Ut(640,360)},uCameraNear:{value:.5},uCameraFar:{value:50},uIsOrtho:{value:0},uIsNativeHD2D:{value:e.resolution==="hd2d-native"?1:0},uOutlineEnabled:{value:e.outlineEnabled&&n.enableOutline?1:0},uDitherEnabled:{value:e.ditherEnabled?1:0},uNativeDitherEnabled:{value:0},uAtmosphereEnabled:{value:e.atmosphereEnabled?1:0},uBloomEnabled:{value:e.bloomEnabled??n.enableBloom?1:0},uDofEnabled:{value:e.dofEnabled??n.enableDof?1:0},uVignetteEnabled:{value:1},uFxaaNativeEnabled:{value:1},uExposure:{value:n.exposure},uBloomThreshold:{value:n.bloom.threshold},uBloomKneeEnd:{value:n.bloom.kneeEnd},uBloomStrengthNative:{value:n.bloom.strengthNative},uBloomStrengthLowRes:{value:n.bloom.strengthLowRes},uBloomRadiusNative:{value:n.bloom.radiusNative},uBloomRadiusLowRes:{value:n.bloom.radiusLowRes},uBloomCharBleedRatio:{value:n.bloom.charBleedRatio},uDofFocusDistance:{value:n.dof.focusDistance},uDofFocusRange:{value:n.dof.focusRange},uDofFarTransition:{value:n.dof.farTransition},uDofEdgeTopStart:{value:n.dof.edgeTopStart},uDofEdgeBottomEnd:{value:n.dof.edgeBottomEnd},uDofBlurStrength:{value:n.dof.blurStrength},uDofMaxRadiusNative:{value:n.dof.maxBlurRadiusNative},uDofMaxRadiusLowRes:{value:n.dof.maxBlurRadiusLowRes},uOutlineColor:{value:a},uOutlineNativeMax:{value:n.outline.nativeMaxOpacity},uOutlineLowResMax:{value:n.outline.lowResMaxOpacity},uVignetteColor:{value:r},uVignetteStrength:{value:n.vignette.strength}},depthTest:!1,depthWrite:!1}),this.postQuad=new J(new De(2,2),this.postMaterial),this.postScene.add(this.postQuad),this.rebuildTargets()}setDisplaySize(t,e,n){const i=F.postProcess,a=Math.min(n??(window.devicePixelRatio||1),i.maxDpr),r=Math.max(1,Math.round(t*a)),l=Math.max(1,Math.round(e*a)),o=r>=l,c=o?i.maxRenderLongEdge:i.maxRenderShortEdge,h=o?i.maxRenderShortEdge:i.maxRenderLongEdge,d=Math.min(1,c/r,h/l),f=Math.max(64,Math.round(r*d)),u=Math.max(64,Math.round(l*d));f===this.displayW&&u===this.displayH||(this.displayW=f,this.displayH=u,this.preset==="hd2d-native"&&this.rebuildTargets())}setResolution(t){this.preset=t,this.postMaterial.uniforms.uIsNativeHD2D.value=t==="hd2d-native"?1:0,this.rebuildTargets()}getCurrentRenderSize(){return{w:this.renderW,h:this.renderH}}getLastFrameDrawCalls(){return this.lastFrameDrawCalls}rebuildTargets(){const t=this.preset==="hd2d-native"?{w:this.displayW,h:this.displayH}:Iy[this.preset];if(this.colorTarget&&this.renderW===t.w&&this.renderH===t.h)return;this.renderW=t.w,this.renderH=t.h,this.colorTarget?.dispose(),this.normalTarget?.dispose();const e=new ns(this.renderW,this.renderH);e.type=ai,e.minFilter=Me,e.magFilter=Me,this.colorTarget=new si(this.renderW,this.renderH,{minFilter:Me,magFilter:Me,format:ii,type:mi,depthBuffer:!0,depthTexture:e,samples:0});const n=new ns(this.renderW,this.renderH);n.type=ai,n.minFilter=Me,n.magFilter=Me,this.normalTarget=new si(this.renderW,this.renderH,{minFilter:Me,magFilter:Me,format:ii,type:zn,depthBuffer:!0,depthTexture:n,samples:0}),this.postMaterial.uniforms.tColor.value=this.colorTarget.texture,this.postMaterial.uniforms.tSceneDepth.value=this.colorTarget.depthTexture,this.postMaterial.uniforms.tBgNormal.value=this.normalTarget.texture,this.postMaterial.uniforms.tBgDepth.value=this.normalTarget.depthTexture,this.postMaterial.uniforms.uResolution.value.set(this.renderW,this.renderH)}setOutlineEnabled(t){this.postMaterial.uniforms.uOutlineEnabled.value=t?1:0}setDitherEnabled(t){this.postMaterial.uniforms.uDitherEnabled.value=t?1:0}setAtmosphereEnabled(t){this.postMaterial.uniforms.uAtmosphereEnabled.value=t?1:0}setBloomEnabled(t){this.postMaterial.uniforms.uBloomEnabled.value=t?1:0}setDofEnabled(t){this.postMaterial.uniforms.uDofEnabled.value=t?1:0}setCameraFilterIntensity(t){const e=F.postProcess.cameraFilter,n=Number.isFinite(t)?t>1?t/100:t:e.defaultIntensity,i=Math.max(0,Math.min(1,n)),a=i<=e.defaultIntensity?e.vignetteMin+(e.vignetteDefault-e.vignetteMin)*(i/e.defaultIntensity):e.vignetteDefault+(e.vignetteMax-e.vignetteDefault)*((i-e.defaultIntensity)/(1-e.defaultIntensity));this.postMaterial.uniforms.uVignetteStrength.value=a}render(t,e,n){this.renderer.setRenderTarget(this.colorTarget),this.renderer.clear(!0,!0,!1),this.renderer.render(t,e);const i=this.renderer.info.render.calls,a=n.map(d=>d.visible);for(const d of n)d.visible=!1;const r=t.overrideMaterial,l=t.background,o=t.fog;t.overrideMaterial=this.normalMaterial,t.background=null,t.fog=null,this.renderer.setRenderTarget(this.normalTarget),this.renderer.setClearColor(8421631,1),this.renderer.clear(!0,!0,!1),this.renderer.render(t,e);const c=this.renderer.info.render.calls;t.overrideMaterial=r,t.background=l,t.fog=o;for(let d=0;d<n.length;d++)n[d].visible=a[d];const h=e.isOrthographicCamera===!0;this.postMaterial.uniforms.uIsOrtho.value=h?1:0,this.postMaterial.uniforms.uCameraNear.value=e.near,this.postMaterial.uniforms.uCameraFar.value=e.far,this.renderer.setRenderTarget(null),this.renderer.render(this.postScene,this.postCamera),this.lastFrameDrawCalls=i+c+this.renderer.info.render.calls}dispose(){this.colorTarget?.dispose(),this.normalTarget?.dispose(),this.normalMaterial.dispose(),this.postMaterial.dispose(),this.postQuad.geometry.dispose()}}const pn={hudThrottleMs:120,stalking:{minZoom:1.85,maxScreenDistFromCenter:.24,minVisibleAlpha:.3,baseRisePerSec:.145,zoomFactorBase:.46,zoomFactorSlope:.72,zoomFactorMax:1.45,centerWeightMin:.45,centerWeightBonus:.55},shutter:{minVisibleAlpha:.22,droneCloseUpMinZoom:2.1,droneCloseUpMaxScreenDist:.28,closeUpInstantStartle:!1,deltaCam01:.04,deltaCam02:.08,deltaDroneNormal:.16,deltaDroneCloseUp:.28,secretFlinchSec:.28},decay:{dronePerSec:.15,fixedCamPerSec:.22},thresholds:{caution:.3,startled:.68,startledFloor:.68,flee:1},timings:{startledFleeGraceSec:.45,startledDurationMinSec:1.9,startledDurationRandomSec:.8,startledCalmResetCap:.24,startledCooldownAfterCalmSec:3.2,startledCooldownAfterReentrySec:2.2,startledCooldownAfterSecretSec:2.4,hideRespawnMinSec:3.6,hideRespawnRandomSec:2.2}};function By(s,t){return t==="HIDE"||s>=pn.thresholds.flee?"FLEEING":t==="STARTLED"||s>=pn.thresholds.startled?"STARTLED":s>=pn.thresholds.caution?"CAUTION":"CALM"}const Po=-4.25,Do=-3.85,Yu=-2.06,Tc=-4.55,ky=.25,$u=.6,zy=3.8,ca=3.72,Rc=10.2,Zu=9.4,Ss=[{x:-3.75,z:-1.62,preferredBehaviors:["IDLE","PHONE","SNACK"],dwellMin:4.5,dwellMax:8.5},{x:-1.55,z:-1.66,preferredBehaviors:["IDLE","SNACK","PHONE"],dwellMin:4.2,dwellMax:8},{x:0,z:-1.66,preferredBehaviors:["IDLE","SNACK"],dwellMin:4,dwellMax:7.5},{x:1.65,z:-1.6,preferredBehaviors:["IDLE","PHONE","SNACK"],dwellMin:4.5,dwellMax:8.5},{x:2.98,z:-1.52,preferredBehaviors:["SNACK","IDLE","PHONE"],dwellMin:4.6,dwellMax:9},{x:4.3,z:-1.62,preferredBehaviors:["PHONE","IDLE"],dwellMin:4.4,dwellMax:8.2}];function Ki(s,t){return(t<=ar&&Math.abs(s)<=ga?At:0)+.018}function Gy(s,t,e,n,i){for(let a=0;a<3;a++){let r=!1;for(const l of t){if(i&&(l.id==="store_wall_left"||l.id==="store_wall_right")&&Math.abs(s.x)<.72&&s.z<-2.2)continue;const o=l.minX-e,c=l.maxX+e,h=l.minZ-n,d=l.maxZ+n;if(s.x>o&&s.x<c&&s.z>h&&s.z<d){const f=s.x-o,u=c-s.x,p=s.z-h,S=d-s.z,m=Math.min(f,u,p,S);m===f?s.x=o:m===u?s.x=c:m===p?s.z=h:s.z=d,r=!0}}if(!r)break}}function Hy(s){return new Promise(t=>{new ig().load(s,n=>{we(n),t(n)},void 0,()=>t(null))})}function Vy(){const s=document.createElement("canvas");s.width=16,s.height=24;const t=s.getContext("2d");t.clearRect(0,0,16,24),t.fillStyle="#241820",t.fillRect(5,1,6,15),t.fillRect(5,17,6,6),t.fillStyle="#ffdf78",t.fillRect(6,2,4,13),t.fillRect(6,18,4,4),t.fillStyle="#fff9df",t.fillRect(7,3,2,9),t.fillRect(7,19,2,2);const e=new xe(s);return we(e),e.wrapS=Xt,e.wrapT=Xt,e.needsUpdate=!0,e}function Wy(s){const n=document.createElement("canvas");n.width=160,n.height=112;const i=n.getContext("2d");i.clearRect(0,0,160,112);const a=s.image;a&&(i.drawImage(a,0,0,160,112),i.globalCompositeOperation="source-in");const r=160*.21,l=112*.5,o=160*.3,c=112*.42;i.save(),i.translate(r,l),i.scale(1,c/o);const h=i.createRadialGradient(0,0,o*.04,0,0,o);h.addColorStop(0,"rgba(212, 243, 255, 0.96)"),h.addColorStop(.42,"rgba(155, 224, 255, 0.56)"),h.addColorStop(.75,"rgba(138, 214, 250, 0.14)"),h.addColorStop(1,"rgba(130, 210, 248, 0.0)"),i.fillStyle=h,i.fillRect(-160,-224,320,448),i.restore(),i.globalCompositeOperation="source-over";const d=new xe(n);return d.colorSpace=Cn,d.minFilter=mn,d.magFilter=mn,d.generateMipmaps=!1,d.wrapS=Xt,d.wrapT=Xt,d.needsUpdate=!0,d}async function Xy(s,t){const e=["IDLE","WALK","SNACK","PHONE","STARTLED","HIDE","SECRET_SHOPPING"],n=new Set;for(const B of e)n.add(s.sprites[B].frame1),s.sprites[B].frame2&&n.add(s.sprites[B].frame2);const i=Array.from(n),a=await Promise.all(i.map(B=>Hy(B))),r=new Map;i.forEach((B,st)=>{const rt=a[st];rt&&r.set(B,rt)});const l=Cy(),o={};for(const B of e){const st=s.sprites[B],rt=r.get(st.frame1)??l[0],ht=(st.frame2?r.get(st.frame2):null)??rt;o[B]=[rt,ht]}const c=o.IDLE[0],h=c.image,d=h&&h.width&&h.height&&h.height>0?h.width/h.height:811/523,f=s.spriteHeight,u=f*d,p=new De(u,f);p.translate(0,f*.5,0);const S=new Q0({map:c,emissiveMap:c,emissive:new Dt(F.shadowsAndSpills.umaEmissiveColor),emissiveIntensity:F.shadowsAndSpills.umaEmissiveIntensity,transparent:!1,alphaTest:.5,opacity:1,side:Qe}),m=new kf({depthPacking:Dm,map:c,alphaTest:.5}),g=new J(p,S);g.castShadow=!0,g.receiveShadow=!0,g.customDepthMaterial=m;const b=Wy(o.PHONE[0]),w=new fn({map:b,transparent:!0,opacity:0,blending:ei,depthWrite:!1,side:Qe}),y=new J(p,w);y.position.set(0,0,.006),y.visible=!1,g.add(y);const R=Vy(),E=new nr({map:R,transparent:!0,opacity:0,depthWrite:!1}),v=new Go(E);v.scale.set(.22,.33,1),v.position.set(0,f+.22,.05),v.visible=!1;const _=new xs(F.shadowsAndSpills.phoneLightColor,0,.78,2);_.position.set(-u*.28,f*.42,.16);const N=new Ke;N.rotation.order="YXZ",N.add(g),N.add(v),N.add(_);const T=jf(),C=new De(u*1,.56),z=new fn({map:T,transparent:!0,opacity:F.shadowsAndSpills.umaContactShadowOpacity,depthWrite:!1}),U=new J(C,z);U.rotation.x=-Math.PI/2,U.position.set(0,-.008,0);const P=new Ke;P.position.set(-1.35,Ki(-1.35,nn),nn),P.add(U),P.add(N);let L="hangout_stone",$="IDLE",V=0,et=1,X=[],it=3.2,gt=4,yt=0,It=0,Z=0,ft=0,Pt=2,Lt=36,St=0,Yt=1,_e=1,Ft=!0,Zt=1,ue=!1,se=0,Je=c,Te=3.8+Math.random()*3.5,ln=0,Ne=!1,bn=0,je=4,cn=0,gn=!1,Ve="browse",G=2.8;const vn=new O,Ie=new O,oe=B=>{Je!==B&&(Je=B,S.map=B,S.emissiveMap=B,S.needsUpdate=!0,m.map=B,m.needsUpdate=!0)},ut=B=>{$!==B&&($=B,V=0)},ae=B=>{const st=Math.max(0,Math.min(1,B));Zt=st;const rt=st<.99;S.transparent!==rt&&(S.transparent=rt,S.needsUpdate=!0),S.opacity=st,g.castShadow=st>.35},$t=()=>s.defaultArtFacesLeft?Ft?-1:1:Ft?1:-1,Gt=(B,st,rt=1)=>{se+=B*rt;const ht=.88,Ht=se%ht/ht,ee=o[st];oe(Ht<.5?ee[0]:ee[1]);const qt=Math.abs(Math.sin(Ht*Math.PI*2)),ce=1+(qt-.35)*.055,We=1-(qt-.35)*.045,Ce=St>0?Math.sin(St*44)*.06:0;return g.scale.set($t()*We,ce+Ce,1),g.position.y=qt*.038,qt},A=(B,st)=>{let rt=!1;const ht=$t();if($==="SNACK"){const qt=o.SNACK;if(cn>0){cn-=B,oe(qt[0]);const ce=Math.sin(Math.max(0,cn)*3.8)*.025;g.scale.set(ht*(1-ce*.5),1+ce,1),g.position.y=0}else{bn+=B;const ce=.42,We=bn/ce;We>=.42&&!gn&&(gn=!0,rt=!0);const Ce=We>=.24&&We<=.72?qt[1]:qt[0];oe(Ce);const Sn=Math.sin(Math.min(1,We)*Math.PI)*.055;g.scale.set(ht*(1+Sn*.7),1-Sn,1),g.position.y=0,bn>=ce&&(bn=0,gn=!1,je-=1,je<=0&&(je=3+Math.floor(Math.random()*2),cn=1.2+Math.random()*.9))}return rt}if($==="PHONE"){const qt=o.PHONE;if(G-=B,G<=0){const ce=Math.random();ce<.5?(Ve="browse",G=2.4+Math.random()*2.2):ce<.82?(Ve="scroll",G=.48+Math.random()*.25):(Ve="chuckle",G=1.3+Math.random()*.7)}if(Ve==="browse"){oe(qt[0]);const ce=Math.sin(st*1.45)*.02;g.scale.set(ht*(1-ce*.5),1+ce,1),g.position.y=0}else if(Ve==="scroll"){oe(qt[1]);const ce=Math.sin(st*8.5)*.018;g.scale.set(ht,1-Math.abs(ce),1),g.position.y=0}else{oe(qt[1]);const ce=Math.sin(st*20)*.024;g.scale.set(ht*(1+ce*.5),1-ce,1),g.position.y=Math.abs(ce)*.35}return!1}if($==="STARTLED"){oe(o.STARTLED[0]);const qt=V<.18?Math.sin(V/.18*Math.PI)*.12:0,ce=V<.45?Math.sin(st*38)*.015:0;return g.scale.set(ht*(.94-qt*.35),1.07+qt,1),g.position.y=qt*.16,g.position.x=ce,!1}g.position.x=0;const Ht=o.IDLE;ln>0?(ln-=B,oe(Ht[1]),ln<=0&&Ne&&(Ne=!1,Te=.14)):(oe(Ht[0]),Te-=B,Te<=0&&(ln=.14+Math.random()*.04,Math.random()<.18?Ne=!0:Te=3.6+Math.random()*4.2));const ee=Math.sin(st*1.55)*.022;return g.scale.set(ht*(1-ee*.55),1+ee,1),g.position.y=0,!1},x=()=>{const B=[];return P.position.z>ar-.15?(Math.abs(P.position.x)>.35&&B.push({x:sn,z:Math.max(P.position.z,ca)}),B.push({x:sn,z:nn})):Math.abs(P.position.z-nn)>.25&&B.push({x:P.position.x,z:nn}),B},W=()=>{let B=et;for(let rt=0;rt<8&&B===et;rt++)B=Math.floor(Math.random()*Ss.length);et=B;const st=Ss[et];X=[{x:st.x,z:st.z}],L="patrol_stone",ut("WALK")},dt=B=>{const st=Math.random();return st<.42?"IDLE":st<.72?B.preferredBehaviors.includes("SNACK")?"SNACK":"PHONE":B.preferredBehaviors.includes("PHONE")?"PHONE":"SNACK"},nt=(B,st=!1)=>{ue=!1,P.visible=!0,ae(1);const rt=B??_e;_e=rt===1?-1:1;const ht=x();ht.push({x:rt*(ga+.5),z:nn}),ht.push({x:rt*Rc,z:nn}),X=ht,L=st?"flee_hide":"exit_side",ut(st?"HIDE":"WALK")},vt=()=>{ue=!1,P.visible=!0,ae(1);const B=Math.random()<.5?-1:1,st=Math.random()<.35,rt=x();rt.push({x:sn,z:nn}),rt.push({x:sn,z:ca}),st?rt.push({x:sn,z:6.4}):rt.push({x:B*Zu,z:ca}),X=rt,L="exit_crosswalk",ut("WALK")},_t=()=>{ue=!1,P.visible=!0,ae(1),Z=0,L="door_waiting_open",It=0,X=[],Ft=!0,ut("WALK"),P.position.set(sn,Ki(sn,Po),Po),oe(o.WALK[0])},j=()=>{ue=!1,(!P.visible||P.position.z<-2.45||Zt<.5)&&P.position.set(-2.15,Ki(-2.15,nn),nn),P.visible=!0,ae(1),It=0;const B=x();B.push({x:sn,z:nn}),B.push({x:sn,z:Yu}),X=B,L="enter_store_approach",ut("WALK")},tt=()=>{ue=!1,Z=0,ft=pn.timings.startledCooldownAfterSecretSec,St=0,Lt=65+Math.random()*30,Yt=Math.random()<.5?-1:1,Ft=Yt>0,P.visible=!0,ae(1),P.position.set(sn,Ki(sn,Po),Po),X=[],It=0,L="secret_wait_open",ut("SECRET_SHOPPING"),oe(o.SECRET_SHOPPING[0])},xt=()=>{if(Z=0,ft=pn.timings.startledCooldownAfterReentrySec,gt=3+Math.floor(Math.random()*2),Lt<=0&&Math.random()<.14){tt();return}const B=Math.random();if(B<.34){_t();return}if(P.visible=!0,ae(.05),ut("WALK"),B<.68){const st=Math.random()<.5?-1:1;P.position.set(st*(Rc-.6),Ki(st*9.5,nn),nn),Ft=st<0;const rt=st<0?Ss[1]:Ss[4];X=[{x:st*(ga-.6),z:nn},{x:rt.x,z:rt.z}],L="enter_side"}else{const st=Math.random()<.5?-1:1;P.position.set(st*(Zu-.6),Ki(st*8.5,ca),ca),Ft=st<0,X=[{x:sn,z:ca},{x:sn,z:nn},{x:Ss[2].x,z:Ss[2].z}],L="enter_crosswalk"}},Nt=B=>{Ft=B>=P.position.x,Pt=pn.timings.startledDurationMinSec+Math.random()*pn.timings.startledDurationRandomSec,L="startled",ut("STARTLED"),X=[]},I=(B,st)=>{if(X.length===0)return{moved:!1,finished:!0};const rt=X[0],ht=rt.x-P.position.x,Ht=rt.z-P.position.z,ee=Math.hypot(ht,Ht);if(ee<=.045)return P.position.x=rt.x,P.position.z=rt.z,X.shift(),{moved:X.length>0,finished:X.length===0};Math.abs(ht)>.06&&(Ft=ht>0);const qt=Math.min(ee,st*B);return P.position.x+=ht/ee*qt,P.position.z+=Ht/ee*qt,{moved:!0,finished:!1}};return{def:s,root:P,mesh:g,outlineExcluded:[g,y,U,v],getState:()=>$,getStateElapsed:()=>V,getAlpha:()=>Zt,getWorldPosition:(B=Ie)=>B.copy(P.position),getTargetScreenBounds:(B,st)=>{if(!P.visible||Zt<=.22||st.width<=0||st.height<=0)return{left:0,top:0,right:0,bottom:0,width:0,height:0,centerX:st.left+st.width*.5,centerY:st.top+st.height*.5,normX:-1,normY:-1,visible:!1,alpha:0};P.updateMatrixWorld(!0),g.updateMatrixWorld(!0);const rt=u*.43,ht=f*.94,Ht=f*.04,ee=[new O(-rt,Ht,0),new O(rt,Ht,0),new O(-rt,ht,0),new O(rt,ht,0)];let qt=1/0,ce=-1/0,We=1/0,Ce=-1/0,Sn=!1;for(const Kn of ee){Kn.applyMatrix4(g.matrixWorld),Kn.project(B),Kn.z>=-1&&Kn.z<=1&&(Sn=!0);const Jt=Kn.x*.5+.5,ve=-Kn.y*.5+.5;Jt<qt&&(qt=Jt),Jt>ce&&(ce=Jt),ve<We&&(We=ve),ve>Ce&&(Ce=ve)}const Ge=st.left+qt*st.width,Re=st.left+ce*st.width,Zn=st.top+We*st.height,ri=st.top+Ce*st.height,oi=Math.max(0,Re-Ge),Fn=Math.max(0,ri-Zn),gi=(qt+ce)*.5,vi=(We+Ce)*.5,qe=Sn&&ce>.01&&qt<.99&&Ce>.01&&We<.99&&oi>2&&Fn>2;return{left:Ge,top:Zn,right:Re,bottom:ri,width:oi,height:Fn,centerX:(Ge+Re)*.5,centerY:(Zn+ri)*.5,normX:gi,normY:vi,visible:qe,alpha:qe?Zt:0}},getOcclusionRatio:B=>{if(!P.visible||Zt<=.25)return 0;const st=P.position.x,rt=P.position.z;return rt<Vo-.15&&rt>-2.4&&st>1.55&&st<5.15?.28:rt<-2.65&&Math.abs(st)<1.35?.22:0},notifyShutterFired:B=>{const st=pn.shutter,rt=pn.thresholds;if(ue||!P.visible||Zt<=st.minVisibleAlpha||!B.umaOnScreen||L==="flee_hide"||L==="offscreen_wait"||L==="enter_store_inside")return!1;if($==="SECRET_SHOPPING")return St=st.secretFlinchSec,!1;const ht=B.cameraId==="DRONE",Ht=ht&&B.zoom>=st.droneCloseUpMinZoom&&B.screenDistFromCenter<st.droneCloseUpMaxScreenDist;let ee=st.deltaCam01;if(B.cameraId==="CAM_02_CORNER"?ee=st.deltaCam02:ht&&(ee=Ht?st.deltaDroneCloseUp:st.deltaDroneNormal),Z=Math.min(rt.flee,Z+ee),L==="startled")return Z>=rt.flee&&nt(P.position.x>=0?1:-1,!0),!1;const qt=L==="patrol_stone"||L==="hangout_stone",ce=Z>=rt.startled||st.closeUpInstantStartle;return qt&&ft<=0&&ce?(Z=Math.max(Z,rt.startledFloor),Nt(B.cameraWorldPos.x),!0):!1},triggerSecretShoppingNow:tt,startDoorEmergenceTest:_t,startStoreEntryTest:j,startSideExitTest:()=>nt(void 0,!1),startCrosswalkExitTest:()=>vt(),setDebugOverride:(B,st,rt)=>{ue=!0,P.visible=!0,ae(1),P.position.set(B,Ki(B,st),st),L="hangout_stone",ut(rt),it=9999},update:(B,st,rt,ht,Ht,ee)=>{V+=B,ft=Math.max(0,ft-B),Lt=Math.max(0,Lt-B),St=Math.max(0,St-B);let qt=0,ce=!1,We=!1,Ce=!1,Sn=!1,Ge="PATROL_STONE",Re="patrol";if(!ue&&(L==="patrol_stone"||L==="hangout_stone"||L==="startled")){const Jt=pn.stalking,ve=pn.thresholds,Oe=pn.decay,li=ee.cameraId==="DRONE";if(li&&ee.umaOnScreen&&ee.zoom>=Jt.minZoom&&ee.screenDistFromCenter<Jt.maxScreenDistFromCenter&&Zt>Jt.minVisibleAlpha){const rs=Math.min(Jt.zoomFactorMax,Jt.zoomFactorBase+(ee.zoom-Jt.minZoom)*Jt.zoomFactorSlope),M=Math.max(0,1-ee.screenDistFromCenter/Jt.maxScreenDistFromCenter);Z=Math.min(ve.flee,Z+Jt.baseRisePerSec*rs*(Jt.centerWeightMin+Jt.centerWeightBonus*M)*B),L==="startled"&&V>=pn.timings.startledFleeGraceSec&&Z>=ve.flee?nt(P.position.x>=0?1:-1,!0):L!=="startled"&&ft<=0&&Z>=ve.startled&&(Z=Math.max(Z,ve.startledFloor),Nt(ee.cameraWorldPos.x),We=!0)}else Z=Math.max(0,Z-(li?Oe.dronePerSec:Oe.fixedCamPerSec)*B)}if(L==="offscreen_wait")return P.visible=!1,_.intensity=0,y.visible=!1,v.visible=!1,yt-=B,yt<=0&&xt(),{state:$,stateElapsed:V,alpha:0,alertness:Z,isSearchingRespawn:!0,worldX:P.position.x,worldY:P.position.y,worldZ:P.position.z,requestDoorOpen:!1,playChimeOnOpen:!1,justStartled:!1,munchPeak:!1,debugStateText:"OFFSCREEN",activeRouteMode:"offscreen"};if(L==="enter_store_inside")return It+=B,Ce=It<$u,P.visible=!1,_.intensity=0,y.visible=!1,v.visible=!1,It>=$u+zy&&(Lt<=0&&Math.random()<.28?tt():_t()),{state:$,stateElapsed:V,alpha:0,alertness:Z,isSearchingRespawn:!0,worldX:P.position.x,worldY:P.position.y,worldZ:P.position.z,requestDoorOpen:Ce,playChimeOnOpen:!1,justStartled:!1,munchPeak:!1,debugStateText:"IN_STORE",activeRouteMode:"enter_store"};if(P.visible=!0,L==="startled")Ge="STARTLED",Re="patrol",ae(1),A(B,st),Z>=pn.thresholds.flee&&V>=pn.timings.startledFleeGraceSec&&!ue?nt(P.position.x>=0?1:-1,!0):V>=Pt&&(Z=Math.min(Z,pn.timings.startledCalmResetCap),ft=pn.timings.startledCooldownAfterCalmSec,W());else if(L==="flee_hide"){Ge="HIDE_FLEE",Re="exit_side";const{moved:Jt,finished:ve}=I(B,s.walkSpeed*s.fleeSpeedMultiplier);Jt&&(qt=Gt(B,"HIDE",1.85));const Oe=Math.abs(P.position.x);ae(Oe>7.6?1-(Oe-7.6)/2.2:1),ve&&(ae(0),P.visible=!1,yt=pn.timings.hideRespawnMinSec+Math.random()*pn.timings.hideRespawnRandomSec,L="offscreen_wait")}else if(L==="secret_wait_open")Ce=!0,Sn=!0,Ge="SECRET_SHOPPING",Re="secret_shopping",P.position.x=sn,P.position.z<Do?(P.position.z=Math.min(Do,P.position.z+.65*B),qt=Gt(B,"SECRET_SHOPPING",.9)):oe(o.SECRET_SHOPPING[0]),Ht>=Qi.EMERGE_READY_OPEN_PROGRESS&&(L="secret_emerging");else if(L==="secret_emerging"){Ce=!0,Ge="SECRET_SHOPPING",Re="secret_shopping",P.position.x=sn;const Jt=nn-P.position.z,ve=Math.min(Math.abs(Jt),1.25*B);P.position.z+=Math.sign(Jt)*ve,qt=Gt(B,"SECRET_SHOPPING",1),Math.abs(nn-P.position.z)<=.03&&(P.position.z=nn,X=[{x:Yt*(ga+.5),z:nn},{x:Yt*Rc,z:nn}],It=0,L="secret_crossing")}else if(L==="secret_crossing"){It+=B,Ce=It<Qi.POST_EXIT_CLOSE_DELAY_SEC,Ge="SECRET_SHOPPING",Re="secret_shopping";const{moved:Jt,finished:ve}=I(B,s.walkSpeed*.98);Jt&&(qt=Gt(B,"SECRET_SHOPPING",.98));const Oe=Math.abs(P.position.x);ae(Oe>7.6?1-(Oe-7.6)/2.2:1),ve&&(ae(0),P.visible=!1,yt=3.2+Math.random()*1.4,L="offscreen_wait")}else if(L==="door_waiting_open")Ce=!0,Sn=!0,Ge="DOOR_OPENING",Re="door_enter",P.position.x=sn,P.position.z<Do?(P.position.z=Math.min(Do,P.position.z+.65*B),qt=Gt(B,"WALK",.9)):oe(o.WALK[0]),Ht>=Qi.EMERGE_READY_OPEN_PROGRESS&&(L="door_emerging");else if(L==="door_emerging"){Ce=!0,Ge="EXITING_DOOR",Re="door_enter",P.position.x=sn;const Jt=nn-P.position.z,ve=Math.min(Math.abs(Jt),1.3*B);P.position.z+=Math.sign(Jt)*ve,qt=Gt(B,"WALK",1),Math.abs(nn-P.position.z)<=.03&&(P.position.z=nn,It=0,L="door_pause",ut("IDLE"))}else if(L==="door_pause")It+=B,Ce=It<Qi.POST_EXIT_CLOSE_DELAY_SEC,Ge="PATROL_STONE",Re="door_enter",P.position.x=sn,A(B,st),It>=Qi.POST_EXIT_CLOSE_DELAY_SEC+.25&&(et=2,gt=3+Math.floor(Math.random()*2),W());else if(L==="enter_store_approach"){Ge="ENTERING_STORE",Re="enter_store",ae(1);const{moved:Jt,finished:ve}=I(B,s.walkSpeed*1.04);Jt&&(qt=Gt(B,"WALK",1)),ve&&(P.position.x=sn,P.position.z=Yu,It=0,L="enter_store_beat",ut("IDLE"))}else if(L==="enter_store_beat")Ge="ENTERING_STORE",Re="enter_store",It+=B,A(B,st),It>=ky&&(It=0,L="enter_store_wait_open");else if(L==="enter_store_wait_open")Ce=!0,Ge="ENTERING_STORE",Re="enter_store",P.position.x=sn,A(B,st),Ht>=Qi.EMERGE_READY_OPEN_PROGRESS&&(It=0,L="enter_store_walking",ut("WALK"));else if(L==="enter_store_walking"){Ce=!0,Ge="ENTERING_STORE",Re="enter_store",P.position.x=sn;const Jt=Tc-P.position.z,ve=Math.min(Math.abs(Jt),1.24*B);P.position.z+=Math.sign(Jt)*ve,qt=Gt(B,"WALK",1),P.position.z<-3.95?ae(1-(-3.95-P.position.z)/(-3.95-Tc)):ae(1),P.position.z<=Tc+.03&&(ae(0),P.visible=!1,It=0,L="enter_store_inside")}else if(L==="patrol_stone"){Ge="PATROL_STONE",Re="patrol",ae(1);const{moved:Jt,finished:ve}=I(B,s.walkSpeed);if(Jt&&(qt=Gt(B,"WALK",.96)),ve){const Oe=Ss[et],li=dt(Oe);ut(li),it=Oe.dwellMin+Math.random()*(Oe.dwellMax-Oe.dwellMin),L="hangout_stone"}}else if(L==="hangout_stone"){if(Ge=`HANGOUT_${$}`,Re="patrol",ae(1),ce=A(B,st),!ue&&(it-=B,it<=0))if(gt-=1,gt<=0){const Jt=Math.random();Jt<.34?nt(void 0,!1):Jt<.67?vt():j()}else W()}else if(L==="exit_side"){Ge="EXIT_SIDE",Re="exit_side";const{moved:Jt,finished:ve}=I(B,s.walkSpeed*1.04);Jt&&(qt=Gt(B,"WALK",1));const Oe=Math.abs(P.position.x);ae(Oe>7.6?1-(Oe-7.6)/2.2:1),ve&&(ae(0),P.visible=!1,yt=2.4+Math.random()*1.6,L="offscreen_wait")}else if(L==="exit_crosswalk"){Ge="EXIT_CROSSWALK",Re="exit_crosswalk";const{moved:Jt,finished:ve}=I(B,s.walkSpeed*1.06);Jt&&(qt=Gt(B,"WALK",1));const Oe=Math.max(0,Math.abs(P.position.x)-6.8)/2.2,li=Math.max(0,P.position.z-4.8)/1.4;ae(1-Math.max(Oe,li)),ve&&(ae(0),P.visible=!1,yt=2.4+Math.random()*1.6,L="offscreen_wait")}else if(L==="enter_side"||L==="enter_crosswalk"){Ge=L==="enter_side"?"ENTER_SIDE":"ENTER_CROSSWALK",Re="reenter";const{moved:Jt,finished:ve}=I(B,s.walkSpeed*1.02);Jt&&(qt=Gt(B,"WALK",1));const Oe=Math.max(0,Math.abs(P.position.x)-7.4)/2;ae(1-Oe),ve&&(ae(1),ut("IDLE"),it=3.2+Math.random()*2.5,L="hangout_stone")}const Zn=L==="door_waiting_open"||L==="door_emerging"||L==="secret_wait_open"||L==="secret_emerging"||L==="enter_store_walking";Gy(P.position,t,s.collisionHalfX,s.collisionHalfZ,Zn);const ri=Ki(P.position.x,P.position.z);if(P.position.y+=(ri-P.position.y)*Math.min(1,B*16),$==="PHONE"&&Zt>.25){const Jt=1+Math.sin(st*3.7)*.055+Math.sin(st*8.3+1.2)*.035,ve=Ve==="chuckle"?.34:Ve==="scroll"?.31:.27;y.visible=!0,w.opacity=Math.min(.38,ve*Jt)*Zt,_.position.x=$t()*(-u*.28);const Oe=Ve==="chuckle"?.34:Ve==="scroll"?.28:.22;_.intensity=Oe*Jt*Zt}else y.visible=!1,w.opacity=0,_.intensity=0;$==="STARTLED"&&Zt>.5?(v.visible=!0,E.opacity=Math.min(1,V/.12),v.position.y=f+.2+Math.sin(st*9)*.03):(v.visible=!1,E.opacity=0);const oi=1-qt*.1;U.scale.set(oi,oi,1),z.opacity=(.86-qt*.16)*Zt;const Fn=rt.position.x-P.position.x,gi=rt.position.z-P.position.z,vi=Math.hypot(Fn,gi);let qe;vi>.05?qe=Math.atan2(Fn,gi):(rt.getWorldDirection(vn),qe=Math.atan2(-vn.x,-vn.z)),N.rotation.y=qe;const Kn=er.clamp((rt.position.y-.55)/3.4,.14,1);return N.rotation.x=-er.degToRad(ht*Kn),{state:$,stateElapsed:V,alpha:Zt,alertness:Z,isSearchingRespawn:!1,worldX:P.position.x,worldY:P.position.y,worldZ:P.position.z,requestDoorOpen:Ce,playChimeOnOpen:Sn,justStartled:We,munchPeak:ce,debugStateText:Ge,activeRouteMode:Re}},dispose:()=>{p.dispose(),S.dispose(),m.dispose(),C.dispose(),z.dispose(),T.dispose(),b.dispose(),w.dispose(),R.dispose(),E.dispose();for(const B of r.values())B.dispose();l[0].dispose(),l[1].dispose()}}}const qy={id:"tsuchinoko",codeName:"UMA-001",spriteHeight:.86,collisionHalfX:.44,collisionHalfZ:.34,walkSpeed:1.05,fleeSpeedMultiplier:2.35,defaultArtFacesLeft:!0,sprites:{IDLE:{frame1:"./assets/uma_tsuchinoko_idle.png",frame2:"./assets/uma_tsuchinoko_idle_2.png"},WALK:{frame1:"./assets/uma_tsuchinoko_walk.png",frame2:"./assets/uma_tsuchinoko_walk_2.png"},SNACK:{frame1:"./assets/uma_tsuchinoko_snack.png",frame2:"./assets/uma_tsuchinoko_snack_2.png"},PHONE:{frame1:"./assets/uma_tsuchinoko_phone.png",frame2:"./assets/uma_tsuchinoko_phone_2.png"},STARTLED:{frame1:"./assets/uma_tsuchinoko_startled.png"},HIDE:{frame1:"./assets/uma_tsuchinoko_walk.png",frame2:"./assets/uma_tsuchinoko_walk_2.png"},SECRET_SHOPPING:{frame1:"./assets/uma_tsuchinoko_bag_walk.png",frame2:"./assets/uma_tsuchinoko_bag_walk_2.png"}}},Yy={resolution:"hd2d-native",outlineEnabled:F.postProcess.enableOutline,ditherEnabled:!0,atmosphereEnabled:!0,bloomEnabled:F.postProcess.enableBloom,dofEnabled:F.postProcess.enableDof,reducedMotion:F.ambientMotion.reducedMotionDefault,doorOpen:!1,cameraMicroPanEnabled:!0,umaTiltDeg:22,projection:"perspective"},Ya=new O(4.85,5.45,12.25),$a=new O(-.05,1.05,-.25),Ac=new O(5.35,3.85,6.85),Cc=new O(1.55,1.02,-1.65),Za=8.75;class $y{stageContainer;debugMountParent;renderer;scene;perspCamera;orthoCamera;pipeline;konbini;uma;droneRig;outlineExcluded=[];debugOverlay=null;debugSettings={...Yy};debugOverrideResolution=!1;cameraFilterIntensity=F.postProcess.cameraFilter.defaultIntensity;elapsed=0;fpsAccum=0;fpsFrames=0;latestAspect=16/9;curCamPos=Ya.clone();curLookAt=$a.clone();curFov=34;curRollRad=0;smoothMicroPanX=0;smoothMicroPanY=0;activeCameraRef;lastCameraId="CAM_01_WIDE";latestEffectiveZoom=1;latestDroneMotor=0;latestDroneDolly=0;latestDroneSignalBars=4;latestDroneBatteryPct=96;pointerNormX=0;pointerNormY=0;pointerActive=!1;lastPointerMoveElapsed=-10;smoothBreathWeight=0;osPrefersReducedMotion=!1;userOverrodeReducedMotion=!1;tmpDesiredPos=new O;tmpDesiredLook=new O;tmpViewDir=new O;cleanupPointerListeners=[];latestUmaResult=null;latestDoorOpenRatio=0;constructor(t,e){this.stageContainer=t,this.debugMountParent=e}async init(){this.renderer=new oy({antialias:!1,powerPreference:"high-performance",preserveDrawingBuffer:!0}),this.renderer.outputColorSpace=Cn,this.renderer.toneMapping=wi,this.renderer.shadowMap.enabled=!0,this.renderer.shadowMap.type=tf,this.renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,F.postProcess.maxDpr)),this.stageContainer.innerHTML="",this.stageContainer.appendChild(this.renderer.domElement),this.scene=new Tf,this.konbini=Ny(this.scene),this.uma=await Xy(qy,this.konbini.obstacles),this.scene.add(this.uma.root),this.droneRig=new ly(this.stageContainer),this.outlineExcluded=[...this.uma.outlineExcluded,...this.konbini.outlineExcluded];const t=Math.max(1,this.stageContainer.clientWidth||window.innerWidth),e=Math.max(1,this.stageContainer.clientHeight||window.innerHeight);this.latestAspect=t/e,this.perspCamera=new Yn(34,this.latestAspect,.8,60),this.perspCamera.position.copy(Ya),this.perspCamera.lookAt($a),this.orthoCamera=new nl(-Za*this.latestAspect/2,Za*this.latestAspect/2,Za/2,-Za/2,.5,62),this.syncOrthoToPerspective(),this.activeCameraRef=this.perspCamera;const n=new URLSearchParams(window.location.search);n.get("debugBloom")==="0"?this.debugSettings.bloomEnabled=!1:n.get("debugBloom")==="1"&&(this.debugSettings.bloomEnabled=!0),n.get("debugDof")==="0"?this.debugSettings.dofEnabled=!1:n.get("debugDof")==="1"&&(this.debugSettings.dofEnabled=!0),this.pipeline=new Fy(this.renderer,{resolution:this.debugSettings.resolution,outlineEnabled:this.debugSettings.outlineEnabled,ditherEnabled:this.debugSettings.ditherEnabled,atmosphereEnabled:this.debugSettings.atmosphereEnabled,bloomEnabled:this.debugSettings.bloomEnabled,dofEnabled:this.debugSettings.dofEnabled}),this.pipeline.setCameraFilterIntensity(this.cameraFilterIntensity),this.resize(t,e);const i=o=>{this.pointerNormX=o.clientX/Math.max(1,window.innerWidth)*2-1,this.pointerNormY=o.clientY/Math.max(1,window.innerHeight)*2-1,this.pointerActive=!0,this.lastPointerMoveElapsed=this.elapsed},a=()=>{this.pointerActive=!1};if(window.addEventListener("pointermove",i,{passive:!0}),window.addEventListener("pointerleave",a,{passive:!0}),this.cleanupPointerListeners.push(()=>{window.removeEventListener("pointermove",i),window.removeEventListener("pointerleave",a)}),typeof window.matchMedia=="function"){const o=window.matchMedia("(prefers-reduced-motion: reduce)");this.osPrefersReducedMotion=o.matches,this.osPrefersReducedMotion&&(this.debugSettings.reducedMotion=!0);const c=h=>{this.osPrefersReducedMotion=h.matches,this.userOverrodeReducedMotion||(this.debugSettings.reducedMotion=h.matches,this.debugOverlay?.syncFromSettings(this.debugSettings))};typeof o.addEventListener=="function"&&(o.addEventListener("change",c),this.cleanupPointerListeners.push(()=>{o.removeEventListener("change",c)}))}n.get("reducedMotion")==="1"?(this.debugSettings.reducedMotion=!0,this.userOverrodeReducedMotion=!0):n.get("reducedMotion")==="0"&&(this.debugSettings.reducedMotion=!1,this.userOverrodeReducedMotion=!0);const r=n.get("debug")==="1";this.debugOverlay=cy(this.debugMountParent,this.debugSettings,{onChange:o=>{o.resolution!==this.debugSettings.resolution&&(this.debugOverrideResolution=!0),o.reducedMotion!==this.debugSettings.reducedMotion&&(this.userOverrodeReducedMotion=!0),this.debugSettings={...o},this.pipeline.setResolution(o.resolution),this.pipeline.setOutlineEnabled(o.outlineEnabled),this.pipeline.setDitherEnabled(o.ditherEnabled),this.pipeline.setAtmosphereEnabled(o.atmosphereEnabled),this.pipeline.setBloomEnabled(o.bloomEnabled),this.pipeline.setDofEnabled(o.dofEnabled)},onTriggerDoorTest:()=>this.uma.startDoorEmergenceTest(),onTriggerStoreEntry:()=>this.uma.startStoreEntryTest(),onTriggerSideExit:()=>this.uma.startSideExitTest(),onTriggerCrosswalkExit:()=>this.uma.startCrosswalkExitTest(),onTriggerSecretShopping:()=>this.uma.triggerSecretShoppingNow()},r);const l=n.get("debugUma");if(l){const[o,c,h]=l.split(","),d=Number(o),f=Number(c);Number.isFinite(d)&&Number.isFinite(f)&&h&&this.uma.setDebugOverride(d,f,h)}}toggleDebugOverlay(){return this.debugOverlay?.toggleVisible()??!1}setModalOpen(t){this.droneRig?.setModalOpen(t)}resetDroneCamera(){this.droneRig?.reset()}wasRecentDroneDrag(){return this.droneRig?.wasRecentDrag()??!1}resize(t,e){const n=Math.max(1,Math.round(t)),i=Math.max(1,Math.round(e));this.latestAspect=n/i;const a=Math.min(window.devicePixelRatio||1,F.postProcess.maxDpr);this.renderer.setPixelRatio(a),this.renderer.setSize(n,i,!1),this.pipeline.setDisplaySize(n,i,a),this.perspCamera.aspect=this.latestAspect,this.perspCamera.updateProjectionMatrix(),this.updateOrthoFrustum(1)}applyGraphicsSettings(t,e){this.cameraFilterIntensity=e,this.pipeline&&(this.pipeline.setCameraFilterIntensity(e),this.debugOverrideResolution||(t==="low"?(this.debugSettings.resolution="640x360",this.debugSettings.atmosphereEnabled=!1):t==="standard"?(this.debugSettings.resolution="960x540",this.debugSettings.atmosphereEnabled=!0):(this.debugSettings.resolution="hd2d-native",this.debugSettings.atmosphereEnabled=!0),this.pipeline.setResolution(this.debugSettings.resolution),this.pipeline.setAtmosphereEnabled(this.debugSettings.atmosphereEnabled),this.debugOverlay?.syncFromSettings(this.debugSettings)))}getUmaVirtualHintPos(){const t=this.uma.getWorldPosition(),e=ua*.5+t.x/6.2*(ua*.42),n=fa*.56+(t.z+1.2)/4*(fa*.28);return{x:Math.max(32,Math.min(ua-32,e)),y:Math.max(32,Math.min(fa-32,n))}}getTargetScreenBounds(){const t=this.renderer.domElement.getBoundingClientRect();return this.uma.getTargetScreenBounds(this.activeCameraRef,t)}getTargetOcclusionRatio(){return this.uma.getOcclusionRatio(this.activeCameraRef)}getUmaState(){return this.uma.getState()}getUmaStateElapsed(){return this.uma.getStateElapsed()}getUmaAlpha(){return this.uma.getAlpha()}getDoorOpenRatio(){return this.latestDoorOpenRatio}triggerSecretShoppingNow(){this.uma.triggerSecretShoppingNow()}notifyShutterFired(t,e,n){t==="DRONE"&&(this.droneRig.notifyShutterCapture(),this.latestDroneBatteryPct=this.droneRig.getBatteryPct());const i=this.getTargetScreenBounds();return this.uma.notifyShutterFired({cameraId:t,zoom:e,umaOnScreen:n&&i.visible,screenDistFromCenter:Math.hypot(i.normX-.5,i.normY-.52),cameraWorldPos:this.activeCameraRef.position})}captureFrameDataUrl(){return this.pipeline.render(this.scene,this.activeCameraRef,this.outlineExcluded),this.renderer.domElement.toDataURL("image/png")}update(t,e,n,i){const a=F.ambientMotion.maxDeltaSec,r=Math.min(a,Math.max(0,t)),l=Math.min(a,Math.max(0,e)),o=this.debugSettings.reducedMotion;this.elapsed+=l,this.update3DCamera(r,l,n,i,o);const c=this.getTargetScreenBounds(),h={cameraId:n,zoom:this.latestEffectiveZoom,umaOnScreen:c.visible,screenDistFromCenter:Math.hypot(c.normX-.5,c.normY-.52),cameraWorldPos:this.activeCameraRef.position},d=this.uma.update(l,this.elapsed,this.activeCameraRef,this.debugSettings.umaTiltDeg,this.konbini.getDoorOpenRatio(),h);this.latestUmaResult=d;const f=this.debugSettings.doorOpen||d.requestDoorOpen,u=this.konbini.update(l,this.elapsed,f,this.debugSettings.atmosphereEnabled,o);this.latestDoorOpenRatio=u.doorOpenRatio,this.pipeline.render(this.scene,this.activeCameraRef,this.outlineExcluded);const p=this.getTargetScreenBounds();if(this.debugOverlay&&(this.debugOverlay.setDoorOpenDisplay(f||u.doorOpenRatio>.08),this.debugOverlay.setActiveRouteMode(d.activeRouteMode==="door_enter"||d.activeRouteMode==="enter_store"||d.activeRouteMode==="exit_side"||d.activeRouteMode==="exit_crosswalk"||d.activeRouteMode==="secret_shopping"?d.activeRouteMode:"none"),this.fpsAccum+=Math.max(1e-4,t),this.fpsFrames+=1,this.fpsAccum>=.35)){const{w:S,h:m}=this.pipeline.getCurrentRenderSize(),g=this.activeCameraRef.position,b=n==="DRONE"?`(${g.x.toFixed(2)}, ${g.y.toFixed(2)}, ${g.z.toFixed(2)})`:void 0;this.debugOverlay.updateTelemetry(this.fpsFrames/this.fpsAccum,d.debugStateText,S,m,this.pipeline.getLastFrameDrawCalls(),b),this.fpsAccum=0,this.fpsFrames=0}return{uma:d,doorJustOpened:u.doorJustOpened,doorJustClosed:u.doorJustClosed,doorOpenRatio:u.doorOpenRatio,playChimeOnOpen:d.playChimeOnOpen,bounds:p,effectiveZoom:this.latestEffectiveZoom,droneMotorActivity:this.latestDroneMotor,droneDollyActivity:this.latestDroneDolly,droneSignalBars:this.latestDroneSignalBars,droneBatteryPct:this.latestDroneBatteryPct}}update3DCamera(t,e,n,i,a){n!==this.lastCameraId&&(this.lastCameraId=n,this.droneRig.setActive(n==="DRONE",n==="DRONE"?this.uma.getWorldPosition():void 0));let r=0,l=0;if(n==="CAM_01_WIDE"&&this.debugSettings.cameraMicroPanEnabled&&!a){const T=Math.sin(this.elapsed*.32)*.55,C=Math.sin(this.elapsed*.2+.7)*.1,z=this.pointerActive?this.pointerNormX*.42:0,U=this.pointerActive?-this.pointerNormY*.14:0;r=T+z,l=C+U}const o=1-Math.exp(-t*4);this.smoothMicroPanX+=(r-this.smoothMicroPanX)*o,this.smoothMicroPanY+=(l-this.smoothMicroPanY)*o;const c=F.ambientMotion.cameraBreathing,h=this.elapsed-this.lastPointerMoveElapsed<1.25,d=this.latestDoorOpenRatio>.02&&this.latestDoorOpenRatio<.98,f=e<=1e-4||Math.abs(i.shakeX)+Math.abs(i.shakeY)>.01,u=i.zoom>c.zoomCutoff,S=!a&&n!=="DRONE"&&!h&&!d&&!f&&!u?1:0;this.smoothBreathWeight+=(S-this.smoothBreathWeight)*(1-Math.exp(-t*3.5));const g=Math.sin(this.elapsed*c.speed)*c.ampY*this.smoothBreathWeight,b=Math.sin(this.elapsed*c.speed+.45)*c.ampLookY*this.smoothBreathWeight,w=this.tmpDesiredPos,y=this.tmpDesiredLook;let R=34,E=0;if(n==="CAM_01_WIDE")w.set(Ya.x+this.smoothMicroPanX*.72,Ya.y+this.smoothMicroPanY*.22+g,Ya.z),y.set($a.x+this.smoothMicroPanX*.8,$a.y+this.smoothMicroPanY*.35+b,$a.z),R=34/Math.max(.85,i.zoom),this.latestEffectiveZoom=i.zoom,this.latestDroneMotor=0,this.latestDroneDolly=0,this.latestDroneSignalBars=4,this.latestDroneBatteryPct=this.droneRig.updateDockedBattery(t);else if(n==="CAM_02_CORNER"){w.set(Ac.x,Ac.y+g*.75,Ac.z),y.set(Cc.x,Cc.y+b*.75,Cc.z);const T=Math.max(.75,i.zoom/1.66);R=Math.max(16,Math.min(36,30/T)),this.latestEffectiveZoom=i.zoom,this.latestDroneMotor=0,this.latestDroneDolly=0,this.latestDroneSignalBars=4,this.latestDroneBatteryPct=this.droneRig.updateDockedBattery(t)}else{const T=this.droneRig.update(t,this.elapsed);w.copy(T.position),y.copy(T.lookAt),R=T.fov,E=T.rollRad,this.latestEffectiveZoom=T.effectiveZoom,this.latestDroneMotor=T.motorActivity,this.latestDroneDolly=T.dollyActivity,this.latestDroneSignalBars=T.signalBars,this.latestDroneBatteryPct=T.batteryPct}const v=1-Math.exp(-t*(n==="DRONE"?14.5:9.5));this.curCamPos.lerp(w,v),this.curLookAt.lerp(y,v),this.curFov+=(R-this.curFov)*v,this.curRollRad+=(E-this.curRollRad)*(1-Math.exp(-t*11));const _=i.shakeX*.028,N=-i.shakeY*.024;this.perspCamera.fov=this.curFov,this.perspCamera.position.copy(this.curCamPos),this.perspCamera.lookAt(this.curLookAt.x+_,this.curLookAt.y+N,this.curLookAt.z),Math.abs(this.curRollRad)>2e-4&&this.perspCamera.rotateZ(this.curRollRad),this.perspCamera.updateProjectionMatrix(),this.perspCamera.updateMatrixWorld(!0),this.debugSettings.projection==="orthographic"?(this.updateOrthoFrustum(Math.max(.85,34/this.curFov)),this.syncOrthoToPerspective(_,N),this.activeCameraRef=this.orthoCamera):this.activeCameraRef=this.perspCamera}updateOrthoFrustum(t){const e=Za/Math.max(.6,t),n=e*this.latestAspect;this.orthoCamera.left=-n*.5,this.orthoCamera.right=n*.5,this.orthoCamera.top=e*.5,this.orthoCamera.bottom=-e*.5,this.orthoCamera.updateProjectionMatrix()}syncOrthoToPerspective(t=0,e=0){this.tmpViewDir.copy(this.curCamPos).sub(this.curLookAt).normalize(),this.orthoCamera.position.copy(this.curLookAt).addScaledVector(this.tmpViewDir,19),this.orthoCamera.lookAt(this.curLookAt.x+t,this.curLookAt.y+e,this.curLookAt.z),this.orthoCamera.updateMatrixWorld(!0)}getLatestUmaResult(){return this.latestUmaResult}destroy(){for(const t of this.cleanupPointerListeners)t();this.cleanupPointerListeners=[],this.droneRig?.dispose(),this.debugOverlay?.dispose(),this.debugOverlay=null,this.uma?.dispose(),this.konbini?.dispose(),this.pipeline?.dispose(),this.renderer?.dispose(),this.renderer?.domElement.parentElement&&this.renderer.domElement.parentElement.removeChild(this.renderer.domElement)}}class Zy{backdrop;umaConfig;callbacks;activeTab="encyclopedia";isOpen=!1;latestSave=null;copyToastEl;copyToastTimer=null;constructor(t,e){this.umaConfig=t,this.callbacks=e,this.backdrop=document.createElement("div"),this.backdrop.className="modal-backdrop",this.backdrop.addEventListener("click",n=>{n.target===this.backdrop&&this.callbacks.onClose()}),document.body.appendChild(this.backdrop),this.copyToastEl=document.createElement("div"),this.copyToastEl.className="clipboard-toast",this.copyToastEl.setAttribute("role","status"),this.copyToastEl.setAttribute("aria-live","polite"),document.body.appendChild(this.copyToastEl)}open(t,e){this.latestSave=t,e&&(this.activeTab=e),this.isOpen=!0,this.render(),this.backdrop.classList.add("open")}close(){this.isOpen=!1,this.backdrop.classList.remove("open")}getIsOpen(){return this.isOpen}render(){if(!this.latestSave)return;const t=this.latestSave,e=this.umaConfig.behaviorOrder.filter(l=>!!t.discoveredBehaviors[l]).length,n=this.umaConfig.behaviorOrder.length,i=this.umaConfig.secretBehaviorOrder.filter(l=>!!t.discoveredBehaviors[l]).length,a=i>0?` + EX ${i}`:"";this.backdrop.innerHTML=`
      <div class="modal-panel" role="dialog" aria-modal="true" aria-label="観察日誌">
        <div class="modal-header">
          <h2 class="modal-title">
            観察日誌 ARCHIVE
            <code>${this.umaConfig.codeName} :: ${this.umaConfig.name}</code>
          </h2>
          <button class="modal-close-btn" id="archive-close-btn" title="閉じる (ESC)">✕</button>
        </div>

        <div class="modal-tabs">
          <button class="tab-btn ${this.activeTab==="encyclopedia"?"active":""}" data-tab="encyclopedia">
            行動図鑑 (${e}/${n}${a})
          </button>
          <button class="tab-btn ${this.activeTab==="photos"?"active":""}" data-tab="photos">
            証拠写真 (${t.photos.length})
          </button>
        </div>

        <div class="modal-body" id="archive-modal-body">
          ${this.activeTab==="encyclopedia"?this.renderEncyclopedia(t):this.renderPhotos(t)}
        </div>
      </div>
    `,this.backdrop.querySelector("#archive-close-btn").addEventListener("click",()=>{this.callbacks.onUiClick(),this.callbacks.onClose()}),this.backdrop.querySelectorAll("[data-tab]").forEach(l=>{l.addEventListener("click",()=>{this.callbacks.onUiClick(),this.activeTab=l.dataset.tab,this.render()})});const r=this.backdrop.querySelector("#archive-open-report-btn");r&&this.callbacks.onOpenCompletionReport&&r.addEventListener("click",()=>{this.callbacks.onUiClick(),this.callbacks.onOpenCompletionReport?.()}),this.activeTab==="photos"&&(this.backdrop.querySelectorAll("[data-export-id]").forEach(l=>{l.addEventListener("click",async()=>{const o=l.dataset.exportId,c=t.photos.find(d=>d.id===o);if(!c)return;this.callbacks.onUiClick(),l.disabled=!0;const h=l.textContent;l.textContent="PNG書き出し中...";try{await this.callbacks.onExportPng(c),l.textContent="PNG保存完了 ✓"}catch{l.textContent="書き出し失敗"}window.setTimeout(()=>{l.disabled=!1,l.textContent=h},1400)})}),this.backdrop.querySelectorAll("[data-copy-id]").forEach(l=>{l.addEventListener("click",async()=>{const o=l.dataset.copyId,c=t.photos.find(d=>d.id===o);if(!c||!this.callbacks.onCopyShareText)return;if(this.callbacks.onUiClick(),await this.callbacks.onCopyShareText(c)){this.showCopyToast("コピーしました（画像を添付してXに投稿できます）");const d=l.textContent;l.textContent="コピー済み ✓",window.setTimeout(()=>{l.textContent=d},1400)}else this.showCopyToast("コピーに失敗しました（ブラウザ権限を確認してください）")})})),this.callbacks.onUiHover&&this.backdrop.querySelectorAll("button").forEach(l=>{l.addEventListener("mouseenter",()=>this.callbacks.onUiHover?.())})}renderEncyclopedia(t){const e=this.umaConfig.behaviorOrder.map(r=>{const l=this.umaConfig.behaviors[r],o=t.discoveredBehaviors[r],c=!!o;return`
          <article class="behavior-card ${c?"discovered":"undiscovered"}">
            <div class="behavior-card-top">
              <span class="behavior-name">${c?l.label:"？？？ (未観測)"}</span>
              <span class="rarity-chip rarity-${l.rarity}">${l.rarity}</span>
            </div>
            <p class="behavior-note">
              ${c?l.encyclopediaNote:`ヒント: ${l.hint}`}
            </p>
            <div class="behavior-meta">
              <span>STATE: ${l.shortTag}</span>
              <span>
                ${c&&o?`撮影 ${o.count}回${o.bestRank?` ・ 最高 ${o.bestRank}`:""}`:"未記録"}
              </span>
            </div>
          </article>
        `}).join(""),n=this.umaConfig.behaviorOrder.filter(r=>!!t.discoveredBehaviors[r]).length,i=!!t.stage01Completed||n>=this.umaConfig.behaviorOrder.length,a=this.umaConfig.secretBehaviorOrder.map(r=>{const l=this.umaConfig.behaviors[r],o=t.discoveredBehaviors[r],c=!!o,h=t.photos.find(f=>f.state===r),d=o?.bestPhotoDataUrl??h?.imageDataUrl??"";return`
          <article class="ex-secret-card ${c?"discovered":"undiscovered"}">
            ${c&&d?`<div class="ex-secret-thumb-wrap">
                    <img class="ex-secret-thumb" src="${d}" alt="${l.label}" />
                    ${o?.bestRank?`<span class="rank-badge rank-${o.bestRank} ex-secret-rank">${o.bestRank}</span>`:""}
                  </div>`:`<div class="ex-secret-thumb-wrap ex-secret-locked-thumb">
                    <span>EX // CLASSIFIED</span>
                  </div>`}
            <div class="ex-secret-content">
              <div class="behavior-card-top">
                <span class="behavior-name">${c?l.label:"???（深夜の珍事）"}</span>
                <span class="rarity-chip rarity-SECRET">EX / SECRET</span>
              </div>
              <p class="behavior-note">
                ${c?l.encyclopediaNote:`ヒント: ${l.hint}`}
              </p>
              <div class="behavior-meta">
                <span>FILE: EX-01 :: ${c?l.shortTag:"UNCONFIRMED"}</span>
                <span>
                  ${c&&o?`撮影 ${o.count}回${o.bestRank?` ・ 最高 ${o.bestRank}`:""}${typeof o.bestScore=="number"?` (${o.bestScore}pt)`:""}`:"未記録（通常6/6コンプとは別枠）"}
                </span>
              </div>
            </div>
          </article>
        `}).join("");return`
      <section class="uma-profile-card">
        <div class="uma-profile-head">
          <span class="uma-profile-name">${this.umaConfig.name}（${this.umaConfig.englishName}）</span>
          <span class="uma-profile-code">${this.umaConfig.classification}</span>
        </div>
        <p class="uma-profile-summary">${this.umaConfig.summary}</p>
        ${i?`<div class="uma-profile-complete-bar">
                <span class="verified-inline-pill">VERIFIED :: 6/6 COMPLETE</span>
                <button class="hud-btn report-reopen-btn" id="archive-open-report-btn">
                  観測完了報告書を見る
                </button>
              </div>`:""}
      </section>
      <section class="behavior-grid">${e}</section>
      <section class="ex-secret-section">
        <div class="ex-secret-heading">EX / SECRET RECORD // 特別観測枠</div>
        ${a}
      </section>
    `}renderPhotos(t){return t.photos.length===0?`
        <div class="empty-state">
          まだ証拠写真が撮影されていません。<br />
          ツチノコをフレームに捉えて <strong>SHUTTER (SPACE)</strong> で撮影してください。
        </div>
      `:`<section class="photo-grid">${t.photos.map(n=>{const i=(n.score.bonuses??[]).slice(0,2),a=i.length>0?`<div class="photo-card-bonuses">${i.map(r=>`<span class="bonus-chip${r.id==="SECRET"?" bonus-secret":""}">+${r.label}</span>`).join("")}</div>`:"";return`
        <article class="photo-card">
          <img src="${n.imageDataUrl}" alt="${n.stateLabel}" loading="lazy" />
          <div class="photo-card-body">
            <div class="photo-card-row">
              <span class="photo-card-state">${n.stateLabel}</span>
              <span class="rank-badge rank-${n.score.rank}">${n.score.rank}</span>
            </div>
            ${a}
            <div class="photo-card-meta">
              ${n.score.totalScore}pt (${n.score.label}) ・ ${n.cameraLabel}
            </div>
            <div class="photo-card-meta">${Ju(n.timestamp)}</div>
            <div class="photo-card-actions">
              <button class="hud-btn export-png-btn" data-export-id="${n.id}">
                PNG保存
              </button>
              <button class="hud-btn copy-report-btn" data-copy-id="${n.id}">
                報告文をコピー
              </button>
            </div>
          </div>
        </article>
      `}).join("")}</section>`}showCopyToast(t){this.copyToastEl.textContent=t,this.copyToastEl.classList.add("visible"),this.copyToastTimer!==null&&window.clearTimeout(this.copyToastTimer),this.copyToastTimer=window.setTimeout(()=>{this.copyToastEl.classList.remove("visible"),this.copyToastTimer=null},3e3)}destroy(){this.copyToastTimer!==null&&window.clearTimeout(this.copyToastTimer),this.copyToastEl.remove(),this.backdrop.remove()}}const Lo={C:1,B:2,A:3,S:4};class Ky{backdrop;umaConfig;callbacks;isOpen=!1;latestSave=null;constructor(t,e){this.umaConfig=t,this.callbacks=e,this.backdrop=document.createElement("div"),this.backdrop.className="modal-backdrop",this.backdrop.addEventListener("click",n=>{n.target===this.backdrop&&(this.callbacks.onUiClick(),this.callbacks.onContinue())}),document.body.appendChild(this.backdrop)}open(t){this.latestSave=t,this.isOpen=!0,this.render(),this.backdrop.classList.add("open")}close(){this.isOpen=!1,this.backdrop.classList.remove("open")}getIsOpen(){return this.isOpen}render(){if(!this.latestSave)return;const t=this.latestSave,e=this.computeSummary(t),n=this.umaConfig.behaviorOrder.map(a=>this.renderBestShotCard(t,a)).join("");this.backdrop.innerHTML=`
      <div class="modal-panel completion-panel" role="dialog" aria-modal="true" aria-label="STAGE 01 観測報告書">
        <div class="modal-header completion-header">
          <div class="completion-title-wrap">
            <span class="completion-eyebrow">STAGE 01 :: OBSERVATION COMPLETE</span>
            <h2 class="modal-title completion-title">STAGE 01 観測報告書 :: 調査完了</h2>
            <p class="completion-subtitle">
              対象 ${this.umaConfig.codeName}（${this.umaConfig.name}）の全${this.umaConfig.behaviorOrder.length}行動パターンの記録と照合を完了しました。
            </p>
          </div>
          <div class="completion-header-right">
            <div class="verified-stamp" aria-label="VERIFIED">
              <span class="verified-stamp-main">VERIFIED</span>
              <span class="verified-stamp-sub">6 / 6 LOGGED</span>
            </div>
            <button class="modal-close-btn" id="completion-close-btn" title="閉じる (ESC)">✕</button>
          </div>
        </div>

        <div class="modal-body completion-body">
          <section class="completion-summary-grid">
            <div class="summary-stat-card">
              <span class="summary-stat-label">TOTAL SHOTS / 総撮影枚数</span>
              <strong class="summary-stat-value">${e.totalShots}<span>枚</span></strong>
            </div>
            <div class="summary-stat-card">
              <span class="summary-stat-label">BEST RECORD / 最高スコア</span>
              <strong class="summary-stat-value">
                ${e.bestScore}<span>pt</span>
                ${e.bestRank?`<span class="rank-badge rank-${e.bestRank} summary-rank-badge">${e.bestRank}</span>`:""}
              </strong>
            </div>
            <div class="summary-stat-card">
              <span class="summary-stat-label">RANK S / 決定的瞬間</span>
              <strong class="summary-stat-value accent-amber">${e.rankSCount}<span>回</span></strong>
            </div>
          </section>

          <section class="completion-gallery-section">
            <div class="completion-section-head">
              <span class="setting-section-title" style="margin:0;">BEST SHOTS ARCHIVE // 観測行動 6種ギャラリー</span>
              <span class="completion-meta-code">SECTOR-01 :: KONBINI-CORNER</span>
            </div>
            <div class="completion-gallery-grid">
              ${n}
            </div>
          </section>
        </div>

        <div class="completion-footer">
          <button class="hud-btn completion-btn-export" id="completion-export-btn">
            観測報告書をPNG保存
          </button>
          <div class="completion-footer-right">
            <button class="hud-btn completion-btn-secondary" id="completion-archive-btn">
              アーカイブを開く
            </button>
            <button class="hud-btn completion-btn-primary" id="completion-continue-btn">
              観測を続ける
            </button>
          </div>
        </div>
      </div>
    `,this.backdrop.querySelector("#completion-close-btn").addEventListener("click",()=>{this.callbacks.onUiClick(),this.callbacks.onContinue()}),this.backdrop.querySelector("#completion-continue-btn").addEventListener("click",()=>{this.callbacks.onUiClick(),this.callbacks.onContinue()}),this.backdrop.querySelector("#completion-archive-btn").addEventListener("click",()=>{this.callbacks.onUiClick(),this.callbacks.onOpenArchive()});const i=this.backdrop.querySelector("#completion-export-btn");i&&this.callbacks.onExportReportPng&&i.addEventListener("click",async()=>{if(!this.latestSave)return;this.callbacks.onUiClick(),i.disabled=!0;const a=i.textContent;i.textContent="PNG書き出し中...";try{await this.callbacks.onExportReportPng?.(this.latestSave),i.textContent="PNG保存完了 ✓"}catch{i.textContent="書き出し失敗"}window.setTimeout(()=>{i.disabled=!1,i.textContent=a},1500)}),this.callbacks.onUiHover&&this.backdrop.querySelectorAll("button").forEach(a=>{a.addEventListener("mouseenter",()=>this.callbacks.onUiHover?.())})}renderBestShotCard(t,e){const n=this.umaConfig.behaviors[e],i=t.discoveredBehaviors[e],a=this.findBestPhotoForState(t.photos,e),r=i?.bestPhotoDataUrl??a?.imageDataUrl??"",l=i?.bestRank??a?.score.rank??null,o=i?.bestScore??a?.score.totalScore??null;return`
      <article class="completion-shot-card">
        <div class="completion-shot-thumb-wrap">
          ${r?`<img class="completion-shot-thumb" src="${r}" alt="${n.label}" />`:'<div class="completion-shot-placeholder">DATA LOGGED</div>'}
          <span class="completion-shot-tag">${n.shortTag}</span>
          ${l?`<span class="rank-badge rank-${l} completion-shot-rank">${l}</span>`:""}
        </div>
        <div class="completion-shot-meta">
          <div class="completion-shot-name">${n.label}</div>
          <div class="completion-shot-sub">
            ${o!==null?`BEST ${o}pt`:"記録済み"} ・ ${i?.count??1}回観測
          </div>
        </div>
      </article>
    `}findBestPhotoForState(t,e){let n=null;for(const i of t)i.state===e&&(!n||i.score.totalScore>n.score.totalScore)&&(n=i);return n}computeSummary(t){let e=t.bestScoreEver??0,n=t.bestRankEver??null,i=0;for(const r of t.photos)r.score.totalScore>e&&(e=r.score.totalScore),(!n||Lo[r.score.rank]>Lo[n])&&(n=r.score.rank),r.score.rank==="S"&&i++;for(const r of Object.values(t.discoveredBehaviors))r&&(typeof r.bestScore=="number"&&r.bestScore>e&&(e=r.bestScore),r.bestRank&&(!n||Lo[r.bestRank]>Lo[n])&&(n=r.bestRank));const a=Math.max(t.rankSCount??0,i);return{totalShots:Math.max(t.totalShots,t.photos.length),bestScore:e,bestRank:n,rankSCount:a}}destroy(){this.backdrop.remove()}}const Jy=pn.hudThrottleMs;class Qy{root;callbacks;camTitleEl;clockEl;progressChipEl;zoomValEl;batValEl;signalBarsEl;alertWrapEl;alertFillEl;alertLabelEl;alertPctEl;archiveCountEl;archiveBtnEl;muteBtnEl;camButtons=new Map;viewportOverlayEl;cameraFilterEl;cameraScanlinesEl;cameraGrainEl;shutterCurtainEl;shutterFlashEl;camSwitchOverlayEl;reticleEl;focusTagEl;droneHintEl;searchingBadgeEl;captureToastEl;achievementToastEl;isCompleted=!1;captureToastTimer=null;achievementToastTimer=null;shutterAnimRaf=null;flyFrameRaf=null;activeFlyEl=null;camSwitchRaf=null;archivePulseTimer=null;simTimeMs=new Date(2026,11,17,1,42,0).getTime();lastClockTick=performance.now();lastTelemetryTick=0;signalBarEls=[];lastRenderedCamId=null;lastRenderedHudCode="";lastRenderedZoomText="";lastRenderedBatText="";lastRenderedBatLow=null;lastRenderedSignal=-1;lastRenderedAlertPct=-1;lastRenderedAlertStatus=null;lastRenderedIsDrone=null;lastRenderedSearching=null;lastRenderedReticleLabel="";constructor(t,e,n){this.root=t,this.callbacks=n,this.buildDom(e)}buildDom(t){this.root.innerHTML=`
      <header class="hud-top-bar">
        <div class="hud-top-left">
          <span class="rec-pill"><span class="rec-dot"></span>REC</span>
          <span class="cam-title" id="hud-cam-title">UMA-LAB :: CAM-01</span>
          <span class="stage-badge">${t.name}</span>
        </div>
        <div class="hud-top-right">
          <span class="hud-progress-chip" id="hud-progress-chip">行動図鑑 0/6</span>
          <span class="hud-clock" id="hud-clock">20XX年mm月dd日 01:42:00</span>
        </div>
      </header>

      <div class="hud-viewport-overlay">
        <div class="camera-filter-overlay" id="hud-camera-filter" aria-hidden="true">
          <div class="camera-filter-scanlines" id="hud-camera-scanlines"></div>
          <div class="camera-filter-grain" id="hud-camera-grain"></div>
        </div>
        <div class="shutter-curtain-overlay" id="hud-shutter-curtain"></div>
        <div class="shutter-flash-overlay" id="hud-shutter-flash"></div>
        <div class="cam-switch-overlay" id="hud-cam-switch"></div>
        <span class="viewport-frame-corner tl"></span>
        <span class="viewport-frame-corner tr"></span>
        <span class="viewport-frame-corner bl"></span>
        <span class="viewport-frame-corner br"></span>
        <div class="center-crosshair"></div>

        <div class="drone-hint-banner" id="hud-drone-hint">
          <span class="drone-hint-pc">DRAG: 旋回 / 右DRAG: 平行移動 / WHEEL: 寄引 / WASD・QE: 移動</span>
          <span class="drone-hint-touch">DRONE自由飛行はPC操作推奨（スマホはCAM-01/02での観察・撮影に対応）</span>
          <button class="drone-reset-btn" id="hud-drone-reset-btn" title="初期位置へリセット (R)">
            RESET (R)
          </button>
        </div>

        <div class="searching-status-badge" id="hud-searching-badge">
          <span class="searching-dot"></span>
          <span>SEARCHING :: 反応待機中...</span>
        </div>

        <div class="focus-reticle" id="hud-focus-reticle" style="left: 50%; top: 68%;">
          <span class="fc tl"></span>
          <span class="fc tr"></span>
          <span class="fc bl"></span>
          <span class="fc br"></span>
          <span class="focus-tag" id="hud-focus-tag">UMA-001</span>
        </div>

        <div class="achievement-toast" id="hud-achievement-toast">
          <span class="achievement-icon">★</span>
          <div class="achievement-text">
            <strong>ACHIEVEMENT UNLOCKED</strong>
            <span id="hud-achievement-label"></span>
          </div>
        </div>

        <div class="capture-toast" id="hud-capture-toast">
          <img class="capture-toast-thumb" id="toast-thumb" alt="capture preview" />
          <div class="capture-toast-info">
            <div class="capture-toast-head">
              <span class="rank-badge rank-A" id="toast-rank">A</span>
              <span class="new-tag" id="toast-new" style="display:none;">NEW</span>
              <span class="capture-toast-sub" id="toast-score">84pt</span>
            </div>
            <div class="capture-toast-title" id="toast-title">深夜のおにぎりタイム</div>
            <div class="capture-toast-bonuses" id="toast-bonuses" style="display:none;"></div>
            <div class="capture-toast-sub" id="toast-sub">決定的瞬間！</div>
          </div>
        </div>
      </div>

      <footer class="hud-bottom-bar">
        <div class="hud-group">
          <div class="cam-switcher" id="hud-cam-switcher">
            ${t.cameraOrder.map(e=>{const n=t.cameras[e];return`<button class="hud-btn cam-btn" data-cam="${e}" title="${n.description}">${n.shortLabel}</button>`}).join("")}
          </div>

          <div class="telemetry-strip">
            <span class="tele-item">BAT <strong id="hud-bat">96%</strong></span>
            <span class="tele-item">ZOOM <strong id="hud-zoom">1.00x</strong></span>
            <span class="tele-item">
              SIGNAL
              <span class="signal-bars" id="hud-signal">
                <span class="on"></span><span class="on"></span><span class="on"></span><span class="on"></span>
              </span>
            </span>
            <span class="tele-item tele-alert" id="hud-alert-wrap">
              <span class="tele-divider" aria-hidden="true"></span>
              ALERT
              <span class="alert-gauge-track" aria-hidden="true">
                <span class="alert-gauge-fill" id="hud-alert-fill" style="width: 0%;"></span>
              </span>
              <strong class="alert-status-label" id="hud-alert-label">CALM</strong>
              <span class="alert-pct-val" id="hud-alert-pct">0%</span>
            </span>
          </div>
        </div>

        <div class="hud-group">
          <button class="hud-btn shutter-btn" id="hud-shutter-btn">
            <span class="shutter-dot"></span>
            SHUTTER <span class="key-hint">(SPACE)</span>
          </button>
          <button class="hud-btn" id="hud-archive-btn">
            ARCHIVE <span class="badge-count" id="hud-archive-count">0</span>
          </button>
          <button class="hud-btn" id="hud-mute-btn">MUTE</button>
          <button class="hud-btn" id="hud-settings-btn">設定</button>
        </div>
      </footer>
    `,this.camTitleEl=this.root.querySelector("#hud-cam-title"),this.clockEl=this.root.querySelector("#hud-clock"),this.progressChipEl=this.root.querySelector("#hud-progress-chip"),this.zoomValEl=this.root.querySelector("#hud-zoom"),this.batValEl=this.root.querySelector("#hud-bat"),this.signalBarsEl=this.root.querySelector("#hud-signal"),this.signalBarEls=Array.from(this.signalBarsEl.querySelectorAll("span")),this.alertWrapEl=this.root.querySelector("#hud-alert-wrap"),this.alertFillEl=this.root.querySelector("#hud-alert-fill"),this.alertLabelEl=this.root.querySelector("#hud-alert-label"),this.alertPctEl=this.root.querySelector("#hud-alert-pct"),this.archiveCountEl=this.root.querySelector("#hud-archive-count"),this.archiveBtnEl=this.root.querySelector("#hud-archive-btn"),this.muteBtnEl=this.root.querySelector("#hud-mute-btn"),this.viewportOverlayEl=this.root.querySelector(".hud-viewport-overlay"),this.cameraFilterEl=this.root.querySelector("#hud-camera-filter"),this.cameraScanlinesEl=this.root.querySelector("#hud-camera-scanlines"),this.cameraGrainEl=this.root.querySelector("#hud-camera-grain"),this.shutterCurtainEl=this.root.querySelector("#hud-shutter-curtain"),this.shutterFlashEl=this.root.querySelector("#hud-shutter-flash"),this.camSwitchOverlayEl=this.root.querySelector("#hud-cam-switch"),this.reticleEl=this.root.querySelector("#hud-focus-reticle"),this.focusTagEl=this.root.querySelector("#hud-focus-tag"),this.droneHintEl=this.root.querySelector("#hud-drone-hint"),this.searchingBadgeEl=this.root.querySelector("#hud-searching-badge"),this.captureToastEl=this.root.querySelector("#hud-capture-toast"),this.achievementToastEl=this.root.querySelector("#hud-achievement-toast"),this.root.querySelectorAll("[data-cam]").forEach(e=>{const n=e.dataset.cam;this.camButtons.set(n,e),e.addEventListener("click",()=>this.callbacks.onSelectCamera(n))}),this.root.querySelector("#hud-shutter-btn").addEventListener("click",()=>{this.callbacks.onShutter()}),this.root.querySelector("#hud-archive-btn").addEventListener("click",()=>{this.callbacks.onToggleArchive()}),this.muteBtnEl.addEventListener("click",()=>{this.callbacks.onToggleMute()}),this.root.querySelector("#hud-settings-btn").addEventListener("click",()=>{this.callbacks.onOpenSettings()}),this.root.querySelector("#hud-drone-reset-btn")?.addEventListener("click",e=>{e.stopPropagation(),this.callbacks.onResetDrone?.()}),this.captureToastEl.addEventListener("click",()=>{this.callbacks.onToggleArchive()}),this.progressChipEl.addEventListener("click",()=>{this.isCompleted&&this.callbacks.onOpenCompletionReport?this.callbacks.onOpenCompletionReport():this.callbacks.onToggleArchive()}),this.callbacks.onUiHover&&this.root.querySelectorAll(".hud-btn, .hud-progress-chip").forEach(e=>{e.addEventListener("mouseenter",()=>{this.callbacks.onUiHover?.()})})}getFormattedTimestamp(){const t=new Date(this.simTimeMs),e=String(t.getHours()).padStart(2,"0"),n=String(t.getMinutes()).padStart(2,"0"),i=String(t.getSeconds()).padStart(2,"0");return`20XX年mm月dd日 ${e}:${n}:${i}`}getViewportOverlayRect(){return this.viewportOverlayEl.getBoundingClientRect()}update(t){const e=performance.now(),n=e-this.lastClockTick;n>=250&&(this.simTimeMs+=n,this.lastClockTick=e,this.clockEl.textContent=this.getFormattedTimestamp());const i=t.cameraId!==this.lastRenderedCamId;if(i&&(this.lastRenderedCamId=t.cameraId,this.camButtons.forEach((c,h)=>{c.classList.toggle("active",h===t.cameraId)})),t.hudCode!==this.lastRenderedHudCode&&(this.lastRenderedHudCode=t.hudCode,this.camTitleEl.textContent=`UMA-LAB :: ${t.hudCode}`),i||e-this.lastTelemetryTick>=Jy){this.lastTelemetryTick=e;const c=`${t.zoom.toFixed(2)}x`;c!==this.lastRenderedZoomText&&(this.lastRenderedZoomText=c,this.zoomValEl.textContent=c);const h=Math.max(0,Math.min(100,Math.round(t.batteryPct))),d=`${h}%`;d!==this.lastRenderedBatText&&(this.lastRenderedBatText=d,this.batValEl.textContent=d);const f=h<=_s.batteryLowCautionPct;f!==this.lastRenderedBatLow&&(this.lastRenderedBatLow=f,this.batValEl.classList.toggle("bat-low",f));const u=Math.max(1,Math.min(4,Math.round(t.signalStrength)));if(u!==this.lastRenderedSignal){this.lastRenderedSignal=u;for(let p=0;p<this.signalBarEls.length;p++)this.signalBarEls[p].classList.toggle("on",p<u);this.signalBarsEl.classList.toggle("signal-fair",u===2),this.signalBarsEl.classList.toggle("signal-weak",u<=1)}{const p=Math.max(0,Math.min(100,Math.round(t.alertness*100))),S=By(t.alertness,t.umaState);p!==this.lastRenderedAlertPct&&(this.lastRenderedAlertPct=p,this.alertFillEl.style.width=`${p}%`,this.alertPctEl.textContent=`${p}%`),S!==this.lastRenderedAlertStatus&&(this.lastRenderedAlertStatus=S,this.alertLabelEl.textContent=S,this.alertWrapEl.classList.toggle("alert-caution",S==="CAUTION"),this.alertWrapEl.classList.toggle("alert-startled",S==="STARTLED"),this.alertWrapEl.classList.toggle("alert-fleeing",S==="FLEEING"))}}t.isDrone!==this.lastRenderedIsDrone&&(this.lastRenderedIsDrone=t.isDrone,this.droneHintEl.classList.toggle("visible",t.isDrone));const a=!!t.isSearchingRespawn;a!==this.lastRenderedSearching&&(this.lastRenderedSearching=a,this.searchingBadgeEl.classList.toggle("visible",a));const r=this.viewportOverlayEl.getBoundingClientRect(),l=t.reticleCenterX-r.left,o=t.reticleCenterY-r.top;this.reticleEl.style.left=`${l.toFixed(2)}px`,this.reticleEl.style.top=`${o.toFixed(2)}px`,this.reticleEl.style.width=`${Math.max(16,t.reticleWidth).toFixed(2)}px`,this.reticleEl.style.height=`${Math.max(16,t.reticleHeight).toFixed(2)}px`,this.reticleEl.style.opacity=t.reticleVisible?"1":"0.18",this.reticleEl.classList.toggle("locked",t.reticleLocked),t.reticleLabel!==this.lastRenderedReticleLabel&&(this.lastRenderedReticleLabel=t.reticleLabel,this.focusTagEl.textContent=t.reticleLabel)}updateStats(t,e,n,i=!1){this.isCompleted=i||t>=e,this.progressChipEl.textContent=this.isCompleted?`行動図鑑 ${t}/${e} ✓`:`行動図鑑 ${t}/${e}`,this.progressChipEl.classList.toggle("completed",this.isCompleted),this.progressChipEl.title=this.isCompleted?"クリックで Stage 01 観測完了報告書を再閲覧":"クリックで観察日誌を開く",this.archiveCountEl.textContent=String(n)}setMuted(t){this.muteBtnEl.classList.toggle("muted",t),this.muteBtnEl.textContent=t?"UNMUTE":"MUTE"}setCameraFilterIntensity(t){const e=F.postProcess.cameraFilter,n=Number.isFinite(t)?t>1?t/100:t:e.defaultIntensity,i=Math.max(0,Math.min(1,n));if(this.cameraFilterEl.dataset.filterPct=String(Math.round(i*100)),i<=.005){this.cameraFilterEl.style.display="none",this.cameraScanlinesEl.style.opacity="0",this.cameraGrainEl.style.opacity="0";return}const a=i<=e.defaultIntensity?e.scanlineDefaultOpacity*(i/e.defaultIntensity):e.scanlineDefaultOpacity+(e.scanlineMaxOpacity-e.scanlineDefaultOpacity)*((i-e.defaultIntensity)/(1-e.defaultIntensity)),r=i<=e.defaultIntensity?e.grainDefaultOpacity*(i/e.defaultIntensity):e.grainDefaultOpacity+(e.grainMaxOpacity-e.grainDefaultOpacity)*((i-e.defaultIntensity)/(1-e.defaultIntensity));this.cameraFilterEl.style.display="",this.cameraScanlinesEl.style.opacity=a.toFixed(3),this.cameraGrainEl.style.opacity=r.toFixed(3)}triggerShutterVisuals(t,e=!1){this.shutterAnimRaf!==null&&(window.cancelAnimationFrame(this.shutterAnimRaf),this.shutterAnimRaf=null),this.flyFrameRaf!==null&&(window.cancelAnimationFrame(this.flyFrameRaf),this.flyFrameRaf=null),this.activeFlyEl&&(this.activeFlyEl.remove(),this.activeFlyEl=null);const n=35,i=92,a=performance.now(),r=_=>{const N=_-a;if(N<n){const C=N/n,z=C<.72?.78:.78*(1-(C-.72)/.28);this.shutterCurtainEl.style.opacity=z.toFixed(3),this.shutterFlashEl.style.opacity="0",this.shutterAnimRaf=window.requestAnimationFrame(r);return}this.shutterCurtainEl.style.opacity="0";const T=N-n;if(T<i){const C=T/i,z=.55*Math.exp(-C*4.4)*(1-C*.15);this.shutterFlashEl.style.opacity=Math.max(0,z).toFixed(3),this.shutterAnimRaf=window.requestAnimationFrame(r);return}this.shutterFlashEl.style.opacity="0",this.shutterAnimRaf=null};this.shutterCurtainEl.style.opacity="0.78",this.shutterFlashEl.style.opacity="0",this.shutterAnimRaf=window.requestAnimationFrame(r);const l=this.root.getBoundingClientRect(),o=this.viewportOverlayEl.getBoundingClientRect(),c=this.archiveBtnEl.getBoundingClientRect(),h=Math.max(18,o.width*.035),d=Math.max(14,o.height*.035),f=o.left-l.left+h,u=o.top-l.top+d,p=Math.max(120,o.width-h*2),S=Math.max(70,o.height-d*2),m=46,g=26,b=c.left-l.left+(c.width-m)*.5,w=c.top-l.top+(c.height-g)*.5,y=document.createElement("div");y.className=`shutter-fly-frame${e?" special":""}`,y.innerHTML=`<img class="shutter-fly-img" src="${t}" alt="" />`,y.style.left=`${f.toFixed(1)}px`,y.style.top=`${u.toFixed(1)}px`,y.style.width=`${p.toFixed(1)}px`,y.style.height=`${S.toFixed(1)}px`,y.style.opacity="0",this.root.appendChild(y),this.activeFlyEl=y;const R=65,E=355,v=_=>{const N=_-a;if(N<R){this.flyFrameRaf=window.requestAnimationFrame(v);return}const T=Math.min(1,(N-R)/E),C=1-Math.pow(1-T,3),z=f+(b-f)*C,U=u+(w-u)*C,P=p+(m-p)*C,L=S+(g-S)*C,$=T<.14?T/.14:T>.72?Math.max(0,1-(T-.72)/.28):1;y.style.left=`${z.toFixed(1)}px`,y.style.top=`${U.toFixed(1)}px`,y.style.width=`${P.toFixed(1)}px`,y.style.height=`${L.toFixed(1)}px`,y.style.opacity=($*.92).toFixed(3),T<1?this.flyFrameRaf=window.requestAnimationFrame(v):(y.remove(),this.activeFlyEl===y&&(this.activeFlyEl=null),this.flyFrameRaf=null,this.pulseArchiveBadge())};this.flyFrameRaf=window.requestAnimationFrame(v)}pulseArchiveBadge(){this.archiveBtnEl.classList.remove("archive-dock-pulse"),this.archiveBtnEl.offsetWidth,this.archiveBtnEl.classList.add("archive-dock-pulse"),this.archivePulseTimer!==null&&window.clearTimeout(this.archivePulseTimer),this.archivePulseTimer=window.setTimeout(()=>{this.archiveBtnEl.classList.remove("archive-dock-pulse"),this.archivePulseTimer=null},340)}triggerCameraSwitchTransition(){this.camSwitchRaf!==null&&(window.cancelAnimationFrame(this.camSwitchRaf),this.camSwitchRaf=null);const t=120,e=performance.now();this.camSwitchOverlayEl.classList.add("active");const n=i=>{const a=i-e,r=Math.min(1,a/t),l=Math.pow(1-r,1.8),o=Math.round(a*.9%28-14);this.camSwitchOverlayEl.style.opacity=l.toFixed(3),this.camSwitchOverlayEl.style.backgroundPosition=`0px ${o}px`,r<1?this.camSwitchRaf=window.requestAnimationFrame(n):(this.camSwitchOverlayEl.style.opacity="0",this.camSwitchOverlayEl.classList.remove("active"),this.camSwitchRaf=null)};this.camSwitchRaf=window.requestAnimationFrame(n)}showCaptureToast(t,e){const n=this.captureToastEl.querySelector("#toast-thumb"),i=this.captureToastEl.querySelector("#toast-rank"),a=this.captureToastEl.querySelector("#toast-new"),r=this.captureToastEl.querySelector("#toast-score"),l=this.captureToastEl.querySelector("#toast-title"),o=this.captureToastEl.querySelector("#toast-bonuses"),c=this.captureToastEl.querySelector("#toast-sub"),h=(t.score.bonuses??[]).slice(0,2),d=h.some(u=>u.id==="SECRET")||t.state==="SECRET_SHOPPING",f=t.score.rank==="S"||d;n.src=t.imageDataUrl,i.textContent=t.score.rank,i.className=`rank-badge rank-${t.score.rank}`,f&&(i.offsetWidth,i.classList.add("rank-glow-special")),a.style.display=e?"inline-block":"none",r.textContent=`${t.score.totalScore}pt`,l.textContent=t.stateLabel,h.length>0?(o.innerHTML=h.map(u=>`<span class="bonus-chip${u.id==="SECRET"?" bonus-secret":""}">+${u.label}</span>`).join(""),o.style.display="flex"):(o.innerHTML="",o.style.display="none"),c.textContent=`${t.score.label} ・ クリックで日誌を開く`,this.captureToastEl.classList.toggle("special-capture",f),this.captureToastEl.classList.add("visible"),this.captureToastTimer!==null&&window.clearTimeout(this.captureToastTimer),this.captureToastTimer=window.setTimeout(()=>{this.captureToastEl.classList.remove("visible")},3800)}showAchievementToast(t){const e=this.achievementToastEl.querySelector("#hud-achievement-label");e.textContent=t,this.achievementToastEl.classList.add("visible"),this.achievementToastTimer!==null&&window.clearTimeout(this.achievementToastTimer),this.achievementToastTimer=window.setTimeout(()=>{this.achievementToastEl.classList.remove("visible")},4200)}}class jy{backdrop;callbacks;currentSettings;isOpen=!1;constructor(t,e){this.currentSettings={...t},this.callbacks=e,this.backdrop=document.createElement("div"),this.backdrop.className="modal-backdrop",this.backdrop.addEventListener("click",n=>{n.target===this.backdrop&&this.callbacks.onClose()}),document.body.appendChild(this.backdrop)}open(t){this.currentSettings={...t},this.isOpen=!0,this.render(),this.backdrop.classList.add("open")}close(){this.isOpen=!1,this.backdrop.classList.remove("open")}getIsOpen(){return this.isOpen}render(){const t=this.currentSettings,e=this.callbacks.isFullscreen();this.backdrop.innerHTML=`
      <div class="modal-panel narrow" role="dialog" aria-modal="true" aria-label="設定">
        <div class="modal-header">
          <h2 class="modal-title">
            設定 SETTINGS
            <code>SYSTEM CONFIG</code>
          </h2>
          <button class="modal-close-btn" id="settings-close-btn" title="閉じる (ESC)">✕</button>
        </div>

        <div class="modal-body">
          <section class="setting-section">
            <h3 class="setting-section-title">AUDIO / オーディオ</h3>

            <div class="setting-row">
              <div class="setting-label">
                マスター音量
                <span class="setting-desc">全体の出力音量（コンプレッサー保護付き）</span>
              </div>
              <div class="slider-wrap">
                <input type="range" id="set-master" min="0" max="100" value="${Math.round(t.masterVolume*100)}" />
                <span class="slider-val" id="val-master">${Math.round(t.masterVolume*100)}%</span>
              </div>
            </div>

            <div class="setting-row">
              <div class="setting-label">
                環境音 / BGM音量
                <span class="setting-desc">自販機の唸り・深夜の空気音・生活音</span>
              </div>
              <div class="slider-wrap">
                <input type="range" id="set-bgm" min="0" max="100" value="${Math.round(t.bgmVolume*100)}" />
                <span class="slider-val" id="val-bgm">${Math.round(t.bgmVolume*100)}%</span>
              </div>
            </div>

            <div class="setting-row">
              <div class="setting-label">
                効果音 / SE音量
                <span class="setting-desc">シャッター音・カメラ切替・ドローン駆動音</span>
              </div>
              <div class="slider-wrap">
                <input type="range" id="set-se" min="0" max="100" value="${Math.round(t.seVolume*100)}" />
                <span class="slider-val" id="val-se">${Math.round(t.seVolume*100)}%</span>
              </div>
            </div>
          </section>

          <section class="setting-section">
            <h3 class="setting-section-title">GRAPHICS / ハイブリッド2D描画</h3>

            <div class="setting-row">
              <div class="setting-label">
                ライティング＆ブルーム品質
                <span class="setting-desc">光円錐・反射・羽虫数・GLSLブルーム強度</span>
              </div>
              <div class="quality-group">
                ${this.renderQualityBtn("high","高")}
                ${this.renderQualityBtn("standard","標準")}
                ${this.renderQualityBtn("low","軽量")}
              </div>
            </div>

            <div class="setting-row">
              <div class="setting-label">
                監視カメラフィルター強度
                <span class="setting-desc">走査線・ビネット・微細ノイズ（標準は極薄22%）</span>
              </div>
              <div class="slider-wrap">
                <input type="range" id="set-filter" min="0" max="100" value="${Math.round(t.cameraFilterIntensity*100)}" />
                <span class="slider-val" id="val-filter">${Math.round(t.cameraFilterIntensity*100)}%</span>
              </div>
            </div>

            <div class="setting-row">
              <div class="setting-label">
                画面表示
                <span class="setting-desc">16:9 / 16:10 (Steam Deck) 対応</span>
              </div>
              <button class="hud-btn" id="set-fullscreen-btn">
                ${e?"フルスクリーン解除":"フルスクリーン切替"}
              </button>
            </div>
          </section>

          <section class="setting-section" style="margin-bottom:0;">
            <h3 class="setting-section-title">CONTROLS / キーボード・マウス・コントローラー操作</h3>
            <div class="controls-guide">
              <div><strong>シャッター撮影:</strong> SPACE / ENTER / 画面ボタン / Gamepad A・RB</div>
              <div><strong>カメラ切替:</strong> C（CAM-01 / CAM-02 / DRONE） / Gamepad Y・LB</div>
              <div><strong>DRONE 飛行:</strong> WASD・矢印キー（水平移動） / Q・E（高度 下降・上昇） / 左ドラッグ（回転） / 右・中ドラッグ（平行移動） / R（視点リセット）</div>
              <div><strong>ズーム:</strong> マウスホイール / +・-（CAM-02 は Q・E も可） / Gamepad LT・RT</div>
              <div><strong>観察日誌 (ARCHIVE):</strong> TAB / L / Gamepad X・Select</div>
              <div><strong>設定・閉じる:</strong> ESC / P / Gamepad START（モーダル中は B で閉じる）</div>
              <div><strong>Gamepad:</strong> 左右スティック移動・各ボタン対応</div>
            </div>
          </section>
        </div>
      </div>
    `,this.backdrop.querySelector("#settings-close-btn").addEventListener("click",()=>{this.callbacks.onUiClick(),this.callbacks.onClose()}),this.bindSlider("set-master","val-master",i=>{this.currentSettings.masterVolume=i,this.emitChange()}),this.bindSlider("set-bgm","val-bgm",i=>{this.currentSettings.bgmVolume=i,this.emitChange()}),this.bindSlider("set-se","val-se",i=>{this.currentSettings.seVolume=i,this.emitChange()}),this.bindSlider("set-filter","val-filter",i=>{this.currentSettings.cameraFilterIntensity=i,this.emitChange()}),this.backdrop.querySelectorAll("[data-quality]").forEach(i=>{i.addEventListener("click",()=>{this.callbacks.onUiClick(),this.currentSettings.graphicsQuality=i.dataset.quality,this.emitChange(),this.render()})});const n=this.backdrop.querySelector("#set-fullscreen-btn");n.addEventListener("click",async()=>{this.callbacks.onUiClick();const i=await this.callbacks.onToggleFullscreen();n.textContent=i?"フルスクリーン解除":"フルスクリーン切替"}),this.callbacks.onUiHover&&this.backdrop.querySelectorAll("button").forEach(i=>{i.addEventListener("mouseenter",()=>this.callbacks.onUiHover?.())})}renderQualityBtn(t,e){return`<button class="hud-btn quality-btn ${this.currentSettings.graphicsQuality===t?"active":""}" data-quality="${t}">${e}</button>`}bindSlider(t,e,n){const i=this.backdrop.querySelector(`#${t}`),a=this.backdrop.querySelector(`#${e}`);i.addEventListener("input",()=>{const r=Number(i.value);a.textContent=`${r}%`,n(r/100)})}emitChange(){this.callbacks.onChange({...this.currentSettings})}destroy(){this.backdrop.remove()}}const tM={FIRST_CAPTURE:"初観測：深夜の証拠写真",RANK_S_SHOT:"スクープ：決定的瞬間（Rank S）",TSUCHINOKO_SNACK:"もぐもぐ観測：おにぎりタイム撮影",TSUCHINOKO_PHONE:"現代UMA：深夜スマホ閲覧を撮影",TSUCHINOKO_STARTLED:"ビクッ！：硬直リアクション撮影",COMPLETE_STAGE_01_LOG:"Stage 01 行動図鑑コンプリート"},No={C:1,B:2,A:3,S:4};class eM{stageContainer;uiRoot;platform;hd2d;input;camera;audio;ambient;sfx;hud;archiveModal;settingsModal;completionModal;saveData;hitstopRemaining=0;shutterCooldown=0;completionRevealTimer=null;resizeObserver=null;rafId=null;lastTickTime=0;cleanupListeners=[];destroyed=!1;latestEffectiveZoom=1;constructor(t,e,n){this.stageContainer=t,this.uiRoot=e,this.platform=n}async start(){await this.platform.init(),this.saveData=await this.platform.loadSaveData();const t=ys,e=ti,n=this.uiRoot.parentElement??document.body;this.hd2d=new $y(this.stageContainer,n),await this.hd2d.init(),this.input=new jp(this.stageContainer),this.camera=new Qp(t),this.audio=new Zp,this.ambient=new $p(this.audio),this.sfx=new Kp(this.audio);const i=()=>{this.audio.unlock()},a=c=>{c.code==="F9"&&!c.repeat&&(c.preventDefault(),this.hd2d.toggleDebugOverlay())};window.addEventListener("pointerdown",i,{passive:!0}),window.addEventListener("keydown",i,{passive:!0}),window.addEventListener("keydown",a),this.cleanupListeners.push(()=>{window.removeEventListener("pointerdown",i),window.removeEventListener("keydown",i),window.removeEventListener("keydown",a)}),this.hud=new Qy(this.uiRoot,t,{onSelectCamera:c=>this.selectCamera(c),onShutter:()=>this.fireShutter(),onToggleArchive:()=>this.toggleArchiveModal(),onToggleMute:()=>this.toggleMute(),onOpenSettings:()=>this.toggleSettingsModal(),onOpenCompletionReport:()=>this.openCompletionModal(!0),onResetDrone:()=>{this.audio.unlock(),this.sfx.playUiClick(700),this.hd2d.resetDroneCamera()},onUiHover:()=>this.sfx.playUiHover()}),this.archiveModal=new Zy(e,{onClose:()=>this.closeModals(),onExportPng:c=>this.exportFramedPng(c),onCopyShareText:c=>this.copyPhotoShareText(c),onUiClick:()=>this.sfx.playUiClick(640),onUiHover:()=>this.sfx.playUiHover(),onOpenCompletionReport:()=>this.openCompletionModal(!1)}),this.settingsModal=new jy(this.saveData.settings,{onChange:c=>this.applySettings(c),onToggleFullscreen:()=>this.platform.toggleFullscreen(),isFullscreen:()=>this.platform.isFullscreen(),onClose:()=>this.closeModals(),onUiClick:()=>this.sfx.playUiClick(640),onUiHover:()=>this.sfx.playUiHover()}),this.completionModal=new Ky(e,{onContinue:()=>this.closeModals(),onOpenArchive:()=>{this.completionModal.close(),this.archiveModal.open(this.saveData,"photos"),this.input.modalOpen=!0},onExportReportPng:c=>this.exportCompletionReportPng(c),onUiClick:()=>this.sfx.playUiClick(660),onUiHover:()=>this.sfx.playUiHover()}),!this.saveData.stage01Completed&&this.countNormalDiscovered()>=e.behaviorOrder.length&&(this.saveData.stage01Completed=!0),this.applySettings(this.saveData.settings,!1),this.syncHudStats();const r=()=>{const c=this.stageContainer.clientWidth,h=this.stageContainer.clientHeight;c<=0||h<=0||this.hd2d.resize(c,h)};window.addEventListener("resize",r),this.cleanupListeners.push(()=>{window.removeEventListener("resize",r)}),typeof ResizeObserver<"u"&&(this.resizeObserver=new ResizeObserver(r),this.resizeObserver.observe(this.stageContainer));const l=()=>{this.destroy()};window.addEventListener("pagehide",l),this.cleanupListeners.push(()=>{window.removeEventListener("pagehide",l)}),this.lastTickTime=performance.now();const o=c=>{if(this.destroyed)return;const h=Math.min(.05,Math.max(1e-4,(c-this.lastTickTime)/1e3));this.lastTickTime=c,this.tick(h),this.rafId=window.requestAnimationFrame(o)};this.rafId=window.requestAnimationFrame(o)}tick(t){const e=this.input.poll();if(e.justPressed.PAUSE)this.archiveModal.getIsOpen()||this.settingsModal.getIsOpen()||this.completionModal.getIsOpen()?(this.sfx.playUiClick(520),this.closeModals()):this.toggleSettingsModal();else if(e.justPressed.TOGGLE_LOG)this.toggleArchiveModal();else if(!this.input.modalOpen){if(e.justPressed.CAM_NEXT){const y=this.hd2d.getUmaVirtualHintPos();this.camera.cycleCamera(y.x,y.y),this.sfx.playCameraSwitch(),this.hud.triggerCameraSwitchTransition()}e.justPressed.SHUTTER&&this.fireShutter(),e.justPressed.TRIGGER_SECRET&&(this.audio.unlock(),this.hd2d.triggerSecretShoppingNow())}this.shutterCooldown=Math.max(0,this.shutterCooldown-t);const n=this.hitstopRemaining>0?0:t;this.hitstopRemaining>0&&(this.hitstopRemaining=Math.max(0,this.hitstopRemaining-t));const i=this.camera.update(t,e),a=this.camera.getActiveConfig(),r=a.id==="DRONE",l=this.hd2d.update(t,n,a.id,i);this.latestEffectiveZoom=l.effectiveZoom,l.uma.justStartled&&this.sfx.playStartledChirp(),l.doorJustOpened&&(l.playChimeOnOpen&&this.sfx.playStoreDoorChime(),this.sfx.playAutoDoorMotor(!0)),l.doorJustClosed&&this.sfx.playAutoDoorMotor(!1),this.ambient.update(t,{cameraId:a.id,cameraX:i.centerX,zoom:l.effectiveZoom,vendingIntensity:.92,doorOpenRatio:l.doorOpenRatio}),this.sfx.updateCameraServos(r?l.droneMotorActivity:this.camera.getDroneMotorActivity(),r?l.droneDollyActivity:this.camera.getZoomServoActivity());const o=l.bounds,c=this.hud.getViewportOverlayRect(),h=o.visible&&o.right>c.left+4&&o.left<c.right-4&&o.bottom>c.top+4&&o.top<c.bottom-4&&o.alpha>.22;if(l.uma.munchPeak&&h){const y=Math.max(0,1-Math.hypot(o.normX-.5,o.normY-.52)/.58);if(r){const R=Math.max(.18,Math.min(1,(l.effectiveZoom-.9)/1.7));this.sfx.playSoftMunch(R*(.45+.55*y))}else a.id==="CAM_02_CORNER"&&this.sfx.playSoftMunch(.18*y)}const d=Math.max(4,Math.min(8,5+(l.effectiveZoom-1)*1.6)),f=Math.hypot(o.normX-.5,o.normY-.52);let u=o.centerX,p=o.centerY,S=o.width+d*2,m=o.height+d*2,g=h,b=h&&f<.22,w=b?"AF LOCK :: UMA-001":"TRACKING :: UMA-001";if(!h&&r&&e.pointerActive){const y=this.stageContainer.getBoundingClientRect();u=y.left+e.pointerNormX*y.width,p=y.top+e.pointerNormY*y.height,S=88,m=66,g=!0,b=!1,w="MANUAL SCAN"}else h||(u=c.left+c.width*.5,p=c.top+c.height*.52,S=104,m=76,g=!1,b=!1,w="NO SIGNAL");this.hud.update({cameraId:a.id,hudCode:a.hudCode,zoom:l.effectiveZoom,batteryPct:l.droneBatteryPct,signalStrength:r?l.droneSignalBars:a.signalStrength,alertness:l.uma.alertness,umaState:l.uma.state,reticleCenterX:u,reticleCenterY:p,reticleWidth:S,reticleHeight:m,reticleVisible:g,reticleLocked:b,reticleLabel:w,isDrone:r,isSearchingRespawn:l.uma.isSearchingRespawn})}selectCamera(t){this.audio.unlock();const e=this.hd2d.getUmaVirtualHintPos();this.camera.selectCamera(t,e.x,e.y)&&(this.sfx.playCameraSwitch(),this.hud.triggerCameraSwitchTransition())}fireShutter(){if(this.shutterCooldown>0||this.input.modalOpen)return;this.audio.unlock(),this.shutterCooldown=.42;const t=this.hd2d.captureFrameDataUrl(),e=this.hd2d.getUmaState(),n=this.hd2d.getUmaStateElapsed(),i=this.camera.getActiveConfig(),a=this.hd2d.getTargetScreenBounds(),r=this.hd2d.getTargetOcclusionRatio(),l=tm({umaScreenX:a.visible?a.normX:-1,umaScreenY:a.visible?a.normY:-1,umaAlpha:a.alpha,umaState:e,zoom:this.latestEffectiveZoom,umaConfig:ti,cameraId:i.id,stateElapsed:n,occlusionRatio:r}),o=(l.bonuses??[]).some(w=>w.id==="SECRET")||e==="SECRET_SHOPPING",c=l.rank==="S"||o;this.hitstopRemaining=.1,this.camera.triggerShutterShake(),this.hud.triggerShutterVisuals(t,c),this.sfx.playShutter(l.rank,o);const h=ti.behaviors[e],d=this.hud.getFormattedTimestamp(),f={id:`EV-${Date.now().toString(36).toUpperCase().slice(-6)}`,stageId:ys.id,umaId:ti.id,umaName:ti.name,state:e,stateLabel:h.label,cameraId:i.id,cameraLabel:i.hudCode,timestamp:d,capturedAtMs:Date.now(),zoom:this.latestEffectiveZoom,score:l,imageDataUrl:t},u=l.totalScore>10;let p=!1;if(u){const w=this.saveData.discoveredBehaviors[e];w?(w.count+=1,(!w.bestRank||No[l.rank]>No[w.bestRank])&&(w.bestRank=l.rank),(typeof w.bestScore!="number"||l.totalScore>=w.bestScore||!w.bestPhotoDataUrl)&&(w.bestScore=l.totalScore,w.bestPhotoDataUrl=t)):(p=!0,this.saveData.discoveredBehaviors[e]={state:e,firstSeenAt:Date.now(),count:1,bestRank:l.rank,bestScore:l.totalScore,bestPhotoDataUrl:t}),l.totalScore>(this.saveData.bestScoreEver??0)&&(this.saveData.bestScoreEver=l.totalScore),(!this.saveData.bestRankEver||No[l.rank]>No[this.saveData.bestRankEver])&&(this.saveData.bestRankEver=l.rank),l.rank==="S"&&(this.saveData.rankSCount=(this.saveData.rankSCount??0)+1)}const S=ti.behaviorOrder.length,m=this.countNormalDiscovered(),g=u&&!this.saveData.stage01Completed&&m>=S;g&&(this.saveData.stage01Completed=!0,this.saveData.stage01CompletedAt=Date.now()),this.saveData.totalShots+=1,this.saveData.photos.unshift(f),this.saveData.photos.length>36&&(this.saveData.photos.length=36),this.hud.showCaptureToast(f,p),this.syncHudStats(),this.hd2d.notifyShutterFired(i.id,this.latestEffectiveZoom,u)&&this.sfx.playStartledChirp(),g&&(this.completionRevealTimer!==null&&window.clearTimeout(this.completionRevealTimer),this.completionRevealTimer=window.setTimeout(()=>{this.completionRevealTimer=null,this.sfx.playCompleteJingle(),this.openCompletionModal(!1)},680)),this.checkAchievements(f,u),this.platform.saveSaveData(this.saveData)}async checkAchievements(t,e){const n=[];e&&n.push("FIRST_CAPTURE"),t.score.rank==="S"&&n.push("RANK_S_SHOT"),e&&t.state==="SNACK"&&n.push("TSUCHINOKO_SNACK"),e&&t.state==="PHONE"&&n.push("TSUCHINOKO_PHONE"),e&&t.state==="STARTLED"&&n.push("TSUCHINOKO_STARTLED"),this.countNormalDiscovered()>=ti.behaviorOrder.length&&n.push("COMPLETE_STAGE_01_LOG");for(const i of n)this.saveData.unlockedAchievements.includes(i)||(this.saveData.unlockedAchievements.push(i),await this.platform.unlockAchievement(i),this.hud.showAchievementToast(tM[i]))}async exportFramedPng(t){const e=ys.name.replace("："," "),n=await nm(t,e),i=t.timestamp.replace(/[/ :]/g,"-"),a=`UMA-LAB_${t.cameraLabel}_${t.score.rank}_${i}.png`;await this.platform.exportEvidencePng(n,a)}async exportCompletionReportPng(t){const e=ys.name.replace("："," "),n=await im(t,ti,e);await this.platform.exportEvidencePng(n,"UMA-LAB_STAGE01_COMPLETE_REPORT.png")}async copyPhotoShareText(t){const e=ys.name.replace("："," "),n=em(t,e);try{if(navigator.clipboard&&navigator.clipboard.writeText)return await navigator.clipboard.writeText(n),!0}catch{}try{const i=document.createElement("textarea");i.value=n,i.setAttribute("readonly","true"),i.style.position="fixed",i.style.left="-9999px",i.style.top="0",document.body.appendChild(i),i.select();const a=document.execCommand("copy");return document.body.removeChild(i),a}catch{return!1}}toggleArchiveModal(){this.audio.unlock(),this.sfx.playUiClick(680),this.archiveModal.getIsOpen()?this.closeModals():(this.settingsModal.close(),this.completionModal.close(),this.archiveModal.open(this.saveData),this.input.modalOpen=!0,this.hd2d.setModalOpen(!0))}toggleSettingsModal(){this.audio.unlock(),this.sfx.playUiClick(600),this.settingsModal.getIsOpen()?this.closeModals():(this.archiveModal.close(),this.completionModal.close(),this.settingsModal.open(this.saveData.settings),this.input.modalOpen=!0,this.hd2d.setModalOpen(!0))}openCompletionModal(t=!0){this.audio.unlock(),t&&this.sfx.playUiClick(720),this.archiveModal.close(),this.settingsModal.close(),this.completionModal.open(this.saveData),this.input.modalOpen=!0,this.hd2d.setModalOpen(!0)}closeModals(){this.archiveModal.close(),this.settingsModal.close(),this.completionModal.close(),this.input.modalOpen=!1,this.hd2d.setModalOpen(!1)}toggleMute(){this.audio.unlock();const t={...this.saveData.settings,muted:!this.saveData.settings.muted};this.applySettings(t,!0),t.muted||this.sfx.playUiClick(700)}applySettings(t,e=!0){this.saveData.settings={...t},this.audio.applySettings(t),this.hd2d.applyGraphicsSettings(t.graphicsQuality,t.cameraFilterIntensity),this.hud.setCameraFilterIntensity(t.cameraFilterIntensity),this.hud.setMuted(t.muted),e&&this.platform.saveSaveData(this.saveData)}countNormalDiscovered(){return ti.behaviorOrder.filter(t=>!!this.saveData.discoveredBehaviors[t]).length}syncHudStats(){this.hud.updateStats(this.countNormalDiscovered(),ti.behaviorOrder.length,this.saveData.photos.length,!!this.saveData.stage01Completed)}destroy(){if(!this.destroyed){this.destroyed=!0,this.rafId!==null&&(window.cancelAnimationFrame(this.rafId),this.rafId=null),this.completionRevealTimer!==null&&(window.clearTimeout(this.completionRevealTimer),this.completionRevealTimer=null),this.resizeObserver?.disconnect(),this.resizeObserver=null;for(const t of this.cleanupListeners)t();this.cleanupListeners=[],this.input?.destroy(),this.ambient?.destroy(),this.sfx?.destroy(),this.audio?.destroy(),this.archiveModal?.destroy(),this.settingsModal?.destroy(),this.completionModal?.destroy(),this.hd2d?.destroy()}}}const vh={masterVolume:.8,bgmVolume:.72,seVolume:.85,muted:!1,graphicsQuality:"high",cameraFilterIntensity:.22},nM={version:1,settings:{...vh},discoveredBehaviors:{},photos:[],unlockedAchievements:[],totalShots:0,stage01Completed:!1,stage01CompletedAt:null,bestScoreEver:0,bestRankEver:null,rankSCount:0},iM="uma_lab_storage_v1",sM=1,ha="save_store",Ku="primary_save",Pc="uma_lab_save_v1",aM=36;class rM{platformName="web";db=null;onAchievementCallback;constructor(t){this.onAchievementCallback=t}async init(){if(!(typeof indexedDB>"u"))try{this.db=await new Promise((t,e)=>{const n=indexedDB.open(iM,sM);n.onupgradeneeded=()=>{const i=n.result;i.objectStoreNames.contains(ha)||i.createObjectStore(ha)},n.onsuccess=()=>t(n.result),n.onerror=()=>e(n.error)})}catch{this.db=null}}async loadSaveData(){let t=null;if(this.db)try{t=await new Promise((e,n)=>{const r=this.db.transaction(ha,"readonly").objectStore(ha).get(Ku);r.onsuccess=()=>e(r.result??null),r.onerror=()=>n(r.error)})}catch{t=null}if(!t)try{const e=window.localStorage.getItem(Pc);e&&(t=JSON.parse(e))}catch{t=null}return this.mergeWithDefaults(t)}async saveSaveData(t){const e={...t,photos:t.photos.slice(0,aM)};if(this.db)try{await new Promise((n,i)=>{const l=this.db.transaction(ha,"readwrite").objectStore(ha).put(e,Ku);l.onsuccess=()=>n(),l.onerror=()=>i(l.error)});return}catch{}try{const n={...e,photos:e.photos.slice(0,8)};window.localStorage.setItem(Pc,JSON.stringify(n))}catch{const n={};for(const[a,r]of Object.entries(e.discoveredBehaviors))r&&(n[a]={...r,bestPhotoDataUrl:void 0});const i={...e,discoveredBehaviors:n,photos:[]};try{window.localStorage.setItem(Pc,JSON.stringify(i))}catch{}}}async exportEvidencePng(t,e){const n=URL.createObjectURL(t);try{const i=document.createElement("a");i.href=n,i.download=e,document.body.appendChild(i),i.click(),document.body.removeChild(i)}finally{window.setTimeout(()=>URL.revokeObjectURL(n),1500)}}async unlockAchievement(t){return this.onAchievementCallback?.(t),!0}async openExternalUrl(t){window.open(t,"_blank","noopener,noreferrer")}async toggleFullscreen(){if(!document.fullscreenEnabled)return!1;try{return document.fullscreenElement?(await document.exitFullscreen(),!1):(await document.documentElement.requestFullscreen(),!0)}catch{return!!document.fullscreenElement}}isFullscreen(){return!!document.fullscreenElement}mergeWithDefaults(t){return t?{version:1,settings:{...vh,...t.settings??{}},discoveredBehaviors:t.discoveredBehaviors??{},photos:Array.isArray(t.photos)?t.photos:[],unlockedAchievements:Array.isArray(t.unlockedAchievements)?t.unlockedAchievements:[],totalShots:typeof t.totalShots=="number"?t.totalShots:0,stage01Completed:!!t.stage01Completed,stage01CompletedAt:typeof t.stage01CompletedAt=="number"?t.stage01CompletedAt:null,bestScoreEver:typeof t.bestScoreEver=="number"?t.bestScoreEver:0,bestRankEver:t.bestRankEver??null,rankSCount:typeof t.rankSCount=="number"?t.rankSCount:0}:{...nM,settings:{...vh},discoveredBehaviors:{},photos:[],unlockedAchievements:[]}}}async function oM(){const s=document.getElementById("stage-container"),t=document.getElementById("ui-root");if(!s||!t)throw new Error("Missing #stage-container or #ui-root mount elements");const e=new rM;await new eM(s,t,e).start()}oM();
