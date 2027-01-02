'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const theme=require('../src/site-theme.cjs');
const read=path=>fs.readFileSync('dist'+path,'utf8');
const routes=[...read('/sitemap.xml').matchAll(/<loc>([^<]+)<\/loc>/g)].map(([,url])=>new URL(url).pathname);
const pages=new Map(routes.map(path=>[path,read(path+'index.html')]));
const {events,months}=require('../src/holidays/calendar.cjs');
const topics=months.flatMap((_,i)=>events.filter(e=>e.month===i+1).map(e=>e.path));
const links=html=>[...html.matchAll(/<a\b[^>]*? href="([^"]+)"[^>]*>/g)];
const assets=new Set();
for(const [path,page] of pages){
 assert.equal(page.split('id="site-frame"').length,2,path+' has one shared masthead');
 assert.ok(page.includes('class="frame-brand')&&page.includes(theme.init),path+' brand and saved theme');
 const nav=page.match(/<nav class="site-nav".*?>([\s\S]*?)<\/nav>/)?.[1];
 const head=page.split('id="site-frame"')[1].split('</nav>')[0];
 assert.ok(nav&&head.includes('<details class="frame-more"'),path+' accessible directory without JavaScript');
 const all=links(nav);
 assert.deepEqual([...nav.matchAll(/<h3>([^<]+)<\/h3>/g)].map(m=>m[1]),months,path+' chronological headings');
 assert.deepEqual(all.map(([,url])=>url),['/holiday-cards/',...topics],path+' only holidays in sidebar, one link per topic');
 const current=all.filter(([,url])=>url===path);
 assert.deepEqual(all.filter(([link])=>link.includes('aria-current="page"')),current,path+' current holiday');
 const top=head.split('<div class="frame-tabs">')[1].split('<details')[0];
 assert.deepEqual(links(top).map(([,url])=>url),['/#gallery','/#surprise','/chinese-paper-cutting/','/christmas-cards/?hero=box']);
 assert.ok(head.includes('class="frame-find" aria-haspopup="dialog"')&&head.includes('class="frame-saved" href="/#saved"'));
 const more=head.match(/<details class="frame-more".*?<\/details>/s)[0];
 for(const [,url] of [...all,...links(top+more),['','/#saved']]){
  const {pathname,hash}=new URL(url,'https://animatedxmascards.com'+path);
  assert.ok(pages.has(pathname),path+' → '+url);
  if(url==='/#saved'){
   const gallery=read(pages.get('/').match(/src="(\/assets\/season-gallery\.[\da-f]+\.js)"/)[1]);
   assert.ok(gallery.includes("location.hash==='#saved'")&&gallery.includes("changeFilter('saved',true)"));
  }else if(hash)assert.ok(pages.get(pathname).includes('id="'+hash.slice(1)+'"'),path+' missing anchor '+url);
 }
 const files=[...page.matchAll(/(?:href|src)="(\/assets\/site-frame\.[\da-f]+\.(?:css|js))"/g)].map(m=>m[1]);
 assert.equal(files.length,2,path+' shared stylesheet and script');
 files.forEach(name=>assets.add(name));
 assert.ok(page.includes(path==='/emoji-connect/'?'id="theme"':'data-theme-switch'),path+' theme switch');
}
assert.equal(assets.size,2);
for(const name of assets)assert.ok(read(name).length>0);
// Search the real built index, in an environment with no visible form.
const entry=pages.get('/').match(/src="(\/assets\/site-frame\.[\da-f]+\.js)"/)[1];
const {search}=vm.runInNewContext(read(entry)+'\nCardFinder',{document:{getElementById:()=>null}});
const {galleries,archived}=require('../src/print-catalog.cjs');
const visible=Object.values(galleries).flat();
const hits=search('free animated cards').cards;
assert.deepEqual(Array.from(hits,c=>c.id),visible.map(c=>c.id));
for(const {id,src,url} of hits){
 assert(fs.existsSync('dist'+src),src);
 assert.equal(url,visible.find(c=>c.id===id).url);
 assert(!archived.some(c=>c.id===id))
}
for(const {path,en,zh} of events){
 for(const term of [en,zh])assert(search(term).topics.some(t=>t.url===path),term+' → '+path)
}
for(const [term,path,count] of [
 ["Mother's day cards",'/mothers-day-cards/',3],['母亲节贺卡','/mothers-day-cards/',3],
 ['万圣节','/halloween-cards/',3],['春节','/chinese-new-year-cards/',15],
 ['Easter','/easter-cards/',3],['Diwali','/diwali-cards/',3]
]){
 const match=search(term);
 assert.equal(match.topics[0]?.url,path,term);
 assert.equal(match.cards.length,count,term);
}
assert.equal(search('paper cuts').cards.length,15);
assert.equal(search('hand drawn').cards.length,57);
assert(search('剪纸').cards.every(c=>c.medium==='paper'));
assert(search('手绘').cards.every(c=>c.medium==='drawn'));
assert.equal(search('如意瑞羊').cards[0].url,'/chinese-new-year-cards/#sheep');
assert(search('xmas').cards.some(c=>c.id==='art-54'));
assert(search('批量发送').topics.some(t=>t.url==='/christmas-cards/?hero=box'));
assert.equal(search('    ').cards.length,0);
assert.equal(search('<img onerror="test">').topics.length,0);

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
