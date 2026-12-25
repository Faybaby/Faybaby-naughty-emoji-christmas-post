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
