import assert from 'node:assert/strict';
import fs from 'node:fs';
import {allCards,cards,viewerCards,selectableCards} from '../public/emoji-connect/catalog.mjs';
import {postCardModel,printedCard} from '../public/emoji-connect/printed-card.mjs';
const coverIds=JSON.parse(fs.readFileSync('./src/covers.json','utf8')).map(x=>x.image);
assert.deepEqual(viewerCards,coverIds);
assert.equal(viewerCards.length,70);assert.deepEqual(selectableCards,coverIds.filter(id=>![66,67,68,69,108,109,110,111,112,113,114,115,116,117,118,119,120,121,122,123].includes(id)));assert.equal(allCards.length,150);
assert(cards.every(x=>viewerCards.includes(x)));
const assetDir='dist/art/';
for(const id of allCards){
 const result=postCardModel({value:id,em:['🎄','🧦','🚀','hello']},'en');
 assert.deepEqual(result.icons,['🎄','🧦','🚀']);
 assert.equal(result.kind,viewerCards.includes(id)?'interactive':'print');
 assert(fs.existsSync(assetDir+String(id).padStart(2,'0')+'.webp'));
 assert(result.src.endsWith('/'+String(id).padStart(2,'0')+'.webp'));
}
class N{
 constructor(tag){this.tag=tag;this.children=[];this.events={};this.style={};this.hidden=false}
 append(...nodes){this.children.push(...nodes)}
 addEventListener(k,fn){this.events[k]=fn}
}
const doc={createElement:t=>new N(t)},walk=n=>[n,...n.children.flatMap(walk)];
for(const id of [2,63,149]){
 const model=postCardModel({value:id,em:['💌','🦌'],stamp:9,wish:['🎅','✨','hello']},'zh');
 const fallback=printedCard(model,doc),nodes=walk(fallback),img=nodes.find(n=>n.className==='post-print-art'),missing=nodes.find(n=>n.className==='post-print-missing');
 assert.equal(model.kind,'print');assert.equal(img.src,'/art/'+String(id).padStart(2,'0')+'.webp');
 assert.equal(nodes.find(n=>n.className==='post-print-emoji').textContent,'💌 🦌');
 assert.equal(nodes.find(n=>n.className==='post-print-stamp').src,'/art/26.webp');
 assert.equal(nodes.find(n=>n.className==='post-print-wish').textContent,'🎅 ✨');
 assert(missing.hidden);img.events.error();assert(img.hidden);assert(!missing.hidden);
}
const invalid=printedCard(postCardModel({value:'../../bad',em:['🎄'],stamp:18},'es'),doc);
assert.deepEqual(walk(invalid).filter(n=>n.tag==='img').map(n=>[n.className,n.src]),[['post-print-stamp','/art/17.webp']]);
assert(!walk(invalid).find(n=>n.className==='post-print-missing').hidden);
const mailbox=fs.readFileSync('./public/emoji-connect/mailbox.mjs','utf8');assert(mailbox.includes('...cards,...selectableCards'));assert(mailbox.includes("im.loading='lazy'"));
const post=fs.readFileSync('./public/emoji-connect/post.mjs','utf8');assert(post.includes('frame.after(printedCard(model))'));assert(post.includes('mail.replyFromViewer()'));
console.log('PASS: exact 70 mapped interactive IDs, 150 existing art assets, 80 fallback originals; sample 02/63/149 preserve emoji and provide explicit missing-image state; no invalid art URL; reply handler retained.');
