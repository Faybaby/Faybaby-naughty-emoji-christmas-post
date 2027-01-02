'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm');
const {calendar}=require('../src/holiday-clock.js');
const schedule=require('../src/holidays/feature.cjs').schedule();
const {hero,selection}=require('../src/print-catalog.cjs');
const {events,year}=require('../src/holidays/calendar.cjs');
const {byKey,portraits,folds,themes,regional,sceneSheets,changedScenes,landmarks,flock}=require('../src/holidays/paper.cjs');
const {available,asset}=require('../src/holidays/covers.cjs');
const ids=new Set([...hero,...selection].map(c=>c.id));
const read=path=>fs.readFileSync('dist'+path,'utf8');
const check=(m,d,y=year)=>calendar(new Date(y,m-1,d,12),schedule);
const home=read('/index.html');
const gallery=read(home.match(/src="(\/assets\/season-gallery\.\w+\.js)"/)[1]);
assert(home.includes('id="edition-link"')&&home.includes('id="fold-print"'));
assert(gallery.includes('HolidayClock.watch')&&schedule.events.every(e=>gallery.includes('"id":'+JSON.stringify(e.id))));
assert.equal(schedule.events.length,events.length);
for(const e of schedule.events){
 assert.equal(new Set(e.prints).size,e.prints.length);
 assert(e.prints.every(id=>ids.has(id)&&home.includes('data-print="'+id+'"')));
 const [y,m,d]=e.date.length===10?e.date.split('-').map(Number):[year,e.month,+e.date.slice(3)||1];
 const {current,active}=check(m,d,y);
 assert(active.some(a=>a.id===e.id),e.id+' missing from its date');
 if(e.date.length!==2&&active.filter(a=>a.start===check(m,d,y).date&&!a.month).length===1)assert.equal(current.id,e.id);
}
for(const [month,date,id] of [[1,1,'new-year'],[1,6,'epiphany'],[2,6,'lunar'],[2,14,'valentines-day'],[3,17,'st-patricks-day'],
 [3,28,'easter'],[4,1,'april-fools-day'],[6,20,'fathers-day'],[7,4,'fourth-of-july'],[10,31,'halloween'],
 [11,25,'thanksgiving'],[12,1,'christmas'],[12,24,'christmas-eve'],[12,25,'christmas'],[12,31,'new-years-eve']]){
 assert.equal(check(month,date).current.id,id)
}
assert.deepEqual(check(12,24).active.map(x=>x.id),['christmas-eve','hanukkah']);
assert.equal(check(1,1,2028).current.id,'new-year');
assert.deepEqual(check(1,1,2028).active.map(e=>e.id),['hanukkah','kwanzaa','new-year']);
assert(!check(1,2,2028).active.length);
assert(check(3,9).active.some(e=>e.id==='ramadan'));
assert(!check(3,10).active.some(e=>e.id==='ramadan'));
assert.equal(check(5,14,2028).current.id,'mothers-day');
assert.equal(check(4,16,2028).current.id,'easter');
assert.equal(check(1,20,2029).current.id,'inauguration-day');
assert.equal(check(2,29,2028).active.some(a=>a.id==='black-history-month'),true);
for(const y of [2026,2027,2028,2029]){
 const {list}=check(1,1,y);
 assert(list.every((e,i)=>!i||e.start>=list[i-1].start));
 const days=(Date.UTC(y+1,0,1)-Date.UTC(y,0,1))/86400000;
 for(let offset=0;offset<days;offset++){
  const date=new Date(y,0,1+offset);
  const {current,active}=calendar(date,schedule);
  assert(current&&(active.includes(current)||current.start>=Date.UTC(y,0,1+offset)/86400000));
 }
}
console.log('PASS local holiday spotlight, shared dates, letter and jacket inventory, leap day and year rollover.');

const dir='/spring-paper/studio/';
const html=read(dir+'index.html');
const manifest=require('../src/holidays/paper.cjs').studioMetadata();
const bundle=read(html.match(/src="(\/assets\/paper-studio\.\w+\.js)"/)[1]);
assert(bundle.indexOf(manifest)>bundle.indexOf('const seasonalPatterns=')&&bundle.indexOf(manifest)<bundle.indexOf('const patterns='));
const ctx=vm.createContext({TextEncoder,TextDecoder,btoa,atob,colors:Array(8),drawings:[],location:{origin:'https://example.org'}});
const gifts=read(dir+'gifts.js');
const codec=gifts.slice(gifts.indexOf('function safeData('),gifts.indexOf('function infoNow('));
vm.runInContext([read(dir+'seasonal-patterns.js'),manifest,read(dir+'portraits.js'),codec,
 'const patterns=Array.from({length:14},()=>({paths:[1]})).concat(seasonalPatterns.map(p=>({...p,paths:p.portrait?Portraits.steps(p.key):[...p.cuts,{}]})));',
 'this.route=Portraits.route; this.shears=Portraits.scissors; this.sheets=patterns;'].join('\n'),ctx);
