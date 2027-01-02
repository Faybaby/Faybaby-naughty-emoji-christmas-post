'use strict';
const fs = require('node:fs');
const assert = require('node:assert/strict');
const read = path => fs.readFileSync('dist/' + path, 'utf8');
const routes = ['chinese-new-year-cards', 'chinese-new-year-crafts', 'chinese-paper-cutting', 'chinese-paper-cutting/templates'];
const map = read('sitemap.xml');
const titles = new Set();
const descriptions = new Set();
for (const route of routes) {
  const html = read(route + '/index.html');
  const url = 'https://animatedxmascards.com/' + route + '/';
  assert(html.includes('lang="en-US"'));
  assert(html.includes('rel="canonical" href="' + url + '"'), url);
  assert(html.includes('name="robots" content="index, follow'));
  assert.equal(map.split('<loc>' + url + '</loc>').length, 2);
  assert.equal((html.match(/<h1\b/g) || []).length, 1);
  titles.add(html.match(/<title>([^<]+)<\/title>/)[1]);
  descriptions.add(html.match(/name="description" content="([^"]+)"/)[1]);
  const scripts = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)];
  assert(scripts.length);
  scripts.forEach(match => JSON.parse(match[1]));
  assert(html.includes('BreadcrumbList') && html.includes('WebPage'));
  for (const [, path] of html.matchAll(/(?:src|href)="(\/spring-paper\/[^"?#]+)/g)) {
    assert(fs.existsSync('dist' + path), path);
  }
}
assert.equal(titles.size, 4);
assert.equal(descriptions.size, 4);
assert(!map.includes('#gift=') && !map.includes('/spring-paper/studio/'));
const editor=read('spring-paper/studio/index.html');
assert(editor.includes('noindex'));
const editorScripts=[...editor.matchAll(/<script\b[^>]*\bsrc="([^"]+)"/g)].map(m=>m[1]);
assert.equal(editorScripts.length,3);
assert(editor.includes('data-calendar-only src="'+editorScripts[0]+'"'));
assert.match(editorScripts[0],/^\/assets\/calendar-regions\.\w+\.js$/);
assert.match(editorScripts[1],/^\/assets\/world-cards\.\w+\.js$/);
const editorBundle=read(editorScripts[2].slice(1));
const editorHash=require('node:crypto').createHash('sha256').update(editorBundle).digest('hex').slice(0,14);
assert.equal(editorScripts[2],'/assets/paper-studio.'+editorHash+'.js');
let previous=-1;
for(const name of ['fold-geometry','unfold','ceremony','gifts','studio']){
 const source=fs.readFileSync('public/spring-paper/studio/'+name+'.js','utf8');
 const position=editorBundle.indexOf(source);
 assert(position>previous,'Expected editor script in dependency order: '+name);
 previous=position;
}
const templates = read(routes[3] + '/index.html');
const folder = 'dist/spring-paper/print/';
const patterns = fs.readdirSync(folder).filter(x => x.endsWith('.svg'));
assert.equal(patterns.length, 14);
for (const file of patterns) {
  const stem = file.slice(0, -4);
  for (const ext of ['.svg', '.webp', '-letter.pdf', '-a4.pdf']) {
    const name = stem + ext;
    assert(templates.includes('/spring-paper/print/' + name), name);
    const data = fs.readFileSync(folder + name);
    if (ext.endsWith('.pdf')) assert.equal(data.toString('ascii', 0, 5), '%PDF-');
    if (ext === '.webp') assert.equal(data.toString('ascii', 8, 12), 'WEBP');
    if (ext === '.svg') assert(data.includes('<svg'));
  }
}
for (const route of ['', 'animated-new-year-cards/', 'lunar-new-year-cards/']) {
  assert(read(route + 'index.html').includes('/chinese-new-year-cards/'), route);
}
console.log('PASS 4 spring pages, structured data, original entry points, 14 printable sets and recipient exclusion.');

