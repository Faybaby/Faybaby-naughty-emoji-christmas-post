// One print plate for the entire series, never derived from the chosen slot.
function printCarton(c, {name, ink, paper}, keyArt, i) {
  c.fillStyle = ink;
  c.fillRect(0,0,420,560);
  c.fillStyle = paper;
  c.fillRect(10,10,400,540);
  // Crop the original greeting away to give the character the full front.
  const w = keyArt.naturalWidth, h = keyArt.naturalHeight;
  const crop = Math.min(w, h * .74);
  c.drawImage(keyArt,(w-crop)/2,h-crop,crop,crop,14,106,392,392);
  c.textAlign = 'center';
  c.fillStyle = ink;
  c.font = 'bold 74px Georgia';
  c.fillText(name,210,84,369);
  c.font = 'bold 26px Arial';
  c.fillText('NORTH POLE POST   ✦   0'+(i+1),210,534,365);
  c.strokeStyle = '#ecc078';
  c.lineWidth = 5;
  c.strokeRect(11,11,398,538);
}

// Positions use carton units. The camera crops the portrait shot to the stage,
// leaving navigation and editor actions in the DOM.
export function boxScene(r, imgs, design, keyArt, series) {
  const {name, edition, ink, paper: stock} = design;
  const T = window.THREE;
  const scene = new T.Scene(),
    cam = new T.PerspectiveCamera(30, 390 / 800, 0.1, 90);
  cam.position.z = 18.9;
  const PI = Math.PI,
    sin = Math.sin,
    cos = Math.cos,
    clamp = (t) => Math.max(0, Math.min(t, 1)),
    ease = (t) => t * t * (3 - 2 * t),
    at = (t, a, b) => ease(clamp((t - a) / (b - a)));
  function group(parent, x = 0, y = 0, z = 0) {
    let o = new T.Group();
    parent.add(o);
    o.position.set(x, y, z);
    return o;
  }
  function letters(c, s, font, x, y, color = '#ffe2a3') {
    c.fillStyle = color;
    c.textAlign = 'center';
    c.font = font;
    c.fillText(s, x, y);
  }
  function tex(w, h, paint) {
    let a = document.createElement('canvas');
    a.width = w;
    a.height = h;
    let c = a.getContext('2d');
    paint(c, w, h);
    let t = new T.CanvasTexture(a);
    t.colorSpace = T.SRGBColorSpace;
    t.anisotropy = 4;
    return t;
  }
  function paper(c, w, h, col) {
    c.fillStyle = col;
    c.fillRect(0, 0, w, h);
    let grad = c.createLinearGradient(0, 0, w, 0.2 * h);
    ['#fff4', '#fff0', '#0001', '#0000', '#0004'].forEach((v, i) =>
      grad.addColorStop([0, 0.03, 0.66, 0.965, 1][i], v),
    );
    c.fillStyle = grad;
    c.fillRect(0, 0, w, h);
    c.strokeStyle = '#edc279';
    c.lineWidth = 4;
    c.strokeRect(9, 9, w - 18, h - 18);
    c.lineWidth = 1.5;
    c.strokeRect(17, 17, w - 34, h - 34);
  }
  const cube = new T.BoxGeometry(),
    mat = new Map();
  function material(m) {
    if (!mat.has(m)) mat.set(m, new T.MeshLambertMaterial(m.isTexture ? { map: m } : { color: m }));
    return mat.get(m);
  }
  function block(parent, w, h, d, x, y, z, m) {
    let b = new T.Mesh(cube, Array.isArray(m) ? m.map(material) : material(m));
    b.scale.set(w, h, d);
    b.position.set(x, y, z);
    parent.add(b);
    return b;
  }
  scene.add(new T.AmbientLight(0xfff4ea, 1.7));
  const sun = new T.DirectionalLight(0xfff8ec, 2.1);
  sun.position.set(-3, 6, 5);
  scene.add(sun);
  let rim = new T.DirectionalLight(0xffdeab, 1.15);
  rim.position.set(4, 3, -4);
  scene.add(rim);
  const red = ink,
    gold = '#ecc078',
    pine = '#10463c',
    inside = '#45251d',
    cream = '#fff2cb';
  const tray = group(scene),
    base = group(tray, 0, -1.71, 0);
  const front = tex(1200, 166, (c, w, h) => {
    paper(c, w, h, red);
    letters(c, '✦    N O R T H   P O L E    P O S T    ✦', 'bold 55px Georgia', 600, 103, stock);
  });
  const stripes = tex(600, 110, (c, w, h) => {
    c.fillStyle = cream;
    c.fillRect(0, 0, w, h);
    c.transform(1, 0, -0.6, 1, 0, 0);
    for (let i = 0; i < 800; i += 45) {
      c.fillStyle = i % 90 ? pine : red;
      c.fillRect(i, 0, 23, h);
    }
  });
  // Three-print editions use a shallow one-row tray.
  const shallow = imgs.length === 3;
  const inset = shallow ? 1.22 : 0;
  block(base, 3.76, 0.12, 2.59-inset, 0, 0, inset/2, red);
  if (!shallow) block(base, 3.64, 0.57, 1.21, 0, 0.33, -0.61, inside);
  block(base, 3.79, 0.48, 0.1, 0, 0.29, 1.27, [red, red, gold, red, front, red]);
  for (let j of [-1, 1]) {
    block(base, 0.09, 0.48, 2.52-inset, j * 1.85, 0.29, -0.02+inset/2, [stripes, stripes, gold, red, red, red]);
    if (!shallow) block(base, 0.09, 0.59, 1.26, j * 1.85, 0.81, -0.65, [red, red, gold, red, red, red]);
  }
  const board = tex(1200, 440, (c, w, h) => {
    paper(c, w, h, ink);
    c.save();
    c.beginPath();
    c.arc(235,220,194,0,PI*2);
    c.clip();
    const width = keyArt.naturalWidth, height = keyArt.naturalHeight;
    const crop = Math.min(width, height*.73);
    c.drawImage(keyArt,(width-crop)/2,height-crop,crop,crop,41,26,388,388);
    c.restore();
    c.lineWidth = 7;
    c.stroke();
    letters(c, 'VOL. '+String(series+1).padStart(2,'0')+'    ✦    '+imgs.length+' BLIND BOXES', 'bold 39px Arial', 810, 103, stock);
    c.font = 'bold 165px Georgia';
    c.fillText(name,810,268,699);
    letters(c, edition, '92px Pen', 799, 373, stock);
  });
  block(base, 3.78, 3.62, 0.12, 0, 1.82, -1.29+inset, red);
  block(base, 3.77, 1.44, 0.05, 0, 2.94, -1.218+inset, [gold, gold, gold, gold, board, red]);
  const boxes = imgs.map((img, i) => {
    let col = ink,
      root = group(scene),
      pos = new T.Vector3(i < imgs.length-3 ? (i-(imgs.length-4)/2)*1.19 : (i-imgs.length+2)*1.19,
        (i < imgs.length-3 ? 0.64 : 0.08) - 1.71, i < imgs.length-3 ? -0.61 : 0.61);
    let top = tex(420, 420, (c, w, h) => {
      paper(c, w, h, col);
      c.fillStyle = stock; c.font = 'bold 71px Georgia'; c.textAlign = 'center';
      c.fillText(name,210,104,365);
      letters(c, '0' + (i + 1), 'bold 163px Georgia', 210, 270, stock);
      letters(c, 'N O R T H   P O L E', 'bold 24px Arial', 210, 347);
    });
    let side = tex(420, 560, (c, w, h) => {
      paper(c, w, h, col);
      letters(c, '✦', '72px Georgia', 210, 153);
      letters(c, 'For you', '109px Pen', 202, 310);
      letters(c, 'P O S T    •    0' + (i + 1), 'bold 24px Arial', 210, 455);
    });
    const pic = tex(420, 560, c => printCarton(c, design, keyArt, i));
    block(root, 1.12, 1.5, 0.023, 0, 0.75, 0.542, [gold, gold, gold, col, pic, inside]);
    block(root, 1.12, 1.5, 0.023, 0, 0.75, -0.542, [gold, gold, gold, col, inside, col]);
    block(root, 1.09, 0.03, 1.07, 0, 0.016, 0, inside);
    const wings = [];
    for (let j of [-1, 1]) {
      block(root, 0.022, 1.5, 1.06, j * 0.55, 0.75, 0, [
        j > 0 ? side : inside,
        j < 0 ? side : inside,
        gold,
        col,
        col,
        col,
      ]);
      let flap = group(root, j * 0.54, 1.495, 0);
      wings.push(flap);
      block(flap, 0.49, 0.014, 1.025, -j * 0.245, 0, 0, [gold, gold, col, cream, col, col]);
    }
    let liner = tex(420, 420, (c, w, h) => {
      paper(c, w, h, '#eec88b');
      letters(c, '✦', '60px Georgia', 210, 135, red);
      letters(c, 'For you', '99px Pen', 206, 247, red);
      letters(c, 'N O R T H   P O L E', 'bold 19px Arial', 210, 320, red);
    });
    let lid = group(root, 0, 1.524, -0.542);
    block(lid, 1.12, 0.032, 1.106, 0, 0, 0.553, [col, col, top, liner, gold, col]);
    let tab = group(lid, 0, 0, 1.093);
    block(tab, 0.91, 0.012, 0.195, 0, 0, 0.097, [gold, gold, col, cream, col, col]);
    let card = group(root, 0, 0.755, 0.15);
    block(card, 1.006, 1.353, 0.028, 0, 0, 0, [
      gold,
      gold,
      gold,
      cream,
      tex(420, 560, (c, w, h) => c.drawImage(img, 0, 0, w, h)),
      side,
    ]);
    return { root, pos, wings, lid, tab, card };
  });

  function draw(t, seconds, chosen, opened) {
    const f = (a, b) => at(t, a, b);
    // Release the selected box before pulling the display away.
    const lift = f(0.72, 1.74),
      zoom = f(1.54, 2.89),
      back = f(6.7, 7.55),
      leave = f(6.5, 7.4);
    const pull = f(4.06, 5.48),
      out = f(4.73, 5.78);
    tray.rotation.order = 'YXZ';
    tray.rotation.set(0.56 + 0.035 * sin(seconds), -0.28 + 0.055 * sin(seconds * 1.6), 0, 'YXZ');
    tray.position.set(0, -0.19 - 9.6 * (zoom - back), -1.4 * (zoom - back));
    tray.updateMatrixWorld();
    boxes.forEach(({ root, pos, lid, wings, card, tab }, i) => {
      let a = i === chosen;
      card.visible = a && t >= 3.75;
      root.visible = a ? t < 7.38 : !opened.has(i);
      let p = pos.clone();
      if (a) p.y += 1.93 * lift - 0.065 * f(0.53, 0.72);
      root.position.copy(p.applyMatrix4(tray.matrixWorld));
      root.quaternion.copy(tray.quaternion);
      if (!a) {
        lid.rotation.x = 0;
        tab.rotation.x = 1.55;
        wings.forEach((w) => (w.rotation.z = 0));
        card.position.set(0, 0.755, 0.15);
        card.rotation.set(0, 0, 0);
        card.scale.setScalar(1);
        return;
      }
      let roll = sin(zoom * PI);
      root.position.y += 9.6 * (zoom - back);
      root.position.z += 1.4 * (zoom - back);
      root.position.lerp(new T.Vector3(0, -0.86 - 0.38 * f(3.1, 4) - 4.94 * out - 6 * leave, 8.99), zoom);
      root.quaternion.slerp(
        new T.Quaternion().setFromEuler(
          new T.Euler(0.35 - 0.345 * pull, -0.34 + 0.34 * pull, -0.15 * roll + 0.045 * sin(zoom * PI * 2), 'YXZ'),
        ),
        zoom,
      );
      root.rotation.z += 0.055 * sin(lift * PI) - 0.035 * f(3.05, 3.23) + 0.035 * f(3.23, 3.55);
      lid.rotation.x = -2.15 * f(3.19, 3.97) + 0.13 * f(3.97, 4.25);
      tab.rotation.x = 1.55 * (1 - f(3.16, 3.54));
      wings[0].rotation.z = 1.94 * f(3.65, 4.21);
      wings[1].rotation.z = -2.02 * f(3.78, 4.32);
      card.position.y = 0.755 + 1.87 * pull + 3.7 * out;
      card.position.z = 0.15 + 1.34 * out;
      card.rotation.y = 0.26 * pull - 0.26 * out;
      card.rotation.z = -0.12 * pull + 0.14 * out;
      card.scale.setScalar(1 + 0.17 * out);
      card.position.y -= 0.05 * sin(leave * PI);
      if (t > 5.78) {
        card.position.y += 0.022 * sin((t - 5.78) * 3);
      }
    });

    // Frame the full carton tightly on the homepage and leave space above the lid in the close-up.
    const height = chosen < 0 ? 405 : 540;
    cam.setViewOffset(390, 800, 0, chosen < 0 ? 206 : 110, 390, height);
    r.render(scene, cam);
  }
  function pick(x, y, opened) {
    const ray = new T.Raycaster();
    ray.setFromCamera({ x: x * 2 - 1, y: 1 - 2 * y }, cam);
    const hits = ray.intersectObjects(
      boxes.filter((_, i) => !opened.has(i)).map((b) => b.root),
      true,
    );
    if (!hits.length) return -1;
    let obj = hits[0].object;
    while (obj.parent !== scene) obj = obj.parent;
    return boxes.findIndex((b) => b.root === obj);
  }
  function dispose() {
    cube.dispose();
    for (const m of mat.values()) {
      m.map?.dispose();
      m.dispose();
    }
    mat.clear();
  }
  return { draw, pick, dispose };
}
