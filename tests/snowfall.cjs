const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const base='https://animatedxmascards.com/snowfall-christmas-cards/';
const html=fs.readFileSync('dist'+new URL(base).pathname+'index.html','utf8');
const script=new vm.Script(fs.readFileSync('dist'+html.match(/<script defer src="([^"]+)"/)[1],'utf8'));
const ids=['to','wish','from'];
const limits=ids.map(id=>Number(html.match(new RegExp('id="'+id+'"[^>]*maxlength="(\\d+)"'))[1]));
for(const path of ['snow_sample_open','snow_make_start','snow_link_copied']){
 assert(!fs.existsSync('dist'+new URL(base).pathname+path+'.txt'),'no legacy counting files');
}
const track=html.match(/data-track="([^"]+)"/)[1];

const downloads=[...html.matchAll(/href="(\/wallpapers\/[^"]+\.jpg)" download/g)].map(m=>m[1]);
assert.equal(new Set(downloads).size,3);
for(const full of downloads){
 const thumb=full.replace(/\.jpg$/,'.webp');
 assert(html.includes('src="'+thumb+'"'));
 assert(!html.includes('src="'+full+'"'),'load full-size wallpapers only on demand');
 assert.equal(fs.readFileSync('dist'+full).readUInt16BE(),0xffd8);
 assert(fs.statSync('dist'+thumb).size<100*1024);
}

// Run the published bundle in a fresh context for every recipient, using the tap fallback.
function openCard(hash='',prefs={},analytics={}){
 const elements={},events=[],measurement=[],audio=[],copies=[];
 function element(){
  const listeners={};
  return {
   classList:{toggle(name,force){return !!force}},
   dataset:{},value:'',textContent:'',getContext(){return null},querySelector(){return this},
   setAttribute(k,v){this[k]=v},removeAttribute(k){delete this[k]},
   addEventListener(k,fn){(listeners[k]??=new Set()).add(fn)},
   removeEventListener(k,fn){listeners[k]?.delete(fn)},
   fire(k,payload=true){listeners[k]?.forEach(fn=>fn(typeof payload==='object'?payload:{isTrusted:payload}))},
   insertBefore(){},querySelectorAll(){return []},toggleAttribute(){},remove(){},append(){},before(){},showModal(){this.open=true},close(){this.open=false},focus(){},scrollIntoView(){},setCustomValidity(){},select(){},setSelectionRange(){}
  };
 }
 const el=id=>elements[id]??=element();
 ids.forEach((id,i)=>el(id).maxLength=limits[i]);
 el('words').textContent='A sample wish';
 el('studio').dataset.track=track;
 const document={...element(),documentElement:element(),getElementById:el,querySelectorAll:()=>[],visibilityState:'visible',
  body:{appendChild(node){audio.push(node)}},execCommand:()=>false,
  createElement(tag){
   if(tag==='div')return element();
   if(tag==='canvas')return {getContext:()=>({createRadialGradient:()=>({addColorStop(){}}),fillRect(){}})};
   assert.equal(tag,'audio');
   return {...element(),play(){this.paused=false;return Promise.resolve()},pause(){this.paused=true},load(){},remove(){}};
  }
 };
 const navigator={clipboard:{async writeText(url){copies.push(url)}},...prefs};
 const win=element();
 win.xmasMeasure=name=>{if(analytics.enabled&&!prefs.globalPrivacyControl&&prefs.doNotTrack!=='1')measurement.push(name)};
 script.runInNewContext({
  document,navigator,window:win,location:new URL(base+'?campaign=test'+hash),URL,TextDecoder,TextEncoder,btoa,atob,
  matchMedia:()=>({matches:true}),ResizeObserver:class{observe(){}},cancelAnimationFrame(){},
  async fetch(url,opts){events.push({url:String(url),...opts})}
 });
 function preview(values,music){
  el('make').onclick();
  ids.forEach((id,i)=>el(id).value=values[i]);
  el('include-music').checked=music;
  el('editor').onsubmit({preventDefault(){}});
  return el('link').value;
 }
 return {el,preview,document,navigator,events,measurement,audio,copies};
}

