'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm');
const data=require('../src/world/us.cjs');
const zones=require('../src/world/regions.json');
const make=require('../src/world/calendar.js');
const letters=require('../src/world/letter.js');
const {events}=require('../src/holidays/calendar.cjs');
const routes=new Map(events.map(e=>[e.id,e.path]));
const dates=make(data,zones);
const read=file=>fs.readFileSync(file,'utf8');
const script=(html,key)=>{
 const url=html.match(new RegExp('src="(/assets/'+key+'\\.\\w+\\.js)"'))?.[1];
 assert(url,key+' missing');
 return read('dist'+url)
};
const home=read('dist/index.html');
const directory=read('dist/holiday-cards/index.html');
const regionScript=script(home,'calendar-regions');
assert.equal(script(directory,'calendar-regions'),regionScript);
assert(home.includes('class="frame-country"'));
assert(directory.includes('id="calendar"'));
assert(!read('dist/sitemap.xml').includes('#day='));
const art=vm.runInNewContext(script(home,'world-cards')+';WorldCards');
const count=Object.keys(zones).length;
assert.equal(count,247);
assert.deepEqual(Object.keys(zones).sort(),Object.keys(data.calendars).sort());
const subjects=new Set();
for(const sprite of Object.values(art.artwork)){
 if(sprite.preview){
  assert(sprite.preview.endsWith('.svg')&&fs.existsSync('dist'+sprite.preview),sprite.preview);
  subjects.add(sprite.preview);continue
 }
 const {sheet,column,row}=sprite;
 assert(fs.existsSync('dist/postage/world/'+sheet+'.webp'));
 assert(column>=0&&column<3&&row>=0&&row<4);
 subjects.add([sheet,column,row].join('/'))
}
assert.equal(subjects.size,84);
const scenes=new Set();
for(const [key,{sheet,column,row}] of Object.entries(art.landscapes)){
 assert(fs.existsSync('dist/postage/world/'+sheet+'.webp'),key);
 assert(column>=0&&column<2&&row>=0&&row<3,key);
 scenes.add([sheet,column,row].join('/'))
}
assert.equal(scenes.size,48);
const {sceneSheets,calendarSheets,themes,flock}=require('../src/holidays/paper.cjs');
const files=new Set();
function checkPrint(item,native){
 const designs=art.designs(item),label=item.code||item.id;
 assert(designs.length>0,label);
 const [first]=designs;
 const row={dataset:{},style:{setProperty:(key,value)=>{row[key]=value}}};
 art.postmark(row,item);
 assert.equal(row.dataset.stamp,first.id,label);
 assert.equal(row['--stamp'],'url("'+first.preview+'")',label);
 if(native){
  assert.deepEqual(Array.from(designs,d=>d.id),calendarSheets[native].map(d=>d.id),label);
 }else{
  assert.equal(first.theme,'day.'+item.code,label);
  assert.equal(first.id,art.paper(item).id,label)
 }
 for(const d of designs){
  assert(Number.isInteger(d.id)&&d.preview.endsWith('.svg'),label);
  if(!files.has(d.preview)){
   assert(fs.existsSync('dist'+d.preview),d.preview);
   files.add(d.preview)
  }
  if(d.theme!=='spring'&&native)assert((d.theme==='flock'?flock:themes[d.theme]).ids.includes(d.id),label)
 }
}
for(const e of events)checkPrint(e,e.id);
for(const retired of ['almanac','neighborhood','civic'])assert(!fs.existsSync('public/postage/world/'+retired+'.webp'));
assert(!home.includes('moon-post.webp'),'Calendar hero should use the selected holiday');
for(const item of events)assert(Object.hasOwn(art.landscapes,art.scenery(item)),item.id);

