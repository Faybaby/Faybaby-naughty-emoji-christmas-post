// Loaded on demand. One renderer is shared across the three trays.
const sets = [
  ['Christmas Cats', ['#176048', '#067685', '#a72a20', '#133a75', '#99232a', '#be6516']],
  ['Winter Tales', ['#8a3522', '#234064', '#254335', '#732920', '#125650', '#203658']],
  ['Cozy Friends', ['#135549', '#15497a', '#902c31', '#1d5953', '#99232a', '#be6516']],
];
const opened = sets.map(() => new Set());
let series = 0;

export function openCollection(slot, groups, art, t, edit, motion) {
  const dialog = document.createElement('dialog');
  dialog.id = 'holiday-box';
  dialog.setAttribute('aria-label', t('Box sets'));
  dialog.innerHTML = `<div class="box-page">
 <div class="box-heading"><button data-close>×</button><small>✦　 NORTH POLE POST　 ✦</small></div>
 <div class="box-series"><button data-prev>‹</button><h2></h2><button data-next>›</button></div>
 <div class="box-stage"><canvas aria-hidden="true"></canvas><div class="box-grid"></div><img alt="" hidden></div>
 <div class="box-nav"><p role="status"></p><div class="box-numbers"></div><div class="box-buttons"><button data-back></button><button data-use></button></div></div>
 </div>`;
  const page = dialog.firstElementChild;
  const el = (s) => page.querySelector(s);
  const close = el('[data-close]'),
    prev = el('[data-prev]'),
    next = el('[data-next]'),
    canvas = el('canvas'),
    grid = el('.box-grid'),
    image = el('img'),
    status = el('p'),
    numbers = el('.box-numbers'),
    back = el('[data-back]'),
    use = el('[data-use]');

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
    prev.setAttribute('aria-label', t('Previous series'));
    next.setAttribute('aria-label', t('Next series'));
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
  function mode(value) {
    phase = value;
    dialog.dataset.phase = value;
    const ready = phase === 'ready',
      revealed = phase === 'revealed',
      full = opened[series].size === 6;
    prev.disabled = next.disabled = !ready && phase !== 'failed';
    numbers.hidden = !ready || full;
    back.hidden = !revealed && phase !== 'opening' && phase !== 'failed' && !(ready && full);
    back.textContent = t(
      phase === 'failed' ? 'Retry' : phase === 'opening' ? 'Skip' : full ? 'Reset set' : 'Back to box',
    );
    use.hidden = !revealed;
    status.textContent =
      phase === 'loading'
        ? t('Loading…')
        : phase === 'failed'
          ? t('Could not load the set.')
          : revealed
            ? art[groups[series][chosen]].name
            : ready
              ? (full ? t('Set complete') : t('Pick a box')) + ' · ' + opened[series].size + '/6'
              : phase === 'opening'
                ? t('Opening box') + ' 0' + (chosen + 1)
                : '';
    grid.hidden = !!scene || !ready;
    image.hidden = !!scene || !revealed;
    canvas.hidden = !scene;
    for (const btn of numbers.children) btn.disabled = opened[series].has(+btn.value);
    for (const btn of grid.children) btn.disabled = opened[series].has(+btn.value);
  }
  function draw() {
    scene?.draw(elapsed, clock, chosen, opened[series]);
  }
  function reveal() {
    cancelAnimationFrame(frame);
    elapsed = 6.12;
    image.src = art[groups[series][chosen]].src;
    image.alt = art[groups[series][chosen]].name;
    mode('revealed');
    draw();
  }
  function ready() {
    dock();
    elapsed = 0;
    chosen = -1;
    mode('ready');
    draw();
  }
  function tick(now) {
    if (!alive()) return;
    const dt = previous ? Math.min(0.22, (now - previous) / 1000) : 0;
    previous = now;
    clock += dt;
    if (phase === 'opening' || phase === 'returning') {
      elapsed += dt;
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
    if (phase === 'ready') {
      opened[series].clear();
      return ready();
    }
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
    edit(groups[series][chosen]);
  };
  async function load() {
    const current = ++token;
    cancelAnimationFrame(frame);
    scene?.dispose();
    scene = null;
    const [name, colors] = sets[series];
    el('h2').textContent = name;
    grid.replaceChildren();
    numbers.replaceChildren();
    mode('loading');
    const imgs = groups[series].map((id, i) => {
      const img = new Image();
      img.src = art[id].src;
      img.alt = art[id].name;
      for (const parent of [grid, numbers]) {
        const btn = document.createElement('button');
        btn.value = i;
        btn.onclick = () => choose(i);
        if (parent === grid) btn.append(img);
        else btn.textContent = '0' + (i + 1);
        parent.append(btn);
      }
      return img;
    });
    try {
      await Promise.all([...imgs.map((img) => img.decode()), document.fonts.load('60px Pen').catch(() => {})]);
    } catch {
      if (alive() && current === token) mode('failed');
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
      scene = boxScene(renderer, imgs, name, colors);
      ready();
    } catch {
      fallback();
    }
  }
  prev.onclick = () => {
    series = (series + sets.length - 1) % sets.length;
    load();
  };
  next.onclick = () => {
    series = (series + 1) % sets.length;
    load();
  };
  load();
  localize();
  return () => {
    document.removeEventListener('xmas-language-change', localize);
    dispose();
    page.remove();
    dialog.remove();
  };
}
