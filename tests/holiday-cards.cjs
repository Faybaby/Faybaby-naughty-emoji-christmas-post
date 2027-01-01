'use strict';
const a=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const {createHash}=require('node:crypto');
const {year,pages,events,indexPath,when}=require('../src/holidays/calendar.cjs');
const {vectorAsset}=require('../src/holidays/print.cjs');
const {available,asset,names}=require('../src/holidays/covers.cjs');
const {drawings}=require('../src/holidays/index.cjs');
const legacyNames=require('../src/holidays/names.cjs');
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
const art=[],choreography=[],paintings=[],proofs=[],layers=[];
const catalog=[home,directory,...pages.map(e=>page(e.path)),sitemap].join('\n');
a(!/\/holiday-art\/[\w-]+\.svg/.test(catalog),'No archived art or stamps on a shelf, page, social metadata or sitemap');
a.equal(count(directory,/class="ep-tile [^"]+"[^>]*>\s*<div><img /g),16);
a.equal(count(home,/data-print="holiday-/g),28);
const singles=pages.filter(e=>available(e).length===1);
a.equal(singles.length,7);
a.equal(pages.filter(e=>!available(e).length).length,44);
a.equal(Object.keys(names).length,28);
function webp(file){
 const data=fs.readFileSync('dist'+file);
 a.equal(data.toString('ascii',0,4),'RIFF',file);
 const type=data.toString('ascii',8,16);
 a(['WEBPVP8 ','WEBPVP8X'].includes(type),file);
 const extended=type.endsWith('X');
 const w=extended?data.readUIntLE(24,3)+1:data.readUInt16LE(26)&0x3fff;
 const h=extended?data.readUIntLE(27,3)+1:data.readUInt16LE(28)&0x3fff;
 a.equal(w*4,h*3,file+' must have a 3:4 aspect ratio');
 return {w,h,hash:fingerprint(data),bytes:data.length};
}
for(const e of pages){
 const doc=page(e.path);
 a.equal(count(doc,/<h1>/g),1,e.id);
 const slots=available(e),n=slots.length;
 a.equal(count(doc,/data-use="[0-2]"/g),n?3:0);
 a.equal(count(doc,/data-copy-wish="[0-2]"/g),n?0:3);
 a.equal(count(doc,/data-design="[0-2]"/g),n>1?n*2:n);
 a.equal(doc.includes('id="draw"'),n>1,e.id);
 a.equal(doc.includes('data-turn='),n>1,e.id);
 a.equal(doc.includes('id="writer"'),n>0,e.id);
 a.equal(doc.includes('id="write"'),n>0,e.id);
 a.equal(doc.includes('id="preview"'),n>0,e.id);
 a(doc.includes('id="reader"')&&doc.includes('id="png"'));
 a.equal(doc.includes('id="copy"'),n>0,e.id);
 if(!n)a(doc.includes('<a class="ep-main" href="/#gallery">')&&doc.includes(e.en+' Messages'));
 else a(doc.includes('id="reply"')&&doc.includes('id="copy"'));
 a(!doc.includes('winter-forest.')&&!doc.includes('/spring-paper/seasonal/'));
 a(doc.includes(when(e)[0]),e.id);
 a(doc.includes(origin+photo(e.id)),e.id);
 a.equal(count(doc,/<script defer src="(?:\/spring-paper\/paper|\/assets\/paper-language\.[0-9a-f]+)\.js"/g),1);
 const graph=JSON.parse(doc.match(/<script type="application\/ld\+json">([^<]+)<\/script>/)[1])['@graph'];
 const items=graph.find(g=>g['@type']==='CollectionPage').mainEntity.itemListElement;
 a.equal(items.length,n||3);
 a.deepEqual(items.filter(item=>item.image).map(item=>item.image),slots.map(i=>origin+asset(e,i)));
 if(!n)a.deepEqual(items.map(item=>item.name),e.notes.map(([text])=>text));
 a.equal(e.motifs.length,3);
 for(const [i,k] of e.motifs.entries()){
  const cut=vectorAsset(e,i,true);
  a.equal(legacyNames[k].length,2);
  const body=drawings[k](),svg=read('dist'+vectorAsset(e,i)),clip=read('dist'+cut);
  const key='holiday-'+e.id+'-'+(i+1);
  if(slots.includes(i)){
   const card=asset(e,i);
   a.equal(names[k].length,2);
   a(doc.includes('href="'+card+'" class="ep-download" download'));
   a(doc.includes('src="'+card+'"')&&home.includes('src="'+card+'"'));
   a(sitemap.includes('<image:loc>'+origin+card+'</image:loc>'));
   a(home.includes('data-print="'+key+'"'));
   a(doc.includes('data-design="'+i+'"'));
   const proof=card.replace('/holiday-art/','/holiday-thumbs/');
   const master=webp(card),small=webp(proof);
   a(master.w>=960&&small.w===450&&small.bytes<master.bytes*.55,k+' needs an optimized shelf proof');
   a(home.includes('srcset="'+proof+'"')&&doc.includes('srcset="'+proof+'"'),k);
   a(!doc.includes('src="'+vectorAsset(e,i)+'"')&&!home.includes('src="'+vectorAsset(e,i)+'"'));
   a(doc.includes('"image":"'+origin+card+'"'));
   const overlay=read('dist'+card.replace(/\.webp$/,'-motion.svg'));
   a(overlay.includes('viewBox="0 0 '+master.w+' '+master.h+'"'),k+' mismatched artwork and motion');
   a(!/<script|<foreignObject|<image\b|<text\b|href="(?!#)|indefinite|NaN|Infinity/i.test(overlay),k+' external or endless animation');
   a(overlay.includes('<animate'),k+' has no animated layer');
   paintings.push(master.hash);proofs.push(small.hash);layers.push(fingerprint(overlay));
  }else{
   a.throws(()=>asset(e,i),/Unpublished/);
   a(!home.includes('data-print="'+key+'"'));
   a(!doc.includes('data-design="'+i+'"')&&!doc.includes('?design='+(i+1)));
   a(!catalog.includes(vectorAsset(e,i).replace('.svg','.webp')));
  }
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
a.equal(paintings.length,28);
a.equal(art.length-paintings.length,146);
distinct(paintings,'painted jacket');
distinct(proofs,'shelf proof');
distinct(layers,'animation layer');
for(const event of ['diwali','easter','halloween','new-year','mothers-day','valentines-day','april-fools-day']){
 a.deepEqual(available(map.get(event)),[0,1,2],event);
}
for(const item of require('../src/holidays/gallery.cjs').hero)a(item.src.endsWith('.webp'),item.id);
a.deepEqual(available({motifs:['clock','unknown','fireworks']}),[0,2],'Preserve nonconsecutive original identifiers');
console.log('PASS',paintings.length,'unique painted jackets with matching web thumbnails and animation layers.');
// A sender and receiver use the same fragment codec without a server or storage.
const js=read('src/holidays/edition.js');
const codec=vm.runInNewContext(js.slice(0,js.indexOf('\n(()=>{'))+'\nHolidayLink',{TextEncoder,TextDecoder,atob,btoa});
const examples=['Hello','写给你的贺卡 ✨', 'שנה טובה','🌷'.repeat(225),'<b>Text</b> & 家人\n💌'];
for(const e of pages)for(let i=0;i<3;i++){
 const images=new Map(available(e).map(j=>[j,asset(e,j)]));
 a.equal(codec.artwork(1,e.id,i,images),vectorAsset(e,i));
 a.equal(codec.artwork(2,e.id,i,images),images.get(i));
 for(const version of (images.has(i)?[1,2]:[1]))for(const note of examples){
  const original=[version,e.id,i,i%2?'zh':'en','Reese',note,'Casey'];
  // Generate v1 fixtures independently. They should remain readable, never writable.
  const token=Buffer.from(JSON.stringify(original)).toString('base64url');
  if(version===1)a.throws(()=>codec.encode(original),/Invalid wish/);
  else a.equal(codec.encode(original),token);
  a.match(token,/^[a-zA-Z0-9_-]+$/);
  a.deepEqual(Array.from(codec.decode(token,e.id)),original);
  a.equal(codec.decode(token,'wrong-event'),null);
 }
}
for(const input of [null,{},[],[3,'easter',0,'en','to','wish','from'],[1,'easter',4,'zh','to','wish','from'],[1,'easter',0,'en','to','  ','from'],[1,'easter',2,'en','to','x'.repeat(451),'']]){
 a.equal(codec.decode(Buffer.from(JSON.stringify(input)).toString('base64url'),'easter'),null);
}
for(const input of ['','a','@@@','A'.repeat(4801)])a.equal(codec.decode(input,'easter'),null);
a(!js.includes('.innerHTML')&&!js.includes('location.search+location.hash'));
a(js.includes("$('#written').textContent=body"));
console.log('PASS 60 holiday destinations, 28 live covers, 174 legacy receivers, motion tracks and fragment links.');
