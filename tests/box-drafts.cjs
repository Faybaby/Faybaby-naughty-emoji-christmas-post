// Exercise the actual tray controller without a browser or third-party test dependencies.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

class Element {
  children = [];
  dataset = {};
  parts = new Map();
  querySelector(key) {
    if (!this.parts.has(key)) this.parts.set(key, new Element());
    return this.parts.get(key);
  }
  append(...nodes) { this.children.push(...nodes); }
  prepend(...nodes) { this.children.unshift(...nodes); }
  replaceChildren(...nodes) { this.children = nodes; }
  setAttribute(key, value) { this[key] = value; }
  showModal() { this.open = true; }
  close() { this.open = false; this.onclose?.(); }
  remove() { this.removed = true; }
}
const document = Object.assign(new EventTarget(), {
  createElement: () => new Element(), body: new Element(),
});
let panel, valid = true, preview;
const state = {};
const env = {
  document, Image: Element, needsCardFile:()=>false, state, snapshot: null, boxSession: null,
  covers: Array.from({length:6}, (_,i) => i + '.webp'),
  coverNames: Array.from({length:6}, (_,i) => 'Card ' + i),
  design: 'default', applied: null, selection: 0, scratchMode: false, manualLayout: null,
  uiPhrase: key => key, quizLabel(elem, key) { elem.textContent = key; },
  resultStage: { before(node) { panel = node; } },
  btnDrawBlindbox: {lastChild:{replaceWith(){}}},
  btnResultRedraw: {lastElementChild: new Element()},
  refreshPhoto(){}, setPostmark(){}, setCoverIndex(){}, setDesign(){}, showScreen(){}, showMakerStep(){},
  beginCard(){ env.snapshot = {}; },
  endCard(save){
    if(!valid) return false;
    if(save) env.boxSession.store();
    env.snapshot = null;
    return true;
  },
  writeFromBox(coverIndex){
    Object.assign(state, {coverIndex, recipient:'', message:'', emojis:[]});
    env.beginCard();
  },
  cardData: () => state, getCurrentCardUrl: data => JSON.stringify(data),
  imageButton: { click(){ preview = JSON.parse(JSON.stringify(state)); } }
};
const code = fs.readFileSync(require.resolve('../src/box-entry.js'), 'utf8');
const delivery=['mail-drafts','set-delivery'].map(file=>fs.readFileSync(require.resolve('../src/'+file+'.js'),'utf8')).join('\n');
const open = vm.runInNewContext(delivery+'\n'+code.slice(code.indexOf('const boxDrafts =')) + '\nopenBoxResult',env);
const tray = {ids:[4,2,5,3,0,1], opened:new Set(), title:'Winter', index:0};
const slots = () => panel.querySelector('div').children;
open(0,tray);
assert.equal(env.boxSession,null,'mismatched cover and slot cannot open a session');
open(4,tray);
assert.deepEqual([...tray.opened],[0]);
assert.equal(slots()[1].children[0], '✦', 'a closed slot must not disclose a print');
valid = false;
env.boxSession.next();
assert.deepEqual([...tray.opened],[0], 'an invalid edit must not move on');
valid = true;
for(let i = 0; i < tray.ids.length; ++i){
  assert.equal(state.coverIndex, tray.ids[i]);
  assert.equal(state.recipient,'');
  assert.equal(env.boxSession.nextLabel(), 'Next card');
  state.recipient = 'Guest ' + i;
  state.message = 'Private ' + i;
  state.emojis.push(String(i));
  env.boxSession.next();
}
assert.equal(env.boxSession.nextLabel(),'Review set');
const review = document.body.children.at(-1);
assert(review.open);
const list = review.querySelector('ol').children;
assert.equal(list.length,6);
list[2].querySelector('button').onclick();
assert(!review.open);
assert.equal(preview.recipient, 'Guest 2');
assert.equal(preview.message, 'Private 2');
assert.deepEqual(preview.emojis,['2']);
assert.equal(env.snapshot,null,'share does not re-open the editor');
env.boxSession.leave();
assert(panel.removed);
assert.equal(env.btnResultRedraw.lastElementChild.textContent, 'Redraw');
open(4,tray);
assert.equal(state.recipient, 'Guest 0','re-entering a tray restores its drafts');
slots()[4].onclick();
assert.equal(state.message,'Private 4');
env.boxSession.leave();
open(4,{...tray,ids:tray.ids.slice(),opened:new Set()});
assert.equal(state.recipient,'','a new deal with the same prints must start clean');
assert.equal(env.boxSession.nextLabel(),'Next card');
console.log('PASS sealed slots, validation, six separate drafts, selected recipient, return and clean redraw.');
