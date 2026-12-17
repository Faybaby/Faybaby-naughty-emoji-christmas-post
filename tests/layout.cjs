const a=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const root='dist/';
const html=fs.readFileSync(root+'index.html','utf8');
const offline=fs.readFileSync(root+'card-source.txt','utf8');
const part=(s,e)=>{let b=html.indexOf(s),t=html.indexOf(e,b+1);a(b>=0&&t>b);return html.slice(b,t)};
const ids=Array.from(html.matchAll(/art\/(\d+)\.webp/g),m=>Number(m[1]));
a.equal(ids.length,131);a.deepEqual([...ids].sort((x,y)=>x-y),Array.from({length:140},(_,i)=>i+1).filter(x=>x!==1&&(x<35||x>42)));
a.equal(fs.readdirSync(root+'art').length,131);
let index=0;
for(const m of offline.matchAll(/data:image\/webp;base64,([\w+/=]+)/g)){
 const file=root+'art/'+String(ids[index++]).padStart(2,'0')+'.webp';
 a(fs.readFileSync(file).equals(Buffer.from(m[1],'base64')));
}
a.equal(index,131);
const coverPairs=require('../src/covers.json');
const featureArt=[[115,108,114],[112,110,116],[120,113,122],[116,111,123],[117,109,119],[51,124,125],[45,125,62]];
for(let slot=0;slot<3;slot++)a.equal(new Set(featureArt.map(group=>group[slot])).size,featureArt.length);
a.deepEqual(featureArt[0],[115,108,114]);
const preferred=[false,true,true,true,true,false,false];
const named=art=>coverPairs.find(p=>p.image===art).name;
const character=name=>/^Niu Lai|^Nailong/.test(name);
for(const [i,group] of featureArt.entries()){
 if(!i)continue;
 const names=group.map(named);
 if(preferred[i]){
  a(names.every(character));
  a(names.some(name=>name.startsWith('Niu Lai')));
  a(names.some(name=>name.startsWith('Nailong')));
 }else a(names.every(name=>!character(name)));
}
a.deepEqual(featureArt[5],[51,124,125]);
a.deepEqual(featureArt[6],[45,125,62]);
const featured=featureArt.map(row=>row.map(art=>coverPairs.findIndex(p=>p.image===art)));
a(featured.flat().every(i=>i>=0));
for(const page of [html,offline]){
 a(page.includes('const heroCoverGroups='+JSON.stringify(featured)));
 a(page.includes('const heroCoverPriority='+JSON.stringify(preferred)));
 const start=page.indexOf('const heroCoverGroups='),end=page.indexOf("window.addEventListener('pageshow',syncHeroCoverTimer);",start);
 a(start>=0&&end>start);
 let timer;const imagePaths=[],preloaded=[],animated=[],outgoing=[];
 function animate(frames,opts){const a={frames,opts,cancelled:false,cancel(){this.cancelled=true}};animated.push(a);return a}
 const strip={animate(frames,opts){const a=animate(frames,opts);if(opts.fill==='forwards')outgoing.push(a);return a}};
 class Image {constructor(){this.complete=true;this.naturalWidth=300;preloaded.push(this);}}
 const fake={Image,fan:featured[0].map((_,i)=>({getAttribute:()=>imagePaths[i],setAttribute:(k,path)=>imagePaths[i]=path,closest:()=>strip,animate,parentElement:{animate}})),
  document:{hidden:false,addEventListener(){}},window:{addEventListener(){}},
  covers:coverPairs.map(p=>p.image),clearInterval:()=>{timer=null},setInterval:(fn,ms)=>{a.equal(ms,10000);timer=fn;return 1}};
 const code=page.slice(start,end)+';this.visible=value=>{heroCoversActive=value;syncHeroCoverTimer()};this.peek=setHeroCoverPeek;this.manual=switchHeroGroupByMouse;';
 vm.runInNewContext(code,fake);
 a.deepEqual(imagePaths,featureArt[0]);a.equal(timer,undefined);fake.visible(true);
 const seen=new Set();
 for(let i=0;i<18;i++){
  const before=[...imagePaths];
  if(i===0){
   preloaded.at(-1).complete=false;timer();a.deepEqual(imagePaths,before);
   preloaded.at(-1).complete=true;
  }
  timer();
  a.deepEqual(imagePaths,before);
  const wave=animated.slice(-3);
  for(let slot=0;slot<3;slot++){
   const frames=wave[slot].frames;
   a.equal(frames.length,28);
   const peaks=Array.from(frames,(f,n)=>f.transform.includes('-22%')?n:0).filter(Boolean);
   const first=[1,7,4][slot];
   a.deepEqual(peaks,[first,first+9,first+18]);
  }
  wave.at(-1).onfinish();a.deepEqual(imagePaths,before);
  const slide=outgoing.at(-1);
  a.equal(slide.frames.at(-1).transform,i%2?'translateX(-13%)':'translateX(13%)');
  slide.onfinish();
  const incoming=animated.at(-1);
  a.equal(incoming.frames[0].transform,i%2?'translateX(13%)':'translateX(-13%)');
  incoming.onfinish();
  a(imagePaths.every((art,j)=>art!==before[j]));
  const pick=featureArt.findIndex(group=>group.join('/')===imagePaths.join('/'));
  a(pick>0);
  if(i===0){
   a.equal(pick,1);a.deepEqual(imagePaths,[112,110,116]);

  }
  a.equal(preferred[pick],i%3<2);
  if(seen.size===featureArt.length-1)seen.clear();
  a(!seen.has(imagePaths.join('/')));seen.add(imagePaths.join('/'));
 }
 const gestureCode=page.slice(page.indexOf('function heroGestureStep('),page.indexOf('function installHeroCoverGesture('));
 const gesture=vm.runInNewContext(gestureCode+';heroGestureStep');
 const origin={rightUntil:0};
 a.equal(gesture(origin,-50,0,100,40).next,false);
 a.equal(gesture(origin,50,45,100,40).rightUntil,0);
 const armed=gesture(origin,51,6,100,40);a(armed.rightUntil>100&&!armed.next);
 a.equal(gesture(armed,-49,2,550,40).next,true);
 a.equal(gesture(armed,-49,2,4000,40).next,false);
 a(page.includes('installHeroCoverGesture(heroMail)'));
 a(page.includes('installHeroPairSelection(heroMail)'));
 a.equal((page.match(/<button class="mini-slot" type="button" aria-pressed="false"/g)||[]).length,3);
 const pairCode=page.slice(page.indexOf('function exchangeCoverSlots('),page.indexOf('function clearPickedHeroCard('));
 const pair=vm.runInNewContext(pairCode+';({exchangeCoverSlots,coverPairPulseFrames})');
 a.deepEqual(Array.from(pair.exchangeCoverSlots([10,20,30],0,2)),[30,20,10]);
 for(let i=0;i<2;i++){
  const track=pair.coverPairPulseFrames(i);
  a.equal(track.filter(f=>f.transform.includes('-19%')).length,3);
  a.deepEqual(Array.from(track,(f,n)=>f.transform.includes('-19%')?n:0).filter(Boolean),i===0?[1,5,9]:[3,7,11]);
 }
 const hold={setAttribute(){},removeAttribute(){}};
 const beforePause=[...imagePaths];timer();const canceledWave=animated.at(-1);fake.peek(hold);
 a.equal(canceledWave.cancelled,true);canceledWave.onfinish();a.deepEqual(imagePaths,beforePause);const prior=[...imagePaths];fake.manual();
 animated.at(-1).onfinish();const manualSlide=outgoing.at(-1);manualSlide.onfinish();
 a.notDeepEqual(imagePaths,prior);animated.at(-1).onfinish();fake.peek(null);
 fake.document.hidden=true;fake.visible(true);a.equal(timer,null);
 fake.document.hidden=false;fake.visible(true);a.equal(typeof timer,'function');
 const hit=()=>({setAttribute(){this.lifted=true},removeAttribute(){this.lifted=false}});
 const left=hit(),right=hit();
 fake.peek(left);a.equal(left.lifted,true);a.equal(timer,null);
 fake.peek(right);a.equal(left.lifted,false);a.equal(right.lifted,true);a.equal(timer,null);
 fake.peek(null);a.equal(right.lifted,false);a.equal(typeof timer,'function');
 fake.visible(false);a.equal(timer,null);
 a.equal((page.match(/class="mini-slot"/g)||[]).length,3);
 a(page.includes('width:57%;left:21.5%'));
 a(page.includes('--x:-16%;--y:11%;--angle:-22deg'));
 a(page.includes('--x:17%;--y:7%;--angle:19deg'));
 a(page.includes('--x:-3%;--y:-1%;--angle:-6deg'));
 a(page.includes(':hover .mini{transform:rotate(calc(-1 * var(--angle))) translateY(-23%) rotate(var(--angle))}'));
}
for(const page of [html,offline]){
 a.equal(page.match(/id="globalLanguage"/g).length,1);
 const header=page.match(/<header class="hero-header">[\s\S]*?<\/header>/)[0];
 a(header.includes('id="btn-hero-create"'));
 a(!header.includes('ax-topnav'));
 if(page===html){
  for(const id of ['how-it-works','card-ideas','faq'])a(page.includes('id="'+id+'"'));
  const footer=page.match(/<footer class="ax-footer">[\s\S]*?<\/footer>/)[0];
  for(const id of ['how-it-works','card-ideas','faq'])a(footer.includes('href="#'+id+'"'));
 }

 a(header.includes('id="hero-preferences"><button type="button" class="xmas-sfx hero-sound"'));
 a(!page.match(/<div class="intro">[\s\S]*?<\/div>/)[0].includes('xmas-settings'));
 a(page.includes("syncLanguagePlacement(name)"));
 a(page.includes('id="result-preferences"><button'));
 a(page.includes("const actionGroups=[[btnResultPreview,replay,btnResultPeek],[...exportRow.children]]"));
 a(!page.includes("function resultMenu("));
 a(page.includes("cardActions.before(btnResultRedraw)"));
 a(page.includes("result-action-circle"));
 a(page.includes("grid-template-columns:repeat(5,minmax(0,72px))"));
 a(!page.includes(".result-more{display:none}"));
 a(!page.includes("#screen-result:not(.writing) #btn-result-customize{background:"));
 a(page.includes("btnResultRedraw.className='draw-again'"));
 a(page.includes('makePicture(data,false,true)'));
 a(page.includes('paintHowlerPostcard(ctx,voicePortrait,page.width,page.height)'));
 a(page.includes('lastPortrait!==voicePortraitRevision'));
 a(page.includes('Promise.race([voicePortraitReady,fallbackWait])'));
 const portraitCode=page.slice(page.indexOf('function paintHowlerPostcard('),page.indexOf('function buildLetter('));
 const paintPortrait=vm.runInNewContext(portraitCode+';paintHowlerPostcard');
 let drawn;
 const context={drawImage(...args){drawn=args}};
 const sent={complete:true,naturalWidth:1200,naturalHeight:1600};
 a.equal(paintPortrait(context,sent,1024,1280),true);
 a.equal(drawn[0],sent);
 a(Math.abs(drawn[3]/drawn[4]-.75)<.00001);
 a(drawn[1]>0&&drawn[2]>0);
 a.equal(paintPortrait(context,{complete:false},1024,1280),false);
 a(page.includes('id="share-voice-card"'));
 const folioMarkup=page.match(/<dialog id="folio"[\s\S]+?<\/dialog>/)?.[0]||'';
 a(/id="folio-sound"[^>]+aria-label="Sound effects"[^>]*><svg/.test(folioMarkup));
 a(/class="folio-btns"[\s\S]*id="folio-read-letter"[^>]+hidden/.test(folioMarkup));
 a(!/class="folio-btns"[\s\S]*xmas-sfx/.test(folioMarkup));
 const folioVoice=page.slice(page.indexOf('folioRead.onclick='),page.indexOf('function autoReveal('));
 a(/#folio:has\(#folio-read-letter:not\(\[hidden\]\)\) #sheet\{cursor:url\("data:image\/svg\+xml,/.test(page));
 const read={},callOrder=[],mockSection=name=>({querySelector(selector){a.equal(selector,'.voice-wand');return {click(){callOrder.push(name)}}}});
 const sheetEvents={};
 read.click=()=>read.onclick();
 const runFolioVoice=vm.runInNewContext('friend=>{let folioContext={friend},pendingFolioVoice;'+folioVoice+';return sheetEvents.click}',{
   sheetEvents,reduced:{matches:true},xmasSfx:{stop(){callOrder.push('stop sound')}},sheet:{addEventListener(name,handler){sheetEvents[name]=handler}},folioRead:read,screenUnwrap:mockSection('recipient'),screenResult:mockSection('sender'),finishFold(opts){a.equal(opts.forVoice,true);callOrder.push('close folio')}
 });
 read.hidden=true;runFolioVoice(true)({pointerType:'mouse'});a.deepEqual(callOrder,[]);
 read.hidden=false;runFolioVoice(true)({pointerType:'touch'});a.deepEqual(callOrder,[]);
 runFolioVoice(true)({pointerType:'mouse'});runFolioVoice(false);read.click();
 a.deepEqual(callOrder,['stop sound','recipient','stop sound','sender']);

 a(page.includes('const christmasMusic=createChristmasMusic(musicButtons)'));
 a(page.includes('christmasMusic.voice(true)'));
 a(page.includes('christmasMusic.voice(false)'));
 a(page.includes('source=null;endHowler(id)'));
 a(page.includes('if(voiceReturnFolio&&folio.open)folioRead.focus'));
 a(page.includes("if(voiceSpent){originCard.style.visibility='';spell.close();return}"));
 for(const id of ['voice-back','btn-result-home','btn-back-hero','btn-back-to-builder']){
  a(/\bcard-back\b/.test(page.match(new RegExp('<button(?=[^>]*\\bid="'+id+'")[^>]*>'))?.[0]||''),id);
 }
 const rotSnippet=page.slice(page.indexOf('function voiceLookStep('),page.indexOf('function updateLook('));
 const look=vm.runInNewContext(rotSnippet+';voiceLookStep');
 const full=look(.1,0,2*Math.PI/.017,400);
 a(Math.abs(full[0]-.1)<1e-8);a.equal(full[1],1.35);
 a(look(0,0,-95,0)[0]>4&&look(0,0,95,0)[0]>1);
 const shatterCode=page.slice(page.indexOf('function endHowler('),page.indexOf('function voiceSwallowPose('));
 a(shatterCode.includes('stage.hidden=true;voicePortrait.hidden=true;fallback.hidden=true'));
 a(!shatterCode.includes('showVoiceRest('));

 const snowCode=page.slice(page.indexOf('function snowfallWeather('),page.indexOf('const spellFlakes='));
 const snow=vm.runInNewContext(snowCode+';({snowfallWeather,homeSnowSpeed,snowFade})');
 const light=snow.snowfallWeather(0),heavy=snow.snowfallWeather(10000),again=snow.snowfallWeather(20000);
 a(heavy.size>2*light.size&&heavy.coverage>light.coverage&&heavy.drift>light.drift);
 a.deepEqual(light,again);a.equal(snow.snowFade(light.coverage,.9),0);a(snow.snowFade(heavy.coverage,.9)>0);
 a(page.includes('if(spell.open)drawSpellSnow(ms);'));
 a(snow.homeSnowSpeed(7800)>4*snow.homeSnowSpeed(0));
 a.equal(snow.homeSnowSpeed(15600),snow.homeSnowSpeed(0));
 for(let ms=0;ms<15600;ms+=100)a(Math.abs(snow.homeSnowSpeed(ms+16)-snow.homeSnowSpeed(ms))<.007);
 a(page.includes("screenHero.classList.contains('hidden')?weather.drift:homeSnowSpeed(ms)"));
 const poseText=page.slice(page.indexOf('function voiceSwallowPose('),page.indexOf('function pose(x)'));
 const swallow=vm.runInNewContext(poseText+';voiceSwallowPose');
 a.equal(swallow(0).paper,1);a.equal(swallow(0).howler,0);
 a(swallow(.55).howler>.9&&swallow(.55).paper===1&&swallow(.66).jaw>.8);
 a(swallow(.86).sy<.07&&swallow(.86).howler===1);
 a.equal(swallow(1).paper,0);a.equal(swallow(1).controls,1);
 for(let i=0;i<143;i++){
  const earlier=swallow(i/144),next=swallow((i+1)/144);
  a(Math.abs(earlier.sx-next.sx)<.06&&Math.abs(earlier.roll-next.roll)<.7);
 }
 a(page.includes('if(!forVoice)celebrateLandedCard(card,sec)'));
 a(page.includes("copy.getContext('2d').drawImage(snapshot.image,0,0)"));

 a(page.includes("timer=setTimeout(open,reduced.matches?60:1800)"));
 a(page.includes('const BLIND_DRAW_COUNT=10,BLIND_BASE_MS=690,DRAW_SLOW_EXTRA_MS=420'));
 a(page.includes('2*Math.PI*slot/count+2.55*spin'));
 a(page.includes('card.animate(drawOrbitFrames('));
 a(page.includes("drawStack.animate(drawLensFrames(),{duration:BLIND_SHUFFLE_MS"));
 const mapCode=page.slice(page.indexOf('function drawTimelineOffset('),page.indexOf('function drawLensEase('));
 const map=vm.runInNewContext('const BLIND_BASE_MS=690,DRAW_SLOW_EXTRA_MS=420,BLIND_SHUFFLE_MS=1110;'+mapCode+';drawTimelineOffset');
 for(const normal of [.1,.31])a(Math.abs(1110*map(normal)-690*normal)<.01);
 for(const after of [.82,.9,1])a(Math.abs(1110*map(after)-690*after-420)<.01);
 a(1110*(map(.82)-map(.32))>690*(.82-.32)*2);
 a(page.includes('picked?coverHue(state.role,design)'));
 a(page.includes('drawCoverSlots(state.coverIndex,cards.length)'));
 a(page.includes(':is(#jacket.classic,.blind-draw-stack) .bound'));
 a(page.includes('celebrateLandedCard(card,sec);'));
 a(page.includes('if(reduced.matches||folio.open||isUnboxing'));
 a(page.includes('const shuffling=shuffle&&!reduced.matches'));

 a(/unfold\(false,prePic\);\s*\},shuffleDraws\)/.test(page));
 a(page.includes('id="hero-wax-shuffle" type="button" aria-label="Envelope seal" aria-pressed="false"'));
 a(!page.includes('id="chooseShuffle"'));
 a(!page.includes('id="chooseMode"'));
 a(page.includes("if(!e.target.closest('#hero-wax-shuffle'))triggerHeroDraw()"));
 a(page.includes("waxTurn=shuffleButton.animate("));
 a(page.includes('let shuffleDraws=false;'));
 a(page.includes('if(!modern){playClassicFoil(j,bright);return}'));
 const classicPath=page.slice(page.indexOf('function familyFoilArc'),page.indexOf('function playClassicFoil'));
 const heart=vm.runInNewContext(classicPath+';classicFoilPoint');
 a(heart(0,.25,1)[0]>0&&heart(0,.75,1)[0]<0);
 a(heart(0,.5,1)[1]>heart(0,.25,1)[1]);
 const blueLeft=heart(7,0,.42),blueRight=heart(7,1/56,.42);
 a(blueLeft[0]<-.33&&blueRight[0]>.33);
 a(blueLeft[1]<0&&heart(7,0,1)[1]>blueLeft[1]);
 a(Math.abs(heart(7,0,0)[0])<.05);
 const bounds=vm.runInNewContext(classicPath+';classicFoilBounds');
 for(const [w,h] of [[1440,800],[1920,1080],[390,844],[844,390]]){
  const [sx,sy]=bounds(7,w,h),[oldX,oldY]=bounds(0,w,h);
  a.equal(oldX,Math.min(w*.52,h*.64,570));a.equal(oldY,oldX);
  const paths=Array.from({length:56},(_,n)=>Array.from({length:25},(_,i)=>heart(7,n/56,i/24)));
  const farthest=Math.max(...paths.map(points=>Math.abs(points[16][0])*sx));
  const legacyFarthest=Math.max(...Array.from({length:56},(_,n)=>{const l=n>>1,t=(16/24)*(.81+(l*5%11)*.017);return (.035+1.02*t+.055*(((l%7)-3)/3)*Math.sin(Math.PI*t))*oldX}));
  a(farthest>w*.34&&farthest>legacyFarthest*1.05,'snow fans far out before fading');
  for(const points of paths)for(const [x,y] of points){
   a(Math.abs(x*sx)<=w/2-18,'snow stays inside the viewport horizontally');
   a(h*.44+y*sy>=12&&h*.44+y*sy<=h-12,'snow stays inside the viewport vertically');
  }
  a(Math.max(...paths.map(points=>points[22][1]*sy))>h*.30,'snow falls well below the envelope mouth');
 }
 a(page.includes('const burstCount=innerWidth<600?118:156, coloredCount=innerWidth<600?94:124'));
 a(page.includes('for(let n=0;n<burstCount;n++)'));
 a(page.includes('@keyframes candyFoilTurn'));
 a(page.includes('@keyframes candyFoilDrift'));
 a.equal((page.match(/'Reading aloud';showVoiceHowler\(\)/g)||[]).length,2);
 a(page.includes("spell.classList.remove('live');if(!keepHowler){showVoiceRest();mouth(0)}"));
 a(!page.includes('for(let n=0;n<48;n++)'));
 a(page.includes('if(illustration)unboxPrint.src=illustration'));
 a(!page.includes('unboxPrint.src=covers[state.coverIndex]'));
 a(page.includes('mask-composite:intersect'));
 a(page.includes('@keyframes unboxLetterRise'));
 a(page.includes("data.voice===true?'Play voice card':'Voice card'"));
 const voiceCode=page.slice(page.indexOf('function voiceSharePayload('),page.indexOf('async function copyVoiceUrl('));
 const helpers=vm.runInNewContext(voiceCode+';({voiceSharePayload,voiceShareUrl})',{URL,encodePayload:JSON.stringify});
 const sample={m:'Merry Christmas',to:'Ana',postmark:4,deck:12,e:['🎄'],scratch:true};
 const payload=helpers.voiceSharePayload(sample,2);
 a.equal(payload.voice,true);a.equal(payload.v,2);a.equal(payload.m,sample.m);a.equal(payload.scratch,true);
 a.equal(helpers.voiceSharePayload(sample,7).v,0);
 a.equal(sample.voice,undefined);
 a(helpers.voiceShareUrl(payload).startsWith('https://animatedxmascards.com/#card='));
 a(page.includes("cardActions.append(moreActions,actionPanel)"));
 a(page.includes('row.append(btnResultCopy,cardActions)'));
 const styles=vm.runInNewContext(page.slice(page.indexOf('const narrationStyles='),page.indexOf('const synth=window.speechSynthesis;'))+';({narrationStyles,styleRecording,styleDeviceReading})');
 const clips=[],voices=[];
 for(const profile of styles.narrationStyles){
  const clip={preservesPitch:true,webkitPreservesPitch:true},voice={};
  styles.styleRecording(clip,profile);styles.styleDeviceReading(voice,profile);
  a.equal(clip.preservesPitch,false);a.equal(clip.webkitPreservesPitch,false);
  clips.push(clip.playbackRate);voices.push(voice.pitch);
 }
 a(clips[0]<.84&&clips[1]>.89&&clips[2]>1.32);
 a(voices[0]<.6&&voices[1]>.85&&voices[2]>1.6);
 a.equal(new Set(styles.narrationStyles.map(p=>p.filters.map(f=>f[0]+f[1]).join())).size,3);
 a(styles.narrationStyles[0].drive>2&&styles.narrationStyles[1].drive===0&&styles.narrationStyles[2].wet>=.18);

 a(!page.includes('attachQuizLanguage')&&!page.includes('quiz-language'));
 a(!/PANO_NIGHT|PANO_SNOW|PAW_IMGS| Paws| Hooves|Snowy Cabin|Starry Village|\.pawCard|const side=dw|folioQuiz.style.left|\bqx=|\bqy=/.test(page));
 a(page.includes('inset:50% auto auto 50%; margin:0;\n transform:translate(-50%,-50%)'));
 a(page.includes('position:fixed;inset:0;margin:auto;width:min(394px,calc(100% - 30px))'));
}
const resolver=vm.runInNewContext(part('const deckNames=', 'let applied=null')+';printableDesign');
for(let n=0;n<=22;n++){
 a.equal(resolver(n),n===0?7:n<15?n:n-8);
 for(const s of ['panoramic-night','panoramic-snow'])a.equal(resolver(n,s),7);
}
for(let n=1;n<=14;n++)a(html.includes('body[data-deck="'+n+'"]:not(.customPhoto) .village{background-image:url(art/'+String(n+1).padStart(2,'0')+'.webp)'));
for(const id of [23,24,25]){
 a.equal(resolver(id),id);
 a(html.includes('body[data-deck="'+id+'"]:not(.customPhoto) .village{background-image:url(art/'+(id+40)+'.webp)'));
}
for(const id of Array.from({length:38},(_,i)=>i+26)){
 a.equal(resolver(id),id);
 a(html.includes('body[data-deck="'+id+'"]:not(.customPhoto) .village{background-image:url(art/'+(id+44)+'.webp)'));
}
a.equal(resolver(64),7);
console.log('PASS 55 illustrations, 9 retired files, both retired vector scenes, 69 old IDs/style pairs, 131 inline and hosted images.');
const resizer=part("  function size(){\n   if(run!==foldRun)return;",'  const viewport=window.visualViewport;');
let geometries=0;
for(const [width,height] of [[320,568],[375,667],[390,844],[430,932],[768,1024],[1024,768],[844,390],[667,375],[568,320],[1366,768],[1440,900],[2014,1240]]){
 for(const foldWide of [true,false]){
 const dw=width-24,dh=height-102;
 const x={W:1200,H:foldWide?811:1589,folioDesk:{clientWidth:dw,clientHeight:dh},sheet:{style:{}},run:1,foldRun:1,foldWide};
 vm.runInNewContext(resizer+';size()',x);
 const style=x.sheet.style;
 a(Math.abs(parseFloat(style.left)*2+parseFloat(style.width)-dw)<.001);
 a(Math.abs(parseFloat(style.top)*2+parseFloat(style.height)-dh)<.001);
 a(parseFloat(style.top)>=0&&parseFloat(style.left)>=0);
 geometries++;
 }
}
console.log('PASS center calculations on '+geometries+' card sizes, modal aligned by CSS independent of card.');
class Node{
 constructor(name){
  this.name=name;this.list=[];this.style={setProperty(){}};this.dataset={};this.scrollTop=0;this.offsetWidth=330;this.isConnected=true;this.evt={};
  const set=new Set();this.classList={contains:k=>set.has(k),add:(...x)=>x.forEach(k=>set.add(k)),remove:(...x)=>x.forEach(k=>set.delete(k))};
 }
 addEventListener(k,f){this.evt[k]=f}
 removeEventListener(k){delete this.evt[k]}
 querySelectorAll(sel){return this.list.filter(n=>sel==='button.pick'&&n.className==='pick')}
 querySelector(sel){return this.list.find(n=>n.name===sel)}
 insertAdjacentHTML(_,markup){const button=new Node('button');button.className=markup.match(/class="([^"]+)"/)[1];this.append(button)}
 append(...args){this.list.push(...args);args.forEach(n=>n.parent=this)}
 prepend(n){this.list.unshift(n);n.parent=this}
 after(n){this.parent.append(n)}
 before(n){this.parent.prepend(n)}
 replaceChildren(...args){this.list=[];this.append(...args)}
 closest(q){return q===this.name?this:null}
 remove(){this.isConnected=false;this.parent.list=this.parent.list.filter(e=>e!==this)}
 setAttribute(){} removeAttribute(){} focus(){} animate(){}
 showModal(){this.open=true} close(){this.open=false}
 contains(n){return this.list.includes(n)}
 getBoundingClientRect(){const top=this.name==='button'?305-this.parent.parent.scrollTop:100;return {top,bottom:top+(this.name==='button'?41:180),left:50,right:370,width:320,height:41}}
 click(){this.parent.evt.click?.({target:this});this.onclick?.()}
}
const quizStart="const scratchQuiz=document.getElementById('scratchQuiz');";
const quizEnd='const useNote=document.createElement';
const testLogic=offline.slice(offline.indexOf(quizStart),offline.indexOf(quizEnd));
const liveQuiz=part(quizStart,quizEnd);
for(const [format,logic] of [['web',liveQuiz],['download',testLogic]]) for(const authored of [true,false]){
 const dialog=new Node('dialog'),card=new Node('card'),screen=new Node('screen');
 card.append(new Node('.scratch-wrap'));
 let reveals=0,correctSounds=0;const timers=[];
 const c=vm.createContext({document:{getElementById:()=>dialog,createElement:n=>new Node(n)},resultCard:card,screenResult:screen,window:{},state:{role:'bestie',message:'Test',emojis:['🎅','🎄']},
   setTimeout:fn=>timers.push(fn),startQuizCountdown:(_,host,target)=>{a(host.open);a(target);a.equal(target.textContent,authored?'ok':'winter')},quizLabel:(n,t)=>{n.textContent=t},xmasSfx:{refresh(){},play(kind){a.equal(kind,'correct');correctSounds++}},paintLocalizedInterface(){},uiPhrase:x=>x,questionFor:()=>({question:'What do these emojis mean?',answer:authored?'ok':'winter',answers:authored?['x','y','ok']:['x','winter','z']}),
   reduced:{matches:true},scratchMode:true,fitText(){},resultScratch:{paintFoil(){reveals++}},ROLES:{bestie:{foilColors:[]}}});
 vm.runInContext(logic.replace(segment(logic,"function startQuizCountdown(","function quiz(friend){"),""),c);
 c.quiz(false);
 const box=dialog.list[0];
 a(dialog.open);
 a.equal(reveals,0);
 a.equal(box.list.filter(n=>n.className==='pick').length,3);
 a.equal(timers.length,0);
 box.list.find(n=>n.textContent==='x').click();
 a(dialog.open);a.equal(reveals,0);
 const action=box.list.find(n=>n.textContent===(authored?'ok':'winter'));
 a(action);
 action.click();
 a(!dialog.open);
 a.equal(reveals,1);
 a.equal(correctSounds,1);
}
a(!html.includes('Which emoji comes first?')&&!html.includes('animateQuestion('));
a(html.includes('authoredMeanings.get(meaningKey(msg,icons))'));
a(html.includes('seasonalMessages.forEach((item,i)=>authoredMeanings.set'));
const customLogic=part('function questionFor(msg,icons){','// The printed scene');
const meaningTest=vm.runInNewContext(customLogic+';questionFor',{activeLanguage:'en',authoredMeanings:new Map(),meaningKey:()=>'',uiPhrase:x=>x});
for(const [icons,expected] of [[['🍕','🥧','🎄'],'Getting together for holiday food'],[['🎮','🏆','🎅'],'A wish for good luck in a game'],[['🎄','✨'],'A festive greeting']]){
 const {answer,answers}=meaningTest('private wish',icons);
 a.equal(answer,expected);
 a.equal(new Set(answers).size,3);
 a.equal(answers.filter(x=>x===answer).length,1);
 a(!answers.includes('private wish'));
}
// Both builds use canonical answer keys and a localized label for each key.
function segment(page,start,end){
 const from=page.indexOf(start),to=page.indexOf(end,from+1);a(from>=0&&to>from);
 return page.slice(from,to);
}
let previous;
for(const page of [html,offline]){
 a(page.includes('startQuizCountdown(box,folio,')&&!page.includes('Which emoji comes first?'));
 a(!page.includes('ctx.timer=setTimeout(()=>proceed(a),860)'));
 const dictionaries=vm.runInNewContext(segment(page,'const uiLocaleIndex=','const localizedWishes=')+';uiDictionary');
 const seasonal=vm.runInNewContext(segment(page,'const seasonalMessages=','for(const {keys,emojis,message} of seasonalMessages)')+';seasonalMessages');
 const clues=vm.runInNewContext(segment(page,'const seasonalClueMeanings=','// Key by the message and emoji run.')+';seasonalClueMeanings');
 const fn=segment(page,'function questionFor(msg,icons){','// The printed scene');
 const key=(m,e)=>JSON.stringify([m,e.join('')]);
 const answers=new Map(seasonal.map((item,i)=>[key(item.message,item.emojis),clues[i]]));
 const result=vm.runInNewContext(fn+';questionFor',{authoredMeanings:answers,meaningKey:key});
 const fingerprints=[];
 for(const item of seasonal){
  const choices=result(item.message,item.emojis);
  a.equal(choices.answer,answers.get(key(item.message,item.emojis)));
  a.equal(choices.answers.length,3);
  for(const locale of [-1,0,1,2]){
   const labels=choices.answers.map(id=>locale<0?id:dictionaries[id][locale]);
   const correct=locale<0?choices.answer:dictionaries[choices.answer][locale];
   a.equal(labels.filter(label=>label===correct).length,1);
   a.equal(new Set(labels).size,3);
  }
  fingerprints.push([...choices.answers]);
 }
 a.equal(dictionaries['A lag spike ate your gift'][0],'网络太卡，礼物没送出去');
 if(previous)a.deepEqual(fingerprints,previous);else previous=fingerprints;
}
console.log('PASS web and download quizzes: 50 curated cards × four languages, matching choices, one correct answer, same countdown targets.');

