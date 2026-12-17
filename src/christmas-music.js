/* Traditional carol melody. The music-box sound is synthesized, not a sampled recording. */
function renderChristmasMusic(rate=24000){
 const beat=.51;
 const line=[[67,1],[72,1],[72,.5],[74,.5],[72,.5],[71,.5],[69,1],[69,1],[69,1],
  [74,1],[74,.5],[76,.5],[74,.5],[72,.5],[71,1],[67,1],[67,1],
  [76,1],[76,.5],[77,.5],[76,.5],[74,.5],[72,1],[69,1],[67,.5],[67,.5],
  [69,1],[74,1],[71,1],[72,2]];
 const beats=line.reduce((sum,[,duration])=>sum+duration,0);
 const data=new Float32Array(Math.ceil((beats*beat+.66)*rate));
 function bell(note,start,span,gain){
  const at=Math.round(start*rate),length=Math.min(data.length-at,Math.ceil(span*rate));
  const hz=440*Math.pow(2,(note-69)/12),radians=2*Math.PI*hz/rate;
  for(let i=0;i<length;i++){
   const t=i/rate,fade=Math.min(1,t*150,(length-i)/rate*27);
   data[at+i]+=gain*fade*(Math.sin(i*radians)*Math.exp(-4.7*t)
    +.29*Math.sin(i*radians*2.006)*Math.exp(-9.6*t)
    +.10*Math.sin(i*radians*3.99)*Math.exp(-17*t));
  }
 }
 let pos=0;
 for(const [note,len] of line){bell(note,pos*beat,.36+len*beat,.105);pos+=len}
 const chords=[[48,55,64],[53,57,60],[50,57,65],[55,59,62],[48,55,64],[53,60,65],[55,59,62],[48,55,64]];
 chords.forEach((notes,i)=>notes.forEach((note,k)=>bell(note,(1+i*3+k*.56)*beat,.8,.022)));
 return data;
}

function createChristmasMusic(buttons,Audio=window.AudioContext||window.webkitAudioContext){
 let context,buffer,source,bus,at=0,offset=0,wanted=false,blocked=false,epoch=0,autoOpening=false,muted=false,openingId=0;
 try{muted=localStorage.getItem("christmas-music")==='off'}catch{}
 function refresh(){
  for(const button of buttons){
   const label=uiPhrase(wanted?'Stop Christmas music':'Play Christmas music');
   button.setAttribute('aria-pressed',String(wanted));
   button.setAttribute('aria-label',label);button.title=label;
  }
 }
 function stop(remember){
  epoch++;
  if(source){
   if(remember){const elapsed=offset+Math.max(0,context.currentTime-at);offset=source.loop?elapsed%buffer.duration:Math.min(buffer.duration,elapsed)}
   source.onended=null;
   try{source.stop();source.disconnect()}catch{}
   source=null;
  }
  if(!remember)offset=0;
 }
 async function sync(){
  if(!wanted||blocked||document.hidden){stop(wanted);return}
  if(source)return;
  const run=++epoch;
  try{
   if(!Audio)throw Error('Audio unavailable');
   if(!context){
    context=new Audio();
    bus=context.createGain();bus.gain.value=.83;bus.connect(context.destination);
   }
   if(context.state!=='running')await context.resume();
   if(run!==epoch||!wanted||blocked||document.hidden)return;
   if(!buffer){
    const audio=renderChristmasMusic();
    buffer=context.createBuffer(1,audio.length,24000);
    buffer.getChannelData(0).set(audio);
   }
   if(offset>=buffer.duration-.02){wanted=false;offset=0;refresh();return}
   const node=context.createBufferSource();node.buffer=buffer;node.loop=autoOpening;node.connect(bus);
   source=node;at=context.currentTime;
   node.onended=()=>{
    if(source!==node)return;
    source=null;node.disconnect();wanted=false;offset=0;refresh();
   };
   node.start(0,offset);
  }catch{
   if(run!==epoch)return;
   wanted=false;stop(false);refresh();
  }
 }
 for(const button of buttons){
  button.addEventListener('click',event=>{
   if(!event.isTrusted)return;
   wanted=!wanted;autoOpening=false;muted=!wanted;
   try{localStorage.setItem("christmas-music",muted?'off':'on')}catch{}
   refresh();sync();
  });
 }
 document.addEventListener('visibilitychange',sync);
 document.addEventListener('xmas-language-change',refresh);
 window.addEventListener('pagehide',()=>{wanted=false;stop(false);refresh()});
 refresh();
 function opened(){if(!autoOpening)return;autoOpening=false;openingId++;wanted=false;stop(false);refresh()}
 return {
  voice(active){blocked=active;sync()},
  open(event,newSequence=false){
   if(!event?.isTrusted||muted||!Audio)return;
   if(wanted){if(newSequence&&autoOpening)openingId++;return}
   autoOpening=true;openingId++;wanted=true;refresh();sync();
  },
  opened,
  openedAfter(animation){
   if(!autoOpening)return;
   if(!animation){opened();return}
   const sequence=openingId;
   const settle=()=>{if(sequence===openingId)opened()};
   Promise.resolve(animation).then(settle,settle);
  }
 };
}

