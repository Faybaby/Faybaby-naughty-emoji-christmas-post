const fs = require('node:fs');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const source = fs.readFileSync('src/pencils.js','utf8');
const plans = vm.runInNewContext(source+'\ninkPlans');
assert.equal(Object.keys(plans).length,14);
const seen = new Set();
for (let id=1;id<=14;id++){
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
assert.equal(seen.size,14);
for (const file of ['index.html','dist/index.html']){
 const html=fs.readFileSync(file,'utf8');
 assert(html.includes(source));
 assert(html.includes('sketch:animateArt?sketchOnCard('));
 assert(html.includes('if(ms>=sketchEnd)pic.seal?.commit'));
 assert(!html.includes('animateBird'));
}
console.log('PASS 14 distinct outline and hatch animations in both builds.');
