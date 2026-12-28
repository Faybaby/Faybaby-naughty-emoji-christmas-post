const fs = require('node:fs');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const source = fs.readFileSync('src/pencils.js','utf8');
const extra = fs.readFileSync('src/pencils-extra.js','utf8');
const plans = vm.runInNewContext(source+'\n'+extra+'\ninkPlans');
assert.equal(Object.keys(plans).length,58);
const seen = new Set();
assert.deepEqual(Object.keys(plans),Object.keys(require('../src/scenes.json')),'Every inner illustration needs a drawing plan');
for (const id of [...Array.from({length:14},(_,i)=>i+1),...Array.from({length:44},(_,i)=>i+23)]){
 const paths=[];
 let drawTime=0,first=Infinity,last=0,patches=0;
 plans[id]((d,ms)=>{
  assert(d.startsWith('M') && !/undefined|NaN/.test(d));
  assert(ms>0);
  drawTime+=ms;
  paths.push(d);
 },(t,ms,x,y,rx,ry,angle)=>{
  assert([t,ms,x,y,rx,ry,angle].every(Number.isFinite));
  assert(ms>0 && rx>0 && ry>0);
  patches++;
  first=Math.min(first,t);
  last=Math.max(last,t+ms);
 });
 assert(paths.length>=9 && patches>=10,'missing drawing or color steps '+id);
 assert(drawTime>1200 && drawTime<2700 && first>=1100 && last>=3400 && last<=4240,'timing '+id);
 seen.add(paths.join(' '));
}
assert.equal(seen.size,58);
for (const file of ['dist/card-source.txt','dist/christmas-cards/index.html']){
 const html=require('./hosted.cjs')(file);
 assert(html.includes(source)&&html.includes(extra));
 assert(html.includes('sketch:animateArt?sketchOnCard('));
 assert(html.includes('if(ms>=sketchEnd)pic.seal?.commit'));
 assert(!html.includes('animateBird'));
}
console.log('PASS 58 distinct outline and hatch animations in both builds.');
