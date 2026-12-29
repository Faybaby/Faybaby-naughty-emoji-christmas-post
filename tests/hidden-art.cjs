const a=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const hidden=new Set([66,67,68,69,108,109,110,111,112,113,114,115,116,117,118,119,120,121,122,123,147,149]);
const pairs=require('../src/covers.json');
const active=pairs.flatMap((p,i)=>hidden.has(p.image)?[]:[i]);
const oldNames=/Niu[ -]?Lai|Nai[ -]?long|\u725b\u6765|\u5976\u9f99|\u30cb\u30a6\u30e9\u30a4|\u30ca\u30a4\u30ed\u30f3/i;
const text=f=>fs.readFileSync(f,'utf8');
function scan(dir){for(const e of fs.readdirSync(dir,{withFileTypes:true})){
 const f=path.join(dir,e.name);
 if(e.isDirectory())scan(f);
 else if(/\.(html|js|mjs|txt|xml)$/.test(f)){
  const s=text(f);
  a(!oldNames.test(s),'Old character labels in current output: '+f);
  if(/\.(html|xml)$/.test(f))for(const m of s.matchAll(/<(?:img|meta|source|video|a|image:loc)\b[^>]*(?:>[^<]*)?/g))
   for(const id of m[0].matchAll(/\/art\/(\d+)\.webp/g))a(!hidden.has(+id[1]),'Hidden public illustration in '+f);
 }
}}
scan('dist');
const hosted=require('./hosted.cjs')('dist/christmas-cards/index.html');
a.deepEqual(JSON.parse(hosted.match(/const activeCoverIndices=(\[[^;]*\]);/)[1]),active);
a(!hosted.includes('sharing-demo-clear.mp4'),'Retired preview not featured');
a(fs.readFileSync('dist/gameplay/box-demo-clear.mp4').equals(fs.readFileSync('dist/gameplay/envelope-illustrated.mp4')));
a.equal(pairs.length,70);
a.equal(active.length,50);
a.equal(hidden.size,22);
console.log('PASS temporary visibility: 50 active covers, 20 legacy covers + 2 display-only images retained, no old names or hidden art in current public suggestions.');