// Exercise the hosted sound engine without browser-specific audio hardware.
{
 const soundCode=part('const xmasSfx=', '\n})();')+'\n})();';
 const listeners={},prefs=new Map(),hits=[];
 const button={dataset:{},setAttribute(k,v){this[k]=v}};
 const knob={value:0,setValueAtTime(){},linearRampToValueAtTime(){},exponentialRampToValueAtTime(){}};
 const node=()=>({gain:{...knob},frequency:{...knob},Q:{},connect(){},disconnect(){},start(){hits.push(this.type||'noise')},stop(){}});
 let instance,opens=0;
 class Audio {
  constructor(){instance=this;opens++;this.currentTime=0;this.sampleRate=8000;this.state='running'}
  createGain(){return node()}
  createOscillator(){return node()}
  createBiquadFilter(){return node()}
  createBufferSource(){return node()}
  createBuffer(_,n){return {getChannelData:()=>new Float32Array(n)}}
 }
 const document={hidden:false,addEventListener:(e,fn,opts)=>{if(!opts?.capture)listeners[e]=fn},querySelectorAll:()=>[button]};
 const localStorage={getItem:k=>prefs.get(k),setItem:(k,v)=>prefs.set(k,v)};
 const run=()=>vm.runInNewContext(soundCode+'\nxmasSfx',{window:{AudioContext:Audio,addEventListener(){}},document,localStorage});
 let sound=run();
 a.equal(opens,0);
 sound.play('envelope',{isTrusted:false});a.equal(opens,0);
 sound.play('envelope',{isTrusted:true});a.deepEqual(hits,['noise','triangle']);
 sound.play('scratch',{isTrusted:true});sound.play('scratch',{isTrusted:true});
 a.equal(hits.length,3);
 instance.currentTime+=.11;
 sound.play('scratch',{isTrusted:true});a.equal(hits.length,4);
 sound.play('correct',{isTrusted:true});a.deepEqual(hits.slice(-2),['sine','triangle']);
 listeners.click({isTrusted:true,target:{closest:()=>button}});
 a.equal(button['aria-pressed'],'false');
 sound.play('correct',{isTrusted:true});a.equal(hits.length,6);
 sound=run();sound.refresh();a.equal(button.dataset.enabled,'false');
 a.equal(opens,1);
 a.equal((html.match(/xmasSfx\.play\('correct',e\)/g)||[]).length,2);
 a.equal((html.match(/xmasSfx\.play\('scratch',e\)/g)||[]).length,2);
 a(offline.includes('xmas-sound-effects'));
 console.log('Trusted gestures, sound switch, noise rate limit, and three sound cues verified.');
}

