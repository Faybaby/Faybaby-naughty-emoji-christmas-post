const collectionButton = byId('open-collection');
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
const singleButton = byId('single-envelope'),
  slot = byId('collection-slot');
let collection = null,
  loadingBoxes = false;
function closeCollection() {
  collection?.();
  collection = null;
}
function switchCollection(show) {
  screenHero.toggleAttribute('data-boxes', show);
  collectionButton.setAttribute('aria-pressed', String(show));
  singleButton.setAttribute('aria-pressed', String(!show));
  if (show) showCollection();
  else closeCollection();
  restartHeroAuto();
}
async function showCollection() {
  if (
    loadingBoxes ||
    collection ||
    screenHero.classList.contains('hidden') ||
    !screenHero.hasAttribute('data-boxes')
  )
    return;
  loadingBoxes = true;
  try {
    const { openCollection } = await import('BOX_MODULE');
    if (!screenHero.classList.contains('hidden') && screenHero.hasAttribute('data-boxes')) {
      collection = openCollection(
        slot,
        BOX_GROUPS,
        covers.map((src, i) => ({ src, name: coverNames[i] })),
        uiPhrase,
        writeFromBox,
        reduced,
        measureHero,
      );
    }
  } catch (error) {
    console.warn(error);
    measureHero('fallback');
    switchCollection(false);
    showToast(uiPhrase('Could not load the set.'));
  } finally {
    loadingBoxes = false;
  }
}
function selectHero(show) {
  if (show === screenHero.hasAttribute('data-boxes')) return;
  measureHero('switch');
  switchCollection(show);
}
collectionButton.onclick = () => selectHero(true);
singleButton.onclick = () => selectHero(false);
collectionButton.setAttribute('aria-pressed',String(screenHero.hasAttribute('data-boxes')));
singleButton.setAttribute('aria-pressed',String(!screenHero.hasAttribute('data-boxes')));
