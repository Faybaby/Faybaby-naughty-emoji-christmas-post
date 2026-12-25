const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root='dist/emoji-connect',html=fs.readFileSync(path.join(root,'index.html'),'utf8');
assert.equal((html.match(/data-text="mailTitle">Stranger Letter</g)||[]).length,1);
const entry=html.slice(html.indexOf('<button id="mail-entry"'),html.indexOf('</button>',html.indexOf('<button id="mail-entry"')));
assert(entry.includes('data-text="mailInbox"')&&entry.includes('id="entry-slot"')&&entry.includes('pine-postbox.svg'));
assert(fs.existsSync(path.join(root,'pine-postbox.svg')));
const match=html.slice(html.indexOf('<button id="find"'),html.indexOf('</button>',html.indexOf('<button id="find"')));
assert(match.includes('live-match.svg')&&match.includes('id="match-action"')&&fs.existsSync(path.join(root,'live-match.svg')));
const lobby=fs.readFileSync(path.join(root,'post.mjs'),'utf8');
assert(lobby.includes('flag.dataset.decorativeFlag=regionFlag(decorativeRegions[i])')&&lobby.includes("flag.setAttribute('aria-hidden','true')"));

assert(html.includes('id="travel-letter"')&&!html.includes('flight-mailbox'));
assert(!html.includes('Random letter'));
const first=html.match(/src="\.\/(post\.([a-f0-9]{14})\.mjs)"/);assert(first,'versioned module');
assert(html.includes('href="./post.'+first[2]+'.css"'));
const seen=new Set();
function visit(name){
 if(seen.has(name))return;seen.add(name);
 const source=fs.readFileSync(path.join(root,name),'utf8');
 for(const [,dep] of source.matchAll(/from\s+['"]\.\/([\w.-]+)['"]/g)){assert(dep.includes('.'+first[2]+'.'),'consistent release graph: '+dep);visit(dep)}
}
visit(first[1]);assert(seen.size>=10);
const label=fs.readFileSync(path.join(root,'labels.'+first[2]+'.mjs'),'utf8');
for(const title of ['Stranger Letter','陌生人信箱','見知らぬ人との文通','Carta a un desconocido'])assert(label.includes("mailTitle:'"+title+"'"));
console.log('PASS Lobby postbox and Stranger Letter view, four locales, consistent versioned module graph.');

;(async()=>{const {orbitProgress}=await import('../dist/emoji-connect/flight.mjs');
assert.equal(orbitProgress(0),0);assert.equal(orbitProgress(1400),.5);
assert.equal(orbitProgress(2800),1);assert.equal(orbitProgress(12000),1);
console.log('PASS one 2.8-second orbit, clamped while a delayed relay is pending.');})().catch(e=>{console.error(e);process.exitCode=1});

// Exercise the complete animation with a mocked relay and controlled RAF clock.
// The original mailbox, not a replacement graphic, catches the letter.
;(async()=>{
 const vm=require('node:vm'),source=fs.readFileSync('public/emoji-connect/flight.mjs','utf8')
  .replace(/^import .*\n/gm,'').replaceAll('export function','function');
 let time=0,raf,scrolls=0,slotY=920,globeStopped=false;
 const node=()=>({style:{},textContent:'',classList:new Set()});
 function element(){const n=node();const classes=n.classList;n.classList={add:(...a)=>a.forEach(x=>classes.add(x)),remove:(...a)=>a.forEach(x=>classes.delete(x)),contains:x=>classes.has(x)};n.getClientRects=()=>[{}];return n}
 const nodes=Object.fromEntries(['mail-flight','travel-letter','flight-title','mail-entry','entry-slot','entry-receipt','flight-world'].map(x=>[x,element()]));
 const dialog=nodes['mail-flight'],slot=nodes['entry-slot'],letter=nodes['travel-letter'],entry=nodes['mail-entry'];
 dialog.querySelector=()=>({getBoundingClientRect:()=>({left:40,top:100,width:320,height:320})});
 dialog.showModal=()=>{dialog.open=true};dialog.close=()=>{dialog.open=false};
 slot.getBoundingClientRect=()=>({left:270,top:slotY,width:48,height:7,bottom:slotY+7});
 slot.scrollIntoView=()=>{scrolls++;slotY=400};
 letter.offsetWidth=40;letter.offsetHeight=28;
 const ctx={document:{getElementById:k=>nodes[k]},matchMedia:()=>({matches:false}),innerWidth:390,innerHeight:780,
  performance:{now:()=>time},requestAnimationFrame:f=>{raf=f;return 1},cancelAnimationFrame:()=>{raf=null},
  flyEmoji:()=>()=>{globeStopped=true},setTimeout:()=>1,clearTimeout(){}};
 const begin=vm.runInNewContext(source+'\nbeginFlight',ctx);
 const f=begin('Sending');assert(dialog.open);assert.equal(scrolls,1);
 function advance(to){while(time<to){time=Math.min(time+16,to);const next=raf;raf=null;next?.(time)}}
 advance(2800);const atOneLap=letter.style.transform;advance(6000);
 assert.equal(letter.style.transform,atOneLap,'wait at the top rather than spin again');
 // The viewport can move before the confirmed relay response.
 slotY=920;let finished=false;const delivery=f.deliver('Sent',false).then(()=>finished=true);
 assert.equal(scrolls,2);assert(dialog.classList.contains('landing'));
 advance(7000);assert(!finished);assert(dialog.classList.contains('departing'));
 assert.equal(letter.style.clipPath,'inset(0 0 0% 0)');
 advance(7400);assert(!finished);assert.notEqual(letter.style.clipPath,'inset(0 0 0% 0)');
 advance(8200);await delivery;assert(finished);assert(entry.classList.contains('mail-arrived'));
 assert.equal(nodes['entry-receipt'].textContent,'Sent');f.close();assert(globeStopped);assert(!dialog.open);
 console.log('PASS confirmed letter leaves orbit, aligns with real slot, clips into mailbox, pauses for catch, and closes.');
})().catch(e=>{console.error(e);process.exitCode=1});
