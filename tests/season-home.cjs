'use strict';
const fs=require('node:fs'),a=require('node:assert/strict'),vm=require('node:vm');
const home=fs.readFileSync('dist/index.html','utf8'),christmas=fs.readFileSync('dist/christmas-cards/index.html','utf8');
a(home.includes('Free Chinese New Year Cards')&&home.includes('class="season-home-header"'));
const masthead=home.match(/<nav class="site-nav"[^>]*>([\s\S]*?)<\/nav>/)[1];
a.match(home,/<a class="frame-brand" href="\/"/);
a.match(masthead,/<a href="\/chinese-new-year-cards\/"><b>06<\/b><span>Chinese New Year<\/span><\/a>/);
a(home.includes('data-xmas-theme="day"')&&home.includes('site-theme.')&&home.includes('data-theme-switch'));
a(home.includes('id="studio"')&&home.includes('/spring-paper/paper.js')&&home.includes('href="/animated-new-year-cards/"'));
const january=fs.readFileSync('dist/animated-new-year-cards/index.html','utf8');a(january.includes('data-ny-game="create"')&&january.includes('id="write"'));
a(home.includes('href="/christmas-cards/"')&&home.includes('href="/chinese-new-year-cards/"'));
a(christmas.includes('id="btn-start"')&&christmas.includes('id="btn-hero-create"'));
a(christmas.includes('href="https://animatedxmascards.com/christmas-cards/"'));
const code=fs.readFileSync('src/season-home-route.js','utf8');
function route(search,hash){let result=null;vm.runInNewContext(code,{URLSearchParams,location:{search,hash,replace:s=>result=s}});return result}
a.equal(route('',''),null);a.equal(route('?utm_source=test','#occasion-wishes'),null);
a.equal(route('?collection=new-year&print=2','#card-maker'),'/christmas-cards/?collection=new-year&print=2#card-maker');
a.equal(route('?preset=bestie&note=2','#card-maker'),'/christmas-cards/?preset=bestie&note=2#card-maker');
a.equal(route('','#card=abc'),'/c/#card=abc');
a.equal(route('','#stranger-reply=abc'),'/christmas-cards/#stranger-reply=abc');
a.equal(route('','#card-ideas'),'/christmas-cards/#card-ideas');
a.equal(route('','#stranger-write=1'),'/christmas-cards/#stranger-write=1');
a.equal(route('','#x=2&stranger-write=1'),'/christmas-cards/#x=2&stranger-write=1');
a.equal(route('','#stranger-write=0'),null);
for(const hash of ['#collection','#open','#wishes','#steps']){
 a.equal(route('?utm_source=paper',hash),'/chinese-new-year-cards/?utm_source=paper'+hash);
 a.equal(route('?preset=mom',hash),'/christmas-cards/?preset=mom'+hash);
}
for(const hash of ['#gift=sample','#start','#start=0','#demo-butterfly-zh'])a.equal(route('',hash),null);

// The homepage must not become a second copy of the Spring Festival article.
const paper=fs.readFileSync('dist/chinese-new-year-cards/index.html','utf8');
const base='https://animatedxmascards.com/';
const text=s=>s.replace(/<[^>]*>/g,'').replace(/\s+/g,' ').trim();
const paragraphs=html=>new Set([...html.match(/<main>([\s\S]*?)<\/main>/)[1]
 .matchAll(/<p\b[^>]*>([\s\S]*?)<\/p>/g)].map(m=>text(m[1])).filter(Boolean));