// The default workspace is the simple half fold (Butterfly), not a quarter-fold design.
// Explicit pattern or DIY fold requests must continue to override that default.
for(const page of ['index.html','chinese-new-year-cards/index.html','chinese-paper-cutting/index.html']){
 const markup=read(page);
 assert.match(markup,/<button[^>]+data-play="0"[^>]*>/);
}
const vm=require('node:vm');
const studio=fs.readFileSync('public/spring-paper/studio/studio.js','utf8');
const simulate=hash=>{
 const noop=()=>{}, element={onclick:null}, patterns=Array.from({length:20},(_,i)=>({n:[1,6,7,8,9,12,13,15,19].includes(i)?4:2,paths:[],color:0}));
 const frame={};
 const ctx={URLSearchParams,location:{hash,origin:'https://animatedxmascards.com'},window:frame,parent:frame,document:{body:{dataset:{},classList:{add:noop}}},localize:noop,controls:noop,newLanguage:noop,patterns,calendarFront:false,index:99,color:0,free:false,fold:99,shape:1,en:true,draw:noop,action:{click:noop},openEnvelope:noop,receive:{addEventListener:noop},$:()=>element};
 frame.addEventListener=noop;
 vm.runInNewContext(fs.readFileSync('public/spring-paper/studio/seasonal-patterns.js','utf8')+'\n'+studio,ctx);
 return [ctx.index,ctx.free,ctx.free?ctx.fold:patterns[ctx.index].n];
};
assert.deepEqual(simulate(''),[0,false,2]);
assert.deepEqual(simulate('#p=9'),[9,false,4]);
assert.deepEqual(simulate('#free=2'),[0,true,2]);
assert.deepEqual(simulate('#free=4'),[0,true,4]);
assert.deepEqual(simulate('#p=not-a-number'),[0,false,2]);
console.log('PASS guided Half default and explicit quarter/DIY fold overrides.');

// The three New Year cards link directly to the chosen paper toy.
// Test the landing controller rather than merely asserting the URL in HTML.
const landing=fs.readFileSync('public/spring-paper/paper.js','utf8');
function landingPage(hash,pathname,buttons=[],confirm=()=>true,locale='en'){
 const noop=()=>{},dialog={open:false,showModal(){this.open=true},close(){this.open=false},addEventListener:noop};
 const lang={},space={replaceChildren(el){this.frame=el}},elements={'#studio':dialog,'#workspace':space,'#lang':lang,'#return':{},'#close':{}};
 const listeners={},messages=[],origin='https://animatedxmascards.com';
 const doc={querySelector:q=>elements[q]||null,querySelectorAll:q=>q==='[data-msg]'?buttons:[],
  dispatchEvent:noop,documentElement:{classList:{remove:noop}},body:{classList:{add:noop,remove:noop}},
  createElement:()=>({dataset:{},addEventListener(name,on){this[name]=on},contentWindow:{postMessage(data,target){assert.equal(target,origin);messages.push(data.value)}}})};
 vm.runInNewContext(landing,{document:doc,window:{addEventListener:(key,fn)=>listeners[key]=fn},location:{hash,pathname,origin},localStorage:{getItem:()=>locale},Event,confirm});
 const send=(data,overrides={})=>listeners.message({origin,source:space.frame.contentWindow,data,...overrides});
 return {space,dialog,messages,send,lang,ready:()=>send({kind:'paperReady'})};
}
{
 const {space,dialog,send}=landingPage('#start','/chinese-new-year-cards/');
 send({kind:'paperExit'});
 space.frame.paperExit({currentTarget:{}});
 assert.equal(dialog.open,true,'other windows cannot close the active studio');
 space.frame.paperExit({currentTarget:space.frame});
 assert.equal(dialog.open,false);
}
{
 const page=landingPage('#start','/chinese-new-year-cards/');
 page.lang.onclick();
 assert.deepEqual(page.messages,[]);
 page.ready();page.ready();
 assert.deepEqual(page.messages,['zh']);
 page.lang.onclick();
 assert.deepEqual(page.messages,['zh','en']);
}
function launch(hash,pathname='/chinese-new-year-cards/'){
 return landingPage(hash,pathname).space.frame?.src;
}
for(const id of [0,12,11])assert.equal(launch('#start='+id+'&from=new-year'),'/spring-paper/studio/#p='+id+'&lang=en&fold=1');
assert.equal(launch('#start'),'/spring-paper/studio/#p=0&lang=en&fold=1');
assert.equal(launch('#start=99'),undefined);
assert.equal(launch('#demo-wings'),'/spring-paper/studio/#p=9&sample=1&lang=en');
console.log('PASS direct New Year card entries select the pattern and start folding; older demo stays intact.');

