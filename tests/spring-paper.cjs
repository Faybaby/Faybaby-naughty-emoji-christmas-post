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
assert(read('spring-paper/studio/index.html').includes('noindex'));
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
 const noop=()=>{}, element={onclick:null}, patterns=Array.from({length:14},(_,i)=>({n:[1,6,7,8,9,12,13].includes(i)?4:2,paths:[]}));
 const frame={};
 const ctx={URLSearchParams,location:{hash,origin:'https://animatedxmascards.com'},window:frame,parent:frame,document:{body:{classList:{add:noop}}},localize:noop,controls:noop,newLanguage:noop,patterns,index:99,free:false,fold:99,shape:1,en:true,draw:noop,action:{click:noop},openEnvelope:noop,receive:{addEventListener:noop},$:()=>element};
 frame.addEventListener=noop;
 vm.runInNewContext(studio,ctx);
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
function launch(hash){
 const noop=()=>{},dialog={open:false,showModal(){this.open=true},addEventListener:noop};
 const lang={},space={replaceChildren(el){this.frame=el}},elements={'#studio':dialog,'#workspace':space,'#lang':lang,'#return':{},'#close':{}};
 const doc={querySelector:q=>elements[q]||null,querySelectorAll:()=>[],documentElement:{classList:{remove:noop}},body:{classList:{add:noop,remove:noop}},createElement:()=>({})};
 vm.runInNewContext(landing,{document:doc,window:{addEventListener:noop},location:{hash,origin:'https://animatedxmascards.com'},localStorage:{getItem:()=>null},confirm:()=>true});
 return space.frame?.src;
}
for(const id of [0,12,11])assert.equal(launch('#start='+id+'&from=new-year'),'/spring-paper/studio/#p='+id+'&lang=en&fold=1');
assert.equal(launch('#start'),'/spring-paper/studio/#p=0&lang=en&fold=1');
assert.equal(launch('#start=99'),undefined);
assert.equal(launch('#demo-wings'),'/spring-paper/studio/#p=9&sample=1&lang=en');
console.log('PASS direct New Year card entries select the pattern and start folding; older demo stays intact.');