async function check(){
 const unicode=['冬雪 🎄','Joyeux Noël!\n愛と平和 ☃️ #&? <b>✨</b>','Zoë & دل'];
 const full=limits.map(n=>'雪'.repeat(n));
 for(const [values,music] of [[unicode,true],[unicode,false],[full,true],[['','Hi',''],false]]){
  const sender=openCard(),url=sender.preview(values,music);
  assert(url.startsWith(base+'#card='));
  const hash=new URL(url).hash;
  assert.match(hash,/^#card=[\w-]{1,2400}$/);
  assert.equal(sender.audio.length,0);
  for(const id of ['sms','whatsapp'])assert(decodeURIComponent(sender.el(id).href).endsWith(url));
  const {el,audio,events}=openCard(hash);
  assert.equal(el('studio').dataset.view,'received');
  assert.equal(el('foil').hidden,false);
  el('foil').onclick({detail:1});
  assert.equal(el('foil').hidden,true);
  assert.equal(el('dear').textContent,values[0]?'To '+values[0]:'');
  assert.equal(el('words').textContent,values[1]);
  assert.equal(el('signed').textContent,values[2]?'— '+values[2]:'');
  assert.equal(el('play').hidden,!music);
  assert.equal(audio.length,0);
  el('make').onclick();
  assert.deepEqual(ids.map(id=>el(id).value),['','A sample wish','']);
  assert.deepEqual(events,[]);
 }

 const raw=fields=>Buffer.from(JSON.stringify(fields)).toString('base64url');
 const valid=[1,...unicode,true];
 const padded=n=>Buffer.from('[1,"","Hi","",true]'.padEnd(n)).toString('base64url');
 assert.equal(openCard('#card='+padded(1800)).el('studio').dataset.view,'received');
 const bad=['','!','a',padded(1801),Buffer.from([1,128,0,1]).toString('base64url'),
  raw([2,...unicode,true]),raw([...valid,'extra']),raw([1,'','  ','',true]),raw([1,{},'Hi','',true])];
 for(const flag of [0,1,'false',null])bad.push(raw([1,...unicode,flag]));
 for(const [i,n] of limits.entries()){
  const fields=valid.slice();fields[i+1]='a'.repeat(n+1);bad.push(raw(fields));
 }
 for(const payload of bad){
  const {el,events,audio}=openCard('#card='+payload);
  assert.equal(el('invalid').hidden,false);
  assert.equal(el('studio').dataset.view,'sample');
  assert.deepEqual(events,[]);assert.deepEqual(audio,[]);
 }

 const editor=openCard();
 editor.el('make').onclick();
 editor.el('wish').value='Keep my words';
 editor.el('snow-prints').onclick({target:{closest:()=>({dataset:{print:'2'}})}});
 editor.el('editor').onsubmit({preventDefault(){}});
 const recipientLink=editor.el('snow-test').href;
 assert.equal(recipientLink,editor.el('link').value);
 assert(decodeURIComponent(editor.el('snow-mail').href).endsWith(recipientLink));
 const opened=openCard(new URL(recipientLink).hash);
 assert.match(opened.el('snow-art').src,/rose-ribbon/);
 opened.el('foil').onclick({detail:1});
 assert.equal(opened.el('words').textContent,'Keep my words');
 const carousel=openCard();
 const cardEl=carousel.el('snow-card');
 const pointer=(x,y,secret=false)=>({isPrimary:true,button:0,pointerId:6,clientX:x,clientY:y,target:{closest:()=>secret?{}:null}});
 function drag(dx,dy,secret=false){cardEl.fire('pointerdown',pointer(150,90,secret));cardEl.fire('pointerup',pointer(150+dx,90+dy,secret));}
 assert.equal(carousel.el('snow-rack').hidden,false);
 drag(-65,7,true);assert.equal(carousel.el('snow-art').src,undefined,'gold foil does not navigate');
 drag(-65,90);assert.equal(carousel.el('snow-art').src,undefined,'vertical page scroll does not navigate');
 drag(-65,7);assert.match(carousel.el('snow-art').src,/snow-card-blue-hour/);
 carousel.el('foil').onclick({detail:1});assert.equal(carousel.el('foil').hidden,true);
 carousel.el('snow-next').onclick();assert.equal(carousel.el('foil').hidden,false);
 assert.match(carousel.el('snow-art').src,/snow-card-rose-ribbon/);
 cardEl.fire('keydown',{target:cardEl,key:'ArrowRight',preventDefault(){}});
 assert.match(carousel.el('snow-art').src,/snow-card-golden-wish/);
 assert.match(html,/>Preview a Snowy Card<\/button>/);
 assert.match(html,/>Use This Card<\/span>/);
 const chosenArt=carousel.el('snow-art').src;
 const sampleMessage=carousel.el('words').textContent;
 carousel.el('snow-preview').onclick();
 assert.equal(carousel.el('snow-try').open,true);
 assert.equal(carousel.el('editor').hidden,true);
 assert.equal(carousel.audio.length,0);
 carousel.el('snow-next').onclick();
 assert.equal(carousel.el('snow-art').src,chosenArt);
 carousel.el('snow-try').fire('cancel',{preventDefault(){}});
 assert.equal(carousel.el('snow-try').open,false);
 carousel.el('snow-preview').onclick();
 carousel.el('make').onclick();
 assert.equal(carousel.el('snow-try').open,false);
 assert.equal(carousel.el('wish').value,sampleMessage);
 assert.equal(carousel.el('snow-art').src,chosenArt);
 carousel.el('back').onclick();
 const swiped=carousel.preview(['A friend','Happy holidays!','Me'],false);
 const friend=openCard(new URL(swiped).hash);
 assert.equal(friend.el('snow-rack').hidden,true);
 assert.match(friend.el('snow-art').src,/snow-card-golden-wish/);
 friend.el('foil').onclick({detail:1});
 assert.equal(friend.el('words').textContent,'Happy holidays!');
 assert(html.indexOf('id="snow-card"')<html.indexOf('id="weather-post"'));
 assert(html.indexOf('id="weather-post"')<html.indexOf('id="wallpapers"'));
 assert(html.indexOf('id="wallpapers"')<html.indexOf('id="steps"'));
 assert.equal(openCard('#card='+raw([2,'','Hi','',true,'2'])).el('invalid').hidden,false);
 assert.equal(openCard('#card='+raw([2,'','Hi','',true,99])).el('invalid').hidden,false);

 const analytics={enabled:true};
 const {el,document,audio,events,preview,navigator,copies,measurement}=openCard('',{},analytics);
 el('play').fire('click',false);assert.equal(audio.length,0);
 el('play').fire('click');assert.equal(audio[0].src,track);
 el('mute').fire('click');assert.equal(audio[0].muted,true);
 el('play').fire('click');assert.equal(audio[0].paused,true);
 el('play').fire('click');assert.equal(audio[0].paused,false);
 document.hidden=true;document.fire('visibilitychange');
 document.hidden=false;document.fire('visibilitychange');
 assert(audio[0].paused);assert.equal(audio.length,1);
 el('play').fire('click');audio[1].fire('error');
 assert(el('sound-status').textContent);
 const url=preview(unicode,true);
 const clipboard=navigator.clipboard;
 navigator.clipboard=null;await el('copy').onclick();
 assert.deepEqual(measurement,['card_start'],'failed copies do not count');
 navigator.clipboard=clipboard;await el('copy').onclick();await el('copy').onclick();
 assert.deepEqual(copies,[url,url]);
 assert.deepEqual(events,[],'no legacy requests even with analytics enabled');
 assert.deepEqual(measurement,['card_start','card_link_copied','card_link_copied']);
 analytics.enabled=false;await el('copy').onclick();
 assert.deepEqual(measurement,['card_start','card_link_copied','card_link_copied'],'withdrawal stops measurement');
 assert.deepEqual(events,[]);
 for(const [prefs,allow] of [[{},undefined],[{},false],[{doNotTrack:'1'},true],[{globalPrivacyControl:true},true]]){
  const page=openCard('',prefs,{enabled:allow});page.preview(unicode,true);await page.el('copy').onclick();
  assert.deepEqual(page.events,[]);
  assert.deepEqual(page.measurement,[]);
 }
 console.log('Snowfall OK · private links, Unicode, limits, music, copy and event gating');
}
check().catch(e=>{console.error(e);process.exitCode=1});
