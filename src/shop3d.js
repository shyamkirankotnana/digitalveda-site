import * as THREE from 'three';

// Procedural low-poly cel-shaded cartoon street at sunset.
// No external model files. Ink outlines via inverted-hull back faces.

const INK = 0x170B26;

export function createShopScene(canvas, opts = {}) {
  const reduced = !!opts.reduced;
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false });
  } catch (e) {
    return null;
  }
  if (!renderer.getContext()) return null;

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));

  const scene = new THREE.Scene();

  const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 400);
  camera.position.set(0, 6, 26);
  camera.lookAt(0, 4, 0);

  // Sunset lighting
  const sun = new THREE.DirectionalLight(0xFF7A1A, 1.5);
  sun.position.set(-12, 10, 8);
  scene.add(sun);
  const rim = new THREE.DirectionalLight(0xFF3D81, 0.6);
  rim.position.set(10, 6, -10);
  scene.add(rim);
  const fill = new THREE.AmbientLight(0xFFC93C, 0.65);
  scene.add(fill);

  // Cel-shade gradient map
  const ramp = new THREE.DataTexture(new Uint8Array([90, 170, 255]), 3, 1, THREE.RedFormat);
  ramp.needsUpdate = true;
  const mat = (color) => new THREE.MeshToonMaterial({ color, gradientMap: ramp });
  const outlineMat = new THREE.MeshBasicMaterial({ color: INK, side: THREE.BackSide });

  // Outliner: adds an inverted-hull ink shell around a mesh
  const outlined = (mesh, scale = 1.05) => {
    const shell = new THREE.Mesh(mesh.geometry, outlineMat);
    shell.scale.setScalar(scale);
    mesh.add(shell);
    return mesh;
  };

  /* ---- Backdrop plane: sunset sky, striped retro sun, palm silhouettes ---- */
  function makeSkyTexture() {
    const c = document.createElement('canvas');
    c.width = 2048; c.height = 1024;
    const x = c.getContext('2d');
    const grad = x.createLinearGradient(0, 0, 0, 1024);
    grad.addColorStop(0, '#2B0F4C');
    grad.addColorStop(0.45, '#5B2A86');
    grad.addColorStop(0.72, '#FF3D81');
    grad.addColorStop(1, '#FF7A1A');
    x.fillStyle = grad;
    x.fillRect(0, 0, 2048, 1024);
    // Striped retro sun
    const sx = 1024, sy = 610, r = 200;
    x.save();
    x.beginPath(); x.arc(sx, sy, r, 0, Math.PI * 2); x.clip();
    x.fillStyle = '#FFC93C';
    x.fillRect(sx - r, sy - r, r * 2, r * 2);
    x.fillStyle = '#FF7A1A';
    for (let i = 0; i < 5; i++) {
      x.fillRect(sx - r, sy + 20 + i * 38, r * 2, 16 + i * 4);
    }
    x.restore();
    x.lineWidth = 14;
    x.strokeStyle = '#170B26';
    x.beginPath(); x.arc(sx, sy, r, 0, Math.PI * 2); x.stroke();
    // Palm silhouettes
    x.fillStyle = '#170B26';
    x.strokeStyle = '#170B26';
    const palm = (px, py, s, flip) => {
      x.save();
      x.translate(px, py);
      x.scale(flip ? -s : s, s);
      x.lineWidth = 26;
      x.lineCap = 'round';
      x.beginPath(); x.moveTo(0, 0); x.quadraticCurveTo(30, -160, 10, -300); x.stroke();
      x.lineCap = 'butt';
      for (const [dx, dy] of [[-150, -60], [-120, -130], [-40, -180], [60, -170], [130, -110], [160, -40]]) {
        x.beginPath();
        x.moveTo(10, -300);
        x.quadraticCurveTo(dx * 0.7, -300 + dy * 0.7, dx, -300 + dy + 40);
        x.quadraticCurveTo(dx * 0.55, -300 + dy * 0.55 + 30, 10, -288);
        x.fill();
      }
      x.restore();
    };
    palm(300, 900, 1.1, false);
    palm(1780, 920, 0.95, true);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }
  const sky = new THREE.Mesh(
    new THREE.PlaneGeometry(300, 150),
    new THREE.MeshBasicMaterial({ map: makeSkyTexture() })
  );
  sky.position.set(0, 40, -80);
  scene.add(sky);

  /* ---- Ground: cream pavement + lagoon road strip ---- */
  const ground = outlined(new THREE.Mesh(new THREE.BoxGeometry(160, 2, 80), mat(0xFFF3DC)), 1.005);
  ground.position.y = -1;
  scene.add(ground);
  const road = new THREE.Mesh(new THREE.BoxGeometry(160, 0.3, 10), mat(0x00C9A7));
  road.position.set(0, 0.1, 12);
  scene.add(road);
  for (let i = -8; i <= 8; i++) {
    const dash = new THREE.Mesh(new THREE.BoxGeometry(3, 0.12, 1), mat(0xFFF3DC));
    dash.position.set(i * 9, 0.28, 12);
    scene.add(dash);
  }

  /* ---- The hero shop ---- */
  const shop = new THREE.Group();
  const body = outlined(new THREE.Mesh(new THREE.BoxGeometry(7, 5, 5), mat(0xFFC93C)));
  body.position.y = 2.5;
  shop.add(body);
  const roof = outlined(new THREE.Mesh(new THREE.BoxGeometry(7.8, 0.6, 5.8), mat(0x170B26)), 1.08);
  roof.position.y = 5.3;
  shop.add(roof);
  // Striped awning
  for (let i = 0; i < 5; i++) {
    const stripe = outlined(new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.25, 2.6), mat(i % 2 ? 0xFF3D81 : 0xFFF3DC)), 1.12);
    stripe.position.set(-2.8 + i * 1.4, 3.7, 3.3);
    stripe.rotation.x = 0.42;
    shop.add(stripe);
  }
  // Signboard with readable "YOUR SHOP" text
  const signCanvas = document.createElement('canvas');
  signCanvas.width = 512; signCanvas.height = 128;
  const drawSign = () => {
    const sx2 = signCanvas.getContext('2d');
    sx2.fillStyle = '#170B26';
    sx2.fillRect(0, 0, 512, 128);
    sx2.fillStyle = '#FFC93C';
    sx2.font = '700 72px "Bungee", "Arial Black", sans-serif';
    sx2.textAlign = 'center';
    sx2.textBaseline = 'middle';
    sx2.fillText('YOUR SHOP', 256, 70);
    signTex.needsUpdate = true;
  };
  const signTex = new THREE.CanvasTexture(signCanvas);
  signTex.colorSpace = THREE.SRGBColorSpace;
  drawSign();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(drawSign);
  if (document.fonts && document.fonts.load) document.fonts.load('700 72px "Bungee"').then(drawSign).catch(() => {});
  const signBoard = outlined(new THREE.Mesh(new THREE.BoxGeometry(5.6, 1.5, 0.3), mat(0x170B26)), 1.06);
  signBoard.position.set(0, 4.6, 2.62);
  shop.add(signBoard);
  const signFace = new THREE.Mesh(new THREE.PlaneGeometry(5.3, 1.3), new THREE.MeshBasicMaterial({ map: signTex }));
  signFace.position.set(0, 4.6, 2.82);
  shop.add(signFace);
  // Window + door
  const win = outlined(new THREE.Mesh(new THREE.BoxGeometry(2.6, 1.8, 0.2), mat(0x3FA9F5)), 1.15);
  win.position.set(-1.4, 1.6, 2.55);
  shop.add(win);
  const door = outlined(new THREE.Mesh(new THREE.BoxGeometry(1.3, 2.4, 0.2), mat(0x00C9A7)), 1.12);
  door.position.set(1.6, 1.2, 2.55);
  shop.add(door);
  shop.position.set(0, 0, -2);
  scene.add(shop);

  /* ---- Street lamps (no big flat side blocks) ---- */
  for (const x of [-13, 13]) {
    const pole = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.2, 7, 8), mat(0x170B26)), 1.15);
    pole.position.set(x, 3.5, 5);
    scene.add(pole);
    const bulb = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.55, 12, 10), mat(0xFFC93C)), 1.12);
    bulb.position.set(x, 7.3, 5);
    scene.add(bulb);
  }

  /* ---- Capsule customers walking to the door in a loop ---- */
  const walkerCols = [0xFF3D81, 0x3FA9F5, 0x00C9A7, 0xFF7A1A];
  const walkers = [];
  for (let i = 0; i < 4; i++) {
    const p = new THREE.Group();
    const torso = outlined(new THREE.Mesh(new THREE.CapsuleGeometry(0.35, 0.7, 4, 10), mat(walkerCols[i])), 1.14);
    torso.position.y = 1;
    p.add(torso);
    const head = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.3, 12, 10), mat(0xFFF3DC)), 1.16);
    head.position.y = 1.85;
    p.add(head);
    p.position.set(-22 - i * 5, 0, 3 + (i % 2) * 2.5);
    p.userData = { speed: 1.6 + i * 0.25, startX: -22 - i * 5 };
    scene.add(p);
    walkers.push(p);
  }

  /* ---- Giant map pin ---- */
  const pin = new THREE.Group();
  const pinBody = outlined(new THREE.Mesh(new THREE.SphereGeometry(1.5, 20, 14), mat(0xFF3D81)), 1.07);
  pinBody.position.y = 0.3;
  const pinTip = outlined(new THREE.Mesh(new THREE.ConeGeometry(0.9, 2.2, 14), mat(0xFF3D81)), 1.07);
  pinTip.rotation.x = Math.PI;
  pinTip.position.y = -1.6;
  const pinDot = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.55, 12, 10), mat(0xFFF3DC)), 1.12);
  pinDot.position.set(0, 0.3, 1.1);
  pin.add(pinBody, pinTip, pinDot);
  pin.position.set(0, reduced ? 8.4 : 30, -2);
  pin.rotation.z = reduced ? -0.05 : -0.2;
  scene.add(pin);

  /* ---- Gold stars raining onto the signboard ---- */
  const starShape = new THREE.Shape();
  for (let i = 0; i < 10; i++) {
    const r = i % 2 ? 0.32 : 0.75;
    const a = (i / 10) * Math.PI * 2 - Math.PI / 2;
    const sx3 = Math.cos(a) * r, sy3 = Math.sin(a) * r;
    if (i === 0) starShape.moveTo(sx3, sy3); else starShape.lineTo(sx3, sy3);
  }
  starShape.closePath();
  const starGeo = new THREE.ExtrudeGeometry(starShape, { depth: 0.18, bevelEnabled: false });
  const stars = [];
  for (let i = 0; i < 5; i++) {
    const s = outlined(new THREE.Mesh(starGeo, mat(0xFFC93C)), 1.14);
    const settledY = 6.5;
    s.position.set(-2 + i * 1, reduced ? settledY : 18 + i * 2, 1);
    s.rotation.z = (i - 2) * 0.08;
    s.userData = { delay: 1.2 + i * 0.25, targetY: settledY, settled: reduced, phase: i * 1.3 };
    scene.add(s);
    stars.push(s);
  }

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
    target.x = ((e.clientX / window.innerWidth) * 2 - 1) * 2.2;
    target.y = -((e.clientY / window.innerHeight) * 2 - 1) * 1.2;
  }
  function onTilt(e) {
    target.x = (e.gamma || 0) / 30;
    target.y = ((e.beta || 0) - 45) / 60;
  }
  if (!reduced) {
    window.addEventListener('pointermove', onPointer, { passive: true });
    window.addEventListener('deviceorientation', onTilt, { passive: true });
  }

  // Pause when off screen
  let visible = true;
  const io = new IntersectionObserver((en) => { visible = en[0].isIntersecting; }, { threshold: 0.02 });
  io.observe(canvas);

  let raf = 0;
  let t = 0;
  const pinStartY = 30, pinTargetY = 8.4;
  let pinDone = reduced;

  function tick() {
    raf = requestAnimationFrame(tick);
    if (!visible) return;
    if (!reduced) t += 1 / 60;

    // Pin drop with bounce
    if (!pinDone) {
      const drop = Math.min(t / 1.1, 1);
      const bounce = drop < 1
        ? (1 - Math.pow(1 - drop, 3))
        : 1 + Math.sin((t - 1.1) * 9) * Math.exp(-(t - 1.1) * 4) * 0.3;
      pin.position.y = pinStartY + (pinTargetY - pinStartY) * bounce;
      pin.rotation.z = -0.2 * (1 - Math.min(drop, 1)) - 0.05 * Math.sin(t * 2);
      if (t > 2.2) pinDone = true;
    } else {
      pin.position.y = pinTargetY + Math.sin(t * 1.6) * 0.12;
      pin.rotation.z = -0.05 * Math.sin(t * 1.4);
    }

    // Stars: rain, then twinkle
    for (const s of stars) {
      const st = t - s.userData.delay;
      if (st < 0) continue;
      if (!s.userData.settled) {
        const d = Math.min(st / 0.7, 1);
        s.position.y = 18 + (s.userData.targetY - 18) * (1 - Math.pow(1 - d, 2));
        s.rotation.z += 0.03 * (1 - d);
        if (d >= 1) s.userData.settled = true;
      } else {
        s.position.y = s.userData.targetY + Math.sin(t * 2 + s.userData.phase) * 0.07;
        const tw = 1 + Math.sin(t * 3 + s.userData.phase) * 0.08;
        s.scale.setScalar(tw);
      }
    }

    // Walkers head for the door, then loop back
    for (const w of walkers) {
      w.position.x += w.userData.speed / 60;
      w.position.y = Math.abs(Math.sin(t * 6 + w.userData.startX)) * 0.1;
      const bob = Math.sin(t * 8 + w.userData.startX) * 0.06;
      w.rotation.z = bob;
      if (w.position.x > 2.2) w.position.x = w.userData.startX - 6;
    }

    // Camera parallax
    camera.position.x += (target.x - camera.position.x) * 0.05;
    camera.position.y += (6 + target.y - camera.position.y) * 0.05;
    camera.lookAt(0, 4, 0);

    renderer.render(scene, camera);
  }
  tick();

  return {
    dispose() {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      window.removeEventListener('pointermove', onPointer);
      window.removeEventListener('deviceorientation', onTilt);
      renderer.dispose();
    },
  };
}