// The zodiac guide belongs to the paper-card page alone. Keep every wish in the initial HTML.
const zodiacPage=read(routes[0]+'/index.html');
const guide=zodiacPage.match(/<section id="zodiac"[^>]*>([\s\S]*?)<\/section>/)[1];
assert(!read('index.html').includes('id="zodiac"'));
assert(read(routes[2]+'/index.html').includes('href="/chinese-new-year-cards/#zodiac"'));
for(const value of ['2027 Chinese Zodiac','Year of the Fire Goat','2027-02-06','2028-01-25','Horse','丁未羊年','/print/goat.webp','/print/goat-letter.pdf','/print/goat-a4.pdf','/print/goat.svg'])assert(guide.includes(value),value);
assert.equal((guide.match(/data-msg="goat-/g)||[]).length,4);
assert(!guide.includes('Use Chinese wish')&&!guide.includes('<p lang="zh">'));
const goatWishes=require('../src/spring-zodiac.cjs').greetings;
for(const [i,wish] of goatWishes.entries()){
 const article=guide.split('id="zy-note-'+i+'"')[1].split('</article>')[0];
 assert.equal((article.match(/<button/g)||[]).length,1);
 assert(article.includes('data-msg="goat-'+i+'"'));
 assert(article.includes('<p><span data-cn="'+wish.zh+'">'+wish.en+'</span></p>'));
 for(const lang of ['en','zh']){
  const value=wish[lang];
  assert(value.length>0&&value.length<=64);
  const row={dataset:{pattern:article.match(/data-pattern="(\d+)"/)[1]},querySelector:q=>q==='p'?{textContent:value}:null};
  const button={dataset:{msg:'goat-'+i},closest:()=>row};
  const page=landingPage('','/chinese-new-year-cards/',[button],()=>false,lang);
  button.onclick();
  assert.equal(page.space.frame.src,'/spring-paper/studio/#p=10&lang='+lang);
  assert.deepEqual(page.messages,[]);
  // A second attempt cancelled before the first iframe is ready must not replace the wish.
  row.querySelector=()=>({textContent:'cancelled'});
  button.onclick();
  page.ready();page.ready();
  assert.deepEqual(page.messages,[value]);
 }
}
console.log('PASS 2027 zodiac dates and downloads, all eight bilingual goat wishes, draft cancellation and iframe readiness.');

const {seasonalPatterns,paperSeasons,paperThemeFor}=require('../public/spring-paper/studio/seasonal-patterns.js');
assert.deepEqual(seasonalPatterns.map(p=>p.id),[14,15,16,17,18,19]);
assert.deepEqual(paperSeasons['new-year'].ids,[14,15,16]);
assert.deepEqual(paperSeasons.easter.ids,[17,18,19]);
for(const [id,n] of [[14,2],[15,4],[16,2],[17,2],[18,2],[19,4]]) {
 assert.deepEqual(simulate('#p='+id),[id,false,n]);
 assert.equal(paperThemeFor({v:2,i:id}),id<17?'new-year':'easter');
 const route=id<17?'/animated-new-year-cards/':'/easter-cards/';
 assert.equal(launch('#start='+id,route),'/spring-paper/studio/#p='+id+'&lang=en&fold=1');
}
assert.equal(paperThemeFor({v:2,i:0}),'spring');
assert.equal(paperThemeFor({v:1,i:6,o:'easter'}),'easter');
assert.equal(paperThemeFor({v:1,i:6}),'spring');
assert.equal(launch('#start','/easter-cards/'),'/spring-paper/studio/#p=17&lang=en&fold=1');
const easter=read('easter-cards/index.html');
assert(easter.includes('rel="canonical" href="https://animatedxmascards.com/easter-cards/"'));
assert(easter.includes('Easter Cards')&&easter.includes('id="studio"'));
assert.equal(map.split('<loc>https://animatedxmascards.com/easter-cards/</loc>').length,2);
for(const m of seasonalPatterns) {
 const html=read(m.theme==='easter'?'easter-cards/index.html':'animated-new-year-cards/index.html');
 assert(html.includes('id="studio"')&&!html.includes('/spring-paper/seasonal/'+m.slug+'.webp'),'Defer seasonal paper images until the reader is opened');
 assert(!html.includes('data-fold="'+m.id+'"'),'Archived patterns must not replace a current illustration');
 assert(html.includes('/assets/paper-opener.')&&html.includes('class="ep-unfold"'));
 assert(fs.existsSync('dist/spring-paper/seasonal/'+m.slug+'.webp'));
 const gallery=read('index.html').split('<section id="gallery"')[1].split('<template id="saved-paper">');
 const archive=gallery[1].split('</template>')[0];
 assert(!gallery[0].includes('data-fold="'+m.id+'"'),'An archived pattern must not be browsable');
 assert(archive.includes('data-fold="'+m.id+'"')&&archive.includes('/spring-paper/seasonal/'+m.slug+'.webp'),'A seasonal print must open the matching existing pattern');
}
for(const route of ['index.html','animated-new-year-cards/index.html','christmas-cards/index.html'])assert(read(route).includes('href="/easter-cards/"'));
assert.equal((read('index.html').match(/<link rel="icon"[^>]*>/g)||[]).length,1);
console.log('PASS seasonal paper themes, six new IDs, direct workshop links, old cards and Easter discovery.');
// Exercise actual card codec and season-specific share routing without exposing
// any personal information. Old v1/v2 links retain their existing route.
const giftCode=fs.readFileSync('public/spring-paper/studio/gifts.js','utf8');
const codecs=giftCode.slice(giftCode.indexOf('function safeData('),giftCode.indexOf('function infoNow('));
const ctx=vm.createContext({TextEncoder,TextDecoder,btoa,atob,location:{origin:'https://animatedxmascards.com'},patterns:Array.from({length:20},(_,i)=>({paths:Array.from({length:seasonalPatterns.find(p=>p.id===i)?.cuts.length+1||1})})),colors:Array(8),drawings:Array.from({length:6},()=>({steps:Array(1)}))});
vm.runInContext(fs.readFileSync('public/spring-paper/studio/seasonal-patterns.js','utf8')+'\n'+codecs,ctx);
for(const m of seasonalPatterns){
 const v={v:2,i:m.id,c:m.color,s:m.cuts.length+1,seal:1,en:true,to:'Test',from:'Sample',msg:'A little wish'};
 const raw=ctx.encodeCard(v);
 assert.deepEqual(JSON.parse(JSON.stringify(ctx.decodeCard(raw))),v);
 assert(ctx.urlFor(v).startsWith('https://animatedxmascards.com'+paperSeasons[m.theme].route+'#gift='));
}
const old={v:2,i:0,c:0,s:1,seal:1,en:true,to:'Test',from:'Sample',msg:'Old card'};
assert(ctx.urlFor(old).includes('/chinese-new-year-cards/#gift='));
assert.deepEqual(JSON.parse(JSON.stringify(ctx.decodeCard(ctx.encodeCard(old)))),old);
assert.throws(()=>ctx.decodeCard(ctx.encodeCard({...old,i:20})));
const diy={v:1,i:6,c:6,s:1,n:2,p:[[[120,180],[180,210]]],o:'easter',en:true,to:'Test',from:'Sample',msg:'Spring'};
assert.equal(ctx.decodeCard(ctx.encodeCard(diy)).o,'easter');
assert(ctx.urlFor(diy).includes('/easter-cards/#gift='));
assert.throws(()=>ctx.decodeCard(ctx.encodeCard({...diy,o:'unknown'})));
console.log('PASS real codec round trips, themed share URLs and legacy compatibility.');
