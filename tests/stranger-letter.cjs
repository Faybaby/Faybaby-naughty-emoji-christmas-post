const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root='dist/emoji-connect',html=fs.readFileSync(path.join(root,'index.html'),'utf8');
assert.equal((html.match(/data-text="mailTitle">Stranger Letter</g)||[]).length,2);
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
console.log('PASS Stranger Letter on both surfaces, four locales, consistent versioned module graph.');
