const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const config=require('../src/shuffle-backs.json');
const source=fs.readFileSync('src/accordion-shuffle.js','utf8')
 .replace('/* @embed shuffleBacks */[]',JSON.stringify(config));
const model=vm.runInNewContext(source+';({accordionDraw,springDeck,springPose,accordionLayout,accordionCamera,dominoPose,shuffleBackFor,springColors})');
const count=63,ids=Array.from({length:count},(_,i)=>i);
assert.deepEqual(JSON.parse(JSON.stringify(model.shuffleBackFor('dad'))),{...config.default,...config.dad});
assert.deepEqual(JSON.parse(JSON.stringify(model.shuffleBackFor('unknown'))),config.default);
const style={color:'#123456',colors:['#123456','#234567','#345678']};
assert.deepEqual(Array.from(model.springColors(style)),style.colors);
assert.deepEqual(Array.from(model.springColors({...style,image:'art/default.jpg'})),[style.color]);
assert.deepEqual(Array.from(model.springColors({color:style.color})),[style.color]);
let seed=7;
const random=()=>((seed=seed*16807%2147483647)/2147483647);
for(const rng of [()=>0,()=>.999999999,random]){
 for(let i=0;i<100;i++){
  const draw=model.accordionDraw(rng);
  const {deck,cut}=draw;
  assert.deepEqual(Array.from(deck).sort((a,b)=>a-b),ids);
  for(const side of [deck.filter(i=>i<cut),deck.filter(i=>i>=cut)]){
   assert(side.every((to,j)=>!j||side[j-1]<to),'the order inside each packet is preserved');
  }
  assert.equal(Math.floor(draw.roll*count),deck[draw.slot],'the selected leaf determines the draw');
  const leaves=model.springDeck(draw);
  assert.equal(leaves.length,13);
  assert.equal(new Set(leaves.map(c=>c.ticket)).size,13);
  for(const [i,leaf] of leaves.entries()){
   assert.equal(leaf.id,i);
   assert.equal(deck[leaf.slot],leaf.ticket);
  }
  assert.equal(leaves.find(c=>c.slot===draw.slot)?.ticket,deck[draw.slot]);
 }
}
// Integrate across all 63 tickets, including the fractional 40% boundary.
const sequence=[];
model.accordionDraw(()=>{sequence.push(random());return sequence.at(-1)});
let prints=0;
for(const slot of ids)for(let tenth=0;tenth<10;tenth++){
 const values=[...sequence.slice(0,-2),(slot+.5)/count,(tenth+.5)/10];
 const draw=model.accordionDraw(()=>values.shift());
 if(!tenth)assert(model.springDeck(draw).some(c=>c.slot===slot&&c.ticket===Math.floor(draw.roll*count)),'every winning ticket is represented');
 prints+=Number(draw.roll<.40);
}
assert.equal(prints,252);
const deck=model.springDeck(model.accordionDraw(random));
const visible=deck.length;
{
 const beats=[...deck].sort((a,b)=>a.start-b.start);
 assert(beats.at(-1).end+96<2200,'the last card settles before the fan opens');
 assert(beats.every((b,i)=>b.rank===i&&b.end>b.start&&(!i||b.start-beats[i-1].start>80)),'individual releases remain legible at 30 fps');
 // Check every interval where the number in flight could change, including
 // sub-frame overlaps. A single leaf is expected at launch and at the end.
 const events=beats.flatMap(b=>[b.start,b.end]).sort((a,b)=>a-b);
 for(let i=1;i<events.length;i++){
  const ms=(events[i]+events[i-1])/2;
  const airborne=beats.filter(b=>ms>b.start&&ms<b.end).length;
  const steady=ms>beats[1].start&&ms<beats.at(-2).end;
  assert(airborne<5&&airborne>=(steady?2:1),'two to four cards cross during the steady spring');
 }
}
for(const [w,h] of [[320,568],[390,844],[844,390],[1440,900],[1920,1080]]){
 const tiles=model.accordionLayout(w,h,visible);
 const camera=ms=>model.accordionCamera(ms,tiles,w,h);
 assert.equal(camera(0).zoom,1);
 assert(camera(1080).zoom>1);
 assert.equal(camera(2200).zoom,1);
 assert(camera(3930).zoom>1.5);
 assert.equal(camera(5300).zoom,1);
 for(const leaf of deck){
  const pose=ms=>model.springPose(leaf,ms,w,h,tiles[leaf.id]);
  for(const k of ['x','y','w','h','tilt','order','bow']){
   assert(Math.abs(pose(2199.99)[k]-pose(2200)[k])<.01,'the catching hand fans the same stack directly');
  }
  const {start,end}=leaf;
  const begin=pose(start),finish=pose(end);
  assert.equal(begin.flight,0);
  assert.equal(finish.flight,1);
  assert(finish.x-begin.x>w*.35,'a complete throw from left to right');
  assert(begin.bow>0&&Math.abs(finish.bow)<.001,'the palm flexes the paper before release');
  for(let step=0;step<=16;step++){
   const ms=start+(end-start)*step/16;
   const card=pose(ms),cam=camera(ms);
   const x=cam.x+cam.zoom*card.x,y=cam.y+cam.zoom*card.y;
   const cos=Math.abs(Math.cos(card.tilt)),sin=Math.abs(Math.sin(card.tilt));
   const dx=(card.w*cos+card.h*sin)*cam.zoom/2,dy=(card.h*cos+card.w*sin)*cam.zoom/2;
   assert(card.w>0&&card.h>0&&x-dx>0&&x+dx<w&&y-dy>0&&y+dy<h,'the full rotated card stays in frame during flight');
  }
  for(let ms=end;ms<3200;ms+=33){
   assert.equal(pose(ms).flight,1,'no second release on the way to the rail');
  }
 }
 const last=tiles.at(-1);
 assert(last.x+last.w/2+last.reach<w,'space reserved for the last impact');
 for(const tile of tiles){
  const interval=1680/(visible-1),at=3200+interval*tile.id;
  const start=model.dominoPose(tile,at,visible),mid=model.dominoPose(tile,at+185,visible);
  const end=model.dominoPose(tile,at+500,visible);
  const contact=model.dominoPose(tile,at+interval,visible);
  assert(Math.abs(contact.lean-tile.pitch)<1e-6,'the top reaches the next card on its starting beat');
  assert(Math.abs(start.lean)<1e-8&&start.rise===tile.h);
  assert(mid.lean>contact.lean&&mid.lean<end.lean&&mid.rise<start.rise&&mid.rise>end.rise);
  assert(end.rise<1e-6&&end.edge>0);
 }
}
console.log('Accordion OK · 63 tickets, 13 tracked cards, one hand spring, 40% threshold, camera bounds and domino contact');

