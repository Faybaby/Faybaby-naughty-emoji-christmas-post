'use strict';
const a=require('node:assert/strict');
const fs=require('node:fs');
const read=f=>fs.readFileSync(f,'utf8');
const atlas=require('../src/landmarks/catalog.cjs');
const {byKey,landmarks,sheep,flock,calendarSheets}=require('../src/holidays/paper.cjs');
const {svg}=require('../src/holidays/folds/tools.cjs');
const {path:winPath}=require('../src/window/view.cjs');
const site='https://animatedxmascards.com';
const map=read('dist/sitemap.xml');
const index=read('dist/index.html');
const cityNames={};
function page(path){
 const html=read('dist'+path+'index.html'),url=site+path;
 a.equal((html.match(/<h1\b/g)||[]).length,1);
 a(html.includes('<link rel="canonical" href="'+url+'">'));
 a(html.includes('property="og:url" content="'+url+'"'));
 a.equal(map.split('<loc>'+url+'</loc>').length,2);
 a(index.includes('href="'+path+'"'),path+' reachable at home');
 const data=JSON.parse(html.match(/<script type="application\/ld\+json">([^<]+)<\/script>/)[1])['@graph'];
 const activity=data.find(node=>node['@id']===url+'#activity');
 a(activity.isAccessibleForFree&&activity.offers.price==='0');
 a.equal(data.find(x=>x['@type']==='WebPage').mainEntity['@id'],activity['@id']);
 a(activity.image.startsWith(site+'/')&&fs.existsSync('dist'+new URL(activity.image).pathname));
 return html
}
const book=page(atlas.path),win=page(winPath);
a(win.includes('Year of the Fire Goat')&&win.includes('February 6 in 2027'));
a(book.includes('href="'+winPath+'#place=tiantan"')&&win.includes('href="'+atlas.path+'"'));
a(book.includes('download href="/postage/landmark-patterns-a4.pdf"'));
a(win.includes('href="/postage/goat-patterns-a4.pdf" download'));
a(read('dist/postage/goat-patterns-a4.pdf').startsWith('%PDF-'));
a(read('dist/postage/landmark-patterns-a4.pdf').startsWith('%PDF-'));
a.equal(atlas.list.length,42);
a.equal(new Set(atlas.list.map(x=>x[2])).size,24);
a.equal(new Set(atlas.list.map(x=>x[0])).size,atlas.list.length);
a.equal(new Set(landmarks.ids).size,atlas.list.length);
a.equal((book.match(/class="place"/g)||[]).length,atlas.list.length);
const shapes=new Set();
for(const [k,region,cc,en,zh,slot] of atlas.list){
 const m=byKey[k];
 a(landmarks.ids.includes(m.id),k+' active in travel collection');
 a(atlas.regions[region]&&slot>=0&&slot<12&&en&&zh&&cc,k);
 a.equal(m.n,2,k+' should be a single fold');
 a.equal(landmarks.views[m.id][0],slot);
 cityNames[m.id]=[m.en,m.zh,k];
 const print=read('dist'+m.preview);
 a.equal(print,svg(m));
 a(!shapes.has(print),k+' must have its own die');shapes.add(print);
 a(book.includes('href="'+m.preview+'" download="PaperBloom-'+k+'.svg"'),k);
 let count=1;
 const verify=d=>{
  a.equal((d.match(/M/g)||[]).length,1,k+' lift before each opening');
  a(d.startsWith('M300 ')||d.endsWith('Z'),k+' an interior cut must close')
 };
 verify(m.outline);
 for(const step of m.cuts){
  a(step.name&&step.en);
  for(const cut of [step.d,...step.lace.split(/(?=M)/)].filter(Boolean)){
   verify(cut.trim());count++
  }
 }
 a(book.includes('data-key="'+k+'" data-id="'+m.id+'" data-strokes="'+count+'"'),k)
}
// A share stores relative positions and cuts. It can never select a retired
// portrait, inject a path, or read a URL supplied by the sender.
const model=require('../src/window/model.js')(sheep,cityNames);
const {first,pack,unpack,fit,freehand,strokes}=model;
const scene=first();
a.equal(scene.ice,true);a.equal(scene.items[0].id,byKey.ramRuyi.id);
a.equal(sheep.length,12);
a.equal(new Set(sheep.map(m=>m.preview)).size,12);
a.equal(win.match(/id="win-poster"[^>]*src="([^"]+)"/)[1],byKey.ramRuyi.preview);
a.equal(win.match(/data-motif="(\d+)"/)[1],String(byKey.ramRuyi.id));
a.equal(calendarSheets.lunar[0].id,scene.items[0].id);
a.equal(flock.ids[0],scene.items[0].id);
a.deepEqual([0,1,2].map(level=>sheep.filter(m=>m.tier===level).length),[4,4,4]);
for(const {id,key,strokes,tier,preview} of sheep){
 a(read('dist'+preview).includes('<svg'));
 if(id===10)continue;
 const m=byKey[key];
 a.equal(m.n,2);
 a.equal(strokes,m.cuts.flatMap(g=>(g.d+g.lace).match(/M/g)).length+1);
 a.equal(tier,strokes<14?0:strokes<30?1:2);
 a.equal(svg(m),read('dist'+preview))
}
a.equal((win.match(/data-motif="\d+"/g)||[]).length,14);
const check=value=>{
 const token=pack(value);
 a(token.length<model.limit&&/^[a-z0-9_-]+$/i.test(token));
 a.equal(pack(unpack(token)),token)
};
for(const id of [...Array.from({length:14},(_,i)=>i),...landmarks.ids,...flock.ids]){
 for(let angle=0;angle<360;angle+=15){
  const sheet=fit({id,angle,size:550,c:7,x:-20,y:1400});
  const extent=sheet.size/2*(Math.abs(Math.cos(angle*Math.PI/180))+Math.abs(Math.sin(angle*Math.PI/180)));
  a(sheet.x-extent>=33.99&&sheet.y+extent<=896.01);
  check({sky:1,ice:false,items:[sheet]})
 }
}
const stroke=freehand({s:1,n:4,p:[[[300,210],[300,260],[337,250],[300,210]]]});
a.equal(freehand(strokes(stroke)),stroke);
check({sky:1,ice:true,items:[{...scene.items[0],id:-1,custom:stroke},...scene.items]});
check({...scene,items:Array(model.cap).fill(scene.items[0])});
const fake=x=>Buffer.from(JSON.stringify(x)).toString('base64url');
for(const t of ['',null,'#window=bad','/'.repeat(8),'A'.repeat(model.limit+1),fake({}),fake([1,1,2,[]]),
 pack({...scene,items:Array(model.cap+1).fill(scene.items[0])})])a.throws(()=>unpack(t));
for(const bad of [{id:-2},{id:-1,custom:'abc'},{id:20},{id:2000},{angle:-15},{size:80},{c:8},
 {angle:33},{size:555},{y:500.5},{x:1001},{custom:'M1 1Z'}]){
 a.throws(()=>unpack(pack({...scene,items:[{...scene.items[0],...bad}]})))
}
for(const bad of [{n:1},{s:2},{p:[[[601,3]]]},{p:Array(33).fill([[1,2]])},{p:[]}]){
 a.throws(()=>freehand({n:4,s:1,p:[[[300,320]]],...bad}))
}
console.log('PASS 42 single-fold landmarks, SVGs, 25 window motifs (12 goats), city handoffs, DIY cuts, bounds and share validation.');
