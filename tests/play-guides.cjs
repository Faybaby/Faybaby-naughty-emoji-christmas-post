const a=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const guides=require('../src/play-guides.cjs');
const {shotPath,clipPath}=require('../src/guide-postcards.cjs');
const htmlFor=p=>fs.readFileSync('dist'+p+'index.html','utf8');
const home=htmlFor('/christmas-cards/');
const belowTool=home.indexOf('id="ax-home-guide"');
a(belowTool>0&&home.indexOf('href="/guides/"',belowTool)>belowTool,'Keep the guide link below the tool as well as in the directory');
const hub=htmlFor('/guides/');
const guideSection=h=>h.match(/<ul class="post-folios"[\s\S]*?<\/ul>/)[0];
a(home.indexOf('id="features"')>home.indexOf('id="screen-hero"'));
a(home.indexOf('id="features"')<home.indexOf('id="how-it-works"'));
a.equal(guideSection(home),guideSection(hub),'Home and hub should share the visual entry points');
const cards=guideSection(home);
// Recordings introduce the hidden animation without exposing its activation.
const featured=home.match(/<section id="card-films"[\s\S]*?<\/section>/)?.[0];
a(featured&&home.indexOf(featured)>home.indexOf(cards)&&home.indexOf(featured)<home.indexOf('id="how-it-works"'));
a(!hub.includes('id="card-films"'));
a(!/data-demo-src|data-ax-start|data-select-recipient|hero-wax-shuffle|openBlindBox|autoplay/.test(featured));
const player=featured.match(/<video\b[^>]*>/)[0];
a(player.includes('preload="none"')&&player.includes('controls')&&player.includes('playsinline')&&!player.includes('src='));
a.equal(featured.match(/<video\b/g).length,1,'share one on-demand player');
const sets=featured.match(/<article class="ax-film-set"[\s\S]*?<\/article>/g);
a.equal(sets.length,4);
a(sets[3].includes('Try a box set')&&!sets[3].includes('Winter Ballet')&&sets[3].includes('Christmas Cats'));
const ids=[...featured.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);
a.equal(new Set(ids).size,ids.length);
for(const [,refs] of featured.matchAll(/aria-(?:labelledby|describedby|controls)="([^"]+)"/g)){
 for(const id of refs.split(' '))a(ids.includes(id),'Missing gallery label '+id);
}
for(const [i,mode] of ['ring','spring','envelope','box'].entries()){
 const slide=sets[i];
 a(slide.includes('id="film-title-'+mode+'"'));
 a.equal(slide.match(/data-recording/g).length,mode==='box'?1:2);
 for(const edition of mode==='box'?['classic']:['illustrated','classic']){
  const path='/gameplay/'+mode+'-'+edition;
  a(slide.includes('href="'+path+'.mp4"')&&slide.includes('src="'+path+'.webp"'));
  const film=fs.readFileSync('dist'+path+'.mp4'),poster=fs.readFileSync('dist'+path+'.webp');
  a.equal(poster.toString('ascii',8,12),'WEBP');
  a.equal(film.toString('ascii',4,8),'ftyp');
  a(film.indexOf('moov')>0&&film.indexOf('moov')<film.indexOf('mdat'),'fast-start MP4');
  a(film.includes('avc1')&&film.includes('mp4a'),'retain the original recording and audio');
  // Version-zero movie headers store duration and timescale as 32-bit integers.
  const mvhd=film.indexOf('mvhd');
  a(mvhd>0&&film[mvhd+4]===0);
  const seconds=film.readUInt32BE(mvhd+20)/film.readUInt32BE(mvhd+16);
  a(slide.includes('>'+seconds.toFixed(1)+' s</span>'),path+' duration label');
 }
}
// The retired character-specific walkthrough remains archived; link to live help instead.
a(sets[3].includes('href="/guides/sharing-help/"')&&!sets[3].includes('/gameplay/box-sharing.mp4'));
const previewKeys=['box','emoji','voice','sharing'];
a.deepEqual(Array.from(cards.matchAll(/data-demo-motion="([^"]+)"/g),m=>m[1]),previewKeys);
a(!/<video\b|data-demo-src=|\.mp4\b/.test(cards),'The four Playbook thumbnails use inline art and CSS');
for(const page of [home,hub]){
 const section=page.match(/<section [^>]*data-demo-group[^>]*>[\s\S]*?<\/section>/)?.[0];
 a(section?.includes('data-demo-toggle')&&section.includes(cards),'Playbook controls must share the gallery group');
}
for(const p of guides.pages.slice(1)){
 const card=cards.match(new RegExp('<a class="post-folio[^"]*" href="'+p.path+'"[^>]+>([\\s\\S]*?)</a>'))?.[1];
 a(card?.includes('<h3'),'Heading must remain inside each functional link');
 if(p.key==='emoji'){
  a(card.includes('data-demo-motion="emoji"'));
  a(!/<video\b/.test(htmlFor(p.path)),'Remove the retired timed demo');
  continue;
 }
 if(p.key==='sharing'){a(!/<video\b/.test(htmlFor(p.path)));a(!shotPath(p.key));continue;}
 a.equal(fs.readFileSync('dist'+shotPath(p.key)).readUInt16BE(0),0xffd8);
 const mp4=fs.readFileSync('dist'+clipPath(p.key));
 a.equal(mp4.toString('ascii',4,8),'ftyp');
 if(p.key!=='box')a(mp4.length<200000,'Keep each inline clip small');
 a(card.includes('data-demo-motion="'+p.key+'"'));
 a(!card.includes('/gameplay/'),'Thumbnail should not use a static video poster');
 const films=htmlFor(p.path).match(/<video\b[^>]*>/g)||[];
 if(p.key==='box') {
  a.equal(films.length,0);
  a(htmlFor(p.path).includes('href="/watch/christmas-card-opening/"'));
 } else {
  a.equal(films.length,1,p.key+' detail page should keep its video');
  a(films[0].includes('data-demo-src="'+clipPath(p.key)+'"')&&films[0].includes('preload="none"'));
 }
}
a(!home.includes('<h3>Photos stay out of links</h3>'),'Old static feature panels should be removed');
for(const p of guides.pages){
 const html=htmlFor(p.path);
 a(html.includes('id="quick-answer"')&&html.includes('"@type":"BreadcrumbList"'));
 a(html.includes('src="'+(shotPath(p.key)||'/art/'+p.art+'.webp')+'"'));
 a.equal((html.match(/<h1>/g)||[]).length,1);
 const link=html.match(/href="\/#card=([^"]+)"/);
 const card=JSON.parse(Buffer.from(link[1],'base64url').toString());
 a.equal(typeof card.m,'string');
 a.equal(card.voice===true,p.key==='voice');
 if(p.key==='sharing'){a.equal(card.deck,57);a.equal(require('../src/covers.json')[card.coverIndex].image,62);a(guideSection(home).includes('/art/62.webp'));}
}
const html=htmlFor('/guides/emoji-clues/');
const src=html.match(/src="(\/assets\/emoji-practice[^"]+)"/)[1];
const css=html.match(/href="(\/assets\/guides[^"]+)"/)[1];
a(fs.readFileSync('dist'+css,'utf8').includes('@media(max-width:520px){.field-gallery{grid-template-columns:1fr}'));
let focused;
function element(){
 return {children:[],hidden:false,disabled:false,textContent:'',addEventListener(k,l){this[k]=l},focus(){focused=this},append(x){this.children.push(x)},replaceChildren(){this.children.length=0},get firstElementChild(){return this.children[0]}};
}
const nodes=Object.fromEntries(['clue','choices','status','start','skip'].map(k=>['practice-'+k,element()]));
const events={},pending=new Map();let clock=0;
const document={hidden:false,get activeElement(){return focused},getElementById:key=>nodes[key],createElement:element,addEventListener:(k,fn)=>events[k]=fn};
vm.runInNewContext(fs.readFileSync('dist'+src,'utf8'),{document,window:{addEventListener(){}},setTimeout(fn,ms){pending.set(++clock,[fn,ms]);return clock},clearTimeout:i=>pending.delete(i)});
const start=nodes['practice-start'],skip=nodes['practice-skip'],choices=nodes['practice-choices'],status=nodes['practice-status'];
for(const sample of guides.practice){
 start.click();a.equal(choices.children.length,3);a.equal(new Set(sample.answers).size,3);
 a.equal(pending.size,0,'The practice round has no timer');
 choices.children[(sample.correct+1)%3].click();a(status.textContent.includes('Not quite'));a.equal(pending.size,0);
 choices.children[sample.correct].click();a(status.textContent.includes(sample.answers[sample.correct]));
}
start.click();skip.click();a(status.textContent.startsWith('Answer'));a.equal(focused,start);
const tourScript=home.match(/src="(\/assets\/post-office-motion[^"]+)"/)[1];
function tab(id){return {id,attrs:{},events:{},setAttribute(k,v){this.attrs[k]=v},addEventListener(k,f){this.events[k]=f},focus(){focused=this}};}
const tabs=Array.from({length:3},(_,i)=>tab('tab'+i)),panels=Array.from({length:3},(_,i)=>tab('panel'+i));
const track=tab('track');track.hidden=true;
const tour={dataset:{},querySelector:()=>track,querySelectorAll:s=>s.includes('tab')?tabs:panels};
let observe,unobserved;
const stage={id:'how-it-works',classList:{add(s){this[s]=true}}};
const mockDocument={querySelector:()=>null,getElementById:()=>({querySelector:()=>tour,querySelectorAll:()=>[stage]})};
const mockWindow={IntersectionObserver:true,matchMedia:()=>({matches:false})};
class MockObserver{constructor(f){observe=f;}observe(){}unobserve(node){unobserved=node;}}
vm.runInNewContext(fs.readFileSync('dist'+tourScript,'utf8'),{document:mockDocument,window:mockWindow,IntersectionObserver:MockObserver});
a.equal(track.hidden,false);a.equal(track.attrs.role,'tablist');a.equal(tour.dataset.playing,undefined);
observe([{isIntersecting:true,target:stage}]);a.equal(tour.dataset.playing,'true');a.equal(stage.classList['ax-arrived'],true);a.equal(unobserved,stage);
a.deepEqual(panels.map(p=>p.hidden),[false,true,true]);
tabs[1].events.click();a.deepEqual(panels.map(p=>p.hidden),[true,false,true]);a.equal(focused,tabs[1]);
tabs[1].events.keydown({key:'End',preventDefault(){}});a.deepEqual(panels.map(p=>p.hidden),[true,true,false]);
tabs[2].events.keydown({key:'ArrowRight',preventDefault(){}});a.equal(tabs[0].attrs['aria-selected'],'true');a.equal(focused,tabs[0]);
a(home.includes('data-ax-start')&&home.includes('/guides/sharing-help/'));
console.log('Verified 5 gameplay guides, real sample payloads, three-choice practice, untimed retry and skip.');