/* An actual media element lets Safari start the track directly inside the tap.
   No source is assigned before the visitor taps or opens a card. */
function createHostedChristmasMusic(buttons,url,Media=window.Audio){
 let audio=null,wanted=false,playing=false,pending=false,autoOpening=false,voiceActive=false,muted=false,attempt=0,openingId=0;
 try{muted=localStorage.getItem('christmas-music')==='off'}catch{}
 function refresh(){
  const label=uiPhrase(playing?'Stop Christmas music':pending?'Starting Christmas music':'Play Christmas music');
  for(const button of buttons){
   button.setAttribute('aria-pressed',String(playing));
   button.setAttribute('aria-label',label);button.title=label;
  }
 }
 function reset(hold=false){
  attempt++;pending=false;playing=false;
  if(audio){
   audio.pause();
   if(!hold){try{audio.currentTime=0}catch{}}
  }
  refresh();
 }
 function fail(run){
  if(run!==attempt)return;
  const wasManual=!autoOpening;
  wanted=false;autoOpening=false;
  reset();
  if(wasManual)showToast(uiPhrase('Music could not start. Tap the music icon to try again.'));
 }
 function sync(){
  if(!wanted||voiceActive||document.hidden){reset(wanted);return}
  if(pending||playing)return;
  const run=++attempt;
  try{
   if(!audio){
    audio=new Media();
    audio.preload='none';
    audio.id='christmas-music-track';audio.hidden=true;document.body?.append(audio);
    audio.src=url;
    audio.addEventListener('pause',()=>{
     if(!audio.paused||pending||!playing)return;
     playing=false;refresh();
    });
    audio.addEventListener('ended',()=>{
     if(!audio.ended)return;
     wanted=false;autoOpening=false;reset();
    });
   }
   audio.loop=autoOpening;
   pending=true;refresh();
   // Must be called synchronously here, not after a fetch, timer or await.
   Promise.resolve(audio.play()).then(()=>{
    if(run!==attempt)return;
    pending=false;playing=!audio.paused;refresh();
   },()=>fail(run));
  }catch{fail(run)}
 }
 function finishOpening(){
  if(!autoOpening)return;
  openingId++;autoOpening=false;wanted=false;reset();
 }
 for(const button of buttons)button.addEventListener('click',event=>{
  if(!event.isTrusted)return;
  wanted=!(playing||pending);
  autoOpening=false;muted=!wanted;
  try{localStorage.setItem('christmas-music',muted?'off':'on')}catch{}
  sync();
 });
 document.addEventListener('visibilitychange',sync);
 document.addEventListener('xmas-language-change',refresh);
 window.addEventListener('pagehide',()=>{wanted=false;autoOpening=false;reset()});
 refresh();
 return {
  voice(active){voiceActive=active;sync()},
  open(event,newSequence=false){
   if(!event?.isTrusted||muted)return;
   if(wanted){if(newSequence&&autoOpening)openingId++;sync();return}
   wanted=true;autoOpening=true;openingId++;sync();
  },
  opened:finishOpening,
  openedAfter(animation){
   if(!autoOpening)return;
   if(!animation){finishOpening();return}
   const sequence=openingId;
   const settle=()=>{if(sequence===openingId)finishOpening()};
   Promise.resolve(animation).then(settle,settle);
  }
 };
}