// The hosted and downloaded builds share a countdown that never chooses early.
for(const page of [html,offline]){
 const fn=segment(page,'function startQuizCountdown(box,host,target){','function quiz(friend){');
 for(const mode of ['auto','cancel','hidden','wrong','language']){
  let pending,clicked=0,shown,stopCalls=0;
  const box={isConnected:true,querySelector:()=>({after(){}}),getClientRects:()=>[{}],addEventListener(k,f){this[k]=f},removeEventListener(){}};
  const target={isConnected:true,dataset:{},click(){clicked++}};
  const document={hidden:false,createElement:()=>({setAttribute(){},append(){},remove(){stopCalls++},style:{setProperty(){}}}),addEventListener(k,f){this[k]=f},removeEventListener(){}};
  const c=vm.createContext({stopChoice:null,document,requestAnimationFrame:f=>(pending=f,1),cancelAnimationFrame(){pending=null},quizLabel:(_,label)=>shown=label});
  vm.runInContext(fn,c);
  c.startQuizCountdown(box,{open:true},target);
  const tick=now=>{const f=pending;pending=null;f?.(now)};
  a.equal(shown,'Auto-pick in 3s');
  tick(0);tick(1000);a.equal(shown,'Auto-pick in 2s');
  if(mode==='cancel'){c.stopChoice();tick(4000);a.equal(clicked,0);a.equal(stopCalls,1);continue}
  if(mode==='hidden'){
   document.hidden=true;tick(1500);tick(9000);a.equal(clicked,0);
   document.hidden=false;tick(9100);tick(11099);a.equal(clicked,0);tick(11100);
  }else if(mode==='wrong'||mode==='language'){
   if(mode==='wrong')box.click({target:{closest:()=>({})}});
   else document['xmas-language-change']();
   tick(1200);tick(4199);a.equal(clicked,0);tick(4200);
  }else{
   tick(2999);a.equal(clicked,0);a.equal(shown,'Auto-pick in 1s');tick(3000);
  }
  a.equal(clicked,1);a.equal(target.dataset.autoPicked,'true');a.equal(stopCalls,1);
 }
}
console.log('PASS countdown, manual cancel, background pause and restarts on wrong answer or language change.');
