'use strict';
const fs=require('node:fs'),a=require('node:assert/strict'),q=require('../src/new-year-choice.js');
const page=fs.readFileSync('dist/animated-new-year-cards/index.html','utf8'),recv=fs.readFileSync('dist/new-year-card/index.html','utf8'),sitemap=fs.readFileSync('dist/sitemap.xml','utf8');
a(page.includes('data-ny-game="create"')&&page.includes('id="ny-editor"')&&page.includes('id="ny-question-input"'));
a.equal((page.match(/data-ny-style="/g)||[]).length,3);
a.equal((page.match(/data-ny-branch class=/g)||[]).length,3);
a(!page.includes('Fold a New Year card'));
a(page.includes('id="midnight"')&&!page.includes('href="/animated-new-year-cards/#start=14"')&&page.includes('id="studio"'));
a(recv.includes('data-ny-game="receive"')&&recv.includes('noindex,nofollow')&&!recv.includes('site-analytics')&&!recv.includes('data-ny-branch')&&!sitemap.includes('/new-year-card/'));
a(recv.includes('/new-year-game-share.jpg')&&fs.existsSync('dist/new-year-game-share.jpg'));
for(const html of [page,recv])for(const path of html.matchAll(/(?:src|href)="(\/assets\/new-year-choice\.[^"]+)"/g))a(fs.existsSync('dist'+path[1]),path[1]);
for(const lang of ['en','zh'])for(let i=0;i<3;i++){
 const c=q.makePreset(lang,i),token=q.encode(c);
 a.deepEqual(q.decode(token),c);a.equal(new Set(c.answers.map(x=>x.mood)).size,3);a.equal(new Set(c.answers.map(x=>x.wish)).size,3);
 for(let k=0;k<3;k++){a.deepEqual(q.pick(c,k),c.answers[k]);a(q.moods[c.answers[k].mood].face);a(q.moods[c.answers[k].mood].extra.length===3)}
 a(q.linkFor(c,'https://animatedxmascards.com').startsWith('https://animatedxmascards.com/new-year-card/#choice='));
 a.equal(q.pick(c,-1),null);a.equal(q.pick(c,3),null);
}
const card=q.makePreset('zh',1);card.question='你选哪个？ <script> 🎉';card.from='测试 🐰';card.answers[1].wish='祝你 2027 天天开心！💛';
a.deepEqual(q.decode(q.encode(card)),card);
a.equal(q.decode('invalid!'),null);a.equal(q.decode('Z'.repeat(6501)),null);a.equal(q.validate({...card,v:2}),null);
const duplicate=structuredClone(card);duplicate.answers[0].answer=duplicate.answers[1].answer;a.equal(q.validate(duplicate),null);
duplicate.answers[0].answer='不同';duplicate.answers[0].mood=duplicate.answers[1].mood;a.equal(q.validate(duplicate),null);
duplicate.answers[0].mood='constructor';a.equal(q.validate(duplicate),null);
console.log('PASS three presets per language, nine distinct branches, editable Unicode card content, private fragment codec, legacy paper URLs, and noindex receiver.');