const loader=home.match(/src="(\/assets\/guide-motion[^"]+)"/)[1];
a(hub.includes('src="'+loader+'"'),'Home and hub should load the same preview controls');
const loadPreview=fs.readFileSync('dist'+loader,'utf8');
function previewFixture({reduced=false,saveData=false,gallery=false}={}){
 const observed=new Set();
 let observe;
 const click={hidden:true,textContent:'',addEventListener(k,f){this[k]=f}};
 const group={querySelector:()=>click};
 const make=()=>({dataset:{demoSrc:'/gameplay/a.mp4'},attributes:{},src:'',muted:false,playing:false,events:{},classList:{add(){},remove(){}},closest:()=>group,addEventListener(k,f){this.events[k]=f},play(){this.playing=true;return Promise.resolve()},pause(){this.playing=false;}});
 const films=gallery?[]:[make(),make()];
 const scenes=gallery?previewKeys.map(demoMotion=>{
  const scene={dataset:{demoMotion},closest:()=>group,classList:{toggle(name,on){a.equal(name,'demo-running');scene.active=on}}};
  return scene;
 }):[];
 const doc={hidden:false,events:{},querySelectorAll:s=>({'[data-demo-motion]':scenes,'video[data-demo-src]':films})[s],addEventListener(k,f){this.events[k]=f}};
 const media={matches:reduced,addEventListener(k,f){this[k]=f}};
 class Observer{constructor(f){observe=f}observe(target){observed.add(target)}}
 vm.runInNewContext(loadPreview,{document:doc,navigator:{connection:{saveData}},matchMedia:()=>media,window:{IntersectionObserver:true},IntersectionObserver:Observer});
 const targets=gallery?scenes:films;
 a.deepEqual(observed,new Set(targets));
 return {click,films,show:(n,visible)=>observe([{target:targets[n],isIntersecting:visible}]),
  active:()=>scenes.filter(s=>s.active).map(s=>s.dataset.demoMotion),
  hide(value){doc.hidden=value;doc.events.visibilitychange()},
  reduce(value){media.matches=value;media.change()}};
}
// The home and hub galleries must work even without a single video element.
const thumbnails=previewFixture({gallery:true});
a.equal(thumbnails.click.hidden,false);
a.deepEqual(thumbnails.active(),[]);
thumbnails.show(0,true);thumbnails.show(2,true);
a.deepEqual(thumbnails.active(),['box','voice']);
thumbnails.reduce(true);a.deepEqual(thumbnails.active(),[]);
thumbnails.reduce(false);a.deepEqual(thumbnails.active(),['box','voice']);
thumbnails.click.click();a.equal(thumbnails.click.textContent,'Play previews');
thumbnails.show(0,false);thumbnails.show(1,true);thumbnails.show(3,true);
a.deepEqual(thumbnails.active(),[],'A manual pause survives changes in visibility');
thumbnails.click.click();a.equal(thumbnails.click.textContent,'Pause previews');
a.deepEqual(thumbnails.active(),['emoji','voice','sharing']);
thumbnails.hide(true);a.deepEqual(thumbnails.active(),[]);
thumbnails.show(2,false);thumbnails.show(0,true);
a.deepEqual(thumbnails.active(),[]);
thumbnails.hide(false);a.deepEqual(thumbnails.active(),['box','emoji','sharing']);
for(const preference of [{reduced:true},{saveData:true}]){
 const quiet=previewFixture({gallery:true,...preference});
 previewKeys.forEach((_,i)=>quiet.show(i,true));
 a.deepEqual(quiet.active(),[]);a.equal(quiet.click.textContent,'Play previews');
 quiet.click.click();a.deepEqual(quiet.active(),previewKeys);
 quiet.click.click();a.deepEqual(quiet.active(),[]);
}
const v=previewFixture();
a.equal(v.click.hidden,false);a.equal(v.films[0].src,'');
v.show(0,true);a(v.films[0].playing&&v.films[0].muted);a(!v.films[1].src);
v.show(1,true);a(v.films[1].playing);v.show(0,false);a(!v.films[0].playing);
v.click.click();a(!v.films[1].playing);v.click.click();a(v.films[1].playing);
v.hide(true);a(!v.films[1].playing);
const rm=previewFixture({reduced:true});
rm.show(0,true);a.equal(rm.films[0].src,'');rm.click.click();a(rm.films[0].playing);
const covers=require('../src/covers.json');
const {rackCovers}=require('../src/home-guide.cjs');
const rackImages=[...home.matchAll(/class="ax-rack-img" src="\/art\/(\d+)\.webp"/g)].map(m=>Number(m[1]));
a.equal(rackImages.length,10);
a.equal(new Set(rackImages).size,10,'Give each recipient a different cover');
a.deepEqual([rackImages[2],rackImages[4]],[129,57],'Shared scarf for a partner, mailbox for a crush');
// Check the rendered selection, not the rotating draw pool or embedded card data.
const printedCovers=[...home.matchAll(/<img\b[^>]*\bsrc="(\/art\/\d+\.webp)"/g)].map(m=>m[1]);
a.equal(new Set(printedCovers).size,printedCovers.length,'Keep the rack, examples and adjacent collections distinct from the default envelope');
const scenes=printedCovers.map(path=>covers.find(c=>path==='/art/'+c.image+'.webp')?.id);
a(!scenes.includes(undefined));
a.equal(new Set(scenes).size,scenes.length,'Different jacket editions of a single illustration still repeat the scene');
const paired=vm.runInNewContext('('+fs.readFileSync('src/pairing.js','utf8').match(/const presetArt=(\{[^}]+\})/)[1]+')');
for(const role of Object.keys(paired)){
 const card=home.match(new RegExp('class="ax-recipient ax-rack-card ax-rack-'+role+'"[^>]*>([\\s\\S]*?)</article>'))?.[1];
 const img=rackCovers[role];
 a(card.includes('class="ax-rack-img" src="/art/'+img+'.webp"'));
 a(card.includes('data-select-recipient="'+role+'"'));
 a(card.includes('class="ax-idea-link"'));
}
a(home.includes('data-rack-prev')&&home.includes('data-rack-next')&&home.includes('data-rack-count'));

