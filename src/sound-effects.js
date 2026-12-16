// Short, synthesized cues. No downloads, background music, or speech changes.
const xmasSfx=(()=>{
 const key='xmas-sound-effects';
 let enabled=true,ctx=null,bus=null,grain=null,resuming=null,playingAfterResume=false,lastScratch=-Infinity;
 try{enabled=localStorage.getItem(key)!=='off'}catch{}
 function refresh(){
  for(const button of document.querySelectorAll('.xmas-sfx')){
   button.setAttribute('aria-pressed',String(enabled));
   button.dataset.enabled=String(enabled);
  }
 }
 document.addEventListener('click',e=>{
  if(!e.isTrusted || !e.target.closest('.xmas-sfx'))return;
  enabled=!enabled;
  try{localStorage.setItem(key,enabled?'on':'off')}catch{}
  if(bus)bus.gain.value=enabled ? .48 : 0;
  refresh();
 });
 function prepare(event){
  if(!enabled||!event?.isTrusted) return null;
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
 function tone(hz,at,sec,volume,type='sine'){
  const osc=ctx.createOscillator(),amp=ctx.createGain();
  osc.type=type;osc.frequency.value=hz;
  amp.gain.setValueAtTime(.0001,at);
  amp.gain.exponentialRampToValueAtTime(volume,at+.013);
  amp.gain.exponentialRampToValueAtTime(.0001,at+sec);
  osc.connect(amp);amp.connect(bus);osc.onended=()=>{osc.disconnect();amp.disconnect()};
  osc.start(at);osc.stop(at+sec);
 }
 function texture(at,sec,volume,low,high){
  if(!grain){
   grain=ctx.createBuffer(1,Math.ceil(ctx.sampleRate*.20),ctx.sampleRate);
   const samples=grain.getChannelData(0);
   for(let i=0;i<samples.length;i++)samples[i]=Math.random()*2-1;
  }
  const source=ctx.createBufferSource(),band=ctx.createBiquadFilter(),amp=ctx.createGain();
  source.buffer=grain;
  band.type='bandpass';band.frequency.setValueAtTime(low,at);
  band.frequency.exponentialRampToValueAtTime(high,at+sec);band.Q.value=.8;
  amp.gain.setValueAtTime(.0001,at);
  amp.gain.linearRampToValueAtTime(volume,at+.012);
  amp.gain.exponentialRampToValueAtTime(.0001,at+sec);
  source.connect(band);band.connect(amp);amp.connect(bus);
  source.onended=()=>{source.disconnect();band.disconnect();amp.disconnect()};
  source.start(at,0,sec);
 }
 function play(kind,event){
  if(!prepare(event))return;
  function fire(){
   if(!enabled||ctx.state!=='running'||document.hidden)return;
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
    }
   }catch{} // Unsupported audio never blocks the card.
  }
  if(ctx.state==='running') fire();
  else if(resuming&&!playingAfterResume){
   playingAfterResume=true;
   const expires=performance.now()+250;
   resuming.then(()=>{playingAfterResume=false;if(performance.now()<expires)fire()});
  }
 }
 document.addEventListener('touchend',e=>{
  if(e.target.closest('#result-scratch-canvas,#unwrap-scratch-canvas,#folioFoil'))prepare(e);
 },{passive:true});
 return {prepare,play,refresh};
})();
