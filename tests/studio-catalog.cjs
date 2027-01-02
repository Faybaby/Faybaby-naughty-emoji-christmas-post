'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const covers=require('../src/covers.json');
const {hero,selection,galleries,archived,recipients,occasions,printChoices}=require('../src/print-catalog.cjs');
const {available}=require('../src/holidays/covers.cjs');
const topics=require('../src/occasion-pages.cjs');
const home=fs.readFileSync('dist/index.html','utf8');
const maker=require('./hosted.cjs')('dist/christmas-cards/index.html');
const jackets=JSON.parse(maker.match(/const galleryPrints=(\{[^\n]+\});/)[1]);
const cards=hero.concat(selection,archived);
const {sheep:[leadRam]}=require('../src/holidays/paper.cjs');
assert.equal(galleries.drawn.length,57);
assert.equal(galleries.paper.length,15);
assert.equal(galleries.paper[0].id,'fold-'+leadRam.id);
assert.equal(galleries.paper[0].src,leadRam.preview);
assert.deepEqual(new Set([...galleries.drawn,...galleries.paper]),new Set([...hero,...selection]));
for(const [medium,items] of Object.entries(galleries)){
 const panel=home.split('id="prints-'+medium+'"')[1].split(medium==='drawn'?'<noscript>':'<template')[0];
 const groups=[...panel.matchAll(/<section class="holiday-set" data-occasion="([^"]+)"[^>]*>([\s\S]*?)<\/section>/g)];
 const keys=[...new Set(items.map(card=>card.occasion))];
 assert.deepEqual(groups.map(([,key])=>key),keys,'One collection per actual holiday or purpose');
 assert(!keys.includes('holidays'));
 for(const [,key,html] of groups){
  const expected=items.filter(c=>c.occasion===key);
  assert.deepEqual([...html.matchAll(/data-print="([^"]+)"/g)].map(m=>m[1]),expected.map(c=>c.id));
  assert(html.includes('id="cards-'+medium+'-'+key+'"'));
  assert(html.includes('id="label-'+medium+'-'+key+'"'));
  if(medium==='drawn')assert(home.includes('<option value="'+key+'" data-cn="'+occasions[key][1]+'">'));
 }
 assert.deepEqual([...panel.matchAll(/data-print="([^"]+)"/g)].map(m=>m[1]),items.map(c=>c.id));
 assert(items.every(c=>(c.pattern!=null)===(medium==='paper')));
 assert(items.every(c=>medium!=='paper'||[0,1,2].includes(c.tier)&&[2,4].includes(c.folds)));
 assert(!panel.includes(medium==='drawn'?'class="cut-print"':'src="/holiday-art/'))
}
assert.equal(hero.length,3);
assert(cards.length>=49);
assert.equal(new Set(cards.map(c=>c.id)).size,cards.length);
assert.equal(new Set(cards.map(c=>c.src)).size,cards.length);
const occasionsByPath=new Map(require('../src/holidays/calendar.cjs').pages.map(e=>[e.path,e]));
const scenes=new Set(),patterns=new Set();
for(const card of cards){
 const {id,url,src,image,occasion,roles,name,pattern}=card;
 assert.equal(home.split('data-print="'+id+'"').length,2,id);
 assert(fs.existsSync('dist'+src),src);
 assert(name[0]&&name[1]&&roles.length&&Object.hasOwn(occasions,occasion));
 for(const role of roles)assert(Object.hasOwn(recipients,role),role);
 if(pattern!=null){
  assert(!patterns.has(pattern),id);
  patterns.add(pattern);
  assert.equal(url,pattern===leadRam.id?'/chinese-new-year-cards/#sheep':'/#start='+pattern);
  continue;
 }
 const link=new URL(url,'https://animatedxmascards.com/');
 const query=link.searchParams;
 if(id.startsWith('holiday-')){
  const e=occasionsByPath.get(link.pathname);
  const i=Number(query.get('design'));
  assert(e&&i>=1&&i<=3);
  assert.equal(occasion,e.id,'Use the native occasion key for '+id);
  assert.deepEqual(card.event,[e.en,e.zh],'Show the actual holiday for '+id);
  assert(available(e).includes(i-1),'Unpublished cover in gallery or draw pool: '+id);
  assert.equal(id,'holiday-'+e.id+'-'+i);
  assert.equal(src,'/holiday-art/'+e.id+'-'+i+'.webp');
  assert.equal(link.hash,'#write');
  continue;
 }
 assert.equal(link.pathname,'/christmas-cards/');
 assert.equal(link.hash,'#card-maker');
 assert.equal(query.get('from'),'gallery');
 const index=covers.findIndex(row=>row.image===image),scene=covers[index].id;
 assert(scene<26||scene>43,'Retired scene in the gallery');
 assert(!scenes.has(scene),'Duplicate inside illustration '+scene);
 scenes.add(scene);
 assert.deepEqual(jackets[id],[scene,index]);
 if(occasion==='christmas'){
  assert.equal(query.get('edition'),id);
  assert.equal(query.get('preset'),roles[0]);
 }else{
  assert.equal(query.get('collection'),occasion);
  assert.deepEqual(printChoices[occasion][Number(query.get('print'))],[scene,index]);
  const samples=topics.openingPresets[occasion];
  assert.equal(samples[Number(query.get('example'))].role,roles[0]);
  for(const role of roles)assert(samples.some(note=>note.role===role),id+' has no greeting for '+role);
 }
}
assert.deepEqual([...patterns].sort((a,b)=>a-b),[...Array(20).keys(),leadRam.id]);
const valentines=cards.filter(c=>/valentine/i.test(c.keywords));
assert.equal(valentines.length,3);
assert(valentines.every(c=>c.id.startsWith('holiday-valentines-day-')));
assert.equal(archived.length,6);
assert(hero.concat(selection).every(c=>c.pattern==null||c.pattern<14||c.pattern===leadRam.id));
assert.equal(cards.filter(c=>c.id.startsWith('holiday-')).length,28);
assert.equal(scenes.size,Object.keys(jackets).length);
for(const [key,old] of Object.entries(topics.printChoices)){
 assert.deepEqual(printChoices[key].slice(0,old.length),old,'Published edition numbers must stay stable');
}
console.log('PASS gallery routes, '+scenes.size+' distinct illustrated interiors, '+patterns.size+' paper patterns and existing topic links.');
