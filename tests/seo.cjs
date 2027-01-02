const a=require('node:assert/strict'),fs=require('node:fs'),url=require('node:url'),vm=require('node:vm');
const {pages,p,origin}=require('../src/seo-pages.cjs');
const web=fs.readFileSync('dist/christmas-cards/index.html','utf8');
a(Buffer.byteLength(web)<100000);
a(web.includes('https://animatedxmascards.com/animated-xmas-share.jpg'));
a(!web.includes('/og-cover.jpg'));
a(fs.statSync('dist/animated-xmas-share.jpg').size<300000);
const sample=web.match(/<figure class="ax-card ax-sample"><img src="(.*?)"[^>]+class="ax-sample-cover"/);
a.equal(sample?.[1],'/art/48.webp');
a(web.includes('content="Animated Xmas Cards"'));
a.match(web,/<a class="frame-brand" href="\/"[^>]*><svg[^]*?<span>Animated Xmas Cards<\/span><\/a>/);
a(!/Naughty Emoji/.test(web));
for(const url of ['privacy','contact','terms','about']){
 const ss=fs.readFileSync('dist/'+url+'/index.html','utf8');
 a(ss.includes('Animated Xmas Cards')&&!ss.includes('Naughty Emoji'));
 a(ss.includes('class="inner-document"')&&ss.includes('id="site-footer"'));
 a(ss.includes('<link rel="canonical" href="'+origin+'/'+url+'/">'));
 if(url==='contact')a(ss.includes('mailto:charminghermione@gmail.com'));
 if(url==='privacy')a(ss.includes('encoded, not encrypted'));
 if(url==='terms')a(ss.includes('Use photos and messages you have permission to share.'));

}
a.equal(JSON.parse(fs.readFileSync('dist/site.webmanifest','utf8')).name,'Animated Xmas Cards');
const head=web.split('</head>')[0];
a(!/<link rel="icon" href="data:/.test(head));
a.equal(head.match(/<title>([^<]+)<\/title>/)?.[1],'Free Animated Christmas Cards (No Sign-Up) — Send by Text');
a.equal((head.match(/<meta name="description"/g)||[]).length,1);
a(head.includes('<meta name="description" content="Send free animated Christmas cards with no sign-up or app.'));
a(head.includes('<link rel="canonical" href="https://animatedxmascards.com/christmas-cards/">'));
a(head.includes('<meta property="og:description" content="Make a free animated Christmas card.'));
a(web.includes('Make a Christmas greeting card without signing up. Your friend can open it right in their browser.'));
a(web.includes('href="/guides/christmas-blind-box/"'));
a.equal((head.match(/<meta name="robots"/g)||[]).length,1);
a(head.includes('max-image-preview:large'));
a(head.includes('rel="apple-touch-icon" href="/apple-touch-icon.png"'));
a(head.includes('rel="icon" href="/favicon-96x96.png"'));
const ico=fs.readFileSync('dist/favicon.ico');
a.equal(ico.readUInt16LE(2),1);
a.equal(ico.readUInt16LE(4),3);
a.deepEqual([6,22,38].map(i=>[ico[i],ico[i+1]]),[[16,16],[32,32],[48,48]]);
const icons={'favicon-96x96.png':96,'apple-touch-icon.png':180,'icon-192.png':192,'icon-512.png':512};
for(const [file,size] of Object.entries(icons)){
 const data=fs.readFileSync('dist/'+file);
 a.equal(data.toString('ascii',12,16),'IHDR');
 a.equal(data.readUInt32BE(16),size);a.equal(data.readUInt32BE(20),size);
}
const manifest=JSON.parse(fs.readFileSync('dist/site.webmanifest','utf8'));
a.deepEqual(manifest.icons.map(x=>[x.src,x.sizes]),[['/icon-192.png','192x192'],['/icon-512.png','512x512'],['/favicon.svg','any']]);
a(head.includes('"logo":"'+origin+'/icon-512.png"'));
const imgs=[...web.matchAll(/<img\b[^>]*>/g)].map(x=>x[0]);
a(!web.match(/<dialog id="picture"[\s\S]*?<\/dialog>/)[0].includes('<img'), 'Export image mounts only after generation');
a(!web.match(/<span class="bound">[\s\S]*?<span class="prompt">/)[0].includes('<img'), 'Illustrated cover mounts only on reveal');
const appSchema=JSON.parse(head.match(/<script type="application\/ld\+json">([^<]+)<\/script>/)[1])['@graph'].find(node=>node['@type']==='WebApplication');
a.deepEqual(appSchema.image,[origin+'/animated-xmas-share.jpg',...[127,134,131].map(id=>origin+'/art/'+id+'.webp')]);
for(const image of appSchema.image)a(fs.existsSync('dist'+new URL(image).pathname),image);

for(const image of imgs.filter(s=>/class="(?:ax-rack-img|mini)"|src="\/gameplay\//.test(s))){
 a(/alt="[^"]+"/.test(image),image);
 a(/src="\//.test(image),image);
}
a(!imgs.some(s=>s.includes('class="forest"')),'Remove the obsolete silhouette');
a(/winter-forest\.[a-f0-9]+\.js/.test(web),'Load winter forest on the homepage');
a.equal((web.match(/<h1\b/g)||[]).length,1);
a(!web.includes('name="gift"'));
for(const asset of web.matchAll(/(?:href|src)="(\/assets\/[^"]+)"/g))a(fs.existsSync('dist'+asset[1]),asset[1]);
const missing=fs.readFileSync('dist/404.html','utf8');
a(missing.includes('content="noindex"')&&!missing.includes('rel="canonical"'));
a(missing.includes('href="/guides/"')&&missing.includes('href="/#card-maker"'));
const sitemap=fs.readFileSync('dist/sitemap.xml','utf8');
const {videos}=require('../src/watch-pilot.cjs');
a.equal((sitemap.match(/<loc>/g)||[]).length,95);
a.equal((sitemap.match(/<video:video>/g)||[]).length,2);
for(const watch of videos){
 const watchHtml=fs.readFileSync('dist'+watch.path+'index.html','utf8');
 const watchEntry=sitemap.split('</url>').find(s=>s.includes('<loc>'+origin+watch.path+'</loc>'));
 a(watchEntry.includes('<video:content_loc>'+origin+watch.content+'</video:content_loc>'));
 a(watchEntry.includes('<video:thumbnail_loc>'+origin+watch.poster+'</video:thumbnail_loc>'));
 a(watchHtml.includes('<link rel="canonical" href="'+origin+watch.path+'">'));
 a.equal((watchHtml.match(/<video\b/g)||[]).length,1);
 a(watchHtml.includes('<video controls playsinline preload="metadata"')&&!watchHtml.includes('autoplay'));
 a(watchHtml.indexOf('<video')<watchHtml.indexOf('Make a card like this'));
 a(fs.existsSync('dist'+watch.content)&&fs.existsSync('dist'+watch.poster));
 const guide=fs.readFileSync('dist'+watch.guide+'index.html','utf8');
 a(guide.includes('href="'+watch.path+'"')&&!guide.includes(watch.content));
 for(const nonWatch of [web,fs.readFileSync('dist/guides/index.html','utf8')])a(!nonWatch.includes(watch.content));
}
const publishedPaths=[...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(([,link])=>new URL(link).pathname);
for(const path of publishedPaths){
 const pageHead=fs.readFileSync('dist'+path+'index.html','utf8').split('</head>')[0];
 a.equal((pageHead.match(/name="robots"/g)||[]).length,1,path);
 a(pageHead.includes('max-image-preview:large')&&pageHead.includes('href="/favicon-96x96.png"'),path);
}
a(!missing.includes('max-image-preview:large'));
const homepageImages=[...sitemap.split('</url>').find(s=>s.includes('<loc>'+origin+'/christmas-cards/</loc>')).matchAll(/<image:loc>([^<]+)<\/image:loc>/g)].map(([,link])=>link);
a.equal(new Set(homepageImages).size,6);
a.equal(homepageImages.length,new Set(homepageImages).size,'Do not repeat the envelope images in the same sitemap entry');
for(const link of homepageImages){
 const asset=new URL(link);
 a.equal(asset.origin,origin);
 a(fs.existsSync('dist'+asset.pathname),link);
 if(asset.pathname.endsWith('.webp'))a(web.includes('src="'+asset.pathname+'"'),link);
}
for(const id of [127,134,131])a(web.includes('src="/art/'+id+'.webp" width="537" height="716"'));

const snowPath='/snowfall-christmas-cards/',snowCover='/snowfall-share.jpg';
const ideas=web.match(/<section id="card-ideas"[^>]*>[\s\S]*?<\/section>/)?.[0];
const rackPosition=ideas.indexOf('data-recipient-rack');
a(ideas.includes('aria-controls="rack-prints"')&&web.indexOf(ideas)<web.indexOf('id="features"'),'Browse by recipient before the guides');
for(const {path,key} of require('../src/occasion-content.cjs')){
 const link='href="'+path+'"';
 a.equal(ideas.split(link).length-1,1,'Keep exactly one link in Card Ideas: '+path);
 const position=ideas.indexOf(link);
 a(rackPosition>=0 && position>rackPosition,'Keep card selection ahead of related seasonal links: '+path);
}
a.equal(ideas.split('href="'+snowPath+'"').length-1,1,'Keep a single snow link in Card Ideas');
a.equal(web.split('href="'+snowPath+'"').length-1,2,'Snow cards belong in the directory and Card Ideas');
a.match(ideas,/<a\b[^>]*href="\/snowfall-christmas-cards\/"[^>]*>Snowy Christmas Cards with Music<\/a>/);
a(web.includes('<title>Free Animated Christmas Cards (No Sign-Up) — Send by Text</title>'));
a(web.includes('<h1>Free Animated<br><span>Christmas Cards</span></h1>'));
const snowEntry=sitemap.split('</url>').find(entry=>entry.includes('<loc>'+origin+snowPath+'</loc>'));
a(snowEntry?.includes('<image:loc>'+origin+snowCover+'</image:loc>'));
a(!/<loc>[^<]*[?#]/.test(sitemap),'Sitemap must only contain public landing pages');
const snowPage=fs.readFileSync('dist'+snowPath+'index.html','utf8');
a(snowPage.includes('property="og:image" content="'+origin+snowCover+'"'));
a(fs.statSync('dist'+snowCover).size>0);
a(snowPage.replaceAll('&amp;','&').includes('<title>Animated Christmas Cards with Falling Snow & Music | Animated Xmas Cards</title>'));
a.deepEqual([...snowPage.matchAll(/<h1\b[^>]*>(.*?)<\/h1>/gs)].map(([,title])=>title.replace(/<[^>]+>/g,'')),['Animated Christmas Cards with Falling Snow']);
a(snowPage.includes('<h2>Send a snowy Christmas card with music</h2>'));
a(!/<meta[^>]*name="robots"[^>]*noindex/i.test(snowPage));
const snowGraph=JSON.parse(snowPage.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1])['@graph'];
const snowFaq=snowGraph.find(entry=>entry['@type']==='FAQPage').mainEntity;
a(snowFaq.length>0);
for(const question of snowFaq){
 a(snowPage.includes('<summary>'+question.name+'</summary><p>'+question.acceptedAnswer.text+'</p>'),'FAQ answers must be readable outside structured data');
}
const {init}=require('../src/site-theme.cjs');
const themeAsset=web.match(/src="(\/assets\/site-theme\.[^"]+\.js)"/)[1];
const themes=fs.readFileSync('dist'+themeAsset,'utf8');
const prefs={}; const key='animated-xmas-theme';
const localStorage={getItem:k=>prefs[k],setItem:(k,v)=>{prefs[k]=v}};
function themePage(lang='en',blocked=false){
 const listeners={},docEvents={},button={hidden:true,attrs:{},setAttribute:(k,v)=>{button.attrs[k]=v},addEventListener:(k,v)=>listeners[k]=v};
 const root={dataset:{},lang},mast={};
 const document={documentElement:root,querySelectorAll:()=>[button],querySelector:s=>s==='meta[data-mast-color]'?mast:null};
 const getComputedStyle=element=>({getPropertyValue:key=>{
  a.equal(element,root);a.equal(key,'--mast');
  return root.dataset.xmasTheme==='day'?' #faf7ee':' #222123'
 }});
 const window={addEventListener:(k,v)=>docEvents[k]=v};
 const storage=blocked?{getItem(){throw Error('blocked')},setItem(){throw Error('blocked')}}:localStorage;
 vm.runInNewContext(init.slice(8,-9),{localStorage:storage,document});
 vm.runInNewContext(themes,{localStorage:storage,document,window,getComputedStyle});
 return {root,button,mast,click:listeners.click,sync:docEvents.storage};
}
const front=themePage('zh-CN');
a.equal(front.mast.content,'#222123');
a.equal(front.button.attrs['aria-label'],'白天模式');
a.equal(front.button.attrs['aria-pressed'],'false');
front.click();a.equal(prefs[key],'day');a.equal(front.root.dataset.xmasTheme,'day');
a.equal(front.mast.content,'#faf7ee');
const next=themePage();a.equal(next.button.attrs['aria-pressed'],'true');
next.click();a.equal(prefs[key],'night');a.equal(next.root.dataset.xmasTheme,undefined);
front.sync({key,newValue:'night'});a.equal(front.button.attrs['aria-pressed'],'false');
a.equal(front.mast.content,'#222123');
const blocked=themePage('en',true);blocked.click();a.equal(blocked.button.attrs['aria-pressed'],'true');
for(const path of ['/christmas-cards/','/guides/','/privacy/','/christmas-card-for-sibling/']){
 const html=fs.readFileSync('dist'+path+'index.html','utf8');
 a.equal((html.match(/data-theme-switch/g)||[]).length,1,path);
 a(html.includes(init)&&html.includes(themeAsset),path);
 a(/class="xmas-theme-moon"[^>]*fill="currentColor"/.test(html),path);
 a(!html.includes('M20 16.1A8.5 8.5'),path);
}
a(!fs.readFileSync('dist/card-source.txt','utf8').includes('data-theme-switch'));
const home=fs.readFileSync('dist/christmas-cards/index.html','utf8');
const homeStyles=require('./hosted.cjs')('dist/christmas-cards/index.html');
const dayRoleStyle=homeStyles.match(/html\[data-xmas-theme=day\] #screen-hero #chooseRole\s*\{([^}]+)\}/)?.[1]||'';
a(dayRoleStyle.includes('border:0!important')&&dayRoleStyle.includes('background-color:transparent!important'));
a(dayRoleStyle.includes('appearance:none')&&dayRoleStyle.includes('var(--day-pine)'));
a(homeStyles.includes('#screen-hero #chooseRole:focus-visible{outline:2px solid var(--day-pine)'));

for(const page of pages){
 const html=fs.readFileSync('dist'+page.path+'index.html','utf8');
 a(html.includes('<link rel="canonical" href="'+origin+page.path+'">'));
 a(home.includes('href="'+page.path+'"'));
 a(html.includes('"@type":"BreadcrumbList"'));
 a(html.includes('https://animatedxmascards.com/animated-xmas-share.jpg'));
 a(html.includes('"@type":"FAQPage"'));
 a.equal((html.match(/<h1\b/g)||[]).length,1);
 a.equal((html.match(/<details>/g)||[]).length,3);
 if(page.key==='crush'){
  a.equal((html.match(/>Use this line</g)||[]).length,7);
  a.equal((html.match(/edition=rack#card-maker/g)||[]).length,8);
 }else {
  a(html.includes('class="inner-postcard"'));
  a(html.indexOf('class="inner-primary"')<html.indexOf('id="examples"'));
  a.equal((html.match(/>Use in card /g)||[]).length,page.key==='messages'?49:7);
 }
 const noteUrls=[...html.matchAll(/href="(\/\?preset=[^"]+)"/g)].map(m=>m[1]);
 a.equal(new Set(noteUrls).size,page.key==='messages'?50:8);
 for(const m of html.matchAll(/href="(\/\?preset=[^"]+)"/g)){
  const query=new URL(m[1].replaceAll('&amp;','&'),origin).searchParams;
  a(Object.hasOwn(p,query.get('preset')));
 }
}
const app=fs.readFileSync('src/app.js','utf8');
const snowPoint=vm.runInNewContext(app.slice(app.indexOf('function workSnowPoint'),app.indexOf('function playWorkSnow'))+';workSnowPoint');
for(const [width,height] of [[390,844],[1200,800]]){
 const positions=Array.from({length:108},(_,n)=>snowPoint(n,.87,width,height));
 a(Math.min(...positions.map(p=>p[0]))<-width*.38);
 a(Math.max(...positions.map(p=>p[0]))>width*.38);
 a(snowPoint(15,.4,width,height)[1]<-height*.18);
 a(snowPoint(15,1,width,height)[1]>height*.25);
}
a(app.includes("if(k==='coworker'){playWorkSnow();return}"));
const draw=app.slice(app.indexOf('function openBlindBox'),app.indexOf('let heroInterval'));
a(draw.includes('christmasMusic.open(event,true)'));
a(draw.includes('unfold(false,prePic)')&&!draw.includes('quiz(false)'));
a(!/christmasMusic\.opened\(\);\s*if\(scratchMode\)/.test(draw));
a(!/christmasMusic\.opened\(\);\s*mountFolioQuiz\(\)/.test(app));
a(app.includes('christmasMusic.openedAfter(celebrateLandedCard(card,sec))'));
const code=fs.readFileSync('src/christmas-music.js','utf8');
let played=0,stopped=0,stored,visible={};
const control={props:{},setAttribute(k,v){this.props[k]=v},addEventListener(k,f){this[k]=f}};
const node=()=>({gain:{value:1},connect(){},disconnect(){},start(){played++},stop(){stopped++}});
class Audio{
 state='running';createGain=node;createBufferSource=node;
 createBuffer(){return {duration:14,getChannelData(){return new Float32Array(350000)}}}
}
const api=vm.runInNewContext(code+';createChristmasMusic(buttons,Audio)',{
 Audio,buttons:[control],uiPhrase:s=>s,window:{addEventListener(){}},document:{addEventListener(k,f){visible[k]=f}},
 localStorage:{getItem:()=>stored,setItem(k,v){stored=v}}
});
a.equal(played,0,'Home must stay quiet');
api.open({isTrusted:false});a.equal(played,0);
api.open({isTrusted:true});a.equal(played,1);
api.open({isTrusted:true});a.equal(played,1);
api.opened();a.equal(stopped,1);
api.open({isTrusted:true});control.click({isTrusted:true});a.equal(stored,'off');
api.open({isTrusted:true});a.equal(played,2,'Honor explicit mute on the next draw');
control.click({isTrusted:true});api.opened();a.equal(stopped,2,'Do not stop manually enabled music');
async function testFinale(){
 // A manual click enabled the current track above. Toggle it back off/on through
 // the same trusted entry points using an independent controller.
 const btn={setAttribute(){},addEventListener(){}};
 const effect=vm.runInNewContext(code+';createChristmasMusic([button],Audio)',{
  Audio,button:btn,uiPhrase:s=>s,window:{addEventListener(){}},document:{addEventListener(){}}
 });
 const before=stopped;
 effect.open({isTrusted:true},true);
 let first;const tail=new Promise(resolve=>{first=resolve});
 effect.openedAfter(tail);
 await new Promise(setImmediate);a.equal(stopped,before,'play while the final confetti is in flight');
 effect.open({isTrusted:true},true);
 first();await new Promise(setImmediate);
 a.equal(stopped,before,'an earlier finale does not stop a newer card');
 let next;
 effect.openedAfter(new Promise(resolve=>{next=resolve}));
 await new Promise(setImmediate);a.equal(stopped,before);
 next();await new Promise(setImmediate);a.equal(stopped,before+1,'stop after the last particles complete');
}
testFinale().catch(error=>{console.error(error);process.exitCode=1});
console.log('Verified 95 sitemap pages, snow card discovery, 50 message links, home asset budget, and trusted opening-only default music.');

// The same palette tokens serve the plain paper, printed text, and wax buttons.
const daylight=fs.readFileSync('src/site-theme.css','utf8');
const values=Object.fromEntries([...daylight.matchAll(/--day-([\w-]+):(#[0-9a-f]{6})\b/g)].map(([,k,v])=>[k,v]));
const luminance=hex=>hex.slice(1).match(/.{2}/g).map(p=>parseInt(p,16)/255)
 .map(x=>x<=.04045?x/12.92:((x+.055)/1.055)**2.4)
 .reduce((sum,x,i)=>sum+x*[.2126,.7152,.0722][i],0);
for(const [ink,stock] of [['ink','canvas'],['muted','canvas'],['muted','paper'],['pine','paper'],['pine','pine-soft'],['wax','paper'],['gold','canvas']]){
 const [min,max]=[luminance(values[ink]),luminance(values[stock])].sort((l,r)=>l-r);
 a((max+.05)/(min+.05)>=4.5,ink+' on '+stock+' retains readable contrast');
}
a(daylight.includes('.ax-showcase .ax-sample{\n background:var(--day-lines),var(--day-paper)'));
a(/html\[data-xmas-theme=day\] \.ax-below-fold \.ax-tour-action\{\s*background:var\(--day-pine\);color:var\(--day-paper\)/.test(daylight));

async function testHostedMobileMusic(){
 const cardApp=[...web.matchAll(/src="(\/assets\/card-[^"]+\.js)"/g)]
   .map(x=>fs.readFileSync('dist'+x[1],'utf8')).join('\n');
 const track=cardApp.match(/createHostedChristmasMusic\(\[musicButton\],"(\/assets\/christmas-box\.[a-f0-9]+\.mp3)"\)/)?.[1];
 a(track&&fs.statSync('dist'+track).size<85000);
 const handlers={}, win={}, button={attrs:{},setAttribute(k,v){this.attrs[k]=v},addEventListener(k,f){this[k]=f}};
 const doc={hidden:false,addEventListener(k,f){handlers[k]=f}};
 let audio,attempts=0,blocked=false,warned=0;
 class Media{
  constructor(){audio=this;this.paused=true;this.currentTime=0;this.events={}}
  addEventListener(k,f){this.events[k]=f}
  play(){attempts++;if(blocked)return Promise.reject(Error('blocked'));this.paused=false;return Promise.resolve()}
  pause(){this.paused=true;this.events.pause?.()}
 }
 const mobile=vm.runInNewContext(code+';createHostedChristmasMusic([button],track,Media)',{
  button,track,Media,uiPhrase:s=>s,showToast(){warned++},window:{addEventListener(k,f){win[k]=f}},document:doc
 });
 a(!audio&&attempts===0,'The audio file is not requested on page load');
 button.click({isTrusted:false});a.equal(attempts,0);
 button.click({isTrusted:true});a.equal(attempts,1,'Media play is called inside the trusted tap');
 a.equal(button.attrs['aria-pressed'],'false','Do not show playing before play resolves');
 await new Promise(setImmediate);a.equal(button.attrs['aria-pressed'],'true');
 mobile.voice(true);a(audio.paused);a.equal(button.attrs['aria-pressed'],'false');
 mobile.voice(false);await new Promise(setImmediate);a(!audio.paused);
 mobile.opened();a(!audio.paused,'Opening end leaves manually enabled music alone');
 doc.hidden=true;handlers.visibilitychange();a(audio.paused);
 doc.hidden=false;handlers.visibilitychange();await new Promise(setImmediate);a(!audio.paused);
 button.click({isTrusted:true});a(audio.paused);
 blocked=true;button.click({isTrusted:true});await new Promise(setImmediate);
 a.equal(warned,1);a.equal(button.attrs['aria-pressed'],'false');
 blocked=false;button.click({isTrusted:true});await new Promise(setImmediate);
 a.equal(button.attrs['aria-pressed'],'true','A rejected attempt can be retried with a tap');
 win.pagehide();a(audio.paused);
}
testHostedMobileMusic().catch(error=>{console.error(error);process.exitCode=1});

// A new link gets a new preview cache key without changing the card payload.
const share = fs.readFileSync('dist/c/index.html', 'utf8');
a(share.includes('<meta property="og:url" content="https://animatedxmascards.com/c/">'));
a(share.includes('<meta property="og:image" content="https://animatedxmascards.com/animated-xmas-ballet-preview.jpg">'));
a(share.includes('<meta name="robots" content="noindex, follow">'));
a(share.includes('<link rel="canonical" href="https://animatedxmascards.com/">'));
a(fs.readFileSync('dist/animated-xmas-ballet-preview.jpg').equals(fs.readFileSync('dist/animated-xmas-share.jpg')));
a(!fs.readFileSync('dist/sitemap.xml','utf8').includes('<loc>https://animatedxmascards.com/c/</loc>'));

// The recipient-cover JS and offline download must resolve at every share URL.
for (const route of ['/christmas-cards/', '/c/', '/share/rabbit/']) {
 const html = fs.readFileSync('dist' + route + 'index.html','utf8');
 const js = [...html.matchAll(/<script defer src="(\/assets\/card-[^"]+\.js)"/g)]
  .map(m => fs.readFileSync('dist' + m[1], 'utf8')).join('\n') + html;
 const covers = [...js.matchAll(/["'](\/?art\/\d+\.webp)["']/g)].map(m=>m[1]);
 a(covers.includes('/art/114.webp'), 'Ballet artwork must work for ' + route);
 for (const asset of covers) {
  const resolved = new URL(asset, origin + route).pathname;
  a(resolved.startsWith('/art/') && fs.existsSync('dist'+resolved), 'Missing '+resolved);
 }
 a(js.includes("fetch('/card-source.txt'"),'Offline download must also work for '+route);
}

const waPath='/animated-christmas-cards-for-whatsapp/';
const wa=fs.readFileSync('dist'+waPath+'index.html','utf8');
a.equal((wa.match(/<h1\b/g)||[]).length,1);
a(wa.includes('<h1>Free Animated Christmas Cards for WhatsApp</h1>'));
a(wa.includes('<link rel="canonical" href="'+origin+waPath+'">'));
a(wa.includes('class="inner-primary" href="/#card-maker"'));
a(!wa.includes('href="/?preset=coworker&amp;note=0&amp;edition=sample#card-maker"'));
a.equal((wa.match(/class="wa-card"/g)||[]).length,6);
a(wa.includes('href="/watch/christmas-card-opening/"'));
a(wa.includes('id="wa-gallery"')&&wa.includes('href="/emoji-connect/"')&&wa.includes('Send to a Stranger'));
for (const key of ['mom','bestie','crush','coworker','family','lover']) {
 const page=require('../src/seo-pages.cjs').p[key];
 a(wa.includes('src="/art/'+page.art+'.webp"')&&wa.includes('href="'+page.path+'"'), key);
}
a.equal((wa.match(/class="inner-primary"/g)||[]).length,1);
const waGraph=JSON.parse(wa.match(/<script type="application\/ld\+json">([^<]+)<\/script>/)[1]);
a.equal(waGraph['@context'],'https://schema.org');
const waFaq=waGraph['@graph'].find(node=>node['@type']==='FAQPage').mainEntity;
a.equal(waFaq.length,5);
for(const {name,acceptedAnswer:{text}} of waFaq)a(wa.includes('<summary>'+require('../src/seo-pages.cjs').e(name)+'</summary><p>'+require('../src/seo-pages.cjs').e(text)+'</p>'));
a(web.includes('<a href="'+waPath+'">animated Christmas cards for WhatsApp</a>'));
a(fs.readFileSync('dist/guides/sharing-help/index.html','utf8').includes('href="'+waPath+'"'));
a(sitemap.includes('<loc>'+origin+waPath+'</loc><lastmod>2026-12-24</lastmod>'));

for(const topic of require('../src/occasion-pages.cjs').pages){
 const doc=fs.readFileSync('dist'+topic.path+'index.html','utf8');
 if(topic.key==='new-year'){
  a(doc.includes('data-ny-game="create"')&&doc.includes('id="studio"')&&doc.includes('id="write"'));
  a(doc.includes('rel="canonical" href="'+origin+topic.path+'"'));
  a(doc.includes('New Year’s Day Cards')&&!doc.includes('data-foil-preview')&&!doc.includes('data-paper-print'));
  a.equal((doc.match(/new-year-choice\.[a-f0-9]+\.(?:css|js)/g)||[]).length,2);
  const messages=[...topic.notes,...topic.lessons.map(l=>l.draft)].map(n=>n.message);
  a.deepEqual(require('../src/occasion-pages.cjs').openingPresets[topic.key].map(p=>p.message),messages);
  continue;
 }
 a.deepEqual([...doc.matchAll(/<h1>(.*?)<\/h1>/gs)].map(([,title])=>title.replace(/<\/?em>/g,'')),[topic.title],topic.path);
 a(doc.includes('<link rel="canonical" href="'+origin+topic.path+'">'),topic.path);
 a(doc.includes('href="/?collection='+topic.key+'#card-maker"'),topic.path);
 a.equal((doc.match(/class="inner-primary"/g)||[]).length,1,topic.path);
 a(ideas.includes('href="'+topic.path+'"'),topic.path+' should appear in the card ideas section');
 a.equal((doc.match(/data-print="/g)||[]).length,3);
 a.equal((doc.match(/data-copy hidden/g)||[]).length,topic.notes.length);
 a.deepEqual(topic.groups.map((_,i)=>topic.notes.filter(n=>n.group===i).length),[2,2,2,2]);
 const examples=[...topic.notes,...topic.lessons.map(l=>l.draft)];
 a.deepEqual(require('../src/occasion-pages.cjs').openingPresets[topic.key].map(p=>p.message),examples.map(n=>n.message));
 examples.forEach((_,i)=>a(doc.includes('data-start href="/?collection='+topic.key+(i?'&amp;example='+i:'')+'#card-maker"'),topic.path+' example '+i));
 topic.prints.forEach(({art},i)=>a(doc.includes('data-print="'+i+'"')&&doc.includes('src="/art/'+art+'.webp"')));
 const graph=JSON.parse(doc.match(/<script type="application\/ld\+json">([^<]+)<\/script>/)[1])['@graph'];
 a.equal(graph.find(item=>item['@type']==='FAQPage').mainEntity.length,topic.faq.length);
 if(topic.key==='santa')a(doc.includes('No automatic reply is sent.'));
 a(!doc.includes('new-year-occasion.')&&!doc.includes('data-foil-preview'),'Other collections are unchanged');
}

for(const entries of Object.values(require('../src/occasion-pages.cjs').openingPresets))for(const preset of entries){a.equal(new Set(preset.emojis).size,5);a(preset.message);}

const lunarHtml=fs.readFileSync('dist/lunar-new-year-cards/index.html','utf8');
a(lunarHtml.includes('noindex,follow')&&lunarHtml.includes('location.replace('));
a(lunarHtml.includes('rel="canonical" href="'+origin+'/chinese-new-year-cards/"'));
a(!lunarHtml.includes('ln-desk')&&!sitemap.includes('/lunar-new-year-cards/'));
a(!fs.readFileSync('dist/animated-new-year-cards/index.html','utf8').includes('href="/lunar-new-year-cards/"'));
a(!lunarHtml.includes('winter-forest.')&&!lunarHtml.includes('autoplay'));
