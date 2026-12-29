const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const dist='dist/';
const read=f=>fs.readFileSync(f,'utf8');
const main=require('./hosted.cjs')(dist+'christmas-cards/index.html');
const raw=read(dist+'card-source.txt');
assert.equal((main.match(/<div class="ax-head">/g)||[]).length,4);
assert(!main.includes('<header class="ax-head">'));
assert(main.includes('id="features-title">The Playbook</h2>'));
assert(!raw.includes('function animateQuestion('));
assert(raw.includes('const authoredMeanings='));
for(const src of [main,raw]){
 let i=0;
 for(const m of src.matchAll(/<script(\s.*?)?>([\s\S]*?)<\/script>/g)){
  if(m[1]?.includes('application/ld+json')){ const data=JSON.parse(m[2]); assert(data['@graph'].some(item=>item['@type']==='WebApplication')); assert.equal(data['@graph'].find(item=>item['@type']==='FAQPage').mainEntity.length,7); continue; }
  new vm.Script(m[2]);i++;
 }
 assert(i>1);
 const stampData=[...src.matchAll(/#bookTools #swapPrint \[data-stamp="(\d+)"\] \{[^}]*?url\("([^"]+)"\)/g)].map(v=>v[2]);
 assert.equal(stampData.length,18);assert.equal(new Set(stampData).size,18);
 const frames=new Map();let clock=0,no=0;
 function step(){
  clock+=20;
  const a=[...frames.values()];frames.clear();
  a.forEach(f=>f(clock))
 }
 const holders={};
 function element(id){
  if(!holders[id])holders[id]={hidden:id==='jacket',isConnected:true,complete:true,style:{setProperty(key,value){this[key]=value}},focus(){},contains(){return false},classList:{toggle(){},add(){},remove(){},contains(){return false}},querySelector:element};
  return holders[id];
 }
 const artSlot=element('.bound');
 artSlot.append=img=>{assert(!artSlot.image);artSlot.image=img};
 const document={createElement(tag){assert.equal(tag,'img');return {complete:true,remove(){assert.equal(artSlot.image,this);delete artSlot.image}}},activeElement:element('focus'),querySelector:element,querySelectorAll:()=>Array.from(src.matchAll(/<img class="mini"/g),()=>({getAttribute(){return null},setAttribute(){}})),addEventListener(){},removeEventListener(){},getElementById:element};
 let openedWithSound=0;
 const ctx=vm.createContext({paintArtworkColor(){},xmasSfx:{play(kind,event){assert.equal(kind,"envelope");assert(event.isTrusted);openedWithSound++}},document,window:{addEventListener(){}},state:{role:'bestie'},design:10,ROLE_KEYS:['bestie'],isUnboxing:false,unboxOverlay:element('overlay'),Image:class {},performance:{now:()=>clock},
 requestAnimationFrame:f=>{frames.set(++no,f);return no},cancelAnimationFrame:j=>frames.delete(j)});
 vm.runInContext(src.slice(src.indexOf('const specialRecipients='),src.indexOf('for(const [key,[icon,name,toLabel'))+src.slice(src.indexOf('const coverNames='),src.indexOf('const stampTitles='))+src.slice(src.indexOf('function coverHue('),src.indexOf('function openScene('))+';this.present=showCover;this.urls=covers;',ctx);
 for(let i=0;i<ctx.urls.length;i++){
   ctx.state.coverIndex=i;let calls=0;
   ctx.present(()=>calls++);
   assert(!element('jacket').hidden&&ctx.isUnboxing);
   assert.equal(artSlot.image?.src,ctx.urls[i]);
   const foldStyle=element('outside').style;
   const foldURL=ctx.urls[i];
   assert.equal(foldStyle.backgroundImage,'url("'+foldURL+'")');
   assert.equal(foldStyle['--fold-cover-art'],undefined,'only one copy of the cover is painted');
   const print=require('../src/covers.json')[i];
   assert.equal(foldStyle['--fold-focus'],(print.foldFocus??50)+'%');
   if(print.image===48)assert.equal(foldStyle['--fold-focus'],'54%','frame the Snow Day kitten and scarf in the folded crop');
   assert.equal(new URL(foldURL,'https://example.org/assets/card.css').href,new URL(ctx.urls[i],'https://example.org/').href);
   if(src===main)assert(fs.existsSync(dist+ctx.urls[i]));
   for(let f=0;f<34;f++)step();
   document.hidden=true;
   for(let f=0;f<160;f++)step();
   assert.equal(calls,0);document.hidden=false;
   if(i%2===0)element('button').onclick({isTrusted:true});
   for(let f=0;f<200;f++)step();
   assert.equal(calls,1);
   assert(element('jacket').hidden&&!ctx.isUnboxing&&!element('main').inert);
   assert(!artSlot.image,'remove the cover image when the reveal ends');
 }
 assert.equal(openedWithSound,Math.ceil(ctx.urls.length/2));
 // Test a solid cover after a printed one. An unloaded illustration must never stall this opening.
 ctx.state.classic=true;let calls=0;
 ctx.present(()=>calls++);
 assert.equal(artSlot.image,undefined);
 assert.equal(element('outside').style.backgroundImage,'none');
 assert.equal(element('outside').style['--fold-cover-art'],undefined);
 for(let f=0;f<125;f++)step();
 assert.equal(calls,1);
 assert(element('jacket').hidden&&!ctx.isUnboxing&&!element('main').inert);
   assert(!artSlot.image,'remove the cover image when the reveal ends');
 ctx.state.classic=false;ctx.state.coverIndex=3;ctx.syncFoldFace();
 assert(element('outside').style.backgroundImage.includes(ctx.urls[3]));
 // The exact chosen back stays mounted until the reveal finishes or is skipped.
 let faceDown=null,turnCount=0,finished=0;
 const classes=new Set();
 element('jacket').classList={add:k=>classes.add(k),remove:(...keys)=>keys.forEach(k=>classes.delete(k)),toggle(){}};
 element('button').prepend=back=>{faceDown=back};
 const back={setAttribute(){},remove(){faceDown=null}};
 ctx.xmasSfx.cue=cue=>{assert.equal(cue,'turn');turnCount++};
 ctx.christmasMusic={open(event){assert(event.isTrusted)}};
 ctx.present(()=>finished++,true,back);
 assert.equal(faceDown,back);assert(classes.has('tarot'));
 artSlot.image.complete=false;
 document.hidden=true;step();assert(!classes.has('turning'));
 document.hidden=false;step();assert(!classes.has('turning'),'wait for the print to load');
 artSlot.image.complete=true;step();assert(classes.has('turning'));
 for(let f=0;f<40;f++)step();
 assert.equal(turnCount,1);assert.equal(finished,0);
 element('button').onclick({isTrusted:true});
 assert.equal(faceDown,null);assert.equal(classes.size,0);
 assert.equal(finished,1);assert.equal(frames.size,0);
}
console.log('PASS website + offline script checks, 18 stamp assets, 70 art reveals in each format, manual and timed opening, hidden tab pause, solid covers and offline downloads.');

// Box artwork is pinned to the selected print, not a second blind draw.
{
 const entry=fs.readFileSync('src/box-entry.js','utf8');
 const covers=require('../src/covers.json');
 const ids=[];
 const context={
  state:{classic:true,postmark:1},snapshot:{},ROLES:{bestie:{key:'bestie'}},
  refreshPhoto(){},nextPostmark:()=>2,setPostmark(){},drawOpening:()=>'sleigh',
  setCoverIndex:i=>ids.push(i),pairedIllustration:i=>covers[i].id,
  noteForScene:deck=>({deck}),applyTemplate:(_,note)=>assert.equal(note.deck,covers[ids.at(-1)].id),
  showScreen:name=>assert.equal(name,'result'),beginCard(){}
 };
 vm.runInNewContext(entry.slice(entry.indexOf('function writeFromBox'),entry.indexOf('const slot =')),context);
 const sets=require('../src/box-series.json');
 assert.equal(sets.find(s=>s.name==='Little Cow').hero,114);
 for(const image of sets.flatMap(s=>s.prints)){
  const index=covers.findIndex(p=>p.image===image);
  assert(index>=0);context.writeFromBox(index);
  assert.equal(ids.at(-1),index);assert.equal(context.state.classic,false);
  assert.equal(context.state.opening,'sleigh');
  assert(context.snapshot.fromCollection&&context.snapshot.fromHero);
 }
 const niu=sets.filter(s=>s.name==='Little Cow');
 assert.equal(niu.length,2);
 assert.equal(new Set(niu.map(s=>s.hero)).size,2);
 for(const set of niu) assert.equal(set.prints.length,6);
 assert.deepEqual(new Set(niu.flatMap(s=>s.prints)),new Set(covers.filter(p=>p.name.startsWith('Little Cow ·')).map(p=>p.image)));
 assert.equal(new Set(ids).size,covers.length);
}
{
 const source=read('src/holiday-box.js');
 const deal=vm.runInNewContext(source.slice(source.indexOf('function deal('),source.indexOf('function seal('))+';deal');
 for(const {prints,hero} of require('../src/box-series.json')){
  for(let i=0;i<100;i++){
   const draw=deal(prints,hero);
   assert(draw.includes(hero));
   assert.equal(draw.length,6);
   assert.equal(new Set(draw).size,draw.length);
   assert(draw.every(image=>prints.includes(image)));
  }
 }
 const ids=[0,1,2,3,4,5],orders=new Set();
 for(let repeat=0;repeat<60;repeat++){
  const order=deal(ids,0);
  orders.add(order.join());
  assert.deepEqual(order.slice().sort(),ids);
 }
 assert(orders.size>1);
 assert.deepEqual(ids,[0,1,2,3,4,5]);
 const scene=read('src/box-scene.js');
 assert(!scene.slice(0,scene.indexOf('let card =')).includes('drawImage(img'));
}
