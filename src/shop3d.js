import * as THREE from 'three';

// Procedural low-poly cel-shaded cartoon street at sunset.
// No external model files. Triangle budget ~15k, far under 50k.

export function createShopScene(canvas, opts = {}) {
  const reduced = !!opts.reduced;
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  } catch (e) {
    return null;
  }
  if (!renderer.getContext()) return null;

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.shadowMap.enabled = false;

  const scene = new THREE.Scene();
  scene.background = null;
  scene.fog = new THREE.Fog(0x5B2A86, 40, 120);

  const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 300);
  camera.position.set(0, 6, 22);
  camera.lookAt(0, 3, 0);

  // Sunset lighting
  const sun = new THREE.DirectionalLight(0xFF7A1A, 1.4);
  sun.position.set(-12, 10, 8);
  scene.add(sun);
  const rim = new THREE.DirectionalLight(0xFF3D81, 0.6);
  rim.position.set(10, 6, -10);
  scene.add(rim);
  const fill = new THREE.AmbientLight(0xFFC93C, 0.55);
  scene.add(fill);

  const mat = (color) => new THREE.MeshToonMaterial({
    color,
    gradientMap: (() => {
      const c = new Uint8Array([80, 160, 255]);
      const t = new THREE.DataTexture(c, 3, 1, THREE.RedFormat);
      t.needsUpdate = true;
      return t;
    })(),
  });

  const g = new THREE.Group();
  scene.add(g);

  // Ground road
  const road = new THREE.Mesh(new THREE.BoxGeometry(80, 1, 60), mat(0x2B0F4C));
  road.position.y = -0.5;
  g.add(road);
  // Dashed centre line
  for (let i = -6; i <= 6; i++) {
    const dash = new THREE.Mesh(new THREE.BoxGeometry(2, 0.1, 1.4), mat(0xFFF3DC));
    dash.position.set(i * 5, 0.06, 6);
    g.add(dash);
  }

  // The hero shop
  const shop = new THREE.Group();
  const body = new THREE.Mesh(new THREE.BoxGeometry(7, 5, 5), mat(0xFFC93C));
  body.position.y = 2.5;
  shop.add(body);
  const roof = new THREE.Mesh(new THREE.BoxGeometry(7.6, 0.5, 5.6), mat(0x170B26));
  roof.position.y = 5.2;
  shop.add(roof);
  // Awning (striped via two-tone slabs)
  for (let i = 0; i < 5; i++) {
    const stripe = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.25, 2.4), mat(i % 2 ? 0xFF3D81 : 0xFFF3DC));
    stripe.position.set(-2.8 + i * 1.4, 3.6, 3.2);
    stripe.rotation.x = 0.4;
    shop.add(stripe);
  }
  // Signboard
  const sign = new THREE.Mesh(new THREE.BoxGeometry(5.4, 1.3, 0.3), mat(0x170B26));
  sign.position.set(0, 4.6, 2.6);
  shop.add(sign);
  // Window + door
  const win = new THREE.Mesh(new THREE.BoxGeometry(2.6, 1.8, 0.2), mat(0x3FA9F5));
  win.position.set(-1.4, 1.6, 2.55);
  shop.add(win);
  const door = new THREE.Mesh(new THREE.BoxGeometry(1.3, 2.4, 0.2), mat(0x00C9A7));
  door.position.set(1.6, 1.2, 2.55);
  shop.add(door);
  shop.position.set(0, 0, -2);
  g.add(shop);

  // Neighbour buildings
  const bColors = [0x5B2A86, 0xFF7A1A, 0x00C9A7, 0x3FA9F5];
  const rand = mulberry(20190403);
  for (let side = -1; side <= 1; side += 2) {
    for (let i = 1; i <= 4; i++) {
      const h = 4 + rand() * 9;
      const b = new THREE.Mesh(new THREE.BoxGeometry(5 + rand() * 2, h, 5), mat(bColors[(i + (side > 0 ? 1 : 0)) % 4]));
      b.position.set(side * (8 + i * 7), h / 2, -2 - rand() * 4);
      g.add(b);
      // Windows
      const rows = Math.floor(h / 2.2);
      for (let r = 0; r < rows; r++) {
        const w = new THREE.Mesh(new THREE.BoxGeometry(0.9, 1, 0.2), mat(0xFFC93C));
        w.position.set(b.position.x + (rand() - 0.5) * 2, 1.4 + r * 2.2, b.position.z + 2.6);
        g.add(w);
      }
    }
  }

  // Palm-ish street lamps
  for (const x of [-14, 14]) {
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.2, 7, 6), mat(0x170B26));
    pole.position.set(x, 3.5, 4);
    g.add(pole);
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.6, 10, 8), mat(0xFFC93C));
    bulb.position.set(x, 7.2, 4);
    g.add(bulb);
  }

  // Capsule customers walking in
  const walkers = [];
  const walkerCols = [0xFF3D81, 0x3FA9F5, 0x00C9A7, 0xFF7A1A];
  for (let i = 0; i < 6; i++) {
    const p = new THREE.Group();
    const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.35, 0.7, 4, 8), mat(walkerCols[i % 4]));
    torso.position.y = 1;
    p.add(torso);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.3, 10, 8), mat(0xFFF3DC));
    head.position.y = 1.85;
    p.add(head);
    p.position.set(-24 - i * 4, 0, 2 + (i % 3) * 2.2);
    p.userData = { speed: 1.2 + rand() * 0.8, lane: p.position.z };
    g.add(p);
    walkers.push(p);
  }

  // Giant map pin, dropped on load
  const pin = new THREE.Group();
  const pinBody = new THREE.Mesh(new THREE.SphereGeometry(1.5, 16, 12), mat(0xFF3D81));
  const pinTip = new THREE.Mesh(new THREE.ConeGeometry(0.9, 2.2, 12), mat(0xFF3D81));
  pinTip.rotation.x = Math.PI;
  pinTip.position.y = -1.6;
  pinBody.position.y = 0.3;
  const pinDot = new THREE.Mesh(new THREE.SphereGeometry(0.55, 10, 8), mat(0xFFF3DC));
  pinDot.position.set(0, 0.3, 1.1);
  pin.add(pinBody, pinTip, pinDot);
  pin.position.set(0, 26, -2);
  pin.rotation.z = -0.2;
  g.add(pin);

  // Gold stars raining onto the signboard
  const starShape = new THREE.Shape();
  for (let i = 0; i < 10; i++) {
    const r = i % 2 ? 0.32 : 0.75;
    const a = (i / 10) * Math.PI * 2 - Math.PI / 2;
    const sx = Math.cos(a) * r, sy = Math.sin(a) * r;
    if (i === 0) starShape.moveTo(sx, sy); else starShape.lineTo(sx, sy);
  }
  starShape.closePath();
  const starGeo = new THREE.ExtrudeGeometry(starShape, { depth: 0.18, bevelEnabled: false });
  const stars = [];
  for (let i = 0; i < 5; i++) {
    const s = new THREE.Mesh(starGeo, mat(0xFFC93C));
    s.position.set(-2 + i * 1, 16 + i * 2, 0.8);
    s.rotation.z = (rand() - 0.5) * 0.6;
    s.userData = { delay: 1.2 + i * 0.25, targetY: 6.3, settled: false, spin: (rand() - 0.5) * 2 };
    g.add(s);
    stars.push(s);
  }

  // Intro animation state
  let t = 0;
  const pinStartY = 26, pinTargetY = 7.6;
  let pinDone = false;

  function resize() {
    const w = canvas.clientWidth || canvas.parentElement.clientWidth;
    const h = canvas.clientHeight || canvas.parentElement.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  resize();
  const ro = new ResizeObserver(resize);
  ro.observe(canvas.parentElement);

  // Parallax
  const target = { x: 0, y: 0 };
  function onPointer(e) {
    const nx = (e.clientX / window.innerWidth) * 2 - 1;
    const ny = (e.clientY / window.innerHeight) * 2 - 1;
    target.x = nx * 2.2;
    target.y = -ny * 1.2;
  }
  function onTilt(e) {
    target.x = (e.gamma || 0) / 30;
    target.y = ((e.beta || 0) - 45) / 60;
  }
  if (!reduced) {
    window.addEventListener('pointermove', onPointer, { passive: true });
    window.addEventListener('deviceorientation', onTilt, { passive: true });
  }

  let visible = true;
  const io = new IntersectionObserver((en) => { visible = en[0].isIntersecting; }, { threshold: 0.02 });
  io.observe(canvas);

  let raf = 0;
  let running = true;

  function tick() {
    raf = requestAnimationFrame(tick);
    if (!visible) return;
    t += reduced ? 0 : 1 / 60;

    // Pin drop with bounce
    if (!pinDone) {
      const drop = Math.min(t / 1.1, 1);
      const bounce = drop < 1
        ? (1 - Math.pow(1 - drop, 3))
        : 1 + Math.sin((t - 1.1) * 9) * Math.exp(-(t - 1.1) * 4) * 0.35;
      pin.position.y = pinStartY + (pinTargetY - pinStartY) * bounce;
      pin.rotation.z = -0.2 * (1 - Math.min(drop, 1)) - 0.04 * Math.sin(t * 2);
      if (t > 2.2) pinDone = true;
    } else {
      pin.position.y = pinTargetY + Math.sin(t * 1.6) * 0.15;
      pin.rotation.z = -0.04 * Math.sin(t * 1.4);
    }

    // Stars rain
    for (const s of stars) {
      const st = t - s.userData.delay;
      if (st < 0) continue;
      if (!s.userData.settled) {
        const d = Math.min(st / 0.7, 1);
        s.position.y = 16 + (s.userData.targetY - 16) * (1 - Math.pow(1 - d, 2));
        s.rotation.z += s.userData.spin * 0.05 * (1 - d);
        if (d >= 1) s.userData.settled = true;
      } else {
        s.position.y = s.userData.targetY + Math.sin(t * 2 + s.userData.delay * 3) * 0.08;
      }
    }

    // Walkers
    for (const w of walkers) {
      w.position.x += w.userData.speed * (reduced ? 0 : 1 / 60) * (w.position.x > -3 ? 1.6 : 1);
      w.position.y = Math.abs(Math.sin(t * 6 + w.userData.lane)) * 0.12;
      if (w.position.x > 26) w.position.x = -26;
    }

    // Camera parallax
    camera.position.x += (target.x - camera.position.x) * 0.05;
    camera.position.y += (6 + target.y - camera.position.y) * 0.05;
    camera.lookAt(0, 3, -2);

    renderer.render(scene, camera);
  }
  tick();

  return {
    dispose() {
      running = false;
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      window.removeEventListener('pointermove', onPointer);
      window.removeEventListener('deviceorientation', onTilt);
      renderer.dispose();
    },
    isRunning: () => running,
  };
}

function mulberry(seed) {
  let a = seed;
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