assert.deepEqual(Object.keys(sceneSheets).sort(),Object.keys(art.artwork).sort());
assert.equal(new Set(Object.values(sceneSheets).map(d=>d.id)).size,subjects.size);
for(const sheet of Object.values(sceneSheets))assert(fs.existsSync('dist'+sheet.preview),sheet.preview);
assert(directory.includes('id="studio" data-edition="regional"'));
assert(!read('dist/sitemap.xml').includes('#gift='));
assert.equal(subjects.size,Object.keys(art.artwork).length);
assert.equal(dates.detect('Asia/Shanghai',['en-US']),'CN');
assert.equal(dates.detect('Europe/London',['en-US']),'GB');
assert.equal(dates.detect('America/Toronto',['zh-CN']),'CA');
assert.equal(dates.detect('Asia/Calcutta',['en-US']),'IN');
assert.equal(dates.detect('Europe/Kiev',[]),'UA');
assert.equal(dates.detect('UTC',['fr-CA']),'CA');
assert.equal(dates.detect('UTC',['ja']),'JP');
assert.equal(dates.detect('UTC',[]),'US');
assert.equal(dates.available('__proto__'),false);
assert.equal(dates.available(['US']),false);
assert.equal(dates.pickZone('US','America/Los_Angeles'),'America/Los_Angeles');
assert.equal(dates.pickZone('US','America/Los_Angeles','America/New_York'),'America/New_York');
assert.equal(dates.pickZone('CN','Europe/Berlin','Europe/Berlin'),'Asia/Shanghai');
const instant=new Date('2027-07-01T04:30:00Z');
assert.equal(dates.localTime(instant,'America/Toronto').day,1);
assert.equal(dates.localTime(instant,'America/Los_Angeles').day,30);
assert.equal(dates.localTime(new Date('2027-01-01T18:14:59.900Z'),'Asia/Kathmandu').untilMidnight,100);
const at=(c,iso,year=2027)=>dates.calendar(c,{year,date:Date.UTC(year,Number(iso.slice(0,2))-1,Number(iso.slice(2)))/86400000});
const checks={
 CN:{'0205':'chinese-new-years-eve','0206':'spring-festival','0208':'spring-festival','0220':'lantern-festival',
  '0609':'dragon-boat-festival','0808':'qixi-festival','0915':'mid-autumn-festival','1001':'national-day'},
 CA:{'0701':'canada-day','1011':'canadian-thanksgiving'},
 US:{'0704':'fourth-of-july','1125':'thanksgiving'},
 JP:{'0505':'childrens-day','0707':'tanabata'},
 MX:{'0510':'mothers-day','0916':'independence-day','1102':'dia-de-los-muertos'},
 IE:{'0317':'saint-patricks-day'},GB:{'0307':'mothers-day','1105':'bonfire-night'},
 IN:{'0815':'independence-day','1029':'diwali'},BR:{'0209':'carnival'},
 FR:{'0530':'mothers-day','0714':'bastille-day'},AU:{'0905':'fathers-day'},
 EG:{'0503':'sham-el-nessim'},AZ:{'0320':'novruz'},KR:{'0915':'chuseok'}
};
for(const [c,checksHere] of Object.entries(checks))for(const [iso,id] of Object.entries(checksHere)){
 const {current}=at(c,iso);
 assert.equal(current.id,id,c+' '+iso)
}
assert.equal(at('CN','0126',2028).current.id,'spring-festival');
assert.equal(at('CN','0126',2028).current.native,null);
assert.equal(at('US','0126',2028).current.id,'lunar');
assert.equal(at('US','0126',2028).current.native,null);
assert.equal(at('US','0514',2028).current.id,'mothers-day');
assert.equal(at('US','0229',2028).current.id,'mardi-gras');
assert.equal(at('US','1226',2030).current.id,'ramadan');
assert(at('US','0102',2031).active.some(e=>e.id==='ramadan'));
assert.equal(at('CA','1231').current.id,'new-years-eve');
assert(at('TW','0808').active.some(item=>item.id==='fathers-day'));
assert(at('TW','0808').active.some(item=>item.id==='qixi-festival'));
assert.equal(new Set(['ramadan','eid-al-fitr','eid-al-adha'].map(id=>art.scene({country:'SA',id}))).size,3);
assert.equal(art.scene(at('JP','0505').current),'koi');
assert.equal(art.scene(at('CN','0609').current),'dragon');
for(const [country,iso,artKey,backdrop] of [
 ['CN','0115','laba','courtyard'],['CN','0205','reunion','palace'],
 ['CN','0220','lanterns','riverlights'],['CN','0609','dragon','regatta'],
 ['CN','0915','cakes','harvestMoon'],['IN','1029','diya','lamps'],
 ['JP','0505','koi','sakura'],['MX','1102','calavera','marigolds']
]){
 const day=at(country,iso).current;
 assert.equal(art.scene(day),artKey,day.code);
 assert.equal(art.scenery(day),backdrop,day.code)
}
assert.equal(art.paper(at('CN','0115').current).preview,'/spring-paper/folds/porridge.svg');
assert.equal(art.originalScene(at('CN','0115').current),'lanterns');
assert.equal(art.originalPaper(at('CN','0115').current).id,3);
assert.equal(art.scene(at('MX','1101').current),'calavera');
assert(!dates.entries('CN',data.last+1).some(item=>item.id==='spring-festival'));
assert.equal(dates.resolve('CN.2027.0229.dragon-boat-festival'),null);
assert.equal(dates.resolve('ZZ.2027.0101.new-years-day'),null);
assert.equal(dates.resolve('CN.2027.0101.<script>'),null);