// Printed and classic cards use independent winning inks. Only the winner
// gets the full-size flip texture, even in the 68-card ring.
const {dealShuffleInks,shuffleTextures}=vm.runInNewContext(source+
 ';accordionBack=(style,width)=>({color:style.color,width});({dealShuffleInks,shuffleTextures})');
const inks=require('../src/covers.json').map(pair=>pair.backColor);
const palette=model.shuffleBackFor('sibling');
const classics=model.springColors(palette);
assert.equal(inks.length,70);
assert.equal(classics.length,8);
for(const count of [13,68]){
 const width=count===68?135:324;
 for(const [i,ink] of [...inks,...classics,'#123456'].entries()){
  const slot=i%count;
  const shades=dealShuffleInks(palette,inks,count,slot,ink,random);
  assert.equal(shades[slot],ink);
  assert.equal(new Set(shades).size,count);
  if(count===68)assert(shades.filter(color=>inks.includes(color)).length>=count-classics.length-1,'only classics and the custom winner may displace prints');
  const chosen={color:ink,width:540};
  const textures=shuffleTextures(palette,shades,slot,chosen,width);
  assert.equal(textures[slot],chosen);
  assert(textures.every((t,j)=>t.color===shades[j]&&t.width===(j===slot?540:width)));
 }
 for(let slot=0;slot<count;slot++){
  const shades=dealShuffleInks(palette,inks,count,slot,null,random);
  assert(classics.includes(shades[slot]),'a classic draw must retain classic ink');
 }
 const custom=dealShuffleInks({...style,image:'custom.jpg'},inks,count,0,inks[0],random);
 assert(custom.every(c=>c===style.color),'custom backs must not be recoloured');
}