const fixed='clock calendar cork mask loveMail lovebirds heartBox shamrock bunny lily chick jackBox fish moustache globe carnations teacup nest sailboat fireworks diya rangoli toran jackLantern blackCat hauntedHouse pumpkinPie hanukkiah'.split(' ');
assert.deepEqual(portraits.map(m=>m.key),fixed);
assert.deepEqual(folds.map(m=>m.key),fixed);
assert.equal(Object.keys(themes).length,events.length-1);
const seen=new Set();
const common={v:2,c:0,en:true,seal:1,msg:'雪'.repeat(450),to:'A'.repeat(42),from:'B'.repeat(42)};
for(const e of events){
 if(e.id==='lunar')continue;
 const theme='holiday-'+e.id,page=read(e.path+'index.html');
 const season=themes[theme],slots=available(e);
 assert(page.includes('data-edition="'+theme+'" data-sheets="'+season.ids.join(',')+'"'));
 assert.equal(season.route,e.path);
 assert.deepEqual(season.wishes,e.notes.map(([en,zh])=>[zh,en]));
 if(!slots.length){
  assert(page.includes('data-fold-card'));
  const featured=ctx.sheets[season.ids[0]];
  assert(featured.preview&&featured.n===2&&!featured.portrait);
  if(e.id!=='christmas'){
   assert(page.includes('src="'+featured.preview+'"'),e.id);
   assert.equal(schedule.events.find(row=>row.id===e.id).cut,featured.preview)
  }
  const folds=season.ids.map(i=>i<14?([1,6,7,8,9,12,13].includes(i)?4:2):ctx.sheets[i].n);
  assert.deepEqual(folds.sort(),[2,4]);
 }else{
  assert(page.includes('data-format="paper"')&&page.includes('data-format="paint"'));
  assert.deepEqual(season.ids,slots.map(i=>byKey[e.motifs[i]].id));
 }
 for(const i of new Set([...season.ids,...season.legacyIds])){
  const m=ctx.sheets[i];
  const v={...common,i,s:m.paths.length,...(season.paired?{}:{o:theme})};
  const url=ctx.urlFor(v),r=ctx.decodeCard(url.split('#gift=')[1]);
  assert.equal(url.split('#')[0],'https://example.org'+e.path);
  assert.deepEqual(JSON.parse(JSON.stringify(r)),v);
  assert(!ctx.safeData({...v,msg:'a'.repeat(451)}));
  assert(!ctx.safeData({...v,o:'__proto__'}));
  assert(!ctx.safeData({...v,b:20}));
  const diy={...common,v:1,i:6,n:2,s:1,p:[[[45,54],[100,240]]],o:theme,...(season.paired?{b:i}:{})};
  assert(ctx.safeData(diy)&&ctx.urlFor(diy).includes(e.path+'#gift='));
  assert(!ctx.safeData({...diy,b:99}));
  if(!season.paired)continue;
  assert.equal(m.id,i);
  if(season.ids.includes(i)){
   assert.equal(m.key,fixed[i-48]);
   assert.equal(m.cover,asset(e,m.slot).replace('/holiday-art/','/holiday-thumbs/'));
   assert(page.includes('data-design="'+m.slot+'" data-sheet="'+i+'" data-cut="'+m.preview+'"'));
   assert.equal(m.n,2);
   assert(!m.portrait&&m.cuts.length>=3);
   assert(m.cuts.every(p=>p.name&&p.en&&p.d)&&m.outline);
   assert(ctx.sheets[season.legacyIds[season.ids.indexOf(i)]].cover===m.cover);
   continue
  }
  // Original flat engravings still open through #gift and the saved album.
  assert.equal(m.key,fixed[i-20]);
  assert.equal(m.cover,asset(e,m.slot).replace('/holiday-art/','/holiday-thumbs/'));
  assert(!page.includes('data-cut="'+m.portrait+'"'));
  const svg=read(m.portrait),d=/ d="([^"]+)"/.exec(svg)[1];
  assert(!seen.has(d));seen.add(d);
  assert(!/<image|<script|<use/i.test(svg));
  const loops=d.match(/M[^M]+Z/g);
  assert(loops.length>24&&loops.join('')===d.replace(/\s*\n\s*/g,''));
  const guides=m.paths.slice(1,5);
  assert.equal(new Set(guides.map(s=>s.part)).size,4);
  assert.equal(guides[3].part,0);
  if(m.key==='teacup')assert.deepEqual(Array.from(guides,x=>x.en),['Petal','Teacup','Toast','Outline']);
  for(const guide of guides){
   const path=loops[guide.part];
   assert(path&&guide.name&&guide.en,m.key+' missing a guide');
   assert(/^M[\d. ]+(?:[CL][\d. ]+)+Z$/.test(path),m.key+' unsupported command');
   const pts=ctx.route(path);
   assert(pts.length>=40&&pts.every(([x,y])=>x>=0&&y>=0&&x<=600&&y<=600));
   assert(Math.hypot(pts[0][0]-pts.at(-1)[0],pts[0][1]-pts.at(-1)[1])<.001);
   // All three openings wind in the opposite direction to the outside.
   let area=0;
   for(let j=1;j<pts.length;j++){
    const [x,y]=pts[j],[u,v]=pts[j-1];
    assert(Math.hypot(x-u,y-v)<=2.01);
    area+=(x-u)*(y+v);
    if(j%9===1)checkShears(300+(x-300)*.957,300+(y-300)*.957,Math.atan2(v-y,u-x)*180/Math.PI,false)
   }
   assert(guide.part===0?area<0:area>0,m.key+' contour '+guide.part+' has the wrong winding')
  }
 }
}
// The shears pivot 1% in from the tip, halfway down the 300 × 160 SVG.
function checkShears(x,y,heading,trim){
 const {angle,width}=ctx.shears(x,y,heading,trim);
 const a=angle*Math.PI/180,c=Math.cos(a),s=Math.sin(a);
 assert(width>0&&Number.isFinite(angle));
 for(const dx of [-.01,.99])for(const dy of [-80/300,80/300]){
  const tx=x+width*(dx*c-dy*s),ty=y+width*(dx*s+dy*c);
  assert(tx>=-70&&tx<=670&&ty>=0&&ty<=600,'Shears outside the mat at '+[x,y,heading])
 }
}
for(const x of [22,300,578])for(const y of [22,300,578]){
 for(let a=0;a<360;a+=10)checkShears(x,y,a,false)
}
checkShears(375,9.6,0,true);
assert.equal(seen.size,28);
const {plates}=require('../src/holidays/folds/index.cjs');
const {svg}=require('../src/holidays/folds/tools.cjs');
assert.match(html,/<a id="cutFile"[^>]* download/);
const files=vm.runInContext('paperSeasons.spring.files',ctx);
assert.equal(files.length,14);
for(const file of files)assert.match(read(file),/<svg\b/);
// An opening touching the fold must pass across it, never run a blade down it twice.
assert.throws(()=>svg({...folds[0],cuts:[{d:'M350 330 L300 305 L300 335Z',lace:''}]}),/on the fold/);
assert.throws(()=>svg({...folds[0],outline:'M300 30 L299 136 L360 150 L300 500'}),/crosses the fold/);
const published=[...folds,...regional];
const active=new Set([...Object.values(themes).flatMap(theme=>theme.ids),...Object.values(sceneSheets).map(m=>m.id),...landmarks.ids,...flock.ids]);
const earlierSheets=new Set(Object.values(changedScenes).map(m=>m.id));
assert.equal(Object.keys(plates).length,published.length);
assert.equal(new Set(published.map(m=>m.outline)).size,published.length);
for(const [slot,m] of published.entries()){
 assert.equal(m.id,48+slot);
 assert.equal(ctx.sheets[m.id].key,m.key);
 assert((active.has(m.id)||earlierSheets.has(m.id))&&m.n===2,m.key);
 assert(m.cuts.length>=3&&m.cuts.every(c=>c.en&&c.name&&/^M[^M]+$/.test(c.d)),m.key);
 assert.equal(read(m.preview),svg(m),m.key);
 const vector=read(m.preview);
 assert(!vector.match(/<(?:mask|use|image|script)\b|https:\/\//i));
 assert.equal((vector.match(/<path\b/g)||[]).length,1);
 const shape=vector.match(/fill-rule="evenodd" d="([^"]+)"/)[1];
 assert.equal(shape.match(/M/g).length,shape.match(/Z/g).length,m.key+' has an open cut');
 assert(!/NaN|Infinity/.test(shape));
 assert(!m.contextual||!ctx.safeData({...common,i:m.id,s:m.cuts.length+1}));
}
assert(![...active].some(i=>i>=20&&i<48),'Legacy contour entered the picker');
for(const m of portraits){
 const k=themes[m.theme];
 assert.equal(ctx.activeSheet(k,m.id),byKey[m.key].id);
 assert.equal(ctx.activeSheet(k,byKey[m.key].id),byKey[m.key].id)
}
checkRegionalGifts();
function checkRegionalGifts(){
 const studioAsset=key=>read(html.match(new RegExp('src="(/assets/'+key+'\\.\\w+\\.js)"'))[1]);
 const env=vm.createContext({document:{currentScript:{hasAttribute:k=>k==='data-calendar-only'}}});
 ctx.HolidayRegions=vm.runInContext(studioAsset('calendar-regions')+';HolidayRegions',env);
 ctx.WorldCards=vm.runInContext(studioAsset('world-cards')+';WorldCards',env);
 assert.equal(Object.keys(ctx.HolidayRegions).join(), 'dates','No location request in a studio');
 const dates=ctx.HolidayRegions.dates;
 const done=new Set();
 for(const region of Object.keys(dates.regions)){
  for(const entry of dates.entries(region,2027)){
   const key=ctx.WorldCards.scene(entry);
   if(done.has(key))continue;
   done.add(key);
   const o='day.'+entry.code,i=sceneSheets[key].id;
   const gift={...common,i,o,s:ctx.sheets[i].paths.length};
   const diy={...common,v:1,i:6,o,s:1,n:4,p:[[[360,200],[400,240]]]};
   for(const item of [gift,diy]){
    assert(ctx.safeData(item),o);
    const url=ctx.urlFor(item);
    assert(url.startsWith('https://example.org/holiday-cards/#gift='));
    assert.deepEqual(JSON.parse(JSON.stringify(ctx.decodeCard(url.split('#gift=')[1]))),item)
   }
   assert(!ctx.safeData({...gift,i:20,s:ctx.sheets[20].paths.length}));
   assert(!ctx.safeData({...gift,o:o+'-unknown'}));
   assert(!ctx.safeData({...diy,b:i}))
  }
 }
 assert.deepEqual([...done].sort(),Object.keys(sceneSheets).sort());
 console.log('PASS',published.length,'folds,',done.size,'distinct regional subjects and guided and freehand gift links.')
}
// The extra Easter and New Year opening scene must cut the actual
// selected image, even when the sender starts directly from the homepage.
for(const route of ['/animated-new-year-cards/','/easter-cards/']){
 const page=read(route+'index.html');
 const open=read(page.match(/src="(\/assets\/paper-opener\.\w+\.js)"/)[1]);
 const sheets=JSON.parse(open.match(/const patterns=(\{[^\n]+\});/)[1]);
 assert(!open.includes('/spring-paper/seasonal/'));
 for(const [,key,art] of page.matchAll(/data-sheet="(\d+)" data-cut="([^"]+)"/g)){
  assert.equal(sheets[key].preview,art);
  assert.equal(sheets[key].n,ctx.sheets[key].n)
 }
}
console.log('PASS 28 mirrored interiors, 112 legacy contour routes, guided and DIY gifts, 59 studio themes plus Spring Festival.');

