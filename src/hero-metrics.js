function heroExperiment(root) {
  const arm = root.dataset.arm;
  const params = new URLSearchParams(location.search);
  const excluded = !['/','/christmas-cards/'].includes(location.pathname) || params.has('hero') || params.has('preset') ||
    (location.hash && location.hash !== '#card-maker');
  if (excluded) return () => {};
  const name = goal => 'hero_' + arm + '_' + goal;
  let current = arm, rotated = false;
  const surface = root.querySelector(arm === 'box' ? '#collection-slot' : '.mail');
  let exposed = false, fellBack = false, acted = false, direct = false;
  function view() {
    if (exposed || acted || fellBack || document.hidden || root.classList.contains('hidden')) return;
    const rect = surface.getBoundingClientRect();
    if (!rect.height || rect.bottom <= 0 || rect.top >= innerHeight) return;
    if (window.xmasMeasure?.(name('view'))) {
      exposed = true;
      try { localStorage.setItem('xmas-hero-v1',arm) } catch {}
    }
  }
  const observer = new IntersectionObserver(view);
  observer.observe(surface);
  document.addEventListener('visibilitychange', view);
  window.addEventListener('xmas-analytics-ready', view);
  return goal => {
    if (goal === 'slide_box' || goal === 'slide_single') {
      const next = goal.slice(6);
      if (next === current || fellBack) return;
      rotated = true;
      current = next;
      if (exposed) window.xmasMeasure?.('carousel_'+current+'_view');
      return;
    }
    if (goal === 'fallback') {
      window.xmasMeasure?.('hero_box_load_failed');
      fellBack = true;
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
    if (rotated) {
      if (exposed && !fellBack) window.xmasMeasure?.('carousel_'+current+'_click');
      return;
    }
    if (acted || fellBack) return;
    acted = true;
    if (!exposed || (arm === 'single') !== (goal === 'single')) return;
    direct = true;
    window.xmasMeasure?.(name('click'));
    if (arm === 'box') window.xmasMeasure?.(name(goal));
  };
}
const measureHero = heroExperiment(screenHero);
