const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const js=fs.readFileSync('src/site-analytics.js','utf8');
function start(saved='',options={}){
 const nodes=[],store=new Map([['xmas-analytics-choice-v1',saved]]);
 const element=tag=>({tag,children:[],events:{},setAttribute(k,v){this[k]=v},append(...c){this.children.push(...c)},addEventListener(k,v){this.events[k]=v}});
 const head=element('head'),body=element('body');
 const context={window:{},navigator:options.navigator||{},location:new URL(options.url||'https://animatedxmascards.com/?name=PrivateQuery#card=PrivateHash'),URL,localStorage:{getItem:k=>store.get(k),setItem:(k,v)=>store.set(k,v)},document:{createElement(t){const node=element(t);nodes.push(node);return node},querySelector:()=>null,referrer:'https://site.example/private/name?name=PrivateReferrer',head,body,cookie:''}};
 vm.runInNewContext(js,context);return {...context,nodes,store};
}
const a=start();
assert.equal(a.window.dataLayer,undefined);assert.equal(a.nodes.filter(x=>x.tag==='script').length,0);
a.window.xmasMeasure('card_start');assert.equal(a.window.dataLayer,undefined);
a.nodes.find(x=>x.textContent==='Allow analytics').events.click();
assert.equal(a.nodes.filter(x=>x.tag==='script').length,1);
a.window.xmasMeasure('card_link_copied');a.window.xmasMeasure('card_link_copied');a.window.xmasMeasure('private_message');
const serialized=JSON.stringify(a.window.dataLayer);
for(const privateData of ['PrivateQuery','PrivateHash','PrivateReferrer','private_message'])assert(!serialized.includes(privateData));
assert(serialized.includes('https://site.example/'));assert(serialized.includes('https://animatedxmascards.com/'));
assert.equal(a.window.dataLayer.filter(e=>e[0]==='event').length,2);
a.nodes.find(x=>x.textContent==='No thanks').events.click();
a.window.xmasMeasure('card_reveal_complete');
assert.equal(a.window.dataLayer.filter(e=>e[0]==='event').length,2);
assert.equal(a.window['ga-disable-G-5DWLN5C08H'],true);
assert.equal(start('yes',{navigator:{globalPrivacyControl:true}}).window.dataLayer,undefined);
assert.equal(start('yes',{url:'file:///tmp/card.html'}).window.dataLayer,undefined);
assert(!fs.readFileSync('dist/card-source.txt','utf8').includes('G-5DWLN5C08H'));
for(const file of ['dist/index.html','dist/snowfall-christmas-cards/index.html','dist/privacy/index.html'])assert(/site-analytics\.[a-f0-9]+\.js/.test(fs.readFileSync(file,'utf8')));
console.log('Site analytics OK · opt-in, withdrawal, GPC, event allowlist and sanitized URLs; no offline tracking');
