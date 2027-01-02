const a=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const root='dist/';
const html=require('./hosted.cjs')(root+'christmas-cards/index.html');
const offline=fs.readFileSync(root+'card-source.txt','utf8');
const part=(s,e)=>{let b=html.indexOf(s),t=html.indexOf(e,b+1);a(b>=0&&t>b);return html.slice(b,t)};
// The shared search index references existing art. Count only the app's
// original lazy-loaded sources when comparing with the offline data URIs.
const ids=Array.from(html.replace(/const \{topics,cards\}=\{[^\n]+\};/,'').replace(/<script type="application\/ld\+json">[^<]*<\/script>/g,'').replace(/<img (?:class="(?:mini|post-folio-image|ax-tour-img|ax-rack-img|ax-occasion-img|delivery-mini-img)"|[^>]*class="ax-sample-cover")[^>]*>/g,'').matchAll(/art\/(\d+)\.webp/g),m=>Number(m[1]));
a.equal(ids.length,150);a.deepEqual([...ids].sort((x,y)=>x-y),Array.from({length:160},(_,i)=>i+1).filter(x=>x!==150&&x!==1&&(x<35||x>42)));
a.equal(fs.readdirSync(root+'art').filter(f=>f!=='150.webp').length,150);
// The old cover atlas (150.webp) may remain after an incremental build.
// Custom backs are independent from the fixed collection of numbered images.
const backDeclaration=/const shuffleBacks=(.*?);\n/;
const backs=offline.match(backDeclaration)[1];
a.deepEqual(JSON.parse(backs),JSON.parse(html.match(backDeclaration)[1]));
let index=0;
for(const m of offline.replace(backDeclaration,'').matchAll(/data:image\/webp;base64,([\w+/=]+)/g)){
 const file=root+'art/'+String(ids[index++]).padStart(2,'0')+'.webp';
 a(fs.readFileSync(file).equals(Buffer.from(m[1],'base64')));
}
a.equal(index,150);
const coverPairs=require('../src/covers.json');
const bonusArt=[147,149,148];
const hiddenArt=new Set([66,67,68,69,108,109,110,111,112,113,114,115,116,117,118,119,120,121,122,123,147,149]);
const activeArt=new Set([...coverPairs.map(p=>p.image),...bonusArt].filter(id=>!hiddenArt.has(id)));
const label=id=>coverPairs.find(p=>p.image===id)?.name||({147:'Little Cow with Christmas lights',149:'Little Yellow holding a Christmas tree',148:'Christmas Zombie'}[id]||'');
const character=id=>[141,142].includes(id)||/^(Little Cow|Little Yellow)/.test(label(id));
for(const page of [html,offline]){
 if(page===html){
  a(page.includes('class="ax-pick-pocket"'),'the pick step uses the red wax-seal pocket illustration');
  a(page.includes('class="ax-pick-postmark"'));
 }
 const featureArt=JSON.parse(page.match(/const heroCoverGroups=(\[.*?\]);/)[1])
  .map(group=>group.map(i=>coverPairs[i]?.image??bonusArt[i-coverPairs.length]));
 const bonusPaths=JSON.parse(page.match(/const heroOnlyCovers=(\[.*?\]);/)[1]).map(x=>x.src);
 const train=featureArt.find(g=>g[2]===62), gingerbread=featureArt.find(g=>g[2]===140), lodge=featureArt.find(g=>g[2]===53);
 a.deepEqual(gingerbread,[46,55,140],'Keep the pictured trio: stripes, A Little Joy and centered Gingerbread');
 const remaining=g=>g!==train&&g!==gingerbread&&g!==lodge;
 const rotated=[featureArt[0],train,gingerbread,lodge,...featureArt.slice(1).filter(remaining)];
 a.deepEqual(featureArt.slice(0,3),[[127,134,131],[51,124,125],[141,142,145]]);
 a(featureArt.some(group=>[51,124,125].every(id=>group.includes(id))));
 a(featureArt.some(group=>[45,43,62].every(id=>group.includes(id))));
 a.deepEqual(new Set(featureArt.flat()),activeArt);
 for(const group of featureArt){
  a.equal(new Set(group).size,3);
  if(group.some(id=>label(id).startsWith('Little Yellow')))a(label(group[2]).startsWith('Little Cow'));
 }
 a(featureArt.some(g=>g.join(',')==='141,142,145'),'blue and pink are grouped with Zombie Club');
 a(!featureArt.some(g=>g.includes(147)),'Hide extra Little Cow cover');
 a(featureArt.every(g=>g.every(id=>!hiddenArt.has(id))),'No hidden art rotates');
 a(/body\.wide\[data-front=print\]\[data-deck="4"\] \.post-frame \.village \{\s*background-color:#f2dec6/.test(page));
 const start=page.indexOf('const heroCoverGroups='),end=page.indexOf('const jacket=document.getElementById',start);
 a(start>=0&&end>start);
 const imagePaths=[],preloaded=[],handlers={},hostHandlers={};let now=100;
 class Image {constructor(){this.complete=true;this.naturalWidth=300;preloaded.push(this)}}
 const cards=featureArt[0].map((_,i)=>({parentElement:{setAttribute(){}},getAttribute:()=>imagePaths[i],setAttribute:(k,path)=>{if(k==='src')imagePaths[i]=bonusArt[bonusPaths.indexOf(path)]??path}}));
 const timers=new Map(),motion={matches:false,addEventListener(k,fn){this.change=fn}};let nextTimer=0,focused=false;
 const fake={Image,queueMicrotask:fn=>fn(),matchMedia:()=>motion,setTimeout(fn,ms){timers.set(++nextTimer,{fn,ms});return nextTimer},clearTimeout(id){timers.delete(id)},fan:cards,document:{hidden:false,addEventListener(k,fn){handlers[k]=fn}},
  window:{addEventListener(){}},performance:{now:()=>now},
  covers:coverPairs.map(p=>p.image),coverNames:coverPairs.map(p=>p.name),setInterval:()=>{throw Error('Rotation must use a resettable timeout')}};
 const mail={matches:()=>focused,clientWidth:450,addEventListener(k,fn){hostHandlers[k]=fn},contains:()=>true,querySelector:()=>null,querySelectorAll:()=>cards};
 let themeChanged;
 fake.document.documentElement={dataset:{}};
 fake.MutationObserver=class {constructor(fn){themeChanged=fn}observe(){}};
 fake.mail=mail;fake.heroMail={dataset:{}};
 const code=page.slice(start,end)+';this.visible=value=>{heroCoversActive=value;prepareHeroCoverGroup();restartHeroAuto()};this.manual=switchHeroGroupByMouse;installHeroCoverGesture(mail);installHeroAuto(mail);';
 vm.runInNewContext(code,fake);
 a.deepEqual(imagePaths,featureArt[0]);fake.visible(true);
 a.equal(page.slice(start,end).includes('.animate(' + 'heroGroupPopFrames'),false);
 const point=(x,y,buttons=0)=>({pointerType:'mouse',pointerId:1,button:0,buttons,clientX:x,clientY:y,target:{closest:()=>null}});
 handlers.pointermove(point(150,55));now+=120;handlers.pointermove(point(226,57));
 a.deepEqual(imagePaths,featureArt[0],'a right sweep alone does not change the cards');
 now+=80;handlers.pointermove(point(150,55));a.deepEqual(imagePaths,train,'moving the mouse without clicking switches to Christmas Express');
 const shown=new Set(featureArt[0].concat(train));
 for(let i=0;i<featureArt.length-2;i++){
  const prior=[...imagePaths];fake.manual();
  const j=rotated.findIndex(group=>group.join('/')===imagePaths.join('/'));
  a.equal(j,i+2);a.notDeepEqual(prior,imagePaths);for(const id of imagePaths)shown.add(id);
 }
 a.deepEqual(shown,activeArt);
 const still=[...imagePaths];fake.document.hidden=true;fake.manual();a.deepEqual(imagePaths,still);
 fake.document.hidden=false;
 now+=500;hostHandlers.pointerdown(point(160,55,1));handlers.pointermove(point(160,55,1));
 now+=100;handlers.pointermove(point(224,55,1));now+=100;handlers.pointermove(point(156,55,1));
 handlers.pointerup(point(156,55));a.deepEqual(imagePaths,featureArt[0],'dragging wraps back to the opening set');
 let blocked=false;hostHandlers.click({detail:1,preventDefault(){},stopImmediatePropagation(){blocked=true}});a(blocked,'drag does not open the blind box');
 fake.document.documentElement.dataset.xmasTheme='day';themeChanged();
 a.deepEqual(imagePaths,featureArt[1],'day shows the holiday classics trio immediately');
 const dayShown=new Set(imagePaths);
 const dayOrder=[featureArt[1],train,gingerbread,lodge,...featureArt.slice(2).filter(remaining),featureArt[0]];
 a.deepEqual(dayOrder[1],[45,43,62],'Christmas Express is centered in the second day trio');
 a.deepEqual(dayOrder[2],[46,55,140],'Gingerbread is third in the day rotation');
 a(dayOrder.some(g=>g.join(',')==='124,148,145'),'both zombies remain available manually');
 a(featureArt.every(g=>!g.includes(67)),'Minimal yellow cover remains hidden');
 for(let i=1;i<featureArt.length;i++){
  fake.manual();a.deepEqual(imagePaths,dayOrder[i]);
  imagePaths.forEach(id=>dayShown.add(id));
 }
 a.deepEqual(dayShown,shown,'day rotation also covers all images');
 fake.manual();a.deepEqual(imagePaths,featureArt[1],'day wraps to its opening trio');
 delete fake.document.documentElement.dataset.xmasTheme;themeChanged();
 a.deepEqual(imagePaths,featureArt[0],'night restores the rabbit trio');
 const fire=()=>{a.equal(timers.size,1);const [id,t]=[...timers][0];a.equal(t.ms,6000);timers.delete(id);t.fn()};
 fire();a.deepEqual(imagePaths,train,'all three covers advance after six seconds');
 hostHandlers.pointerenter({pointerType:'mouse'});a.equal(timers.size,0);
 hostHandlers.pointerleave({pointerType:'mouse'});fire();a.deepEqual(imagePaths,[46,55,140],'Autoplay lands on Gingerbread third');
 hostHandlers.touchstart();a.equal(timers.size,0);handlers.touchend({touches:[]});
 focused=true;fire();a.deepEqual(imagePaths,rotated[2],'keyboard focus pauses rotation');
 focused=false;hostHandlers.focusout();a.equal(timers.size,1);
 for(let i=0;i<2*featureArt.length;i++){
  fire();a(!imagePaths.some(id=>[145,148].includes(id)),'automatic rotation excludes off-theme covers');
 }
 fake.document.hidden=true;handlers.visibilitychange();a.equal(timers.size,0);
 fake.document.hidden=false;handlers.visibilitychange();motion.matches=true;motion.change();a.equal(timers.size,0);
 motion.matches=false;motion.change();fake.visible(false);a.equal(timers.size,0);
 fake.document.documentElement.dataset.xmasTheme='day';vm.runInNewContext(code,{...fake});
 a.deepEqual(imagePaths,featureArt[1],'saved day mode starts with the holiday classics trio');
 a(page.includes('installHeroCoverGesture(heroMail)'));
 a(page.includes('installHeroPairSelection(heroMail)'));
 a.equal((page.match(/<button class="mini-slot" type="button" aria-pressed="false"/g)||[]).length,3);
 a(page.includes("border-radius:clamp(4px,2.8%,8px);background:#f7eccf;border:.15em solid #e7ba66"));
 const selectedRim=page.match(/aria-pressed="true"\] \.mini\{([^}]+)\}/)?.[1]||"";
 a(selectedRim.includes("border-color:#f5ca73")&&!selectedRim.includes("outline"),"selected gold band touches the card");
 const pairCode=page.slice(page.indexOf('function exchangeCoverSlots('),page.indexOf('function clearPickedHeroCard('));
 const pair=vm.runInNewContext(pairCode+';({exchangeCoverSlots,coverPairPulseFrames})');
 a.deepEqual(Array.from(pair.exchangeCoverSlots([10,20,30],0,2)),[30,20,10]);
 for(let i=0;i<2;i++){
  const track=pair.coverPairPulseFrames(i);
  a.equal(track.filter(f=>f.transform.includes('-19%')).length,3);
  a.deepEqual(Array.from(track,(f,n)=>f.transform.includes('-19%')?n:0).filter(Boolean),i===0?[1,5,9]:[3,7,11]);
 }

}
for(const page of [html,offline]){
 a.equal(page.match(/id="globalLanguage"/g).length,1);
 const header=page.match(/<header class="hero-header">[\s\S]*?<\/header>/)[0];
 a(!header.includes('id="btn-hero-create"'));
 a.equal((page.match(/id="btn-hero-create"/g)||[]).length,1);
 a(/<div class="actions"><button id="btn-start"[^]*?<button id="btn-hero-create"[^>]*><svg/.test(page));
 if(page===html){
  const navigation=header.match(/<nav class="site-nav"[^>]*>([\s\S]*?)<\/nav>/);
  a(navigation);
  const {events,months}=require('../src/holidays/calendar.cjs');
  const dates=months.flatMap((_,i)=>events.filter(e=>e.month===i+1).map(e=>e.path));
  a.deepEqual([...navigation[1].matchAll(/href="([^"]+)"/g)].map(m=>m[1]),['/holiday-cards/',...dates]);
  const directory=header.match(/<details class="frame-more".*?<\/details>/s)[0];
  for(const link of ['/christmas-thank-you-cards/','/animated-christmas-cards-for-whatsapp/','#card-ideas'])a(directory.includes('href="'+link+'"'));
  a(navigation[1].includes('href="/christmas-cards/" aria-current="page"'));
  a(navigation[1].includes('All holidays')&&directory.includes('Thank You'));
 }else a(!header.includes('site-nav'));
 if(page===html){
  for(const id of ['how-it-works','card-ideas','faq'])a(page.includes('id="'+id+'"'));
  const footer=page.match(/<footer class="post-footer ax-footer-home" id="site-footer">[\s\S]*?<\/footer>/)[0];
  for(const id of ['how-it-works','card-ideas','faq'])a(footer.includes('href="#'+id+'"'));
 }

 a(header.includes('id="hero-preferences"><button type="button" class="xmas-sfx hero-sound"'));
 a(!page.match(/<div class="intro">[\s\S]*?<\/div>/)[0].includes('xmas-settings'));
 a(page.includes("syncLanguagePlacement(name)"));
 a(page.includes('id="result-preferences"><button'));
 a(!page.includes("id:'result-action-panel'"));
 a(page.includes("draftFoil.checked=scratchMode")&&page.includes("scratchMode=draftFoil.checked"));
 a(page.includes("quizLabel(btnResultPreview.lastElementChild,'Preview')"));
 a(page.includes("resultTopbar.after(resultViewport)"));
 a(page.includes("resultViewport.append(resultStage)"));
 a(page.includes("screenResult.append(row)"));
 a(page.includes("makerGuide.show(resultTopbar,byId('result-preferences')"));
 a(page.includes("makerGuide.show(resultViewport,"));
 a(!page.includes('resultStage.style.setProperty(\'--result-dock-height\''));
 a(page.includes("resultStage.append(switcher,...[...screenResult.children]"));
 a(page.includes("justify-content:flex-start;\n min-height:100dvh;padding-top:0"));
 a(page.includes("Portrait")&&page.includes("竖版")&&page.includes("横版"));
 a(page.includes("pictureIsRecipient||popup.classList.contains('creator-share')"));
 a(page.includes("classList.toggle('friend-preview',state.cameFromBuilder)"));
 a(page.includes("friendPreferences.append(previewSfx.cloneNode(true))"));
 a(page.includes("endCard(false)&&fromHero)showScreen('hero')"));
 a(page.includes("pictureActions.after(btnCopyResult)"));
 a(page.includes("friendRow.replaceChildren(friendVoice,dockSave,btnRoastBack,preview?dockReplay:dockCopy,friendImage)"));
 a(page.includes("quizLabel(dockCopy.lastElementChild,'Copy message')"));
 a(!page.includes("friendImage.setAttribute('aria-haspopup','dialog')"));
 const copyActions=[],previewState={unwrapData:{},cameFromBuilder:false};
 const shareScope={friendImage:{},state:previewState,location:{pathname:'/share/rabbit/',hash:'#card=Test_01'},receivedCardLink:(data,path,hash,preview)=>preview?'https://animatedxmascards.com/c/#card=Fresh':'https://animatedxmascards.com'+path+hash,needsCardFile:()=>false,applied:null,showNearbyFeedback(){throw Error('unexpected feedback')},copyText:(url,msg)=>copyActions.push([url,msg])};
 vm.runInNewContext(segment(page,'friendImage.onclick=()=>{','const dockReplay=')+';friendImage.onclick();state.cameFromBuilder=true;friendImage.onclick();',shareScope);
 a.deepEqual(copyActions,[['https://animatedxmascards.com/share/rabbit/#card=Test_01','Card link copied!'],['https://animatedxmascards.com/c/#card=Fresh','Card link copied!']]);
 a(page.includes("friendLeft.replaceChildren(btnBackToBuilder)"));
 a(page.includes("friendLeft.replaceChildren(friendReplay)"));
 a(page.includes("styleWaxRedraw(btnRoastBack,'Send Back','recipientDockWax')"));
 for(const button of ['friendReplay','dockReplay','dockSave']){
  a(page.includes(button+".removeAttribute('data-quiz-label');\nquizLabel("+button+".lastElementChild"),button+" labels must preserve the SVG");
 }
 a(page.includes("const header=document.createElement('div');header.className='full-fold-heading'"));
 a(page.includes("control.prepend(foldSound)"));
 a(page.includes("祝福已展卷，慢慢读吧"));
 a(page.includes("friendVoice.innerHTML=dockMicIcon"));
 a(page.includes("#screen-unwrap.recipient-redesign>.xmas-settings{display:none}"));
 a(page.includes("#screen-unwrap.recipient-redesign #unwrap-music-tools{display:none}"));
 a(!page.includes("friendStatus.hidden=!preview"));
 a(!page.includes("friend-preview-status"));
 a(page.includes("imageLink.download='Christmas-Card.png'"));
 a(page.includes("#screen-unwrap.locked .editRow{display:none}"));
 const forward=vm.runInNewContext(segment(page,'function receivedCardLink(','const friendRow=')+';receivedCardLink',{getCurrentCardUrl:()=> 'fresh-link'});
 a.equal(forward({},'/c/','#card=Test_01',false),'https://animatedxmascards.com/c/#card=Test_01');
 a.equal(forward({},'/share/rabbit/','#card=Test_01',false),'https://animatedxmascards.com/share/rabbit/#card=Test_01');
 a.equal(forward({},'/c/','#card=Test_01',true),'fresh-link');
 a.equal(forward({},'/c/','#card=no/longer-valid',false),'fresh-link');
 a(!page.includes("function resultMenu("));
 a(page.includes("row.append(btnResultRedraw,btnResultPreview,imageButton)"), "redraw is centered before preview and share");
 a(page.includes("result-action-circle"));
 a(page.includes("grid-template-columns:repeat(var(--card-action-count,5),minmax(0,72px))"));
 a(!page.includes(".result-more{display:none}"));
 a(!page.includes("#screen-result:not(.writing) #btn-result-customize{background:"));

 a(page.includes('makePicture(data,false,true)'));
 a(page.includes('paintHowlerPostcard(ctx,voicePortrait,page.width,page.height)'));
 a(page.includes('lastPortrait!==voicePortraitRevision'));
 a(!page.includes('Promise.race([voicePortraitReady,fallbackWait])'));
 a.match(page,/function startFoldVoice\(el\)[\s\S]*?fly\(1\);\s*speakLetter\(\);/);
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
   sheetEvents,folio:{addEventListener(){}},reduced:{matches:true},xmasSfx:{stop(){callOrder.push('stop sound')}},sheet:{addEventListener(name,handler){sheetEvents[name]=handler}},folioRead:read,screenUnwrap:mockSection('recipient'),screenResult:mockSection('sender'),finishFold(opts){a.equal(opts.forVoice,true);callOrder.push('close folio')}
 });
 read.hidden=true;runFolioVoice(true)({pointerType:'mouse'});a.deepEqual(callOrder,[]);
 read.hidden=false;runFolioVoice(true)({pointerType:'touch'});a.deepEqual(callOrder,[]);
 runFolioVoice(true)({pointerType:'mouse'});runFolioVoice(false);read.click();
 a.deepEqual(callOrder,['stop sound','recipient','stop sound','sender']);

 const printShape=page.match(/#sheet\.vertical-fold #outside:not\(\.plain\)\s*\{([^}]+)\}/)?.[1]||'';
 a(/\bheight\s*:\s*100%/.test(printShape)&&/background-size\s*:\s*cover\b/.test(printShape),'illustration fills the entire folded half-page');
 a(/background-position\s*:\s*50%\s+var\(--fold-focus,\s*50%\)/.test(printShape),'horizontal crop uses the illustration focus');
 a(/box-shadow\s*:\s*none\b/.test(printShape),'no outer shadow intersecting the hinge');
 a(!page.includes('#outside:not(.plain)::'),'no blurred duplicate beside the portrait print');
 a(page.includes('const christmasMusic=createChristmasMusic([musicButton])')||page.includes('const christmasMusic=createHostedChristmasMusic([musicButton]'));
 a(page.includes("byId('globalLanguage').prepend(musicButton)"));
 const picture=page.match(/<dialog id="picture"[\s\S]+?<\/dialog>/)?.[0]||'';
 a(/class="picture-actions"><a[^>]+>Save PNG<\/a><button id="sendPNG"[^>]*>Share image<\/button><button id="savePictureCard"[^>]*>Save card file<\/button>/.test(picture));
 a(page.includes("const picture=pictureData;\n if(!picture)return;"));
 a(page.includes("chooseOpening(picture,'Save card file'"));
 a(page.includes("chooseOpening(draft,saveFile?'Save voice card':'Share voice card'"));
 a(page.includes("chooseOpening(draft,saveFile?'Save card file':'Copy link'"));
 const after=page.indexOf('function playRecipientOpening(');
 const flow=page.slice(after,page.indexOf('function downloadInteractiveCard',after+1)>after?page.indexOf('function downloadInteractiveCard',after+1):page.indexOf('const popup=',after));
 const got=[];
 const ctx={showScreen:which=>got.push(which),reduced:{matches:false},ROLES:{bestie:{toLabel:'Bestie'}},
  showCover:done=>{got.push('cover');done()},openScene:(k,to,done,mode,draw)=>{got.push([k,to,mode,draw]);done()},accordionDraw:()=>123,cardData:()=>({k:'bestie',opening:'ring'}),state:{},isUnboxing:false,christmasMusic:{open(){got.push('music')}}};
 vm.runInNewContext(flow+';this.play=playRecipientOpening;this.preview=previewCard;',ctx);
 for(const [opening,mode,draw] of [[undefined,false,null],['envelope',false,null],['ring','on',null],['sleigh','sleigh',null],['shuffle','accordion',123]]){
  got.length=0;ctx.play({k:'bestie',opening,to:'Ana'});
  a.deepEqual(got,[['bestie','Ana',mode,draw],'unwrap']);
 }
 got.length=0;ctx.play({k:'bestie',opening:'direct'});a.deepEqual(got,['cover','unwrap']);
 got.length=0;ctx.preview('result',{});a.deepEqual(got,['music',['bestie','Bestie','on',null],'unwrap']);a.equal(ctx.state.unwrapData.opening,'ring');
 got.length=0;ctx.reduced.matches=true;ctx.play({k:'bestie',opening:'shuffle'});a.deepEqual(got,['cover','unwrap']);
 a(page.includes('playRecipientOpening(decoded)'));
 a(page.includes("mode==='accordion'?accordionDraw():null"));
 a(page.includes("showCover(finish,true,reduced.matches?null:back,false,sleigh)"));
 a.equal((page.match(/id="classic-etching"/g)||[]).length,1);
 a.equal((page.match(/href="#classic-etching"/g)||[]).length,2,'jacket and fold reference the same artwork');
 a(page.includes('#jacket.classic .tarot-engraving,#outside.plain .tarot-engraving,.classicWrap .tarot-engraving'));
 a(!page.includes('#jacket.tarot.classic .tarot-engraving'));
 a(page.includes("const notify=msg=>trigger?showNearbyFeedback(trigger,msg):showToast(msg)"));
 a(page.includes("r.top-height-7:r.bottom+7"));

 a(page.includes('christmasMusic.voice(true)'));
 a(page.includes('christmasMusic.voice(false)'));
 a(page.includes('source=null;finished()'));
 a(page.includes("'#btn-result-home','#screen-unwrap button'"));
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
 a(/#spell #voice-back svg\{width:17px;height:17px;/.test(page));
 a(shatterCode.includes('cols=9,rows=6')&&shatterCode.includes('const flecks=42'));
 a(shatterCode.includes('},SHATTER_TOTAL_MS);'));
 const timingSource=page.slice(page.indexOf('const SHATTER_TOTAL_MS='),page.indexOf('function paperShardFrames('));
 const timing=vm.runInNewContext(timingSource+';({shatterTiming,paperCuts})');
 const tailCut=timing.shatterTiming(150,390);
 a(Math.abs(tailCut.duration+tailCut.delay-3500)<.00001);
 for(let i=0;i<108;i++){const t=timing.shatterTiming((i%8)*27,Math.abs(Math.floor(i/18)-2.5)*57+i%5*34);a(t.duration+t.delay<=3500);}
 const cuts=timing.paperCuts(9,0);a.equal(cuts.at(-1),100);a(new Set(cuts.slice(1).map((x,i)=>(x-cuts[i]).toFixed(3))).size>4);
 const shardFramesCode=page.slice(page.indexOf('function paperShardFrames('),page.indexOf('function endHowler('));
 const shardFrames=vm.runInNewContext(shardFramesCode+';paperShardFrames');
 const tear=shardFrames(1000,-500,420,850);
 a.equal(tear[0].opacity,1);a(tear[4].opacity>.7);a.equal(tear.at(-1).opacity,0);
 a(tear[2].transform.includes('690px,-365px')&&tear.at(-1).transform.includes('1060px,462px'));


 const layoutFromLink=vm.runInNewContext(page.slice(page.indexOf('function recipientCardWide('),page.indexOf('function activeCardWide('))+';recipientCardWide');
 // A shared A-fold saved with auto sizing retains its portrait shape on a desktop.
 a.equal(layoutFromLink({foldFormat:'portrait',auto:true,wide:true},true),false);
 a.equal(layoutFromLink({foldFormat:'portrait',auto:false,wide:false},true),false);
 a.equal(layoutFromLink({foldFormat:'portrait',auto:false,wide:true},false),true);
 a.equal(layoutFromLink({auto:true,wide:false},true),true);
 a.equal(layoutFromLink({auto:false,wide:true},false),true);
 const snowCode=page.slice(page.indexOf('function snowfallWeather('),page.indexOf('const spellFlakes='));
 const snow=vm.runInNewContext(snowCode+';({snowfallWeather,snowFade})');
 const light=snow.snowfallWeather(0),heavy=snow.snowfallWeather(10000),again=snow.snowfallWeather(20000);
 a(heavy.size>2*light.size&&heavy.coverage>light.coverage&&heavy.drift>light.drift);
 a.deepEqual(light,again);a.equal(snow.snowFade(light.coverage,.9),0);a(snow.snowFade(heavy.coverage,.9)>0);
 a(page.includes('drawSpellSnow(ms);spellSnowRaf=requestAnimationFrame(loop)'));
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
 a(page.includes('if(!forVoice)christmasMusic.openedAfter(celebrateLandedCard(card,sec))'));
 a(page.includes("copy.getContext('2d').drawImage(snapshot.image,0,0)"));

 a(page.includes('timer=setTimeout(reveal,reduced.matches?60:ENVELOPE_MS)'));
 a(page.includes('timer=setTimeout(reveal,RING_SCENE_MS)'));
 const orbit=vm.runInNewContext(page.slice(page.indexOf('function accordionEase('),page.indexOf('function springDeck('))+
  page.slice(page.indexOf('const BLIND_DRAW_COUNT='),page.indexOf('function paintRingLight('))+
  ';({layout:ringLayout,pose:ringPose,count:BLIND_DRAW_COUNT,duration:BLIND_SHUFFLE_MS})');
 a.equal(orbit.count,68);
 for(const [w,h] of [[320,568],[390,844],[1440,900],[1920,1080],[844,390],[768,1024]]){
  const layout=orbit.layout(w,h);
  const winner=w%orbit.count;
  const at=ms=>Array.from({length:orbit.count},(_,slot)=>orbit.pose(slot,ms,layout,winner));
  for(const t of [2250,2650,3100]){
   const leaves=at(t);
   const spacing=2*layout.r*Math.sin(Math.PI/68);
   for(const [i,leaf] of leaves.entries()){
    const next=leaves[(i+1)%leaves.length];
    a.equal(leaf.opacity,1);
    a(Math.abs(Math.hypot(leaf.x-layout.cx,leaf.y-layout.cy)-layout.r)<.01,'one circle on either orientation');
    a(Math.abs(Math.hypot(leaf.x-next.x,leaf.y-next.y)-spacing)<.01,'even spacing across the closing seam');
    a(leaf.w<spacing*(1-leaf.w*2/3/layout.r),'gold edges have room even on the inner rim');
    const edge=5*leaf.w/6;
    a(leaf.x>=edge&&leaf.x+edge<=w&&leaf.y>=edge&&leaf.y+edge<h*.95-44,'all 68 cards fit above Skip');
   }
  }
  const last=at(orbit.duration);
  a.equal(last.filter(card=>card.opacity>0).length,1);
  a.equal(last[winner].opacity,1);
  a.equal(last[winner].x,w/2);
  a.equal(last[winner].y,h/2-27);
  a.equal(last[winner].w,Math.min(w*.76,474,h*.50));
 }
 const ring=page.slice(page.indexOf('function setBlindDrawRing('),page.indexOf('const MOTE_SVGS='));
 a(ring.includes('slot===winner?pickedBack:')&&ring.includes('stop.back=pickedBack'));
 a(!ring.includes('covers[')&&!ring.includes('has-art'),'only backs are visible while choosing');
 a(page.includes('openedAfter(celebrateLandedCard(card,sec))'));
 a(page.includes('if(reduced.matches||folio.open||isUnboxing'));
 a(page.includes("const shuffling=(shuffle===true||shuffle==='on')&&!reduced.matches"));

 a(/unfold\(false,prePic\);\s*\},mode,draw\)/.test(page));
 a(page.includes('id="hero-wax-shuffle" type="button" aria-label="Envelope seal" aria-pressed="false"'));
 a(!page.includes('id="chooseShuffle"'));
 a(!page.includes('id="chooseMode"'));
 a(page.includes("if(!e.target.closest('#hero-wax-shuffle'))triggerHeroDraw(e)"));
 a(page.includes("waxTurn=shuffleButton.animate("));
 a(page.includes("let shuffleDraws='random';"));
 const start=page.indexOf("const shufflePreferenceKey=");
 const end=page.indexOf("function renderShuffleChoice()",start);
 const drawPrefs=page.slice(start,end);
 for(const [stored,mode] of [[null,'random'],['envelope','envelope'],['shuffle','shuffle'],['sleigh','sleigh'],['ring','ring']]){
  a.equal(vm.runInNewContext(drawPrefs+';shuffleDraws',{matchMedia:()=>({matches:false}),localStorage:{getItem:()=>stored}}),mode);
 }

 a(page.includes('setTimeout(reveal,ACCORDION_SCENE_MS)'));
 const model=vm.runInNewContext(fs.readFileSync('src/accordion-shuffle.js','utf8')+';({accordionDraw,springDeck,springPose,accordionLayout,dominoAmount,nextShuffleChoice,duration:ACCORDION_DURATION,domino:ACCORDION_DOMINO_AT,sweep:ACCORDION_SWEEP})');
 a.equal(model.duration,6200);
 let choice='random';
 a.deepEqual(Array.from({length:5},()=>choice=model.nextShuffleChoice(choice)),['sleigh','ring','envelope','shuffle','random']);
 const deck=model.springDeck(model.accordionDraw(()=>.37));
 a.equal(deck.length,13);
 for(const [w,h] of [[390,844],[320,568],[1440,900],[844,390]]){
  const rail=model.accordionLayout(w,h,deck.length);
  const at=ms=>deck.map(leaf=>model.springPose(leaf,ms,w,h,rail[leaf.id]));
  const first=at(0),caught=at(2200),fan=at(2750);
  a(first.every(c=>Math.abs(c.x-w/2)<w*.05&&c.y-c.h/2>0&&c.y+c.h/2<h),'a centered pack before the first release');
  a(caught.every(c=>c.x>w/2&&c.flight===1),'the right hand catches the entire pack before the fan');
  a(fan[0].tilt<0&&fan.at(-1).tilt>0&&fan.at(-1).x-fan[0].x>w*.4,'open into a fan before the domino run');
  a(rail.every((c,i)=>c.y===rail[0].y&&(!i||c.x>rail[i-1].x)),'the domino feet form one level row');
  a(at(model.domino-1).every((c,i)=>Math.abs(c.x-rail[i].x)<.01&&Math.abs(c.y-rail[i].y)<.01&&Math.abs(c.tilt)<.001),'each card joins its own place on the rail');
 }
 a.equal(model.domino,3200);
 a.equal(model.dominoAmount(model.domino,0,deck.length),0);
 a(model.dominoAmount(model.domino+270,0,deck.length)>0);
 a.equal(model.dominoAmount(model.domino+270,deck.length-1,deck.length),0);
 a.equal(model.dominoAmount(model.domino+2050,deck.length-1,deck.length),1);
 a.equal(model.sweep,5300);
 a(page.includes('playClassicFoil(j,bright);'));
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
 const flight=vm.runInNewContext(page.slice(page.indexOf('function foilFlight('),page.indexOf('function playBurstFoil('))+';foilFlight');
 a(page.includes('const count=innerWidth<600?180:288;'));
 for(const count of [180,288]){
  const pieces=Array.from({length:count},(_,n)=>n);
  a(pieces.every(i=>flight(i,0).x===.5&&flight(i,0).y===.5),'launch from the seal');
  const spread=pieces.map(i=>flight(i,.55).x);
  a(Math.min(...spread)<.06&&Math.max(...spread)>.94,'fill the width');
  a(pieces.some(i=>flight(i,.42).y<.1),'reach the top of the scene');
  a(pieces.some(i=>flight(i,.95).y>.9),'fall below the letter');
 }
 a(page.includes("if(!voiceEntrance)showVoiceHowler();"));
 a(page.includes("spell.classList.remove('live');if(!keepHowler){showVoiceRest();mouth(0)}"));
 a(!page.includes('for(let n=0;n<48;n++)'));
 a(page.includes('if(back)unboxInsert.append(back)'));
 a(!page.includes('unboxPrint.src='),'no face is visible inside the envelope');
 a(page.includes('@keyframes unboxLetterRise'));
 a(page.includes("data.voice===true?'Play voice card':'Voice card'"));
 const voiceCode=page.slice(page.indexOf('function voiceSharePayload('),page.indexOf('async function copyVoiceUrl('));
 const shareCode=page.slice(page.indexOf('function getCurrentCardUrl('),page.indexOf('function updateShareLabels(')).split('}')[0]+'}';
 const helpers=vm.runInNewContext(shareCode+voiceCode+';({getCurrentCardUrl,voiceSharePayload,voiceShareUrl})',{encodePayload:d=>Buffer.from(JSON.stringify(d)).toString('base64url')});
 const sample={m:'Merry Christmas',to:'Ana',postmark:4,deck:12,e:['🎄'],scratch:true};
 const payload=helpers.voiceSharePayload(sample,2);
 a.equal(payload.voice,true);a.equal(payload.v,2);a.equal(payload.m,sample.m);a.equal(payload.scratch,true);
 a.equal(helpers.voiceSharePayload(sample,7).v,0);
 a.equal(sample.voice,undefined);
 for(const [url,data] of [[helpers.getCurrentCardUrl(sample),sample],[helpers.voiceShareUrl(payload),payload]]){
  a.equal(new URL(url).pathname,'/c/');
  a.deepEqual(JSON.parse(Buffer.from(new URL(url).hash.slice(6),'base64url')),JSON.parse(JSON.stringify(data)));
 }
 a(page.includes('row.append(btnResultRedraw,btnResultPreview,imageButton)'));
 const styles=vm.runInNewContext(page.slice(page.indexOf('const narrationStyles='),page.indexOf('const synth=window.speechSynthesis;'))+';({narrationStyles,styleRecording,styleDeviceReading})');
 const clips=[],voices=[];
 for(const profile of styles.narrationStyles){
  const clip={preservesPitch:true,webkitPreservesPitch:true},voice={};
  styles.styleRecording(clip,profile);styles.styleDeviceReading(voice,profile);
  a.equal(clip.preservesPitch,false);a.equal(clip.webkitPreservesPitch,false);
  clips.push(clip.playbackRate);voices.push(voice.pitch);
 }
 a(clips[0]>1.24&&clips[0]<1.33&&clips[1]>.89&&clips[2]>1.32);
 a(voices[0]>1.8&&voices[1]>.85&&voices[2]>1.6);
 a.equal(new Set(styles.narrationStyles.map(p=>p.filters.map(f=>f[0]+f[1]).join())).size,3);
 a(styles.narrationStyles[0].id==='tiny'&&styles.narrationStyles[0].drive===0&&styles.narrationStyles[0].echo===0&&styles.narrationStyles[1].drive===0&&styles.narrationStyles[2].wet>=.18);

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
for(const [deck,inside] of [[64,143],[65,144],[66,146]]){
 a.equal(resolver(deck),deck);
 a(html.includes('body[data-deck="'+deck+'"]:not(.customPhoto) .village{background-image:url(art/'+inside+'.webp)'));
}
a.equal(resolver(67),7);
console.log('PASS 58 illustrations, 9 retired files, both retired vector scenes, 69 old IDs/style pairs, 150 inline and hosted images.');
const resizer=part("  function size(){\n   if(run!==foldRun)return;",'  const viewport=window.visualViewport;');
const portrait=part('  function portraitTransform(open){','  function size(){');
let geometries=0;
for(const [width,height] of [[320,568],[375,667],[390,670],[390,844],[430,932],[768,1024],[1024,768],[844,390],[667,375],[568,320],[1366,768],[1440,900],[2014,1240]]){
 for(const foldWide of [true,false]){
 const dw=width-24,dh=height-(width===390&&height===670?148:102);
 const x={halfHeight:0,W:1200,H:foldWide?811:1589,folioDesk:{clientWidth:dw,clientHeight:dh},sheet:{style:{}},portraitFront:foldWide?null:{style:{}},fullFoldPage:null,run:1,foldRun:1,foldWide};
 const project=vm.runInNewContext(portrait+resizer+';size();portraitTransform',x);
 const style=x.sheet.style;
 a(Math.abs(parseFloat(style.left)*2+parseFloat(style.width)-dw)<.001);
 a(Math.abs(parseFloat(style.top)*2+parseFloat(style.height)-dh)<.001);
 a(parseFloat(style.top)>=0&&parseFloat(style.left)>=0);
 if(!foldWide){
  const c=x.portraitFront.style,cw=parseFloat(c.width),ch=parseFloat(c.height);
  a(Math.abs(cw/ch-.75)<.001,'closed cover stays 3:4');
  a(cw<=dw-12&&ch<=dh*.96+.001);
  a(Math.abs(parseFloat(c.left)*2+cw-dw)<.001);
  a(Math.abs(parseFloat(c.top)*2+ch-dh)<.001);
  a.equal(project(0),'scaleX(1)');
  a.equal(project(.5),'scaleX(0.018)');
  a.equal(project(1),'scaleX(1)');
 }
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
for(const page of [html,offline]){
 const logic=segment(page,'function cleanCardClue(values){','const shareOpenings=');
 const panel=new Node('section');let revealed=null,sounds=0;
 const c=vm.createContext({document:{createElement:n=>new Node(n)},showClue(){},quizLabel(n,t){n.textContent=t},xmasSfx:{play(){sounds++}}});
 vm.runInContext(logic,c);
 a.equal(c.cardClueOrder({e:['🎅']}),null,'Legacy cards do not show a clue');
 a.equal(c.cardClueOrder({e:[],clue:['A','B','C']}),null);
 a.equal(c.cleanCardClue(['Same','same','other']),null);
 const data={e:['🎅','⚡','🎁'],clue:['Harry Potter Hirono','A new Switch','A snowy weekend']};
 const run=()=>c.showOptionalChoices(panel,data,value=>{revealed=value});
 run();
 const box=panel.list[0];
 a.equal(box.list.filter(n=>n.className==='pick').length,3);
 a.equal(revealed,null,'No answer or reveal before a click');
 box.list.find(n=>n.textContent==='A new Switch').click();
 a.equal(revealed,null,'Wrong guesses do not advance');
 box.list.find(n=>n.textContent==='Harry Potter Hirono').click();
 a.equal(revealed,'Harry Potter Hirono');a.equal(sounds,1);
 run();panel.list[0].list.find(n=>n.textContent==='Read the card').click();
 a.equal(revealed,undefined);a.equal(sounds,1);
 a(page.includes('if(friend&&state.cameFromBuilder&&data.scratch!==true)revealSecretGlyphs();'));
 a(page.includes('else mountFolioFoil();'));
 a(page.includes("target.open&&!target.matches('#picture.creator-share,#maker-post-view')"));
 a(page.includes("if(wide||matchMedia('(prefers-reduced-motion:reduce)').matches)return;"));
 a(page.includes('#screen-unwrap.friend-preview[data-no-foil]'));
 a(page.includes("data.foldFormat==='portrait'?'Full portrait fold':'Original fold'"));
 a(!page.includes("foldSelect.value"));
 a(!page.includes('startQuizCountdown('));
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
 a(page.includes('showOptionalChoices(folioQuiz,data,')&&!page.includes('Which emoji comes first?'));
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
console.log('PASS web and download quizzes: 50 curated cards × four languages, matching choices, one correct answer, canonical answers.');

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
 a(html.includes("xmasSfx.play('correct',event)"));
 a.equal((html.match(/xmasSfx\.play\('scratch',e\)/g)||[]).length,2);
 a(offline.includes('xmas-sound-effects'));
 console.log('Trusted gestures, sound switch, noise rate limit, and three sound cues verified.');
}

const touchEvents={},docEvents={},windowEvents={};
const mailFixture={clientWidth:390,
 addEventListener(key,fn,options){touchEvents[key]={fn,options}},
 contains(){return true},
 querySelectorAll(){return []},
 setAttribute(){}
};
let touchNow=0,groupAdvances=0,prevented=0;
const touchTarget={closest(){return null}};
const touchDoc={hidden:false,documentElement:{lang:'en'},addEventListener(key,fn,options){docEvents[key]={fn,options}}};
const touchCtx={heroCoversActive:true,document:touchDoc,window:{addEventListener(key,fn){windowEvents[key]=fn}},
 performance:{now:()=>touchNow},switchHeroGroupByMouse(){groupAdvances++},mailFixture,setTimeout:()=>1,clearTimeout(){}};
vm.runInNewContext(fs.readFileSync('src/cover-gesture.js','utf8')+';installHeroCoverGesture(mailFixture);',touchCtx);
a.equal(docEvents.touchmove.options.passive,false);
const event=(x,y=80,props={})=>({pointerId:7,pointerType:'mouse',clientX:x,clientY:y,target:touchTarget,button:0,buttons:0,
 detail:1,touches:[{identifier:7,clientX:x,clientY:y}],changedTouches:[{identifier:7,clientX:x,clientY:y}],cancelable:true,preventDefault(){prevented++},...props});
const down=(x,y)=>touchEvents.touchstart.fn(event(x,y)),up=(x,y)=>docEvents.touchend.fn(event(x,y));
const move=(x,y)=>{touchNow+=120;docEvents.touchmove.fn(event(x,y))};
down(45);
touchEvents.contextmenu.fn(event(45));
a.equal(prevented,1,'Suppress the envelope long-press context menu');
for(let i=0;i<2;i++){move(255);move(45);a.equal(groupAdvances,0);}
move(255);move(45);a.equal(groupAdvances,1);
move(255);move(45);a.equal(groupAdvances,1);
up(45);
let clicked=false;
touchEvents.click.fn(event(45,80,{preventDefault(){clicked=true},stopImmediatePropagation(){}}));
a(clicked);
down(45);up(45);clicked=false;
touchEvents.click.fn(event(45,80,{preventDefault(){clicked=true},stopImmediatePropagation(){}}));
a(!clicked,'Ordinary tap still selects a card');
windowEvents.blur();
for(let i=0;i<3;i++){down(255);move(45);up(45);down(45);move(255);up(255);}
a.equal(groupAdvances,2,'Separate strokes can start left and finish three round trips');
windowEvents.blur();
down(45);move(255);move(45);move(255);move(45);
touchNow+=5500;
move(255);move(45);
a.equal(groupAdvances,2,'Pause resets the sequence');
docEvents.touchcancel.fn();down(45);let before=prevented;move(48,175);move(51,285);up(51,285);
a.equal(groupAdvances,2,'Vertical scroll does not change the set');
a.equal(prevented,before,'Vertical scroll is never canceled');
windowEvents.blur();
docEvents.pointermove.fn(event(45));
touchNow+=120;docEvents.pointermove.fn(event(255));
touchNow+=120;docEvents.pointermove.fn(event(45));
a.equal(groupAdvances,3,'One mouse round trip still advances');
a(fs.readFileSync('src/hero-toolbar.css','utf8').includes('-webkit-touch-callout:none'));
a(!fs.readFileSync('dist/christmas-cards/index.html','utf8').includes('data-hero-touch-status'));
console.log('PASS native touch: hidden three-round-trip gesture, no long-press menu, natural vertical scroll and unchanged mouse gesture.');

// Exercise real click listeners: the secret gesture changes paint order only.
for(const file of ['dist/christmas-cards/index.html','dist/card-source.txt']){
 const page=require('./hosted.cjs')(file);
 const start=page.indexOf('let pickedHeroCard='),end=page.indexOf('function syncHeroOpeningGroup()',start);
 let ms=0,opened=0;
 const buttons=Array.from({length:3},()=>({attrs:{},firstElementChild:{},addEventListener(k,f){this.fire=f},setAttribute(k,v){this.attrs[k]=v}}));
 const mail={dataset:{},querySelectorAll:()=>buttons};
 const api=vm.createContext({mail,performance:{now:()=>ms},clearTimeout(){},setTimeout(){return 1},matchMedia:()=>({matches:true}),fan:buttons.map(parentElement=>({parentElement})),heroCoverGroup:0,heroCoversActive:true,heroCoverGroups:[[10,20,30]],heroCoverSource:i=>String(i),coverNames:{10:'Side artwork',20:'Side artwork',30:'Regular cover'},paintHeroCovers(){opened++}});
 vm.runInContext(page.slice(start,end)+';installHeroPairSelection(mail);this.reset=()=>resetCenterCardLayer(mail);',api);
 const tap=(n=2,gap=120)=>{ms+=gap;buttons[n].fire({detail:1,stopPropagation(){}})};
 tap();tap();a(!Object.hasOwn(mail.dataset,'centerBehind'));tap();a(Object.hasOwn(mail.dataset,'centerBehind'));
 tap();tap();tap();a(!Object.hasOwn(mail.dataset,'centerBehind'));a.equal(opened,0);
 tap(2,600);tap(2,600);tap(2,600);a(!Object.hasOwn(mail.dataset,'centerBehind'));
 api.reset();tap();tap();tap();a(Object.hasOwn(mail.dataset,'centerBehind'));
 api.reset();a(!Object.hasOwn(mail.dataset,'centerBehind'));
 tap(0);tap(2);a.equal(opened,1,'existing two-card swap still works');
 api.coverNames[30]='Christmas Zombie';
 tap(0);tap(2);a.equal(opened,1,'zombie cannot swap out of the center');
 tap(1);a.equal(opened,2,'the two side covers can still swap');
 api.coverNames[30]='Little Cow';api.coverNames[20]='Little Yellow';
 tap(0);tap(2);a.equal(opened,2,'Little Cow stays centered next to Little Yellow');
 tap(1);a.equal(opened,3,'Little Cow and Little Yellow group still allows side swaps');
}

// Orthographic portrait fold stays within the desk; desktop and card payloads are unchanged.
for(const page of [html,offline]){
 const a0=page.indexOf('function portraitTransform(open){'),a1=page.indexOf('// Reserve the actual controls height.',a0);
 a(a0>0&&a1>a0);
 const size=page.slice(page.indexOf('  function size(){',a1),page.indexOf('  const viewport=',a1));
 for(const [dw,dh] of [[296,460],[366,548],[404,690],[318,380]])for(const ratio of [0.55,0.78,1.25]){
  const sheet={style:{}},portraitFront={style:{}};
  const fit=vm.runInNewContext(''+page.slice(a0,a1)+size+';size();portraitTransform',
   {run:1,foldRun:1,folioDesk:{clientWidth:dw,clientHeight:dh},W:ratio,H:1,foldWide:false,sheet,portraitFront,fullFoldPage:null});
  const w=parseFloat(sheet.style.width),h=parseFloat(sheet.style.height);
  a(w<=dw-12);
  a(h<=dh*.96+0.01);
  a.equal(fit(0),'scaleX(1)');
  a.equal(fit(0.5),'scaleX(0.018)');
  a.equal(fit(1),'scaleX(1)');
  a(Math.abs(parseFloat(portraitFront.style.width)/parseFloat(portraitFront.style.height)-.75)<.001);
 }
 a.match(page,/#folio #desk\.portrait-fold-desk\s*\{ perspective: none \}/);
 a.match(page,/folioDesk\.classList\.toggle\('portrait-fold-desk',!foldWide\)/);
 a.match(page,/folioDesk\.classList\.remove\('portrait-fold-desk'\)/);
}
console.log('PASS portrait unfolding on four narrow stage sizes, preserving aspect ratio and desktop perspective.');

// Real shipped voice handlers, with a media policy that rejects off-tap playback.
(async()=>{
 for(const page of [html,offline]){
  const program=page.slice(page.indexOf('function speakLetter(){'),page.indexOf('modes.forEach((b,i)=>b.onclick',page.indexOf('function speakLetter(){')));
  const fixture=({preset=false,blocked=false,apple=true}={})=>{
   let tap=false,connections=0;
   const calls=[],timers=new Map(),present=new Set();
   let serial=0,media,utterance;
   class DeviceSpeech{constructor(text){this.text=text}}
   const ctx={
    activeLanguage:'en',tone:0,voiceText:preset?'Preset greeting':'A custom message',voiceEntrance:true,voiceRun:0,
    preferVoiceDevice:false,restingVoice:true,voiceEndedDuringEntrance:null,voiceStartTimer:0,
    info:{dataset:{}},play:{},spell:{classList:{add(k){present.add(k)},remove(k){present.delete(k)}}},
    halt(){ctx.voiceRun++;ctx.clearTimeout(ctx.voiceStartTimer);present.delete('live');ctx.play.textContent='Play again'},
    window:{SpeechSynthesisUtterance:DeviceSpeech},SpeechSynthesisUtterance:DeviceSpeech,
    navigator:{userAgent:apple?'iPhone':'Desktop',platform:'',maxTouchPoints:0},
    setTimeout(fn){timers.set(++serial,fn);return serial},clearTimeout(id){timers.delete(id)},
    synth:{getVoices:()=>[],speak(u){a(tap,'device voice must start directly in the tap');calls.push('speech');utterance=u}},
    Audio:class{constructor(){media=this;this.currentTime=0}play(){a(tap,'recording must start directly in the tap');calls.push('audio');return blocked?Promise.reject(new Error('NotAllowedError')):Promise.resolve()}},
    narrationStyles:[{}],readings:{'Preset greeting':['base64',[20]]},getAudioUrl:()=>'',styleRecording(){},
    chooseNarrator(){},styleDeviceReading(){},connectNarration(){connections++},showVoiceHowler(){calls.push('howler')},
    mouth(){},requestAnimationFrame(){return 1},performance:{now:()=>0},endHowler(){calls.push('end')}
   };
   vm.runInNewContext(program,ctx);
   return {ctx,calls,timers,connections:()=>connections,media:()=>media,utterance:()=>utterance,click(){tap=true;try{ctx.speakLetter()}finally{tap=false}}};
  };
  const custom=fixture();custom.click();a.deepEqual(custom.calls,['speech']);
  custom.utterance().onstart();a.equal(custom.ctx.info.textContent,'Reading aloud');
  custom.utterance().onend();a.equal(custom.ctx.voiceEndedDuringEntrance,custom.ctx.voiceRun);a.deepEqual(custom.calls,['speech']);
  const recorded=fixture({preset:true});recorded.click();await new Promise(resolve=>setImmediate(resolve));
  a.deepEqual(recorded.calls,['audio']);a.equal(recorded.connections(),0);
  recorded.ctx.voiceEntrance=false;recorded.media().onended();a.deepEqual(recorded.calls,['audio','end']);
  const desktop=fixture({preset:true,apple:false});desktop.click();await new Promise(resolve=>setImmediate(resolve));a.equal(desktop.connections(),1);
  const rejected=fixture({preset:true,blocked:true});rejected.click();await new Promise(resolve=>setImmediate(resolve));
  a.match(rejected.ctx.info.textContent,/Tap Play again/);a.deepEqual(rejected.calls,['audio']);
  rejected.click();a.deepEqual(rejected.calls,['audio','speech']);
  const silent=fixture();silent.click();for(const fn of [...silent.timers.values()])fn();
  a.match(silent.ctx.info.textContent,/Tap Play again/);
 }
 console.log('PASS shared voice starts on tap; Apple native audio, speech fallback, silent-start timeout and early finish.');
})().catch(error=>{console.error(error);process.exitCode=1});
