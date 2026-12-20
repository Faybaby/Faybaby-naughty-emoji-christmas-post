const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const source = fs.readFileSync('src/box-entry.js', 'utf8').split('function installHeroRotation()')[1];
function run({ forced = '', reduced = false, ready = true } = {}) {
  let now = 0, id = 0, observing;
  const pending = new Map();
  const events = [];
  const node = () => ({
    attrs: new Map(), dataset: {}, handlers: {},
    setAttribute(k,v) { this.attrs.set(k, v); },
    hasAttribute(k) { return this.attrs.has(k); },
    toggleAttribute(k,on) { if (on) this.attrs.set(k, ''); else this.attrs.delete(k); },
    addEventListener(k,cb) { this.handlers[k] = cb; },
    append(child) { child.parentNode=this; },
    prepend(child) { child.parentNode=this; },
    before() {}, matches() { return false; }
  });
  const root = node(), slot = node(), mail = node(), cta = node(), controls = node();
  const actions=node(), wide=node();
  wide.matches=false;
  controls.children = [node(),node(),node()];
  root.querySelector = selector => selector === '.actions' ? actions : selector.startsWith('#take-set') ? slot.querySelector() : mail;
  const m = { ready, modal: false };
  root.classList = { contains: () => false };
  slot.querySelector = () => m.ready ? {} : null;
  const doc = node();
  doc.hidden = false;
  doc.querySelector = () => m.modal ? {} : null;
  doc.createElement = () => doc.calls++ ? controls : node();
  doc.calls = 0;
  const ctx = {
    matchMedia:()=>wide, screenHero: root, slot, document:doc, URLSearchParams,
    location:{search: forced && '?hero=' + forced}, uiPhrase:s=>s,
    byId:()=>cta, reduced:{matches:reduced}, collection:null, loadingBoxes:false,
    showCollection(){ events.push('load'); },
    restartHeroAuto(){},
    measureHero(event){ events.push(event); },
    isUnboxing:false, heroPairAnimating:false, pickedHeroCard:null,
    IntersectionObserver: class { constructor(cb){ observing=cb; } observe(){} },
    setTimeout(cb,d){ pending.set(++id,[now + d,cb]); return id; },
    clearTimeout(i){ pending.delete(i); },
  };
  const tick = (ms) => {
    const until = now + ms;
    while (pending.size) {
      const [i, [at, cb]] = [...pending].sort((a,b)=>a[1][0]-b[1][0])[0];
      if (at > until) break;
      pending.delete(i); now = at; cb();
    }
    now = until;
  };
  vm.runInNewContext('function installHeroRotation()'+source,ctx);
  observing([{isIntersecting:true}]);
  return {tick,root,slot,doc,m,events,controls,wide,actions,cta,box:()=>root.hasAttribute('data-boxes')};
}
const responsive=run();
const single=responsive.cta.parentNode;
assert.equal(single.id, 'single-slot');
responsive.wide.matches=true;
responsive.wide.handlers.change();
assert.equal(responsive.cta.parentNode,responsive.actions);
responsive.actions.handlers.pointerdown();
responsive.tick(7000);
assert.equal(responsive.box(),false);
responsive.wide.matches=false;
responsive.wide.handlers.change();
assert.equal(responsive.cta.parentNode,single);
const first=run();
first.tick(5999); assert.equal(first.box(),false);
first.tick(1); assert.equal(first.box(),true);
first.tick(5999); assert.equal(first.box(),true);
first.tick(1); assert.equal(first.box(),false);
first.tick(6000); first.slot.handlers.pointerdown();
first.tick(15000); assert.equal(first.box(),true);
first.controls.children[2].onclick();
first.tick(6000); assert.equal(first.box(),false);
const slow=run({ready:false});
slow.tick(6000); assert.equal(slow.box(),false);
slow.m.ready=true; slow.tick(500); assert.equal(slow.box(),true);
const hidden=run();
hidden.doc.hidden=true; hidden.doc.handlers.visibilitychange();
hidden.tick(15000); assert.equal(hidden.box(),false);
hidden.doc.hidden=false; hidden.doc.handlers.visibilitychange();
hidden.tick(6000); assert.equal(hidden.box(),true);
for (const settings of [{forced:'single'},{reduced:true}]) {
 const off=run(settings); off.tick(12000); assert.equal(off.box(),false); assert.deepEqual(off.events,[]);
}
console.log('PASS 6-second carousel, click pause/resume, slow tray, hidden tab, fixed mode and reduced motion.');
