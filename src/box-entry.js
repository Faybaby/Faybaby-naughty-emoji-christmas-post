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
        openBoxResult,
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
  placeHeroAction(byId('btn-start'));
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
function placeHeroAction(button) {
  screenHero.querySelector('.actions').prepend(button);
  return () => button.remove();
}
const stopHeroRotation = installHeroRotation();

// One deal lives for this page visit. Never put the rest of the box in a shared card.
const boxDrafts = new WeakMap();
function openBoxResult(index, tray) {
  const drafts = boxDrafts.get(tray.ids) || new Array(tray.ids.length);
  boxDrafts.set(tray.ids, drafts);
  const panel = document.createElement('section');
  panel.className = 'box-drafts';
  panel.innerHTML = '<section class="tray-title"><strong></strong><span></span></section><div></div><section class="tray-actions"><small></small><button type="button"></button><button type="button"></button></section>';
  resultTopbar.after(panel);
  panel.querySelector('strong').textContent = tray.title;
  const [copy,mail] = panel.querySelectorAll('.tray-actions button');
  copy.textContent = uiPhrase('Copy link');
  mail.textContent = uiPhrase('Email card');
  panel.querySelector('small').textContent = uiPhrase('Drafts stay in this tab until reload.');
  const download = document.createElement('button');
  download.type = 'button';
  download.className = 'download-set';
  download.textContent = uiPhrase('Download six private links');
  panel.append(download);
  let pos = tray.index;
  function paint() {
    download.hidden = drafts.filter(Boolean).length !== tray.ids.length;
    panel.querySelector('.tray-title span').textContent = drafts.filter(Boolean).length + '/6 ' + uiPhrase('Saved');
    panel.querySelector('div').replaceChildren(...tray.ids.map((id,i)=>{
      const b = document.createElement('button');
      b.type = 'button';
      b.setAttribute('aria-pressed', String(i===pos));
      if (tray.opened.has(i)) {
        const img = new Image();
        img.src = covers[id];
        img.alt = coverNames[id];
        b.append(img);
      } else b.append('✦');
      const label = document.createElement('span');
      label.textContent = drafts[i]?.state.recipient || uiPhrase(drafts[i]?'Saved':tray.opened.has(i)?'Write':'Reveal');
      b.append(label);
      if (drafts[i]) b.dataset.saved = 'true';
      b.onclick = ()=>{
        if (i===pos || !finish()) return;
        tray.opened.add(i);
        pos=i;
        loadCard();
      };
      return b;
    }));
  }
  function store(){
    drafts[pos] = {url:getCurrentCardUrl(cardData()),state:JSON.parse(JSON.stringify({...state,unwrapData:null})),design,applied,selection,scratchMode,manualLayout};
    paint();
  }
  function finish(){
    if(snapshot)return endCard(true);
    if(drafts[pos])store();
    return true;
  }
  function loadCard(){
    const d=drafts[pos];
    selection=d?.selection??0;
    manualLayout=d?.manualLayout??null;
    if(d){
      Object.assign(state,d.state,{emojis:[...d.state.emojis]});
      scratchMode=d.scratchMode;
      applied=d.applied;
      setPostmark(state.postmark);
      setCoverIndex(state.coverIndex);
      setDesign(d.design);
      refreshPhoto();
      showScreen('result');
      beginCard();
    }else{
      state.rich=null;
      writeFromBox(tray.ids[pos]);
    }
    snapshot.fromHero=false;
    paint();
  }
  boxSession={store,leave(){panel.remove();boxSession=null;}};
  download.onclick=()=>{
    if(!finish())return;
    if(drafts.some(d=>needsCardFile(d.url)))return showToast(uiPhrase('Save long cards individually as files.'));
    if(!confirm(uiPhrase('This file contains all six wishes. Keep it private. Photos are excluded.')))return;
    const lines=drafts.map(d=>(d.state.recipient||coverNames[d.state.coverIndex])+'\n'+d.url);
    const link=document.createElement('a');
    link.href=URL.createObjectURL(new Blob([lines.join('\n\n')],{type:'text/plain;charset=utf-8'}));
    link.download='christmas-card-links.txt';
    link.click();
    setTimeout(()=>URL.revokeObjectURL(link.href),30000);
  };
  copy.onclick=event=>{
    if(snapshot&&!endCard(true))return;
    shareCard(event);
  };
  mail.onclick=()=>{
    if(snapshot&&!endCard(true))return;
    if(applied&&!confirm(uiPhrase("Your photo stays on this device. The link won’t include it. Use Save PNG to keep it on the card. Copy the link anyway?")))return;
    const url=getCurrentCardUrl(cardData());
    if(url.length>1800)return showToast(uiPhrase('Use Copy link for longer messages.'));
    location.href='mailto:?subject=Merry%20Christmas&body='+encodeURIComponent(url);
  };
  loadCard();
}
