// Keep opened slots and their exact prints when switching series.
const opened = [];
let series = 0;
// One permutation per tray per page. Re-entering a tray never rerolls it.
const deals = [];
function deal(ids, hero) {
  const order = ids.slice();
  for (let i = order.length - 1; i > 0; --i) {
    const j = Math.floor(Math.random() * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }
  const tray = order.slice(0, 6);
  // The featured print is guaranteed, but its position stays secret.
  if (!tray.includes(hero)) tray[Math.floor(Math.random() * tray.length)] = hero;
  return tray;
}
function seal(button, i, design, keyArt) {
  const face = document.createElement('canvas');
  face.width = 420;
  face.height = 560;
  face.className = 'box-seal';
  face.setAttribute('aria-hidden','true');
  button.setAttribute('aria-label', design.name + ' · 0' + (i+1));
  button.append(face);
  const paint = () => printCarton(face.getContext('2d'), design, keyArt);
  if (keyArt.naturalWidth) paint();
  else keyArt.addEventListener('load', paint, {once:true});
}

// A quick drag switches sets; a stationary desktop hold grabs the 3D tray.
function installSeriesGesture(stage, canSwitch, change, orbit = null) {
  let start, hold, suppressClick = false;
  const events = new AbortController();
  const options = { signal: events.signal };
  function clearHold() {
    if (hold !== undefined) clearTimeout(hold);
    hold = undefined;
  }
  function finish() {
    clearHold();
    const current = start;
    start = undefined;
    if (current?.rotating) {
      suppressClick = true;
      orbit.render(null);
      if (stage.hasPointerCapture?.(current.id))stage.releasePointerCapture(current.id);
    }
    return current;
  }
  stage.addEventListener('pointerdown', event => {
    if (start || !event.isPrimary || event.button !== 0) return;
    suppressClick = false;
    if (!canSwitch() || event.target.closest('.box-series-access')) return;
    const current = start = { id: event.pointerId, x: event.clientX, y: event.clientY, rotating: false };
    if (event.pointerType !== 'mouse' || !orbit?.canStart(event.target)) return;
    hold = setTimeout(() => {
      hold = undefined;
      if (start !== current || !orbit.canStart(event.target)) return;
      current.rotating = true;
      current.turnWidth = Math.max(220, Math.min(360, stage.clientWidth || 320));
      suppressClick = true;
      try { stage.setPointerCapture?.(current.id); } catch {}
      orbit.render(0);
    }, 420);
  }, options);
  window.addEventListener('pointermove', event => {
    if (start?.id !== event.pointerId) return;
    const dx = event.clientX - start.x, dy = event.clientY - start.y;
    if (start.rotating) {
      if (!orbit.canStart()) { finish(); return; }
      orbit.render(dx / start.turnWidth * 2 * Math.PI);
    } else if (Math.hypot(dx, dy) > 8) clearHold();
  }, options);
  window.addEventListener('pointerup', event => {
    if (start?.id !== event.pointerId) return;
    const current = finish();
    if (current.rotating) return;
    const dx = event.clientX - current.x, dy = event.clientY - current.y;
    suppressClick = Math.hypot(dx, dy) > 10;
    if (Math.abs(dx) >= 38 && Math.abs(dx) >= 1.4 * Math.abs(dy) && canSwitch()) {
      change(dx < 0 ? 1 : -1);
    }
  }, options);
  const cancel = event => { if (start?.id === event.pointerId) finish(); };
  window.addEventListener('pointercancel', cancel, options);
  stage.addEventListener('lostpointercapture', cancel, options);
  window.addEventListener('blur', finish, options);
  stage.addEventListener('click', event => {
    if (!suppressClick || event.detail === 0) return;
    suppressClick = false;
    event.preventDefault();
    event.stopImmediatePropagation();
  }, { capture: true, signal: events.signal });
  stage.addEventListener('dragstart', event => event.preventDefault(), options);
  stage.addEventListener('keydown', event => {
    const step = event.key === 'ArrowLeft' ? -1 : event.key === 'ArrowRight' ? 1 : 0;
    if (!step || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey || !canSwitch() || start?.rotating) return;
    event.preventDefault();
    if (!event.repeat) change(step);
  }, options);
  const stop = () => { finish(); events.abort(); };
  stop.reset = finish;
  return stop;
}

export function openCollection(slot, groups, art, t, edit, motion, measure, placeHeroAction, hasDraft, planner) {
  let keyArt;
  const frontOn = window.matchMedia('(max-width: 800px)');
  const dialog = document.createElement('dialog');
  dialog.id = 'holiday-box';
  dialog.setAttribute('aria-label', t('Box sets'));
  dialog.innerHTML = `<div class="box-page">
 <div class="box-heading"><button data-close>×</button><small>✦　 NORTH POLE POST　 ✦</small></div>
 <div class="box-stage" role="group" tabindex="0" aria-keyshortcuts="ArrowLeft ArrowRight">
  <span class="box-series-access"><button type="button" data-prev></button><button type="button" data-next></button></span>
  <span class="box-series-announcement" role="status"></span>
  <canvas aria-hidden="true"></canvas><div class="box-shelf"><div class="box-grid"></div></div><img alt="" hidden>
 </div>
 <div class="box-nav"><p role="status"></p><button id="take-set" type="button"><span></span></button><div class="box-buttons"><button data-back></button><button data-use></button></div></div>
 </div>`;
  const page = dialog.firstElementChild;
  const el = (s) => page.querySelector(s);
  const stage = el('.box-stage'),
    seriesName = el('.box-series-announcement'),
    close = el('[data-close]'),
    prev = el('[data-prev]'),
    next = el('[data-next]'),
    canvas = el('canvas'),
    grid = el('.box-grid'),
    image = el('img'),
    status = el('p'),
    take = el('#take-set'),
    back = el('[data-back]'),
    use = el('[data-use]');

  take.prepend(document.querySelector('#btn-start svg').cloneNode(true));
  const removeAction = placeHeroAction(take);
  const gallery = document.createElement('dialog');
  gallery.id = 'whole-set';
  gallery.setAttribute('aria-labelledby','whole-set-title');
  gallery.innerHTML = `<h2 id="whole-set-title"></h2>
    <p role="status"></p><div class="set-grid"></div>
    <button type="button" hidden class="plan-recipients"></button><footer><button type="button" data-return></button><button type="button" class="open-remaining"></button><button type="button" data-replay></button><button type="button" data-reset></button></footer>`;
  document.body.append(gallery);
  const cards = gallery.querySelector('.set-grid');
  const setLabel = gallery.querySelector('p');
  const revealAll = gallery.querySelector('.open-remaining');
  const returnButton = gallery.querySelector('[data-return]');
  const replaySet = gallery.querySelector('[data-replay]');
  const plan = gallery.querySelector('.plan-recipients');
  plan.onclick=()=>{
    const ids=deals[series];
    const first=ids.findIndex((_,i)=>!hasDraft?.(ids,i));
    planner.start(ids,()=>{gallery.close();editSlot(Math.max(first,0));});
  };
  const resetSet = gallery.querySelector('[data-reset]');
  replaySet.onclick=()=>showSet(true,true);
  resetSet.onclick=()=>{
    if(!window.confirm(t('Reset this set and discard its drafts?')))return;
    gallery.close();
    opened[series].clear();
    delete deals[series];
    load();
  };
  let returnToSet = false, revealTimer;
  returnButton.onclick = () => gallery.close();
  gallery.onclose = () => {
    clearTimeout(revealTimer);
    gallery.removeAttribute('data-opening');
    if (alive()) mode(phase);
  };
  take.onclick = () => {
    if (phase !== 'ready') return;
    removeGesture.reset();
    measure('set');
    showSet(true);
  };
  function seriesTitle(){
    const {name,edition} = groups[series];
    return groups.some((g,i)=>i!==series && g.name===name)
      ? t(name)+' · '+t(edition) : t(name);
  }
  function editSlot(index){
    edit(deals[series][index],{ids:deals[series],opened:opened[series],title:seriesTitle(),index});
  }
  function finishSet() {
    clearTimeout(revealTimer);
    if (!gallery.open || !gallery.hasAttribute('data-opening')) return;
    showSet();
    cards.querySelector('button').focus({preventScroll:true});
  }
  revealAll.onclick = () => gallery.hasAttribute('data-opening') ? finishSet() : showSet(true);
  const onMotion = () => { if (motion.matches) finishSet(); };
  motion.addEventListener('change',onMotion);
  function showSet(unseal=false,replay=false){
    const ids=deals[series], openedHere=opened[series];
    const sealed=ids.map((_,i)=>i).filter(i=>replay||!openedHere.has(i));
    const animate=unseal&&sealed.length>0&&!motion.matches;
    if(unseal){
      sealed.forEach(i=>openedHere.add(i));
      mode('ready');
      draw();
    }
    const full=openedHere.size===ids.length;
    gallery.toggleAttribute('data-opening',animate);
    gallery.style.setProperty('--carton',groups[series].ink);
    gallery.querySelector('h2').textContent = seriesTitle();
    setLabel.textContent=t(animate?'Opening the set…':full?'Choose a card to write':'Tap a sealed box to reveal its card');
    revealAll.textContent=t(animate?'Skip':'Reveal all cards');
    revealAll.hidden=full&&!animate;
    returnButton.textContent=t('Back to box');
    returnButton.hidden=animate;
    replaySet.hidden=animate||!full||motion.matches;
    replaySet.textContent=t('Replay');
    plan.hidden=!planner||animate||!full;
    if(planner)plan.textContent=planner.label();
    resetSet.hidden=animate||!full;
    resetSet.textContent=t('Reset set');
    cards.inert=animate;
    cards.replaceChildren(...ids.map((id,i) => {
      const button = document.createElement('button');
      button.type='button';
      if(openedHere.has(i)){
        const cover = new Image();
        cover.src = art[id].src;
        cover.alt = '';
        const label=document.createElement('span');
        label.textContent=(hasDraft?.(ids,i)?'✓ ':'')+art[id].name;
        button.append(cover,label);
        if(animate&&sealed.includes(i)){
          // Use the actual carton print and the same dealt cover at every frame.
          const shell=document.createElement('span');
          shell.className='set-carton';
          seal(shell,i,groups[series],keyArt);
          shell.setAttribute('aria-hidden','true');
          button.append(shell);
          button.className='unsealing';
          button.style.setProperty('--wait',sealed.indexOf(i)*115+'ms');
          button.style.setProperty('--lean',(i%3-1)*5+'deg');
        }
      } else {
        seal(button,i,groups[series],keyArt);
      }
      button.onclick = () => {
        if(cards.inert)return;
        gallery.close();
        if(openedHere.has(i))return editSlot(i);
        returnToSet=true;
        choose(i);
      };
      return button;
    }));
    if(!gallery.open)gallery.showModal();
    mode(phase);
    if(animate){
      revealAll.focus({preventScroll:true});
      revealTimer=setTimeout(finishSet,1300+(sealed.length-1)*115);
    }
  }
  let orbitAngle = null;
  let renderer,
    scene,
    frame,
    chosen = -1,
    phase,
    token = 0,
    elapsed = 0,
    previous = 0,
    clock = 0;
  document.body.append(dialog);
  slot.append(page);
  const alive = () => dialog.isConnected;
  function localize() {
    dialog.setAttribute('aria-label', t('Box sets'));
    close.setAttribute('aria-label', t('Close'));
    prev.setAttribute('aria-label',t('Previous series'));
    next.setAttribute('aria-label',t('Next series'));
    prev.textContent='‹';
    next.textContent='›';
    seriesName.textContent = seriesTitle();
    stage.setAttribute('aria-label', t('Box sets') + ' · ' + seriesName.textContent);
    if (canvas.hasAttribute('title'))canvas.title = t('Hold and drag to rotate the box');
    use.textContent = t('Use this card');
    mode(phase);
  }
  document.addEventListener('xmas-language-change', localize);

  function dispose() {
    token++;
    cancelAnimationFrame(frame);
    scene?.dispose();
    scene = null;
    renderer?.dispose();
    renderer?.forceContextLoss();
    renderer = null;
  }
  function dock() {
    if (!alive()) return;
    slot.append(page);
    if (dialog.open) dialog.close();
  }
  dialog.onclose = () => {
    if (alive() && !dialog.open && page.parentNode === dialog) {
      dock();
      ready();
    }
  };

  close.onclick = () => dialog.close();
  // Keep the six actual buttons in the same DOM order with WebGL off.
  function drawShelf(){
    const shelf=grid.parentNode;
    if(shelf.querySelector('.tray-base'))return;
    const design=groups[series];
    const {paintFront,paintBoard,paintLid}=cartonDetails(design,keyArt);
    function print(label,w,h,paint){
      const panel=document.createElement('canvas');
      panel.className=label;
      panel.width=w;panel.height=h;
      panel.setAttribute('aria-hidden','true');
      paint(panel.getContext('2d'),w,h);
      return panel;
    }
    shelf.style.setProperty('--box-color',design.ink);
    shelf.prepend(print('tray-board',1200,440,paintBoard));
    shelf.append(print('tray-base',1200,166,paintFront));
    for(const button of grid.children)button.prepend(print('tray-lid',420,420,paintLid));
  }
  function mode(value) {
    phase = value;
    dialog.dataset.phase = value;
    const ready = phase === 'ready',
      revealed = phase === 'revealed',
      size = deals[series].length,
      full = opened[series].size === size;
    prev.disabled = next.disabled = !canSwitchSeries();
    stage.tabIndex = canSwitchSeries() ? 0 : -1;
    take.hidden = !ready;
    take.querySelector('span').textContent=t(full?'View set':'Open All');
    back.hidden = !revealed && phase !== 'opening' && phase !== 'failed' && !(ready && !full && opened[series].size);
    back.textContent = t(
      phase === 'failed' ? 'Retry' : phase === 'opening' ? 'Skip' : ready ? 'View set' : 'Back to box',
    );
    use.hidden = !revealed;
    status.textContent =
      phase === 'loading'
        ? t('Loading…')
        : phase === 'failed'
          ? t('Could not load the set.')
          : revealed
            ? art[deals[series][chosen]].name
            : ready
              ? ''
              : phase === 'opening'
                ? t('Opening box')
                : '';
    grid.hidden = !ready;
    grid.parentNode.classList.toggle('printed-shelf',ready&&!scene&&!full);
    if(ready&&!scene&&!full)drawShelf();
    grid.classList.toggle('keyboard-only', !!scene&&!full);
    image.hidden = !!scene || !revealed;
    canvas.hidden = !scene || (ready&&full);

    for (const btn of grid.children) {
      const index=+btn.value;
      btn.disabled=!full&&opened[series].has(index);
      if(ready&&full&&!btn.querySelector('img')){
        const print=art[deals[series][index]];
        const img=new Image();
        img.src=print.src;
        img.alt=print.name;
        btn.removeAttribute('aria-label');
        btn.replaceChildren(img);
      }
    }
  }
  function draw() {
    const canOrbit = !!scene && !canvas.hidden && !frontOn.matches && phase === 'ready' && page.parentNode === slot && !gallery.open;
    stage.toggleAttribute('data-box-orbit', canOrbit);
    if (canOrbit)canvas.title = t('Hold and drag to rotate the box');
    else canvas.removeAttribute('title');
    scene?.draw(elapsed, clock, chosen, opened[series], frontOn.matches, canOrbit ? orbitAngle : null);
  }
  function reveal() {
    cancelAnimationFrame(frame);
    elapsed = 6.12;
    opened[series].add(chosen);
    image.src = art[deals[series][chosen]].src;
    image.alt = art[deals[series][chosen]].name;
    mode('revealed');
    draw();
  }
  function ready() {
    dock();
    elapsed = 0;
    chosen = -1;
    mode('ready');
    draw();
    if(returnToSet){returnToSet=false;showSet()}
  }
  function tick(now) {
    if (!alive()) return;
    const dt = previous ? Math.min(0.22, (now - previous) / 1000) : 0;
    previous = now;
    clock += dt;
    if (phase === 'opening' || phase === 'returning') {
      elapsed += dt * (phase === 'opening' ? 2.1 : 1);
      if (phase === 'opening' && (motion.matches || elapsed >= 6.12)) return reveal();
      if (phase === 'returning' && (motion.matches || elapsed >= 7.55)) ready();
    }
    draw();
    if (!motion.matches && phase !== 'ready') frame = requestAnimationFrame(tick);
  }
  function animate() {
    cancelAnimationFrame(frame);
    previous = 0;
    frame = requestAnimationFrame(tick);
  }
  function choose(i) {
    if (phase !== 'ready' || i < 0 || opened[series].has(i)) return;
    removeGesture.reset();
    measure('pick');
    chosen = i;
    elapsed = 0.52;
    dialog.append(page);
    dialog.showModal();
    draw();
    if (!scene || motion.matches) return reveal();
    mode('opening');
    animate();
  }
  function fallback() {
    removeGesture.reset();
    measure('box_2d_fallback');
    cancelAnimationFrame(frame);
    scene?.dispose();
    scene = null;
    if (phase === 'opening' || phase === 'revealed') reveal();
    else ready();
  }
  canvas.addEventListener('webglcontextlost', () => {
    if (alive() && scene) fallback();
  });
  canvas.onclick = (e) => {
    if (!scene || phase !== 'ready') return;
    const rect = canvas.getBoundingClientRect();
    choose(scene.pick((e.clientX - rect.left) / rect.width, (e.clientY - rect.top) / rect.height, opened[series]));
  };
  back.onclick = () => {
    if (phase === 'failed') return load();
    if (phase === 'opening') return reveal();
    if (phase === 'ready') return showSet();
    if (phase !== 'revealed') return;
    opened[series].add(chosen);
    if (!scene || motion.matches) return ready();
    // Leave the chosen mesh visible until it clears the frame.
    mode('returning');
    elapsed = 6.48;
    animate();
  };
  use.onclick = () => {
    if (phase !== 'revealed') return;
    opened[series].add(chosen);
    dialog.close();
    editSlot(chosen);
  };
  async function load() {
    const current = ++token;
    cancelAnimationFrame(frame);
    scene?.dispose();
    scene = null;
    const design = groups[series];
    const {hero, ids} = design;
    opened[series] ??= new Set();
    keyArt = new Image();
    keyArt.src = art[hero].src;
    seriesName.textContent = seriesTitle();
    stage.setAttribute('aria-label', t('Box sets') + ' · ' + seriesName.textContent);
    grid.parentNode.replaceChildren(grid);
    grid.replaceChildren();

    deals[series] ??= deal(ids, hero);
    mode('loading');
    const imgs = deals[series].map((id, i) => {
      const img = new Image();
      img.src = art[id].src;

      const btn = document.createElement('button');
      btn.value = i;
      btn.onclick = () => opened[series].has(i)?editSlot(i):choose(i);
      seal(btn,i,design,keyArt);
      grid.append(btn);
      return img;
    });
    try {
      await Promise.all([keyArt.decode(), ...imgs.map((img) => img.decode()), document.fonts.load('60px Pen').catch(() => {})]);
    } catch {
      if (alive() && current === token) {
        measure('box_load_failed');
        mode('failed');
      }
      return;
    }
    if (!alive() || current !== token) return;
    try {
      if (!renderer) {
        renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
        const scale = Math.min(2, devicePixelRatio || 1);
        renderer.setSize(390 * scale, 540 * scale, false);
      }
      if (renderer.getContext().isContextLost()) return fallback();
      scene = boxScene(renderer, imgs, design, keyArt);
      ready();
    } catch {
      fallback();
    }
  }
  function canSwitchSeries() {
    return page.parentNode === slot && !gallery.open && (phase === 'ready' || phase === 'failed');
  }
  function switchSeries(step) {
    if (!canSwitchSeries()) return;
    removeGesture.reset();
    series = (series + step + groups.length) % groups.length;
    load();
  }
  prev.onclick = () => { stage.focus({ preventScroll: true }); switchSeries(-1); };
  next.onclick = () => { stage.focus({ preventScroll: true }); switchSeries(1); };
  const canOrbit = target => (target === undefined || target === canvas) &&
    !frontOn.matches && !!scene && phase === 'ready' && canSwitchSeries();
  const removeGesture = installSeriesGesture(stage, canSwitchSeries, switchSeries, {
    canStart: canOrbit,
    render(angle) {
      orbitAngle = angle;
      stage.toggleAttribute('data-box-grabbed', angle !== null);
      draw();
    },
  });
  const resize = () => { removeGesture.reset(); draw(); };
  frontOn.addEventListener('change', resize);
  load();
  localize();
  return () => {
    removeAction();
    removeGesture();
    frontOn.removeEventListener('change', resize);
    document.removeEventListener('xmas-language-change', localize);
    dispose();
    clearTimeout(revealTimer);
    motion.removeEventListener('change',onMotion);
    gallery.remove();
    page.remove();
    dialog.remove();
  };
}
