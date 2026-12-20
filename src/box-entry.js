function writeFromBox(index) {
  // Keep the exact print, even when several covers share one interior.
  scratchMode = false;
  applied = null;
  refreshPhoto();
  Object.assign(state, {
    classic: false,
    classicColor: null,
    recipient: '',
    unwrapData: null,
    cameFromBuilder: false,
    opening: 'ring',
    clue: null,
    emojiManual: false,
  });
  setPostmark(nextPostmark(state.postmark));
  setCoverIndex(index);
  const role = ROLES.bestie;
  applyTemplate(role, noteForScene(pairedIllustration(index), role.key, state.message), true);
  showScreen('result');
  beginCard();
  snapshot.fromHero = true;
  snapshot.fromCollection = true;
}
const slot = byId('collection-slot');
let collection = null,
  loadingBoxes = false;
function closeCollection() {
  collection?.();
  collection = null;
}
async function showCollection() {
  if (
    loadingBoxes ||
    collection ||
    screenHero.classList.contains('hidden')
  )
    return;
  loadingBoxes = true;
  try {
    const { openCollection } = await import('BOX_MODULE');
    if (!screenHero.classList.contains('hidden')) {
      collection = openCollection(
        slot,
        BOX_GROUPS,
        covers.map((src, i) => ({ src, name: coverNames[i] })),
        uiPhrase,
        writeFromBox,
        reduced,
        measureHero,
        placeHeroAction,
      );
    }
  } catch (error) {
    console.warn(error);
    measureHero('fallback');
    screenHero.removeAttribute('data-boxes');
    closeCollection();
    stopHeroRotation();
    restartHeroAuto();
    showToast(uiPhrase('Could not load the set.'));
  } finally {
    loadingBoxes = false;
  }
}

// Keep one mounted tray so its shuffle, WebGL context and open slots survive rotations.
function installHeroRotation() {
  const mail = screenHero.querySelector('.mail');
  const single = document.createElement('div');
  single.id = 'single-slot';
  mail.before(single);
  single.append(mail);
  placeHeroAction(byId('btn-start'), single);
  const controls = document.createElement('div');
  controls.className = 'hero-pager';
  controls.innerHTML = '<button type="button"></button><button type="button"></button><button type="button"></button>';
  slot.before(controls);
  const [envelope, boxes, toggle] = controls.children;
  const forced = ['single','box'].includes(new URLSearchParams(location.search).get('hero'));
  let paused = reduced.matches || forced, visible = false, timer, warm;
  const showingBox = () => screenHero.hasAttribute('data-boxes');
  function sync() {
    envelope.setAttribute('aria-label', uiPhrase('Single draw'));
    boxes.setAttribute('aria-label', uiPhrase('Box sets'));
    envelope.setAttribute('aria-pressed', String(!showingBox()));
    boxes.setAttribute('aria-pressed', String(showingBox()));
    toggle.setAttribute('aria-label', uiPhrase(paused ? 'Play carousel' : 'Pause carousel'));
    toggle.dataset.paused = String(paused);
  }
  function schedule(delay = 6000) {
    clearTimeout(timer);
    clearTimeout(warm);
    sync();
    if (paused || !visible || document.hidden || screenHero.classList.contains('hidden')) return;
    if (!showingBox() && !collection) warm = setTimeout(showCollection, Math.min(1500, delay));
    timer = setTimeout(() => {
      if (document.querySelector('dialog[open]') || isUnboxing || heroPairAnimating ||
          pickedHeroCard !== null || mail.matches('.drawing') || document.hidden ||
          !visible || screenHero.classList.contains('hidden')) return schedule();
      if (!showingBox() && !screenHero.querySelector('#take-set:not([hidden])')) {
        if (!collection && !loadingBoxes) showCollection();
        // On slow networks, leave the envelope up until the tray is playable.
        return schedule(500);
      }
      display(!showingBox());
    }, delay);
  }
  function display(box) {
    screenHero.toggleAttribute('data-boxes', box);
    if (box) showCollection();
    restartHeroAuto();
    measureHero(box ? 'slide_box' : 'slide_single');
    schedule();
  }
  function pause() {
    paused = true;
    schedule();
  }
  for (const panel of [slot, single, screenHero.querySelector('.actions')]) {
    panel.addEventListener('pointerdown', pause, true);
    panel.addEventListener('focusin', pause);
    panel.addEventListener('click', pause, true);
  }
  envelope.onclick = () => { paused = true; display(false); };
  boxes.onclick = () => { paused = true; display(true); };
  toggle.onclick = () => { paused = !paused; schedule(); };
  reduced.addEventListener?.('change', () => { if (reduced.matches) pause(); });
  document.addEventListener('visibilitychange', () => schedule());
  document.addEventListener('xmas-language-change', sync);
  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    schedule();
  });
  observer.observe(screenHero);
  sync();
  return pause;
}
// Move the original control, keeping its listeners, translation and accessible name.
function placeHeroAction(button, mobileParent) {
  const wide = matchMedia('(min-width: 801px)');
  const actions = screenHero.querySelector('.actions');
  function position() {
    if (wide.matches) actions.prepend(button);
    else mobileParent.append(button);
  }
  position();
  wide.addEventListener('change', position);
  return () => {
    wide.removeEventListener('change', position);
    button.remove();
  };
}
const stopHeroRotation = installHeroRotation();
