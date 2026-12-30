// The same foil and pine details are printed on the tray, lids and flat picker.
function holly(c,x,y,size){
  c.save();
  c.translate(x,y);
  c.scale(size,size);
  for(const side of [-1,1]){
    c.save();
    c.scale(side,1);
    for(let i=0;i<3;i++){
      c.rotate(-.47);
      c.fillStyle=['#10513f','#197054','#134b38'][i];
      c.strokeStyle='#ebc07b';
      c.lineWidth=2;
      c.beginPath();
      c.moveTo(0,0);
      c.quadraticCurveTo(23,-25,41,-11);
      c.quadraticCurveTo(57,-29,85,0);
      c.quadraticCurveTo(57,29,41,11);
      c.quadraticCurveTo(23,25,0,0);
      c.fill();c.stroke();
      c.lineTo(68,0);c.stroke();
    }
    c.restore();
  }
  for(const [a,b] of [[-15,-11],[15,-11],[0,10]]){
    c.beginPath();
    c.arc(a,b,16,0,2*Math.PI);
    c.fillStyle='#c71930';c.fill();c.stroke();
    c.fillStyle='#ffcab2';c.beginPath();c.arc(a-5,b-6,4,0,2*Math.PI);c.fill();
  }
  c.restore();
}
function peppermint(c,w,y){
  c.save();
  c.translate(0,y);
  c.fillStyle='#fff1cd';c.fillRect(0,0,w,15);
  c.transform(1,0,-.72,1,0,0);
  for(let x=0;x<w+40;x+=38){
    c.fillStyle='#c32532';c.fillRect(x,0,17,15);
    c.fillStyle='#135640';c.fillRect(x+23,0,6,15);
  }
  c.restore();
}
function printCarton(c,{name,ink,paper},keyArt){
  c.fillStyle=ink;c.fillRect(0,0,420,560);
  peppermint(c,420,0);peppermint(c,420,545);
  c.strokeStyle='#f5cb78';c.lineWidth=4;c.strokeRect(10,23,400,514);
  c.textAlign='center';c.fillStyle=paper;
  c.font='bold 79px Georgia';c.fillText(name,210,103,350);
  const w=keyArt.naturalWidth,h=keyArt.naturalHeight;
  const crop=Math.min(w,h*.74);
  c.save();
  c.beginPath();
  c.roundRect(27,124,366,366,[96,96,18,18]);
  c.clip();
  c.drawImage(keyArt,(w-crop)/2,h-crop,crop,crop,27,124,366,366);
  c.restore();
  c.lineWidth=7;c.stroke();
  for(const x of [48,372])holly(c,x,178,.68);
  c.font='bold 24px Georgia';
  c.fillText('CHRISTMAS EDITION',210,523);
}