for(const [html,url,h1] of [[home,base,'Free Animated Greeting Cards for Every Celebration'],[paper,base+'chinese-new-year-cards/','Free Chinese New Year Cards']]){
 a.deepEqual([...html.matchAll(/<h1\b[^>]*>([\s\S]*?)<\/h1>/g)].map(m=>text(m[1])),[h1]);
 a.deepEqual([...html.matchAll(/rel="canonical" href="([^"]+)"/g)].map(m=>m[1]),[url]);
 a(html.includes('property="og:url" content="'+url+'"'));
 a(html.includes('name="robots" content="index, follow'));
}
for(const attr of ['name="description"','property="og:title"','property="og:description"']){
 const content=html=>html.match(new RegExp('<meta '+attr+' content="([^"]+)"'))[1];
 a.notEqual(content(home),content(paper),attr);
}
const intro=paragraphs(home),article=paragraphs(paper);
a(intro.size>0&&article.size>0);
a.deepEqual([...intro].filter(p=>article.has(p)),[],'Keep workshop copy on the specialist page');
const graph=JSON.parse(home.match(/<script type="application\/ld\+json">([^<]+)<\/script>/)[1])['@graph'];
const hub=graph.find(item=>item['@type']==='CollectionPage');
a.equal(hub.url,base);
a.equal(hub.isPartOf['@id'],graph.find(item=>item['@type']==='WebSite')['@id']);
const body=home.match(/<main>([\s\S]*?)<\/main>/)[1];
for(const {url} of hub.mainEntity.itemListElement)a(body.includes('href="'+new URL(url).pathname+'"'));
for(const path of require('../src/spring.cjs').routes)a(body.includes('href="'+path+'"'));
for(const id of ['collection','open','wishes','steps']){
 a(paper.includes('id="'+id+'"')&&!body.includes('id="'+id+'"'));
}
a(body.includes('data-play="0" data-first')&&body.includes('data-sample="0"'));
a.equal(route('','#celebrations'),null);
a(home.includes('id="celebrations"'));
const holidays=body.match(/<div class="season-shelf">([\s\S]*?)<\/section>/)[1];
const entries=[...holidays.matchAll(/<a href="([^"]+)">\s*<img src="([^"]+)" width="580" height="435"/g)];
a.deepEqual(entries.map(([,path,stamp])=>[path,stamp]),[
 ['/chinese-new-year-cards/','/postage/lunar.webp'],['/easter-cards/','/postage/easter.webp'],
 ['/christmas-cards/','/postage/christmas.webp'],['/animated-new-year-cards/','/postage/midnight.webp']
]);
for(const [,path,stamp] of entries){
 a(fs.existsSync('dist'+path+'index.html'),path);
 const art=fs.readFileSync('dist'+stamp);
 a.equal(art.toString('ascii',8,16),'WEBPVP8X',stamp);
 a.deepEqual([art.readUIntLE(24,3)+1,art.readUIntLE(27,3)+1],[580,435],stamp);
}
const art=[...body.matchAll(/<img\b[^>]*src="([^"]+)"/g)].map(m=>m[1]);
a.equal(new Set(art).size,art.length,'Do not reuse the featured butterfly or a holiday stamp in the workshop');
// A searchable catalogue contains inventory also available in the Christmas
// collection. Its featured envelope and the holiday shelf must remain distinct.
const jacketImages=html=>[...html.matchAll(/<img\b[^>]*src="(\/(?:art|holiday-art)\/[^"]+)"/g)].map(m=>m[1]);
const christmasHero=christmas.slice(christmas.indexOf('id="screen-hero"'),christmas.indexOf('id="screen-builder"'));
const shopHero=body.slice(0,body.indexOf('id="gallery"'));
a.equal(jacketImages(shopHero).length,0,'The opening cover must use the real paper die');
a(shopHero.includes('class="world-cover cut-cover"')&&shopHero.includes('/spring-paper/folds/clock.svg'));
a(jacketImages(body.slice(body.indexOf('id="gallery"'))).length>=28,'Keep the original illustrated catalogue');
const first=shopHero.split('</section>')[0];
a.match(first,/<a id="edition-make" href="[^"]+#paper">/);
a(first.includes('Make this card')&&first.includes('id="edition-preview"'));
a(!first.includes('<input')&&!first.includes('role="search"'),'Start by making a card');
a(body.slice(body.indexOf('id="gallery"')).includes('id="print-search"'));
a(jacketImages(christmasHero).length>=3);
a(!shopHero.includes('world-paint'),'A date must never start on a painted fallback');
for(const image of art.filter(file=>file.startsWith('/postage/')))a(!christmas.includes('src="'+image+'"'));
const entry=fs.readFileSync('dist/sitemap.xml','utf8').split('<loc>'+base+'</loc>')[1].split('</url>')[0];
for(const [,image] of entry.matchAll(/<image:loc>([^<]+)<\/image:loc>/g)){
 const src=new URL(image).pathname;
 a(body.includes('src="'+src+'"')&&fs.existsSync('dist'+src),image);
}
console.log('PASS distinct seasonal homepage and paper-card page, discovery links, legacy recipients and editor routes.');
