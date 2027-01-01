'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm');
const {calendar}=require('../src/holiday-clock.js');
const schedule=require('../src/holidays/feature.cjs').schedule();
const {hero,selection}=require('../src/print-catalog.cjs');
const {events,year}=require('../src/holidays/calendar.cjs');
const {byKey,portraits,themes}=require('../src/holidays/paper.cjs');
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
  const folds=season.ids.map(i=>i<14?([1,6,7,8,9,12,13].includes(i)?4:2):ctx.sheets[i].n);
  assert.deepEqual(folds.sort(),[2,4]);
 }else{
  assert(page.includes('data-format="paper"')&&page.includes('data-format="paint"'));
  assert.deepEqual(season.ids,slots.map(i=>byKey[e.motifs[i]].id));
 }
 for(const i of season.ids){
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
  assert.equal(m.key,fixed[i-20]);
  assert.equal(m.cover,asset(e,m.slot).replace('/holiday-art/','/holiday-thumbs/'));
  assert(page.includes('data-design="'+m.slot+'" data-sheet="'+i+'" data-cut="'+m.portrait+'"'));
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
// The extra Easter and New Year opening scene must cut the actual
// selected image, even when the sender starts directly from the homepage.
for(const route of ['/animated-new-year-cards/','/easter-cards/']){
 const page=read(route+'index.html');
 const open=read(page.match(/src="(\/assets\/paper-opener\.\w+\.js)"/)[1]);
 const sheets=JSON.parse(open.match(/const patterns=(\{[^\n]+\});/)[1]);
 assert(!open.includes('/spring-paper/seasonal/'));
 for(const [,key,art] of page.matchAll(/data-sheet="(\d+)" data-cut="([^"]+)"/g)){
  assert.equal(sheets[key].portrait,art);
  assert.equal(sheets[key].n,ctx.sheets[key].n)
 }
}
console.log('PASS 28 paired paper interiors, 112 contour routes, guided and DIY gifts, 59 studio themes plus Spring Festival.');

// The shared unfold implementation also runs in the isolated legacy holiday reader.
const unfoldSource=fs.readFileSync('public/spring-paper/studio/unfold.js','utf8');
const portraitGuard=unfoldSource.match(/if\(design&&!(\(design\.v===2[^)]*\))/)[1];
assert.equal(vm.runInNewContext(portraitGuard,{design:{v:2,i:14}}),false);
assert.equal(vm.runInNewContext(portraitGuard,{design:{v:2,i:20},patterns:{20:{portrait:true}}}),true);
console.log('PASS isolated reader can unfold without studio globals.');