function letters(c, s, font, x, y, color = '#ffe2a3') {
  c.fillStyle = color;
  c.textAlign = 'center';
  c.font = font;
  c.fillText(s, x, y);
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

// Both renderers draw the same edition and hide the same six individual prints.
function cartonDetails({name,edition,ink,paper:stock},keyArt){
  const red=ink,PI=Math.PI;
  const paintFront=(c, w, h) => {
    paper(c, w, h, red);
    peppermint(c,w,0);
    peppermint(c,w,h-15);
    letters(c, 'N O R T H   P O L E    P O S T', 'bold 55px Georgia', 600, 103, stock);
    for(const x of [110,1090])holly(c,x,109,1);
  };
  const paintBoard=(c, w, h) => {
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
    holly(c,235,405,1.24);
    peppermint(c,w,0);
    peppermint(c,w,h-15);
    for(const x of [62,1136])letters(c,'✦','61px Georgia',x,84);
    letters(c, '✦   CHRISTMAS EDITION   ✦', 'bold 39px Arial', 810, 103, stock);
    c.font = 'bold 165px Georgia';
    c.fillText(name,810,268,699);
    letters(c, edition, '92px Pen', 799, 373, stock);
  };
  const paintLid=(c,w,h)=>{
    paper(c,w,h,ink);
    for(const x of [63,357])for(const y of [84,379])letters(c,'✦','51px Georgia',x,y,stock);
    c.translate(210,210);
    function satin(x1,y1,x2,y2){
      const grad=c.createLinearGradient(x1,y1,x2,y2);
      ['#965021','#ffc870','#fff0b2','#e4a04a','#a65c20','#ffdd84'].forEach((v,i)=>grad.addColorStop(i/5,v));
      return grad;
    }
    for(let k=0;k<2;k++){
      c.rotate(PI/2);
      c.fillStyle=satin(0,-27,0,27);
      c.fillRect(-210,-27,420,54);
    }
    c.rotate(PI);
    c.translate(0,-17);
    c.shadowColor='#321009aa';c.shadowBlur=10;c.shadowOffsetY=8;
    for(const sign of [-1,1]){
      c.save();
      c.scale(sign,1);
      c.fillStyle=satin(30,74,93,39);
      c.fill(new Path2D('M0 0 Q60 16 140 129 L85 116 70 162 Q54 85 0 15Z'));
      c.fillStyle=satin(0,-95,0,58);
      c.fill(new Path2D('M0 0 C96 -98 154 -130 163 -6 C166 71 86 52 0 15Z'));
      c.shadowColor='transparent';
      c.fillStyle=satin(0,45,0,-90);
      c.fill(new Path2D('M8 9 Q140 -43 150 17 Q121 58 8 9Z'));
      c.restore();
    }
    c.fillStyle=satin(-30,0,30,0);
    c.beginPath();c.roundRect(-31,-33,62,70,17);c.fill();
  };
  return {paintFront,paintBoard,paintLid};
}

// Positions use carton units. The camera crops the portrait shot to the stage,
// leaving navigation and editor actions in the DOM.
export function boxScene(r, imgs, design, keyArt) {
  const {ink, paper: stock} = design;
  const {paintFront,paintBoard,paintLid}=cartonDetails(design,keyArt);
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
  const front = tex(1200, 166, paintFront);
  const stripes = tex(600, 110, (c, w, h) => {
    c.fillStyle = cream;
    c.fillRect(0, 0, w, h);
    c.transform(1, 0, -0.6, 1, 0, 0);
    for (let i = 0; i < 800; i += 45) {
      c.fillStyle = i % 90 ? pine : red;
      c.fillRect(i, 0, 23, h);
    }
  });
  block(base, 3.76, 0.12, 2.59, 0, 0, 0, red);
  block(base, 3.64, 0.57, 1.21, 0, 0.33, -0.61, inside);
  block(base, 3.79, 0.48, 0.1, 0, 0.29, 1.27, [red, red, gold, red, front, red]);
  for (let j of [-1, 1]) {
    block(base, 0.09, 0.48, 2.52, j * 1.85, 0.29, -0.02, [stripes, stripes, gold, red, red, red]);
    block(base, 0.09, 0.59, 1.26, j * 1.85, 0.81, -0.65, [red, red, gold, red, red, red]);
  }
  const board = tex(1200, 440, paintBoard);
  block(base, 3.78, 3.62, 0.12, 0, 1.82, -1.29, red);
  block(base, 3.77, 1.44, 0.05, 0, 2.94, -1.218, [gold, gold, gold, gold, board, red]);
  // One common wrapper for every slot. Only the inner print varies.
  const col = ink;
  const top = tex(420,420,paintLid);
  const side = tex(420,560,(c,w,h)=>{
    paper(c,w,h,ink);
    holly(c,210,158,1.27);
    letters(c,'For you','109px Pen',202,310);
    letters(c,'N O R T H   P O L E','bold 24px Arial',210,455);
  });
  const pic = tex(420,560,c=>printCarton(c,design,keyArt));
  const boxes = imgs.map((img, i) => {
    const root = group(scene),
      pos = new T.Vector3(((i%3)-1)*1.19, (i<3 ? .64 : .08)-1.71, i<3 ? -.61 : .61);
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

  function draw(t, seconds, chosen, opened, frontOn = false, orbit = null) {
    const f = (a, b) => at(t, a, b);
    // Release the selected box before pulling the display away.
    const lift = f(0.72, 1.74),
      zoom = f(1.54, 2.89),
      back = f(6.7, 7.55),
      leave = f(6.5, 7.4);
    const pull = f(4.06, 5.48),
      out = f(4.73, 5.78);
    tray.rotation.order = 'YXZ';
    // Keep a level, front-facing tray at rest. Only a desktop hold supplies yaw.
    const preview = !frontOn && chosen < 0 && orbit !== null;
    const yaw = preview ? orbit : 0;
    tray.rotation.set(0.56 + 0.035 * sin(seconds), yaw, 0, 'YXZ');
    // Give the diagonal and rear corners room to turn in the canvas.
    cam.position.z = 18.9 + (preview ? 2.2 * Math.abs(sin(yaw / 2)) + 1.8 * Math.abs(sin(2 * yaw)) + 1.1 * Math.abs(sin(yaw)) : 0);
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
