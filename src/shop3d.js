import * as THREE from 'three';

// Procedural low-poly cartoon street at sunset. Flat cel look: exact palette
// colours via MeshBasicMaterial, ink outlines via inverted-hull back faces.
// No external model files. Triangle budget ~10k, far under 50k.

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
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();

  const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 400);
  // 3/4 angle: the shop fills ~45% of frame width, sitting slightly below centre.
  // Pulled back so the pin, the whole shop and the pavement fit; narrow frames (phones) step back a bit more.
  const CAM_FAR = { x: 9.6, y: 6.4, z: 17.2 };
  const CAM_BASE = { ...CAM_FAR };
  const LOOK_AT = new THREE.Vector3(0, 3.6, -1);
  camera.position.set(CAM_BASE.x, CAM_BASE.y, CAM_BASE.z);
  camera.lookAt(LOOK_AT);
  scene.add(camera); // so the camera-attached backdrop renders

  // Flat cel look: exact palette colours, no lighting dimming.
  const mat = (color) => new THREE.MeshBasicMaterial({ color });
  const outlineMat = new THREE.MeshBasicMaterial({ color: INK, side: THREE.BackSide });

  // Outliner: adds an inverted-hull ink shell around a mesh
  const outlined = (mesh, scale = 1.05) => {
    const shell = new THREE.Mesh(mesh.geometry, outlineMat);
    shell.scale.setScalar(scale);
    mesh.add(shell);
    return mesh;
  };

  /* ---- Backdrop attached to the camera: sunset sky, striped retro sun, palms.
         Scaled to always cover the view, so sun and palms stay fully in frame. ---- */
  function makeSkyTexture() {
    const c = document.createElement('canvas');
    c.width = 2048; c.height = 1024;
    const x = c.getContext('2d');
    const grad = x.createLinearGradient(0, 0, 0, 1024);
    // The pavement hides the lower half of the backdrop, so the warm colours sit just above the horizon.
    grad.addColorStop(0.08, '#2B0F4C');
    grad.addColorStop(0.28, '#5B2A86');
    grad.addColorStop(0.43, '#FF3D81');
    grad.addColorStop(0.55, '#FF7A1A');
    grad.addColorStop(1, '#FF7A1A');
    x.fillStyle = grad;
    x.fillRect(0, 0, 2048, 1024);
    // Striped retro sun, centred
    const sx = 1024, sy = 330, r = 150; // high enough to clear the pavement horizon
    x.save();
    x.beginPath(); x.arc(sx, sy, r, 0, Math.PI * 2); x.clip();
    x.fillStyle = '#FFC93C';
    x.fillRect(sx - r, sy - r, r * 2, r * 2);
    x.fillStyle = '#FF7A1A';
    for (let i = 0; i < 5; i++) {
      x.fillRect(sx - r, sy + 16 + i * 28, r * 2, 11 + i * 4);
    }
    x.restore();
    x.lineWidth = 12;
    x.strokeStyle = INK;
    x.beginPath(); x.arc(sx, sy, r, 0, Math.PI * 2); x.stroke();
    // Palm silhouettes, comfortably inside the texture edges
    x.fillStyle = INK;
    x.strokeStyle = INK;
    const palm = (px, py, s, flip) => {
      x.save();
      x.translate(px, py);
      x.scale(flip ? -s : s, s);
      x.lineWidth = 24;
      x.lineCap = 'round';
      x.beginPath(); x.moveTo(0, 0); x.quadraticCurveTo(28, -150, 8, -280); x.stroke();
      x.lineCap = 'butt';
      for (const [dx, dy] of [[-140, -50], [-110, -120], [-35, -170], [55, -160], [120, -100], [150, -35]]) {
        x.beginPath();
        x.moveTo(8, -280);
        x.quadraticCurveTo(dx * 0.7, -280 + dy * 0.7, dx, -280 + dy + 38);
        x.quadraticCurveTo(dx * 0.55, -280 + dy * 0.55 + 28, 8, -268);
        x.fill();
      }
      x.restore();
    };
    palm(730, 600, 0.9, false);
    palm(1320, 610, 0.8, true);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }
  const SKY_DIST = 100;
  const sky = new THREE.Mesh(
    new THREE.PlaneGeometry(1, 1),
    new THREE.MeshBasicMaterial({ map: makeSkyTexture(), depthWrite: false, fog: false })
  );
  sky.position.set(0, 0, -SKY_DIST);
  camera.add(sky);

  /* ---- Ground: cream pavement + lagoon road strip ---- */
  const ground = outlined(new THREE.Mesh(new THREE.BoxGeometry(160, 2, 80), mat(0xFFF3DC)), 1.005);
  ground.position.y = -1;
  scene.add(ground);
  const road = outlined(new THREE.Mesh(new THREE.BoxGeometry(160, 0.3, 10), mat(0x00C9A7)), 1.06);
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
  // Striped awning (offset forward so its depth reads from the 3/4 angle)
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
    sx2.fillStyle = INK;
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

  /* ---- Street lamps ---- */
  for (const x of [-11, 11]) {
    const pole = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.2, 7, 8), mat(0x170B26)), 1.15);
    pole.position.set(x, 3.5, 5);
    scene.add(pole);
    const bulb = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.55, 12, 10), mat(0xFFC93C)), 1.12);
    bulb.position.set(x, 7.3, 5);
    scene.add(bulb);
  }

  /* ---- Capsule customers walking along the pavement into the door ---- */
  const walkerCols = [0xFF3D81, 0x3FA9F5, 0x5B2A86, 0xFF3D81];
  const walkers = [];
  for (let i = 0; i < 4; i++) {
    const p = new THREE.Group();
    const torso = outlined(new THREE.Mesh(new THREE.CapsuleGeometry(0.4, 0.8, 4, 10), mat(walkerCols[i])), 1.14);
    torso.position.y = 1.05;
    p.add(torso);
    const head = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.32, 12, 10), mat(0xFFF3DC)), 1.16);
    head.position.y = 1.95;
    p.add(head);
    const laneZ = 1.6 + (i % 2) * 1.6;
    p.position.set(-18 - i * 6, 0, laneZ);
    p.userData = { speed: 1.8 + i * 0.3, startX: -18 - i * 6, doorX: 1.6 - i * 0.9, z: laneZ };
    scene.add(p);
    walkers.push(p);
  }

  /* ---- Giant map pin bobbing above the roof ---- */
  const pin = new THREE.Group();
  const pinBody = outlined(new THREE.Mesh(new THREE.SphereGeometry(1.5, 20, 14), mat(0xFF3D81)), 1.07);
  pinBody.position.y = 0.3;
  const pinTip = outlined(new THREE.Mesh(new THREE.ConeGeometry(0.9, 2.2, 14), mat(0xFF3D81)), 1.07);
  pinTip.rotation.x = Math.PI;
  pinTip.position.y = -1.6;
  const pinDot = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.55, 12, 10), mat(0xFFF3DC)), 1.12);
  pinDot.position.set(0, 0.3, 1.1);
  pin.add(pinBody, pinTip, pinDot);
  pin.position.set(0, reduced ? 8.6 : 30, -2);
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
    const settledY = 6.2;
    s.position.set(-2.2 + i * 1.1, reduced ? settledY : 18 + i * 2, 1.8);
    s.rotation.z = (i - 2) * 0.08;
    s.userData = { delay: 1.2 + i * 0.25, targetY: settledY, settled: reduced, phase: i * 1.3, spin: (i - 2) * 0.08 };
    scene.add(s);
    stars.push(s);
  }

  function resize() {
    const w = canvas.clientWidth || canvas.parentElement.clientWidth;
    const h = canvas.clientHeight || canvas.parentElement.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    const k = camera.aspect < 1.25 ? 1.25 : 1;
    CAM_BASE.x = CAM_FAR.x * k;
    CAM_BASE.y = CAM_FAR.y * k;
    camera.position.z = CAM_FAR.z * k;
    camera.updateProjectionMatrix();
    // Backdrop covers the full view at its distance, with margin for parallax
    const vh = 2 * SKY_DIST * Math.tan((camera.fov * Math.PI) / 360) * 1.3;
    sky.scale.set(vh * camera.aspect, vh, 1);
    // Crop the 2:1 sky texture to the view's shape instead of stretching it, so the sun stays round.
    const rx = Math.min(1, camera.aspect / 2);
    sky.material.map.repeat.set(rx, 1);
    sky.material.map.offset.set((1 - rx) / 2, 0);
  }
  resize();
  const ro = new ResizeObserver(resize);
  ro.observe(canvas.parentElement);

  // Parallax
  const target = { x: 0, y: 0 };
  function onPointer(e) {
    target.x = ((e.clientX / window.innerWidth) * 2 - 1) * 1.6;
    target.y = -((e.clientY / window.innerHeight) * 2 - 1) * 0.9;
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
  const pinStartY = 30, pinTargetY = 8.6;
  let pinDone = reduced;

  function tick() {
    raf = requestAnimationFrame(tick);
    if (!visible) return;
    if (!reduced) t += 1 / 60;

    // Pin drop with bounce, then a gentle bob above the roof
    if (!pinDone) {
      const drop = Math.min(t / 1.1, 1);
      const bounce = drop < 1
        ? (1 - Math.pow(1 - drop, 3))
        : 1 + Math.sin((t - 1.1) * 9) * Math.exp(-(t - 1.1) * 4) * 0.3;
      pin.position.y = pinStartY + (pinTargetY - pinStartY) * bounce;
      pin.rotation.z = -0.2 * (1 - Math.min(drop, 1)) - 0.05 * Math.sin(t * 2);
      if (t > 2.2) pinDone = true;
    } else {
      pin.position.y = pinTargetY + Math.sin(t * 1.6) * 0.14;
      pin.rotation.z = -0.05 * Math.sin(t * 1.4);
    }

    // Stars: rain, then twinkle
    for (const s of stars) {
      const st = t - s.userData.delay;
      if (st < 0) continue;
      if (!s.userData.settled) {
        const d = Math.min(st / 0.7, 1);
        s.position.y = 18 + (s.userData.targetY - 18) * (1 - Math.pow(1 - d, 2));
        s.rotation.z = s.userData.spin + 0.6 * (1 - d);
        if (d >= 1) s.userData.settled = true;
      } else {
        s.position.y = s.userData.targetY + Math.sin(t * 2 + s.userData.phase) * 0.07;
        s.scale.setScalar(1 + Math.sin(t * 3 + s.userData.phase) * 0.09);
      }
    }

    // Walkers head for the door, then loop back to the left
    for (const w of walkers) {
      w.position.x += w.userData.speed / 60;
      w.position.y = Math.abs(Math.sin(t * 6 + w.userData.startX)) * 0.1;
      w.rotation.z = Math.sin(t * 8 + w.userData.startX) * 0.05;
      if (w.position.x > w.userData.doorX) w.position.x = w.userData.startX - 6;
    }

    // Camera parallax around the 3/4 base position
    camera.position.x += ((CAM_BASE.x + target.x) - camera.position.x) * 0.05;
    camera.position.y += ((CAM_BASE.y + target.y) - camera.position.y) * 0.05;
    camera.lookAt(LOOK_AT);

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
