const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const s=fs.readFileSync('src/app.js','utf8'),veil=vm.runInNewContext(s.slice(s.indexOf('function veilForInk'),s.indexOf('async function unfold'))+';veilForInk');
const W=1200,H=1600,short={left:390,right:770,top:710,bottom:900},long={left:148,right:1050,top:380,bottom:1210};
for(const ink of [short,long,{left:65,right:1120,top:90,bottom:1510}]){
 const r=veil(ink,W,H);
 assert(r.left<=ink.left&&r.left+r.width>=ink.right);
 assert(r.top<=ink.top&&r.top+r.height>=ink.bottom);
 assert(r.left>=0&&r.top>=0&&r.left+r.width<=W&&r.top+r.height<=H);
}
assert(veil(long,W,H).height>2*veil(short,W,H).height);
assert(veil(long,W,H).width>veil(short,W,H).width);
console.log('PASS: veil expands and contains short and long ink bounds without crossing the panel.');
