/* Flecks of leaf gold, folded petals and plum blossoms at the edge of the sheet. */
(() => {
  'use strict';
  const active = new WeakMap();
  const tau = Math.PI * 2, random = Math.random, cos = Math.cos, sin = Math.sin;
  const mix = (lo, hi) => lo + (hi - lo) * random();
  const bound = n => Math.max(0, Math.min(n, 1));
  const smooth = n => { n = bound(n); return n * n * (3 - 2 * n); };
  const noop = () => {};
  const petal = new Path2D('M0 11 C-5 7 -11 -4 -5 -10 Q-1 -13 1 -8 Q3 -13 7 -10 C12 -5 4 7 0 11Z');
  const vein = new Path2D('M0 11 Q-3 1 1 -8 Q3 -13 7 -10 C12 -5 4 7 0 11Z');
  const flake = new Path2D('M-5 0L-1 -5L4 -3L6 0L1 5L-2 3Z');
  const foil = new Path2D('M0 -12 Q1 -1 9 0 Q1 1 0 12 Q-1 1 -9 0 Q-1 -1 0 -12Z');
  const facets = new Path2D('M0 -12 Q1 -1 9 0H0Z M0 12 Q-1 1 -9 0H0Z');
  function fill(g, path, ink) { g.fillStyle = ink; g.fill(path); }
  function dot(g, x, y, r, ink) {
    g.beginPath(); g.arc(x, y, r, 0, tau); g.fillStyle = ink; g.fill();
  }
  function plum(g, ink) {
    for (let i = 0; i < 5; ++i) {
      g.rotate(tau / 5);
      g.save(); g.translate(0, -4.3); g.scale(.43, .45);
      fill(g, petal, ink); fill(g, vein, '#fff0c74d');
      g.restore();
      dot(g, 0, -3.2, .65, '#ffdf89');
    }
    dot(g, 0, 0, 1.85, '#e7aa47');
    dot(g, -.3, -.3, .94, '#fff0ae');
  }

  window.paperBloom = ({host = document.body, anchor, color = '#cb2419', soft = false} = {}) => {
    if (!host) return noop;
    active.get(host)?.();
    const quiet = matchMedia('(prefers-reduced-motion: reduce)');
    if (quiet.matches || !anchor?.isConnected || !host.isConnected) return noop;
    const r = anchor.getBoundingClientRect();
    const span = Math.min(r.width, r.height), cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    if (!span) return noop;
    const w = innerWidth, h = innerHeight;
    const dpr = Math.min(2, devicePixelRatio || 1, Math.sqrt(1640000 / (w * h)));
    const sheet = document.createElement('canvas');
    sheet.setAttribute('aria-hidden', 'true');
    sheet.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:20;contain:strict';
    sheet.width = Math.ceil(w * dpr); sheet.height = Math.ceil(h * dpr);
    const g = sheet.getContext('2d');
    if (!g) return noop;
    const unit = Math.max(.81, Math.min(1.34, span / 335));
    const life = soft ? 800 : 2400;
    const count = soft ? 16 : span < 320 ? 73 : 87;
    const leaves = [];
    const gold = ['#c08828','#e8b24f','#ffdb82','#b77a25','#fff1bb'];
    for (let i = 0; i < count; i++) {
      const kind = soft ? (i % 4 ? 'seed' : 'leaf') :
        i % 19 === 0 ? 'plum' : i % 6 === 1 ? 'petal' :
        i % 5 === 2 ? 'glint' : i % 3 ? 'seed' : 'leaf';
      // Open towards the two side margins and leave space for the inscription.
      const a = (i % 2 ? Math.PI : 0) + mix(-1.26, 1.26);
      const large = kind === 'plum' || kind === 'petal';
      const origin = span * mix(.33,.46);
      const sideRoom = ((cos(a) > 0 ? w-cx : cx)-12) / Math.abs(cos(a));
      const reach = Math.min((soft ? mix(.06,.15) : mix(.14,.47)) * span,
        Math.max(.09*span,(sideRoom-origin)*mix(.65,1.15)));
      const delay = soft ? random() * 130 : large ? mix(85,355) : mix(0,460);
      const duration = soft ? mix(340, life - delay) : large ? mix(1330,life-delay) :
        kind === 'glint' ? mix(440,1030) : mix(610, life - delay);
      leaves.push({
        kind, delay, duration, a, origin, reach,
        size: unit * (soft ? .47 : 1) * mix(.48, 1.06) * (kind === 'plum' ? 1.28 : 1),
        spin: mix(-2.6,2.6), tilt: random() * tau,
        wind: mix(.04,.13) * span, gravity: span * (duration / life) ** 2 * (soft ? .07 : .63),
        ink: large ? (i % 4 ? color : '#e87754') : gold[i % gold.length]
      });
    }
    const rays = Array.from({length:soft ? 5 : 21}, (_, i) => ({
      angle: (i % 2 ? Math.PI : 0) + mix(-1.34,1.34),
      start: span * mix(.36,.45), length: span * mix(.16,.31), delay: random() * 164
    }));
    host.append(sheet);
    let handle = 0, gone = false;
    function stop() {
      if (gone) return;
      gone = true;
      cancelAnimationFrame(handle);
      host.removeEventListener('close', stop);
      window.removeEventListener('resize', stop);
      sheet.remove(); sheet.width = sheet.height = 1;
      if (active.get(host) === stop) active.delete(host);
    }
    host.addEventListener('close', stop);
    window.addEventListener('resize', stop);
    active.set(host, stop);
    const start = performance.now();
    function frame(now) {
      const ms = now - start;
      if (ms >= life || !anchor.isConnected || !sheet.isConnected || quiet.matches) return stop();
      g.setTransform(dpr,0,0,dpr,0,0);
      g.clearRect(0,0,w,h);
      g.translate(cx,cy);
      // Thin tapered rays run ahead of the petals and fade before the paper settles.
      for (const p of rays) {
        const f = (ms-p.delay)/(soft ? 270 : 490);
        if (f <= 0 || f >= 1) continue;
        const x = p.start + p.length * (1 - (1-f)**3);
        g.save(); g.rotate(p.angle);
        g.globalAlpha = sin(f*Math.PI) * (soft ? .32 : .72);
        g.beginPath(); g.moveTo(x-p.length*.52*(1-f),0);
        g.lineTo(x,-unit); g.lineTo(x,unit); g.closePath();
        g.fillStyle = '#e4aa4f'; g.fill();
        dot(g,x+4,0,1.6*unit,'#fff5c5');
        g.restore();
      }
      for (const p of leaves) {
        const f = (ms-p.delay)/p.duration;
        if (f <= 0 || f >= 1) continue;
        const distance = p.origin + p.reach * (1 - (1-f)**3);
        const angle = p.tilt + f * p.spin;
        const x = cos(p.a)*distance + sin(angle*3) * f*p.wind;
        const y = sin(p.a)*distance - p.reach*.34*sin(Math.PI*f) + p.gravity*f*f;
        if (Math.abs(x+cx-w/2)>w/2+24 || Math.abs(y+cy-h/2)>h/2+24) continue;
        const margin = smooth((Math.abs(x)/span-.17)/.24);
        const alpha = smooth(f*10) * smooth((1-f)*3.4) * (.22+.78*margin);
        const flip = cos(angle*1.7 + tau*f);
        const size = p.size * (.58 + smooth(f*5)*.42);
        g.save();
        g.globalAlpha = alpha * (soft ? .69 : .94);
        g.translate(x,y);
        if (p.kind === 'seed') {
          dot(g,0,0,2.5*size*(.72+.28*flip),p.ink);
          dot(g,-.3,-.3,size,'#fff1af');
        } else if (p.kind === 'glint') {
          g.rotate(angle*.22);
          const s = (.7+.27*flip)*size;
          g.scale(s,s); fill(g,foil,'#d1922c'); fill(g,facets,'#fff7cc');
          dot(g,0,0,1.9,'#fffaf1');
        } else {
          g.rotate(angle); g.scale(size*flip,size);
          if (p.kind === 'plum') plum(g,p.ink);
          else if (p.kind === 'petal') {
            fill(g,petal,p.ink);
            fill(g,vein,flip>0 ? '#ffdeb24f' : '#70111147');
            dot(g,-1.7,-6,1.15,'#fac971'); dot(g,-3.3,-3,.63,'#ffdf80');
          } else {
            fill(g,flake,flip>0 ? p.ink : '#c18e3c');
            g.beginPath();g.moveTo(-5,0);g.lineTo(-1,-5);g.lineTo(6,0);
            g.fillStyle = '#ffedac';g.fill();
          }
        }
        g.restore();
      }
      handle = requestAnimationFrame(frame);
    }
    handle = requestAnimationFrame(frame);
    return stop;
  };
})();
