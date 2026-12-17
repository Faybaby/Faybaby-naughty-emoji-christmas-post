// Retained slot IDs: previously shared v=0/1/2 links remain compatible.
const narrationStyles=[
 {id:'tiny',clipRate:1.29,rate:.91,pitch:1.86,volume:.82,filters:[['highpass',192,0],['peaking',2150,4],['lowpass',7100,0]],drive:0,echo:0,wet:0},
 {id:'whisper',clipRate:.92,rate:.72,pitch:.89,volume:.64,filters:[['highpass',590,0],['peaking',1350,-8],['highshelf',3400,10]],drive:0,echo:0,wet:0},
 {id:'sprite',clipRate:1.37,rate:1.22,pitch:1.72,volume:.78,filters:[['highpass',290,0],['peaking',1900,8],['highshelf',4150,4]],drive:1.4,echo:.064,wet:.20}
];
function styleRecording(audio,style){
 for(const key of ['preservesPitch','webkitPreservesPitch','mozPreservesPitch']){
  if(key in audio)audio[key]=false;
 }
 audio.playbackRate=style.clipRate;audio.volume=style.volume;
}
function styleDeviceReading(utterance,style){
 utterance.pitch=style.pitch;utterance.rate=style.rate;utterance.volume=style.volume;
}
let narratorContext;
function prepareNarrator(){
 try{
  const Context=window.AudioContext||window.webkitAudioContext;
  if(!Context)return;
  narratorContext??=new Context();
  if(narratorContext.state==='suspended')narratorContext.resume().catch(()=>{});
 }catch{}
}
function connectNarration(sound,style){
 const ctx=narratorContext;
 if(!ctx||ctx.state!=='running')return null;
 const nodes=[];
 let media;
 const add=node=>{nodes.push(node);return node};
 const cleanup=()=>{for(const node of nodes){try{node.disconnect()}catch{}}};
 try{
  const limiter=add(ctx.createDynamicsCompressor());
  limiter.threshold.value=-20;limiter.knee.value=18;limiter.ratio.value=7;limiter.attack.value=.006;limiter.release.value=.18;
  let first,tail;
  function link(node){if(tail)tail.connect(node);else first=node;tail=node}
  for(const [type,hz,gain] of style.filters){const f=add(ctx.createBiquadFilter());f.type=type;f.frequency.value=hz;f.gain.value=gain;f.Q.value=.85;link(f)}
  if(style.drive){
   const shaper=add(ctx.createWaveShaper());shaper.oversample='2x';
   shaper.curve=Float32Array.from({length:1024},(_,i)=>Math.tanh(style.drive*(2*i/1023-1))/Math.tanh(style.drive));link(shaper);
  }
  const volume=add(ctx.createGain());volume.gain.value=style.id==='whisper'?.80:style.id==='tiny'?.74:.63;link(volume);
  tail.connect(limiter);
  if(style.echo){
   const delay=add(ctx.createDelay(.25)),wet=add(ctx.createGain());
   delay.delayTime.value=style.echo;wet.gain.value=style.wet;tail.connect(delay);delay.connect(wet);wet.connect(limiter);
  }
  limiter.connect(ctx.destination);
  media=add(ctx.createMediaElementSource(sound));media.connect(first);
  return cleanup;
 }catch{
  cleanup();
  if(media){try{media.connect(ctx.destination);return ()=>media.disconnect()}catch{}}
  return null;
 }
}
function chooseNarrator(voices,language,style){
 const matching=voices.filter(v=>v.lang.slice(0,2).toLowerCase()===language.slice(0,2));
 const taste={tiny:/junior|sandy|samantha|kathy|ava|zoe|sakura|ting.ting|mei.jia|mónica|monica|paulina/i,whisper:/whisper|serena|samantha|ava|aria|moira/i,sprite:/zarvox|bells|junior|jester|sandy|flo|kathy/i};
 const rank=v=>Number(v.localService)*8+Number(taste[style.id]?.test(v.name))*8+Number(v.lang===language)*2+Number(v.default);
 return matching.sort((a,b)=>rank(b)-rank(a))[0];
}
