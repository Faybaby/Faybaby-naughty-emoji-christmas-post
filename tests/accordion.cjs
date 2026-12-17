const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const config=require('../src/shuffle-backs.json');
const source=fs.readFileSync('src/accordion-shuffle.js','utf8')
 .replace('/* @embed shuffleBacks */[]',JSON.stringify(config));
const model=vm.runInNewContext(source+';({accordionDraw,accordionFrame,accordionLayout,accordionCamera,accordionCut,dominoPose,shuffleBackFor})');
const count=63,ids=Array.from({length:count},(_,i)=>i);
assert.deepEqual(JSON.parse(JSON.stringify(model.shuffleBackFor('dad'))),{...config.default,...config.dad});
assert.deepEqual(JSON.parse(JSON.stringify(model.shuffleBackFor('unknown'))),config.default);
let seed=7;
const random=()=>((seed=seed*16807%2147483647)/2147483647);
for(const rng of [()=>0,()=>.999999999,random]){
 for(let i=0;i<100;i++){
  const draw=model.accordionDraw(rng);
  assert.equal(draw.passes.length,2);
  let deck=ids;
  for(const {cut,dest} of draw.passes){
   assert.deepEqual(Array.from(dest).sort((a,b)=>a-b),ids);
   for(const side of [dest.slice(0,cut),dest.slice(cut)]){
    assert(side.every((to,j)=>!j||side[j-1]<to),'the order inside each packet is preserved');
   }
   const next=[];
   deck.forEach((value,index)=>next[dest[index]]=value);
   deck=next;
  }
  assert.equal(Math.floor(draw.roll*count),deck[draw.slot],'the selected leaf determines the draw');
 }
}
// Integrate across all 63 tickets, including the fractional 30% boundary.
const sequence=[];
model.accordionDraw(()=>{sequence.push(random());return sequence.at(-1)});
let prints=0;
for(const slot of ids)for(let tenth=0;tenth<10;tenth++){
 const values=[...sequence.slice(0,-2),(slot+.5)/count,(tenth+.5)/10];
 const draw=model.accordionDraw(()=>values.shift());
 prints+=Number(draw.roll<.30);
}
assert.equal(prints,189);
const draw=model.accordionDraw(random);
for(const [w,h] of [[320,568],[390,844],[844,390],[1440,900],[1920,1080]]){
 const scene=ms=>{
  const frame=model.accordionFrame(ms);
  const tiles=model.accordionLayout(w,h,count,frame.spread,frame.pan,ms);
  return {tiles,camera:model.accordionCamera(ms,tiles,w,h)};
 };
 assert.equal(scene(0).camera.zoom,1);
 assert(scene(1080).camera.zoom>scene(3140).camera.zoom&&scene(3140).camera.zoom>1);
 assert(scene(5730).camera.zoom>1.5);
 assert.equal(scene(7100).camera.zoom,1);
 const {tiles}=scene(5000);
 const last=tiles.at(-1);
 assert(last.x+last.w/2+last.reach<w,'space reserved for the last impact');
 for(const tile of tiles){
  const at=5000+1680*tile.id/(count-1);
  const start=model.dominoPose(tile,at,count),mid=model.dominoPose(tile,at+185,count);
  const end=model.dominoPose(tile,at+500,count);
  const contact=model.dominoPose(tile,at+1680/(count-1),count);
  assert(Math.abs(contact.lean-tile.pitch)<1e-6,'the top reaches the next card on its starting beat');
  assert(Math.abs(start.lean)<1e-8&&start.rise===tile.h);
  assert(mid.lean>0&&mid.lean<end.lean&&mid.rise<start.rise&&mid.rise>end.rise);
  assert(end.rise<1e-6&&end.edge>0);
 }
 for(const [index,pass] of draw.passes.entries()){
  for(const t of [.15,.4,.5,.84]){
   const {tiles}=scene(570+index*2000+1000*t);
   const moving=model.accordionCut(tiles,pass,t,index?-1:1);
   assert.deepEqual(Array.from(moving,c=>c.id).sort((a,b)=>a-b),ids);
   assert(moving.every(c=>c.w>0&&Number.isFinite(c.x+c.y+c.tilt)));
  }
 }
}
console.log('Accordion OK · two riffles, draw identity, 30% threshold, cameras and domino landings');
