// Original assignment is immutable. Only the first uninterrupted exposure
// can count as a direct click. A user-initiated switch is a separate goal.
function heroExperiment(root) {
  const arm = root.dataset.arm;
  const params = new URLSearchParams(location.search);
  const excluded = location.pathname !== '/' || params.has('hero') || params.has('preset') ||
    (location.hash && location.hash !== '#card-maker');
  if (excluded) return () => {};
  const name = goal => 'hero_' + arm + '_' + goal;
  let exposed = false, switched = false, acted = false, direct = false;
  function view() {
    if (exposed || acted || switched || document.hidden || root.classList.contains('hidden')) return;
    const rect = root.querySelector('.box-links').getBoundingClientRect();
    if (!rect.height || rect.bottom <= 0 || rect.top >= innerHeight) return;
    if (window.xmasMeasure?.(name('view'))) {
      exposed = true;
      try { localStorage.setItem('xmas-hero-v1',arm) } catch {}
    }
  }
  const observer = new IntersectionObserver(view);
  observer.observe(root.querySelector('.box-links'));
  document.addEventListener('visibilitychange', view);
  window.addEventListener('xmas-analytics-ready', view);
  return goal => {
    if (goal === 'fallback') {
      window.xmasMeasure?.('hero_box_load_failed');
      switched = true;
      return;
    }
    if (goal === 'box_load_failed' || goal === 'box_2d_fallback') {
      window.xmasMeasure?.('hero_' + goal);
      return;
    }
    if (goal === 'edit') {
      if (direct) window.xmasMeasure?.(name('edit'));
      return;
    }
    view();
    if (goal === 'switch') {
      if (!switched && exposed) window.xmasMeasure?.(name('switch'));
      switched = true;
      return;
    }
    if (acted || switched) return;
    acted = true;
    if (!exposed || (arm === 'single') !== (goal === 'single')) return;
    direct = true;
    window.xmasMeasure?.(name('click'));
    if (arm === 'box') window.xmasMeasure?.(name(goal));
  };
}
const measureHero = heroExperiment(screenHero);