let total=0;
for(const [code,z] of Object.entries(zones)){
 assert(z.some(dates.validZone),code+' needs a supported time zone');
 for(let year=data.first;year<=data.last;year++){
  const entries=dates.entries(code,year);
  assert(entries.length>=4,code+' '+year);
  assert.equal(new Set(entries.map(e=>e.code)).size,entries.length);
  assert(entries.every((e,i)=>!i||e.start>=entries[i-1].start));
  for(const e of entries){
   total++;
   const stamp=new Date(e.start*86400000);
   assert.equal(stamp.getUTCMonth()+1,e.m,e.code);
   assert.equal(stamp.getUTCDate(),e.d,e.code);
   assert(e.end>=e.start&&e.end-e.start<=31,e.code);
   assert.equal(dates.resolve(e.code)?.code,e.code);
   assert(e.name.length===2&&e.name.every(v=>v.trim()&&v!=='-'),e.code);
   assert(art.wish(e).every(note=>note.trim()&&note.length<=450),e.code);
   assert(Object.hasOwn(art.artwork,art.scene(e)),e.code);
   assert(Object.hasOwn(art.landscapes,art.scenery(e)),e.code);
   assert(art.originalPaper(e),e.code+' retains its old paper');
   assert.equal(art.paper(e).id,sceneSheets[art.scene(e)].id,e.code);
   checkPrint(e,e.native);
   if(e.native)assert(routes.has(e.native),e.code);
   else assert.equal(e.path,'/holiday-cards/#day='+e.code)
  }
  const last=at(code,'1231',year);
  assert(last.current&&last.current.end>=last.date,code+' must span New Year')
 }
}
const payload=[1,'CN.2027.0609.dragon-boat-festival','dragon','zh','Aya','端午安康 🐲\n<a>私信</a>', 'Éloïse'];
const token=letters.encode(payload);
assert(!/[+/=#]/.test(token));
const decode=v=>letters.decode(v,dates.resolve,art.artwork);
const message=decode(token);
assert.equal(message.msg,payload[5]);assert.equal(message.language,'zh');assert.equal(message.key,'dragon');
assert.equal(message.item.id,'dragon-boat-festival');
assert.equal(message.printed,true);
const paperLetter=decode(letters.encode([2,...payload.slice(1)]));
assert.equal(paperLetter.printed,false);
assert.equal(paperLetter.msg,payload[5]);
assert.throws(()=>letters.encode([...payload.slice(0,5),'   ','']));
assert.throws(()=>letters.encode([...payload.slice(0,5),'x'.repeat(451),'']));
assert.equal(decode(letters.encode([1,payload[1],'imaginary',...payload.slice(3)])),null);
assert.equal(decode(letters.encode([1,'CN.2027.0101.impossible',...payload.slice(2)])),null);
assert.equal(decode('not+a+link'),null);
console.log('PASS',count,'local calendars,',total,'dated occasions,',files.size,'paper fronts, cross-year selection and recipient links.');

// Simulate the deployed country lookup, including a response arriving after
// a manual selection. No real requests, storage, browser, or system date.
const origin='https://animatedxmascards.com/';
function simulate(url=origin,stored={},session={}){
 const calls=[],pending=[],timers=new Map(),win=new EventTarget(),doc=new EventTarget();
 const storage=value=>({
  getItem:k=>value[k]??null,setItem:(k,v)=>value[k]=v,removeItem:k=>delete value[k]
 });
 let ms=Date.parse('2027-02-05T15:59:59Z'),id=0;
 class TestDate extends Date{
  constructor(...args){super(...(args.length?args:[ms]))}
  static now(){return ms}
 }
 class Detail extends Event{constructor(type,init){super(type);this.detail=init.detail}}
 const app=vm.runInNewContext(regionScript+';HolidayRegions',{
  window:Object.assign(win,{AbortController}),
  document:Object.assign(doc,{documentElement:{lang:'en',dataset:{}}}),
  location:new URL(url),navigator:{language:'en-US',languages:[],onLine:true},
  Intl:{Locale:Intl.Locale,DisplayNames:Intl.DisplayNames,DateTimeFormat:function(locale,opts){
   return new Intl.DateTimeFormat(locale,{timeZone:'Asia/Shanghai',...opts})
  }},
  Date:TestDate,Event,CustomEvent:Detail,AbortController,
  localStorage:storage(stored),sessionStorage:storage(session),
  setTimeout:(callback,delay)=>{timers.set(++id,{callback,delay});return id},
  clearTimeout:key=>timers.delete(key),
  fetch:(url,init)=>{calls.push({url,init});return new Promise(resolve=>pending.push(resolve))}
 });
 return {app,calls,stored,session,win,
  async reply(country){pending.shift()({ok:true,json:async()=>({country})});await new Promise(r=>setImmediate(r))},
  advance(){
   const [id,alarm]=[...timers.entries()].sort((a,b)=>a[1].delay-b[1].delay)[0];
   assert(alarm.delay>0&&alarm.delay<1100);ms+=alarm.delay;timers.delete(id);alarm.callback()
  }
 }
}
async function lifecycle(){
 const key='ax-holiday-calendar-v1';
 const local=simulate('https://example.org/');
 assert.equal(local.calls.length,0);
 assert.equal(local.app.view.country,'CN');
 assert.equal(local.app.view.events.current.id,'chinese-new-years-eve');
 local.advance();
 assert.equal(local.app.view.events.current.id,'spring-festival');
 const remote=simulate();
 assert.equal(remote.calls.length,1);
 const {url,init}=remote.calls[0];
 assert(url.endsWith('/api/emoji/country'));
 assert.equal(init.body,'{}');
 assert.equal(init.credentials,'omit');
 assert.equal(init.referrerPolicy,'no-referrer');
 await remote.reply('CA');
 assert.equal(remote.app.view.country,'CA');
 assert.equal(remote.app.view.zone,'America/Toronto');
 const canadian=simulate(origin+'holiday-cards/#day=CA.2027.0701.canada-day',{},remote.session);
 assert.equal(canadian.app.view.country,'CA');
 assert.equal(canadian.calls.length,0);
 assert.equal(remote.app.view.manual,false);
 remote.app.set('US','America/Los_Angeles');
 assert.equal(remote.app.view.zone,'America/Los_Angeles');
 assert.equal(remote.app.view.manual,true);
 const reload=simulate(origin,remote.stored);
 assert.equal(reload.app.view.country,'US');
 assert.equal(reload.app.view.zone,'America/Los_Angeles');
 assert.equal(reload.calls.length,0);
 remote.app.set(null);
 assert.equal(remote.app.view.country,'CA');
 assert.equal(remote.app.view.manual,false);
 assert(!remote.stored[key]);
 const late=simulate();
 late.app.set('JP');
 await late.reply('US');
 assert.equal(late.app.view.country,'JP');
 assert(late.calls[0].init.signal.aborted);
 const bad=simulate(origin,{[key]:'!'});
 await bad.reply('XX');
 assert.equal(bad.app.view.country,'CN');
 bad.win.dispatchEvent(new Event('focus'));
 assert.equal(bad.calls.length,1);
 for(const prefix of ['letter','card','gift','wish','choice','day','window','place']){
  assert.equal(simulate(origin+'#'+prefix+'=private').calls.length,0)
 }
 console.log('PASS browser clock, late country hint, remembered choices, auto reset and private link isolation.');
}
lifecycle().catch(error=>{console.error(error);process.exitCode=1});
