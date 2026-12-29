const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

const source = fs.readFileSync(require.resolve('../src/holiday-box.js'), 'utf8');
const stage = new EventTarget(), window = new EventTarget();
const fakeTimers = new Map(); let timerID = 0;
function fireHold(){
 const timers = [...fakeTimers.values()]; fakeTimers.clear();
 for(const {fn, delay} of timers){ assert.equal(delay,420); fn(); }
}
stage.closest = () => null;
const directions = [];
let available = true;
const install = vm.runInNewContext(source.slice(source.indexOf('function installSeriesGesture'), source.indexOf('export function openCollection')) + ';installSeriesGesture', { window, AbortController, setTimeout(fn,delay){fakeTimers.set(++timerID,{fn,delay});return timerID}, clearTimeout(id){fakeTimers.delete(id)} });
const remove = install(stage, () => available, step => directions.push(step));
function emit(node, type, fields) {
  const event = new Event(type, { cancelable: true });
  Object.assign(event, fields);
  node.dispatchEvent(event);
  return event.defaultPrevented;
}
function down(x = 100, y = 50) { emit(stage, 'pointerdown', { isPrimary: true, button: 0, pointerId: 1, clientX: x, clientY: y }); }
function up(x, y) { emit(window, 'pointerup', { pointerId: 1, clientX: x, clientY: y }); }
const click = detail => emit(stage, 'click', { detail });

down(); up(45, 55);
assert.deepEqual(directions, [1]);
assert.equal(click(1), true, 'swipe does not open a box');
down(); up(165, 50);
assert.deepEqual(directions, [1, -1]);
assert.equal(click(0), false, 'keyboard activation is not swallowed');
down(); up(103, 51);
assert.equal(click(1), false, 'the next tap still opens a box');
down(); up(70, 145);
assert.deepEqual(directions, [1, -1], 'vertical scroll does not switch');
down(); emit(window, 'pointercancel', { pointerId: 1 }); up(40, 50);
assert.deepEqual(directions, [1, -1], 'cancelled touches do not switch');
assert.equal(emit(stage, 'keydown', { key: 'ArrowLeft' }), true);
assert.deepEqual(directions, [1, -1, -1]);
available = false;
down(); up(45, 55); emit(stage, 'keydown', { key: 'ArrowRight' });
assert.deepEqual(directions, [1, -1, -1], 'no switching in opening or loading states');
remove();
available = true;
down(); up(45, 55);
assert.deepEqual(directions, [1, -1, -1], 'teardown removes gesture listeners');
const orbitEvents = [], switched = [], canvas = stage, other = {closest:()=>null};
let desktop = true, captured = false;
stage.clientWidth = 320;
stage.setPointerCapture = () => { captured = true; };
stage.hasPointerCapture = () => captured;
stage.releasePointerCapture = () => { captured = false; };
const stop = install(stage, () => available, n => switched.push(n), {
 canStart: target => desktop && (target === undefined || target === canvas),
 render: angle => orbitEvents.push(angle)
});
function press(pointerType='mouse', otherTarget=false){
 const target = otherTarget ? other : stage;
 const event = Object.assign(new Event('pointerdown'),{pointerType,isPrimary:true,button:0,pointerId:1,clientX:100,clientY:50});
 if(otherTarget) Object.defineProperty(event,'target',{value:target});
 stage.dispatchEvent(event);
}
const move=(x,y=50)=>emit(window,'pointermove',{pointerId:1,clientX:x,clientY:y});
press();fireHold();
assert.equal(captured,true);
move(260);assert.equal(orbitEvents.at(-1),Math.PI,'half turn');
move(420);assert.equal(orbitEvents.at(-1),2*Math.PI,'full turn');
move(-220);assert.equal(orbitEvents.at(-1),-2*Math.PI,'both directions');
up(420,50);assert.equal(orbitEvents.at(-1),null);
assert.equal(captured,false);assert.deepEqual(switched,[]);
assert.equal(click(1),true,'release from orbit cannot open');
press();fireHold();up(100,50);assert.equal(click(1),true,'a long hold alone cannot open');
press();up(100,50);fireHold();assert.equal(click(1),false,'short click still opens');
press();move(115);fireHold();up(40,50);
assert.deepEqual(switched,[1],'moving before hold still changes sets');
assert.equal(click(1),true);
press('touch');fireHold();up(40,50);assert.deepEqual(switched,[1,1],'touch swipe unchanged');
press('mouse',true);fireHold();up(100,50);assert.equal(click(1),false,'only the tray canvas grabs');
desktop=false;press();fireHold();up(100,50);assert.equal(click(1),false,'no orbit in mobile or fallback');
desktop=true;press();fireHold();emit(window,'pointercancel',{pointerId:1});assert.equal(orbitEvents.at(-1),null);
press();fireHold();emit(stage,'lostpointercapture',{pointerId:1});assert.equal(orbitEvents.at(-1),null);
press();fireHold();emit(window,'blur',{});assert.equal(orbitEvents.at(-1),null);
press();fireHold();stop();assert.equal(orbitEvents.at(-1),null);
const draw = fs.readFileSync(require.resolve('../src/box-scene.js'),'utf8');
assert(draw.includes('const yaw = preview ? orbit : 0'),'tray faces front at rest');
console.log('Box rotations, click isolation, short swipe, touch and cancellation passed');

// Project real Three.js geometry through the shipping camera, including the back of the display.
const THREE = require('../src/vendor/three.min.js');
const context2d = new Proxy({createLinearGradient:()=>({addColorStop(){}})},{
 get: (obj,key)=>obj[key]||(()=>{})
});
const makeScene = vm.runInNewContext(draw.replace('export function','function')+';boxScene',{
 window:{THREE},document:{createElement:()=>({getContext:()=>context2d})},Path2D:class{}
});
const art = {naturalWidth:500,naturalHeight:700};
const renderer = {render(scene,camera){
 scene.updateMatrixWorld(true);
 camera.updateMatrixWorld(true);
 scene.traverseVisible(node=>{
  if(!node.isMesh)return;
  for(const x of [-.5,.5]) for(const y of [-.5,.5]) for(const z of [-.5,.5]){
   const p = new THREE.Vector3(x,y,z).applyMatrix4(node.matrixWorld).project(camera);
   assert(Math.abs(p.x)<1&&Math.abs(p.y)<1,'Rotating tray stays inside the canvas');
  }
 });
}};
const preview = makeScene(renderer,Array(6).fill(art),{
 name:'Little Cow',edition:'Winter Ballet',ink:'#a43a2c',paper:'#ffdfc6'
},art);
for(const clock of [0,Math.PI/2,3*Math.PI/2]){
 for(let step=0;step<=144;step++)preview.draw(0,clock,-1,new Set(),false,step/144*2*Math.PI);
}
preview.dispose();
console.log('Full rotation checked at 435 camera poses without clipped corners');
