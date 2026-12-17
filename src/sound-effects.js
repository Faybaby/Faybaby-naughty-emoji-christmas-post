// Tiny synthesized Foley cues. The page never starts audio without a gesture.
const xmasSfx=(()=>{
 const key='xmas-sound-effects';
 let enabled=true,ctx=null,bus=null,grain=null,resuming=null,lastScratch=-Infinity;
 let nextStroke=0,previousMs=-1,strokeIndex=0,lastPencil=-Infinity,session=0;
 const active=new Set();
 try{enabled=localStorage.getItem(key)!=='off'}catch{}
 function refresh(){
  for(const button of document.querySelectorAll('.xmas-sfx')){
   button.setAttribute('aria-pressed',String(enabled));
   button.dataset.enabled=String(enabled);
  }
 }
 function stop(){
  session++;
  for(const source of active){
   try{source.stop()}catch{}
  }
  active.clear();
  previousMs=-1;nextStroke=strokeIndex=0;
  lastScratch=lastPencil=-Infinity;
 }
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
 window.addEventListener('pagehide',stop);
 document.addEventListener('click',e=>{
  if(!e.isTrusted||!e.target.closest?.('.xmas-sfx'))return;
  enabled=!enabled;
  try{localStorage.setItem(key,enabled?'on':'off')}catch{}
  if(!enabled)stop();
  else prepare(e);
  if(bus)bus.gain.value=enabled ? .48 : 0;
  refresh();
 });
 function prepare(event){
  if(!enabled||document.hidden||!event?.isTrusted)return null;
  try{
   const Audio=window.AudioContext||window.webkitAudioContext;
   if(!Audio)return null;
   if(!ctx){ctx=new Audio();bus=ctx.createGain();bus.gain.value=.48;bus.connect(ctx.destination)}
   if(ctx.state!=='running'&&!resuming){
    resuming=Promise.resolve(ctx.resume()).catch(()=>{}).finally(()=>{resuming=null});
   }
   return ctx;
  }catch{return null}
 }
 // Unlock before the handler that starts an animation. A synthetic quiz click
 // must never activate an AudioContext. A touch may only unlock on release.
 function unlock(e){
  if(e.repeat||e.target?.closest?.('.xmas-sfx')||ctx?.state==='running')return;
  if(e.type!=='pointerdown'||e.pointerType==='mouse')prepare(e);
 }
 for(const type of ['pointerdown','touchend','keydown','click']){
  document.addEventListener(type,unlock,{capture:true,passive:true});
 }
 function track(source,...nodes){
  active.add(source);
  source.onended=()=>{
   active.delete(source);source.disconnect();
   for(const node of nodes)node.disconnect();
  };
 }
 function tone(hz,at,sec,volume,type='sine',endHz=hz){
  const osc=ctx.createOscillator(),amp=ctx.createGain();
  osc.type=type;osc.frequency.setValueAtTime(hz,at);
  if(endHz!==hz)osc.frequency.exponentialRampToValueAtTime(endHz,at+sec*.52);
  amp.gain.setValueAtTime(.0001,at);
  amp.gain.exponentialRampToValueAtTime(volume,at+(endHz===hz ? .013 : .003));
  amp.gain.exponentialRampToValueAtTime(.0001,at+sec);
  osc.connect(amp);amp.connect(bus);
  track(osc,amp);
  osc.start(at);osc.stop(at+sec);
 }
 function texture(at,sec,volume,low,high,body=0,q=.8){
  if(!grain){
   grain=ctx.createBuffer(1,ctx.sampleRate,ctx.sampleRate);
   const samples=grain.getChannelData(0);
   for(let i=0;i<samples.length;i++)samples[i]=Math.random()*2-1;
  }
  const source=ctx.createBufferSource(),band=ctx.createBiquadFilter(),amp=ctx.createGain();
  source.buffer=grain;
  band.type='bandpass';band.frequency.setValueAtTime(low,at);
  band.frequency.exponentialRampToValueAtTime(high,at+sec);band.Q.value=q;
  amp.gain.setValueAtTime(.0001,at);
  amp.gain.linearRampToValueAtTime(volume,at+Math.min(.012,sec*.14));
  if(body)amp.gain.linearRampToValueAtTime(volume*.55,at+body*sec);
  amp.gain.exponentialRampToValueAtTime(.0001,at+sec);
  source.connect(band);band.connect(amp);amp.connect(bus);
  track(source,band,amp);
  source.start(at,Math.random()*(.98-sec),sec);
 }
 function ready(){return enabled&&!document.hidden&&ctx?.state==='running'}
 function cue(kind){
  if(!enabled||!ctx||document.hidden)return;
  const request=session;
  function fire(){
   if(request!==session||!ready())return;
   try{
    const t=ctx.currentTime+.008;
    if(kind==='scratch'){
     if(t-lastScratch<.105)return;
     lastScratch=t;
     texture(t,.09,.16,2300,1250);
    }else if(kind==='envelope'){
     texture(t,.17,.27,2900,720);
     tone(523.25,t+.025,.13,.11,'triangle');
    }else if(kind==='correct'){
     tone(659.25,t,.23,.20);
     tone(1046.5,t+.084,.32,.17,'triangle');
    }else if(kind==='mail'){
     texture(t,.16,.186,2100,980,.44);
     tone(783.99,t+.035,.34,.14);
     tone(1174.66,t+.138,.42,.10);
    }else if(kind==='turn'){
     // A leaf lifts, flutters twice and settles on the other side.
     texture(t,.16,.219,750,4000,.54);
     texture(t+.094,.22,.201,3600,610,.52);
     texture(t+.144,.12,.219,1300,420,.3);
     texture(t+.268,.11,.265,880,270,.18);
    }else if(kind==='stamp'){
     texture(t,.071,.36,2600,610,.17);
     tone(225,t,.145,.28,'sine',92);
     tone(414,t+.004,.082,.094,'sine',205);
     texture(t+.058,.064,.13,940,450);
    }
   }catch{} // Audio support cannot block a card.
  }
  if(ready())fire();
  else if(resuming){
   const expires=performance.now()+250;
   resuming.then(()=>{if(performance.now()<expires)fire()});
  }
 }
 function play(kind,event){if(prepare(event))cue(kind)}
 // Follow the drawing clock. Skipped frames drop strokes instead of scheduling
 // a backlog. The longer curves give way to softer back-and-forth hatching.
 const contours=[108,174,128,246,94,142,213,125,183,116];
 const hatching=[87,89,96,79,141,105,86,118];
 function stroke(ms){
  if(!ready()||!Number.isFinite(ms)||ms<0||ms>=4130)return;
  if(ms<previousMs){strokeIndex=nextStroke=0}
  previousMs=ms;
  if(ms<nextStroke||ctx.currentTime-lastPencil<.043)return;
  lastPencil=ctx.currentTime;
  const color=ms>=1810,pattern=color?hatching:contours;
  const n=strokeIndex++,gap=pattern[n%pattern.length];
  nextStroke=ms+gap-7;
  const t=lastPencil+.005,sec=Math.min(.16,gap*.00091);
  const pitch=(.89+.22*Math.random())*(color?1780:2440);
  const volume=(.8+.28*Math.random())*(color ? .169 : .205);
  try{
   // Lead on toothy paper and the much finer hiss at the pencil tip.
   texture(t,sec,volume,pitch,pitch*(n%2 ? .59 : 1.44),color ? .68 : .51,1.28);
   texture(t+.003,sec*.81,volume*.33,4400,3250,.4,1.55);
  }catch{}
 }
 return {prepare,play,refresh,cue,stroke,stop};
})();
