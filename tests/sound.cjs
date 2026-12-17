const fs=require('node:fs'), vm=require('node:vm'),assert=require('node:assert/strict');
const input=fs.readFileSync(process.argv[2]||'src/sound-effects.js','utf8');
function testSystem(opt={}){
 const events={},sources=new Set(),params={setValueAtTime(){},linearRampToValueAtTime(){},exponentialRampToValueAtTime(){}};
 let blocked=!!opt.muted,ctx,starts=0,settings=null;
 const node=()=>({connect(){},disconnect(){},gain:params,frequency:params,Q:{},start(at,offset,duration){starts++;if(duration!==undefined)this.end=at+duration;sources.add(this)},stop(t){if(!t)sources.delete(this)}});
 class Context{
  constructor(){ctx=this;if(opt.fail)throw new Error('Web Audio blocked')}
  state=opt.delay?'suspended':'running';sampleRate=44100;currentTime=0;
  resume=()=>new Promise(resolve=>{this.resumeNow=()=>{this.state='running';resolve()}});
  createGain=node;createOscillator=node;createBiquadFilter=node;createBufferSource=node;
  createBuffer=()=>({getChannelData:()=>new Float32Array(1000)});
 }
 const observe=(k,fn)=>{(events[k]??=[]).push(fn)};
 const button={dataset:{},setAttribute(k,v){button[k]=v}};
 const document={hidden:false,addEventListener:observe,querySelectorAll:()=>[button]};
 const window={addEventListener:observe,AudioContext:opt.unsupported?undefined:Context};
 const api=vm.runInNewContext(input+'\nxmasSfx',{document,window,localStorage:{getItem:()=>blocked?'off':'on',setItem(k,v){settings=v}},performance});
 const send=(k,trusted=true,toggle=false)=>events[k].forEach(fn=>fn({type:k,target:{closest:()=>toggle?button:null},isTrusted:trusted}));
 const toggle=()=>send('click',true,true);
 return {api,button,document,send,toggle,sources,get ctx(){return ctx},get starts(){return starts},get settings(){return settings}};
}
async function check(){
 for(const event of ['touchend','keydown','click']){
  const s=testSystem(),fx=s.api;
  s.send(event,false);fx.cue('turn');fx.cue('flick');fx.stroke(0);fx.play('scratch',{isTrusted:false});
  assert.equal(s.ctx,undefined);
  s.send(event);
  for(const key of ['turn','stamp','mail','pleat','fan','lift']){const p=s.starts;fx.cue(key);assert(s.starts>p)}
  for(const key of ['envelope','correct','scratch']){const p=s.starts;fx.play(key,{isTrusted:true});assert(s.starts>p)}
  const p=s.starts;fx.play('scratch',{isTrusted:true});assert.equal(s.starts,p);
  let count=0;
  for(let ms=0;ms<4240;ms+=8){
   s.ctx.currentTime=ms/1000;
   const before=s.starts;fx.stroke(ms);fx.stroke(ms);
   if(s.starts!==before){count++;assert.equal(s.starts,before+2)}
  }
  assert(count>=26&&count<=46,'stroke rate');
  s.toggle();assert.equal(s.sources.size,0);assert.equal(s.settings,'off');
  assert.equal(s.button['aria-pressed'],'false');const muted=s.starts;
  fx.stroke(0);fx.cue('mail');fx.cue('flick');fx.cue('domino');fx.play('envelope',{isTrusted:true});assert.equal(s.starts,muted);
  s.toggle();assert.equal(s.settings,'on');fx.cue('turn');assert(s.starts>muted);
  s.document.hidden=true;s.send('visibilitychange');assert.equal(s.sources.size,0);
  fx.cue('turn');fx.cue('flick');fx.stroke(0);assert.equal(s.sources.size,0);
  s.document.hidden=false;fx.stroke(0);assert(s.sources.size>0);
  fx.stop();assert.equal(s.sources.size,0);
 }
 const packet=testSystem();
 packet.send('click');
 for(let i=0;i<26;i++){
  const now=i*.072;
  packet.ctx.currentTime=now;packet.api.cue('flick');
  packet.ctx.currentTime=now+.02;packet.api.cue('flick');
  assert.equal(packet.starts,2*(i+1),'one edge and one landing per release');
  assert([...packet.sources].every(s=>s.end<=now+.07),'each release decays within 70 ms');
 }
 packet.api.stop();assert.equal(packet.sources.size,0);
 packet.api.cue('flick');assert.equal(packet.sources.size,2,'stop resets the release clock');
 const deck=testSystem();
 deck.send('click');
 for(let i=0;i<21;i++){
  deck.ctx.currentTime=i*.081;
  deck.api.cue('domino');deck.api.cue('domino');
  assert.equal(deck.starts,2*(i+1),'one contact per domino beat');
 }
 deck.api.stop();assert.equal(deck.sources.size,0);
 deck.api.cue('domino');assert.equal(deck.sources.size,2,'stop resets the impact clock');
 for(const opt of [{fail:true},{unsupported:true},{muted:true}]){
  const s=testSystem(opt);
  s.send('touchend');s.api.cue('stamp');s.api.stroke(10);s.api.play('envelope',{isTrusted:true});assert.equal(s.starts,0);
 }
 for(const stop of [true,false]){
  const s=testSystem({delay:true});s.send('click');s.api.cue('mail');
  assert.equal(s.starts,0);if(stop)s.api.stop();s.ctx.resumeNow();
  await new Promise(resolve=>setImmediate(resolve));assert.equal(s.starts,stop?0:3);
 }
 console.log('Sound effects OK · trusted input, mute, hidden tab, stop, timing, unsupported and blocked audio, resume cancellation');
}
check().catch(e=>{console.error(e);process.exitCode=1});