// The shared unfold implementation also runs in the isolated legacy holiday reader.
const unfoldSource=fs.readFileSync('public/spring-paper/studio/unfold.js','utf8');
function unfoldWith(design){
 let finished=0,flourished=0;
 const node=()=>({style:{},classList:{toggle(){},add(){},remove(){}},querySelector:()=>({style:{}})});
 const leaf=vm.runInNewContext(unfoldSource+';Leaf',{
  window:{livePaper({finish}){flourished++;finish()}},performance:{now:()=>100},reduce:{matches:false},
  PI:Math.PI,radians:a=>a*Math.PI/180,view:()=>[0,0,1],
  clipped(){},noise(){},requestAnimationFrame:fn=>fn(1800)
 });
 const t=leaf.create({design,stage:node(),holder:node(),still:node(),flipping:node(),
  steps:leaf.layers(2),level:1,final:()=>finished++});
 t.open();
 assert.equal(finished,1);
 assert.equal(t.state().left,0);
 return flourished
}
for(const i of [10,14,20,48,76,145,176,200])assert.equal(unfoldWith({v:2,i}),0);
assert.equal(unfoldWith({v:2,i:0}),1,'Keep the original butterfly flight');
assert.equal(unfoldWith({v:1,i:6,front:1}),0,'Keep a hand-cut holiday sheet intact');
console.log('PASS isolated reader can unfold without studio globals.');
