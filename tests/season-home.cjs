'use strict';
const fs=require('node:fs'),a=require('node:assert/strict'),vm=require('node:vm');
const home=fs.readFileSync('dist/index.html','utf8'),christmas=fs.readFileSync('dist/christmas-cards/index.html','utf8');
a(home.includes('<h1>Free Animated <em>New Year Cards</em></h1>'));
a(home.includes('data-foil-preview')&&home.includes('href="/christmas-cards/?collection=new-year#card-maker"'));
a(home.includes('href="/christmas-cards/"')&&home.includes('href="/chinese-new-year-cards/"'));
a(christmas.includes('id="btn-start"')&&christmas.includes('id="btn-hero-create"'));
a(christmas.includes('href="https://animatedxmascards.com/christmas-cards/"'));
const code=fs.readFileSync('src/season-home-route.js','utf8');
function route(search,hash){let result=null;vm.runInNewContext(code,{URLSearchParams,location:{search,hash,replace:s=>result=s}});return result}
a.equal(route('',''),null);a.equal(route('?utm_source=test','#occasion-wishes'),null);
a.equal(route('?collection=new-year&print=2','#card-maker'),'/christmas-cards/?collection=new-year&print=2#card-maker');
a.equal(route('?preset=bestie&note=2','#card-maker'),'/christmas-cards/?preset=bestie&note=2#card-maker');
a.equal(route('','#card=abc'),'/c/#card=abc');
a.equal(route('','#stranger-reply=abc'),'/christmas-cards/#stranger-reply=abc');
a.equal(route('','#card-ideas'),'/christmas-cards/#card-ideas');
console.log('PASS January full homepage, Christmas collection, legacy recipient and editor routes.');
