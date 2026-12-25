const a=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const source=fs.readFileSync('src/accordion-shuffle.js','utf8')+'\n'+fs.readFileSync('src/ring-shuffle.js','utf8');
const m=vm.runInNewContext(source+';({pacedTimeline,pacedRealTime,accordionSceneAge,ringSceneAge,ringCueTime,ACCORDION_BEATS,RING_BEATS})');
for(const [beats,clock] of [[m.ACCORDION_BEATS,m.accordionSceneAge],[m.RING_BEATS,m.ringSceneAge]]){
 for(const [t,age] of beats){a(Math.abs(clock(t)-age)<1e-7);a(Math.abs(m.pacedRealTime(beats,age)-t)<.01)}
 let previous=-1;for(let t=0;t<=beats.at(-1)[0];t++){const v=clock(t);a(Number.isFinite(v)&&v>=previous,'monotonic motion');previous=v}
 for(const [t] of beats.slice(1,-1)){
  a(Math.abs((clock(t+.1)-clock(t))-(clock(t)-clock(t-.1)))<.001,'no speed discontinuity at a beat');
 }
}
a(Math.abs(m.ringCueTime(3140)-2020)<.01);
a(m.RING_BEATS.at(-1)[0]-m.ringCueTime(4690)>=300,'winner settles before the cut');
a(m.ACCORDION_BEATS.at(-1)[0]-m.pacedRealTime(m.ACCORDION_BEATS,5990)>=180,'accordion winner gets a final beat');
a(fs.readFileSync('src/sleigh.js','utf8').includes('const SLEIGH_MS=2600;'));
console.log('PASS ring and accordion phase clocks, smooth boundaries, inverse sound cues, unchanged sleigh timing.');
