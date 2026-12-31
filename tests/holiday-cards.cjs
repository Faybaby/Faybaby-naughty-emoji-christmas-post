'use strict';
const a=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const {createHash}=require('node:crypto');
const {year,pages,events,indexPath,when}=require('../src/holidays/calendar.cjs');
const {asset}=require('../src/holidays/print.cjs');
const {drawings}=require('../src/holidays/index.cjs');
const names=require('../src/holidays/names.cjs');
const read=file=>fs.readFileSync(file,'utf8');
const page=path=>read('dist'+path+'index.html');
const home=page('/'),directory=page(indexPath),sitemap=read('dist/sitemap.xml');
const player=read('src/holidays/motion.js');
const origin='https://animatedxmascards.com';
const urlCheck=path=>a.equal(sitemap.split('<loc>'+origin+path+'</loc>').length,2,path);
const map=new Map(events.map(e=>[e.id,e]));
const fingerprint=source=>createHash('sha256').update(source).digest('hex');
const count=(s,pattern)=>[...s.matchAll(pattern)].length;
function distinct(list,what){a.equal(new Set(list).size,list.length,'Repeat '+what)}
function photo(key){
 const file='/holiday-share/'+key+'.jpg';
 const src=fs.readFileSync('dist'+file);
 a(src.length>10000&&src[0]===255&&src[1]===216,key+' missing public link preview');
 return file;
}
a.equal(year,2027);
a.equal(map.size,60);
a.equal(pages.length,58);
distinct(events.map(e=>e.path),'URL');
distinct(events.map(e=>e.en),'occasion');
distinct(events.map(e=>e.zh),'translation');
for(const i of [0,1])distinct(events.flatMap(e=>e.notes.map(note=>note[i])),'wish');
a.equal(count(directory,/class="ep-tile /g),events.length);
a.equal(count(directory,/<h1>/g),1);
a(directory.includes('id="kind"')&&directory.includes('id="find"')&&directory.includes('id="month"'));
a(home.includes('class="all-dates" href="'+indexPath+'"'));
a(home.includes(origin+photo('home')));
a(directory.includes(origin+photo('calendar')));
urlCheck(indexPath);
for(const e of events){
 urlCheck(e.path);
 a(directory.includes('href="'+e.path+'" data-month="'+e.month+'" data-group="'+e.group+'"'),e.path);
 a.equal(e.notes.length,3);
 a(e.description.every(Boolean)&&e.notes.every(note=>note.length===2&&note.every(Boolean)));
 const doc=page(e.path);
 a(!doc.includes('href="/lunar-new-year-cards/'));
 a.equal(count(doc,/<link rel="canonical"/g),1);
 a(doc.includes('<link rel="canonical" href="'+origin+e.path+'"'),e.path);
}
const federal={'new-year':'01-01','mlk-day':'01-18','presidents-day':'02-15','memorial-day':'05-31',juneteenth:'06-19',
 'fourth-of-july':'07-04','labor-day':'09-06','columbus-day':'10-11','veterans-day':'11-11',thanksgiving:'11-25',christmas:'12-25'};
a.deepEqual(Object.fromEntries(events.filter(e=>e.group==='federal').map(e=>[e.id,e.date])),federal);
a.equal(when(map.get('inauguration-day'))[0],'January 20, 2029');
a(directory.indexOf('class="ep-tile ep-inauguration-day"')>directory.indexOf('class="ep-tile ep-new-years-eve"'));
a(home.includes('<small class="print-occasion"><span data-cn="复活节">Easter</span></small>'));
a.equal(when(map.get('pride'))[0],'June 2027');
a.equal(map.get('lunar').path,'/chinese-new-year-cards/');
a.equal(map.get('lunar').date,'02-06');
a.equal(map.get('easter').date,'03-28');
a.deepEqual(map.get('easter').motifs,['bunny','lily','chick']);
a.equal(map.get('orthodox-easter').date,'05-02');
a(!sitemap.includes('lunar-new-year-cards'));
const legacy=page('/lunar-new-year-cards/');
a(legacy.includes('noindex,follow')&&legacy.includes('location.search+location.hash'));
a(page('/chinese-new-year-cards/').includes("startsWith('#card=')"));
const art=[],choreography=[];
for(const e of pages){
 const doc=page(e.path);
 a.equal(count(doc,/<h1>/g),1,e.id);
 a.equal(count(doc,/data-use="[0-2]"/g),3);
 a.equal(count(doc,/data-design="[0-2]"/g),6);
 a(doc.includes('id="writer"')&&doc.includes('id="reader"')&&doc.includes('id="copy"'));
 a(!doc.includes('winter-forest.')&&!doc.includes('/spring-paper/seasonal/'));
 a(doc.includes(when(e)[0]),e.id);
 a(doc.includes(origin+photo(e.id)),e.id);
 a.equal(count(doc,/<script defer src="(?:\/spring-paper\/paper|\/assets\/paper-language\.[0-9a-f]+)\.js"/g),1);
 const graph=JSON.parse(doc.match(/<script type="application\/ld\+json">([^<]+)<\/script>/)[1])['@graph'];
 a.equal(graph.find(g=>g['@type']==='CollectionPage').mainEntity.itemListElement.length,3);
 a.equal(e.motifs.length,3);
 for(const [i,k] of e.motifs.entries()){
  const card=asset(e,i),cut=asset(e,i,true);
  a(doc.includes('href="'+cut+'" class="ep-download" download'));
  a(doc.includes('src="'+card+'"')&&home.includes('src="'+card+'"'));
  a(sitemap.includes('<image:loc>'+origin+card+'</image:loc>'));
  a.equal(names[k].length,2);
  const body=drawings[k](),svg=read('dist'+card),clip=read('dist'+cut);
  a(svg.includes(body)&&clip.includes(body)&&svg.includes('viewBox="0 0 480 640"'),k);
  a(!clip.includes('id="grain"')&&!clip.includes('<text x="240'),k+' has a paper backdrop');
  a(!/NaN|Infinity|undefined|<script|<foreignObject|"(?:stroke|fill)="~|href="https?:/i.test(svg+clip),k);
  art.push(fingerprint(body));
  const actions=[...body.matchAll(/data-act="(\w+)" data-time="([^"]+)"/g)];
  a(actions.length>0,k+' needs a scene');
  choreography.push(actions.map(([_,key,t])=>key+' '+t).join('|'));
  for(const [,kind,time] of actions){
   a(player.includes("case '"+kind+"'"),'Unknown motion '+kind);
   const [delay,duration,arg]=time.split(' ').map(Number);
   a(delay>=0&&duration>=120&&duration+delay<=5000&&Number.isFinite(arg),k+' motion timing '+time);
  }
 }
}
a.equal(art.length,174);
distinct(art,'illustration geometry');
distinct(choreography,'motion sequence');
// A sender and receiver use the same fragment codec without a server or storage.
const js=read('src/holidays/edition.js');
const codec=vm.runInNewContext(js.slice(0,js.indexOf('\n(()=>{'))+'\nHolidayLink',{TextEncoder,TextDecoder,atob,btoa});
const examples=['Hello','写给你的贺卡 ✨', 'שנה טובה','🌷'.repeat(225),'<b>Text</b> & 家人\n💌'];
for(const e of pages)for(let i=0;i<3;i++)for(const note of examples){
 const original=[1,e.id,i,i%2?'zh':'en','Reese',note,'Casey'];
 const token=codec.encode(original);
 a.match(token,/^[a-zA-Z0-9_-]+$/);
 a.deepEqual(Array.from(codec.decode(token,e.id)),original);
 a.equal(codec.decode(token,'wrong-event'),null);
}
for(const input of [null,{},[],[2,'easter',0,'en','to','wish','from'],[1,'easter',4,'zh','to','wish','from'],[1,'easter',0,'en','to','  ','from'],[1,'easter',2,'en','to','x'.repeat(451),'']]){
 a.equal(codec.decode(Buffer.from(JSON.stringify(input)).toString('base64url'),'easter'),null);
}
for(const input of ['','a','@@@','A'.repeat(4801)])a.equal(codec.decode(input,'easter'),null);
a(!js.includes('.innerHTML')&&!js.includes('location.search+location.hash'));
a(js.includes("$('#written').textContent=body"));
console.log('PASS 60 holiday destinations, 174 original illustrations, motion tracks, previews and fragment links.');
