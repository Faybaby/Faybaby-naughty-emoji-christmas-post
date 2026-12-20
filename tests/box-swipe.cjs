const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

const source = fs.readFileSync(require.resolve('../src/holiday-box.js'), 'utf8');
const stage = new EventTarget(), window = new EventTarget();
stage.closest = () => null;
const directions = [];
let available = true;
const install = vm.runInNewContext(source.slice(source.indexOf('function installSeriesGesture'), source.indexOf('export function openCollection')) + ';installSeriesGesture', { window, AbortController });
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
console.log('box swipe passed');
