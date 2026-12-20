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

// Exercise both sides of the threshold, consent, QA links, and switching.
function hero(draw, {saved='yes',arm='',url='https://animatedxmascards.com/'}={}) {
 const ctx=start(saved,{url});
 const root={dataset:{},toggleAttribute:(k,v)=>{root.boxes=v},classList:{contains:()=>false},
  querySelector:()=>({getBoundingClientRect:()=>({height:46,top:80,bottom:126})})};
 if(arm)ctx.store.set('xmas-hero-v1',arm);
 const listeners={};
 ctx.window.addEventListener=(key,fn)=>{listeners[key]=fn};
 ctx.window.dispatchEvent=event=>listeners[event.type]?.();
 ctx.document.getElementById=()=>root;
 ctx.document.addEventListener=()=>{};
 Object.assign(ctx,{screenHero:root,innerHeight:800,URLSearchParams,Math:{random:()=>draw},
  IntersectionObserver:class{constructor(fn){this.observe=fn}}});
 vm.runInNewContext(readHero('split')+'\n'+readHero('metrics')+'\nthis.act=measureHero',ctx);
 return {...ctx,root,events:()=>Array.from(ctx.window.dataLayer||[]).filter(e=>e[0]==='event').map(e=>e[1])};
}
function readHero(file){return fs.readFileSync('src/hero-'+file+'.js','utf8')}
const boxes=hero(.4999);
assert(boxes.root.boxes);
boxes.act('set');boxes.act('pick');boxes.act('edit');
assert.deepEqual(boxes.events(),['page_view','hero_box_view','hero_box_click','hero_box_set','hero_box_edit']);
assert.equal(boxes.store.get('xmas-hero-v1'),'box');
const single=hero(.5);
assert(!single.root.boxes);
single.act('single');single.act('single');
assert.deepEqual(single.events(),['page_view','hero_single_view','hero_single_click']);
const changed=hero(.8,{arm:'box'});
changed.act('switch');changed.act('single');changed.act('switch');changed.act('pick');
assert.deepEqual(changed.events(),['page_view','hero_box_view','hero_box_switch']);
for(const path of ['/?hero=single','/?preset=crush','/c/','#card=abc','/share/rabbit/']){
 const test=hero(.1,{url:new URL(path,'https://animatedxmascards.com/').href});
 test.act('single');test.act('pick');test.act('box_load_failed');test.act('box_2d_fallback');test.act('fallback');assert.deepEqual(test.events(),['page_view']);
}
const denied=hero(.3,{saved:'no'});
denied.act('pick');denied.act('box_load_failed');denied.act('fallback');denied.act('box_2d_fallback');assert.deepEqual(denied.events(),[]);assert(!denied.store.has('xmas-hero-v1'));
const failed=hero(.1);
failed.act('box_load_failed');failed.act('fallback');failed.act('single');failed.act('edit');
assert.deepEqual(failed.events(),['page_view','hero_box_view','hero_box_load_failed']);
const degraded=hero(.1);
degraded.act('box_2d_fallback');degraded.act('box_2d_fallback');degraded.act('pick');
assert.deepEqual(degraded.events(),['page_view','hero_box_view','hero_box_2d_fallback','hero_box_click','hero_box_pick']);
const manualFailure=hero(.9);
manualFailure.act('switch');manualFailure.act('box_load_failed');
assert.deepEqual(manualFailure.events(),['page_view','hero_single_view','hero_single_switch','hero_box_load_failed']);
console.log('Hero split OK: 50/50 threshold, sticky arm, consent, attribution and QA exclusions.');
