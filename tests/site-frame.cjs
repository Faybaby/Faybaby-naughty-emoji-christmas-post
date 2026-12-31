'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const theme=require('../src/site-theme.cjs');
const read=path=>fs.readFileSync('dist'+path,'utf8');
const routes=[...read('/sitemap.xml').matchAll(/<loc>([^<]+)<\/loc>/g)].map(([,url])=>new URL(url).pathname);
const pages=new Map(routes.map(path=>[path,read(path+'index.html')]));
const primary=['/','/christmas-cards/','/holiday-cards/','/chinese-new-year-cards/','/easter-cards/'];
const collections=new Set(require('../src/holidays/calendar.cjs').pages.map(o=>o.path));
const assets=new Set();
for(const [path,page] of pages){
 assert.equal(page.split('id="site-frame"').length,2,path+' has one shared masthead');
 assert.ok(page.includes('class="frame-brand')&&page.includes(theme.init),path+' brand and saved theme');
 const nav=page.match(/<nav class="site-nav".*?>([\s\S]*?)<\/nav>/)?.[1];
 assert.ok(nav?.includes('<details class="frame-more"'),path+' accessible directory without JavaScript');
 const links=html=>[...html.matchAll(/<a href="([^"]+)"([^>]*)>/g)];
 const top=links(nav.split('<details')[0]);
 assert.deepEqual(top.map(([,url])=>url),primary,path+' collection order');
 const all=links(nav);
 const current=all.filter(([,url])=>url===path);
 assert.deepEqual(all.filter(([link])=>link.includes('aria-current="page"')),current,path+' current page');
 const active=top.filter(([a])=>a.includes('aria-current=')||a.includes('data-section'));
 assert.equal(active.length+Number(nav.includes('<details class="frame-more" data-section')),1,path+' active collection');
 if(path.startsWith('/chinese-'))assert.equal(active[0]?.[1],primary[3]);
 if(collections.has(path))assert.equal(active[0]?.[1],primary[path==='/easter-cards/'?4:2]);
 else if(path.startsWith('/christmas-')||path.startsWith('/snowfall-'))assert.equal(active[0]?.[1],primary[1]);
 for(const [,url] of all){
  const {pathname,hash}=new URL(url,'https://animatedxmascards.com'+path);
  assert.ok(pages.has(pathname),path+' → '+url);
  if(hash)assert.ok(pages.get(pathname).includes('id="'+hash.slice(1)+'"'),path+' missing anchor '+url);
 }
 const files=[...page.matchAll(/(?:href|src)="(\/assets\/site-frame\.[\da-f]+\.(?:css|js))"/g)].map(m=>m[1]);
 assert.equal(files.length,2,path+' shared stylesheet and script');
 files.forEach(name=>assets.add(name));
 assert.ok(page.includes(path==='/emoji-connect/'?'id="theme"':'data-theme-switch'),path+' theme switch');
}
assert.equal(assets.size,2);
for(const name of assets)assert.ok(read(name).length>0);
function initial(saved,light){
 const document={documentElement:{dataset:{}}};
 const localStorage={getItem:key=>{
  assert.equal(key,'animated-xmas-theme');
  if(saved==='blocked')throw Error('Storage unavailable');
  return saved;
 }};
 const matchMedia=query=>({matches:light&&query==='(prefers-color-scheme: light)'});
 vm.runInNewContext(theme.init.slice('<script>'.length,-'</script>'.length),{document,localStorage,matchMedia});
 return document.documentElement.dataset.xmasTheme||'night';
}
assert.equal(initial(null,true),'day');
assert.equal(initial(null,false),'night');
assert.equal(initial('blocked',true),'day');
assert.equal(initial('day',false),'day');
assert.equal(initial('night',true),'night');
console.log('Shared navigation, collection state, menu links and theme preferences verified for '+pages.size+' pages.');