const coverIndex=covers.findIndex(x=>x.image===115&&x.id===35);
a(coverIndex>=0);
const appFiles=[...home.matchAll(/src="(\/assets\/card-[^"]+\.js)"/g)].map(m=>fs.readFileSync('dist'+m[1],'utf8')).join('\n');
const portraitIndex=covers.findIndex(x=>x.image===108&&x.id===28);
a(portraitIndex>=0);
const extraRack=Object.fromEntries([['santa',138],['self',61]].map(([key,img])=>{
 const i=covers.findIndex(cover=>cover.image===img);a(i>=0);return [key,[covers[i].id,i]];
}));
const greenRabbit=covers.findIndex(x=>x.image===131);
a(greenRabbit>=0);
const rackExpected=Object.fromEntries(Object.entries(rackCovers).map(([key,img])=>{const index=covers.findIndex(p=>p.image===img);return [key,[covers[index].id,index]]}));
a(appFiles.includes('const rackSamples='+JSON.stringify(rackExpected)+';'));
const order=[...home.matchAll(/data-select-recipient="([^"]+)"/g)].map(m=>m[1]);
a.deepEqual(order,['santa','self','lover','bestie','crush','coworker','mom','dad','sibling','family']);
a.deepEqual(order.map(key=>rackCovers[key]),rackImages);
a(home.includes('>01 / 10</span>')&&home.includes('<select aria-label="Choose a recipient" aria-controls="rack-prints">'));
const nav=home.match(/<h2>Find a card<\/h2><ul>(.*?)<\/ul>/)[1];
a.deepEqual([...nav.matchAll(/href="([^"]+)"/g)].map(([,href])=>href),order.map(key=>key==='santa'?'/letter-to-santa/':key==='self'?'/christmas-card-for-myself/':'/christmas-card-for-'+key+'/'));
for(const key of ['santa','self'])a(home.includes('id="card-idea-'+key+'"'));

for(const key of ['santa','self']){
 const card=home.match(new RegExp('class="ax-recipient ax-rack-card ax-rack-'+key+'"[^>]*>([\\s\\S]*?)</article>'))[1];
 a(!card.includes('href="undefined"')&&card.includes('data-rack-alternate="'+key+'">Another wish'));
 a.equal((card.match(/<button\b/g)||[]).length,2);
}
a(appFiles.includes('table[key]?.[Number(note)]'));
a(appFiles.includes("(edition==='rack'||edition==='rack-alternate')&&Object.hasOwn(rackSamples,key)){state.classic=false;pairArtwork(...rackSamples[key]);}"));
a(appFiles.includes("preset.closest('[data-rack-card]')?'rack':null"));
const petCases={bestie:[45,48],mom:[25,140]};
const showcase=home.slice(home.indexOf('class="ax-showcase"'),home.indexOf('id="guide"'));
for(const [role,[deck,image]] of Object.entries(petCases)){
 a(showcase.includes('src="/art/'+image+'.webp"'));
 a(showcase.includes('/?preset='+role+'&amp;note=0&amp;edition=sample#card-maker'));
 a(covers.some(p=>p.id===deck&&p.image===image));
}
const legacySamples={crush:[8,131],coworker:[4,127]};
const showcaseSamples=Object.fromEntries(Object.entries({...legacySamples,...petCases}).map(([role,[deck,image]])=>[role,[deck,covers.findIndex(p=>p.image===image)]]));
a(appFiles.includes('const showcaseSamples='+JSON.stringify(showcaseSamples)+';'));
const showcaseStart=appFiles.indexOf('const showcaseSamples='), showcaseEnd=appFiles.indexOf("byId('ax-home-guide').addEventListener",showcaseStart);
for(const [key,[deck,index]] of Object.entries(showcaseSamples)){
 const ctx={state:{recipient:'Previous'},resetMaker(){ctx.state.recipient=''},guidePresets:{[key]:{message:'old',emojis:[]}},ROLES:{[key]:{}},drawStationery(){ctx.state.classic=true},loadRoleTemplate(){},pairArtwork(id,i){ctx.design=id;ctx.index=i},localNote:x=>x,uiPhrase:x=>x,sceneNotes:new Map([[deck,[{message:'pet wish',emojis:['🎁']}]]]),matchedMessages:new Map(),showScreen(){},beginCard(){}};
 vm.runInNewContext('const KEYWORD_MAP=[];'+fs.readFileSync('src/wish-emoji.js','utf8')+appFiles.slice(showcaseStart,showcaseEnd)+'openGuidePreset('+JSON.stringify(key)+',"sample")',ctx);
 a.equal(ctx.design,deck);a.equal(ctx.index,index);a.equal(ctx.state.classic,false);
 a.equal(ctx.state.recipient,'');a.equal(ctx.state.message,'pet wish');a.equal(ctx.state.emojis.length,5);a.equal(ctx.matchedMessages.get('pet wish'),deck);
}
for(const key of ['santa','self']){
 const preset=require('../src/recipient-wish-presets.json')[key][1];
 const ctx={state:{recipient:'Previous'},resetMaker(){ctx.state.recipient=''},activeLanguage:'zh-CN',recipientWishPresets:{[key]:[null,preset]},guidePresets:{[key]:{message:'first wish',emojis:[]}},rackSamples:extraRack,ROLES:{[key]:{}},drawStationery(){},loadRoleTemplate(){},pairArtwork(id){ctx.design=id},uiPhrase:x=>x,matchedMessages:new Map(),showScreen(){},beginCard(){}};
 vm.runInNewContext('const KEYWORD_MAP=[];'+fs.readFileSync('src/wish-emoji.js','utf8')+appFiles.slice(showcaseStart,showcaseEnd)+'openGuidePreset('+JSON.stringify(key)+',"rack-alternate")',ctx);
 a.equal(ctx.state.message,preset.message['zh-CN']);
}
a(covers.some(x=>x.image===108&&x.id===28));

const crushPage=htmlFor('/christmas-card-for-crush/');
a(crushPage.includes('class="crush-letter"')&&crushPage.includes('/art/57.webp'));
a(crushPage.includes('edition=rack#card-maker'));
for(const {key,path} of Object.values(require('../src/seo-pages.cjs').p)){
 const result=htmlFor(path);
 a(result.includes('src="/art/'+rackCovers[key]+'.webp"'),key);
 for(const [,href] of result.matchAll(/href="(\/\?preset=[^"]+)"/g))
  a(href.includes('preset='+key+'&amp;')&&href.includes('edition=rack#card-maker'),href);
}
a(home.includes('id="delivery-live" type="radio" name="delivery-format" checked'));
a(home.includes('id="delivery-png" type="radio" name="delivery-format"'));
a(home.includes('See the PNG steps'));
const navHtml=home.match(/<nav class="post-footer-nav"[\s\S]*?<\/nav>/)[0];
a.equal((navHtml.match(/class="post-foot-group"/g)||[]).length,3);
for(const route of ['/guides/','/funny-animated-christmas-cards/','/funny-christmas-card-messages/','/privacy/','/terms/','/about/','/contact/','#how-it-works','#card-ideas','#faq',...Object.values(require('../src/seo-pages.cjs').p).map(p=>p.path)]){
 a(navHtml.includes('href="'+route+'"'),route);
}
const guideFooter=htmlFor('/guides/').match(/<nav class="post-footer-nav"[\s\S]*?<\/nav>/)[0];
for(const section of ['how-it-works','card-ideas','faq'])
 a(guideFooter.includes('href="/christmas-cards/#'+section+'"'));

const paperRule="repeating-linear-gradient(0deg,#ac72410d 0 1px,transparent 1px 5px)";
const siteSheets=[...home.matchAll(/rel="stylesheet" href="([^"]+)"/g)].map(x=>fs.readFileSync('dist'+x[1],'utf8')).join('\n');
for(const selector of [".post-folio-copy",".ax-tour-copy",".delivery-switch"]){
 const rules=[...siteSheets.matchAll(/([^{}]+)\{([^{}]+)\}/g)];
 a(rules.some(([,sel,decl])=>sel.trim()===selector&&decl.includes(paperRule)),selector+" uses the same ruled stationery");
}

const pngPanel=home.slice(home.indexOf('class="delivery-result delivery-result--png"'),home.indexOf('id="faq"'));
a(pngPanel.includes('class="delivery-print-pocket"')&&pngPanel.includes('class="delivery-print-sheet"'));
a(!/<img\b/.test(pngPanel),'PNG delivery tile depicts a print rather than a catalog cover');
