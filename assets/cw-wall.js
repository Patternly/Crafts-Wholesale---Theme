/* Crafts Wholesale home hero: "Wall of colour". A full-width stockroom wall of yarn in cubbies running through
   the rainbow, with framed kits among it. A slow wave rolls across; balls push forward under the pointer.
   Call: import(url).then(m => m.default(stage)); stage carries data-three (three r160 module url) and may
   contain <img data-cw-kit> elements (kit pictures for the frames). */
export default async function cwHero3d(stage) {
  const THREE = await import(new URL(stage.dataset.three, document.baseURI).href);
  const still = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const NAVY = 0x0b1b33;
  const canvas = document.createElement('canvas');
  canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:block;touch-action:pan-y';
  const R = new THREE.WebGLRenderer({ canvas: canvas, antialias: true, alpha: false, powerPreference: 'high-performance' });
  R.setPixelRatio(Math.min(window.devicePixelRatio || 1, stage.clientWidth < 900 ? 1.5 : 2));
  R.outputColorSpace = THREE.SRGBColorSpace; R.toneMapping = THREE.ACESFilmicToneMapping; R.toneMappingExposure = 1.0;
  R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap;
  const scene = new THREE.Scene(); scene.background = new THREE.Color(NAVY); scene.fog = new THREE.Fog(NAVY, 30, 62);
  const cam = new THREE.PerspectiveCamera(26, 1, 0.1, 200);
  (function () {
    const pm = new THREE.PMREMGenerator(R), env = new THREE.Scene();
    env.add(new THREE.Mesh(new THREE.BoxGeometry(100, 60, 100), new THREE.MeshBasicMaterial({ color: 0x1a2a44, side: THREE.BackSide })));
    function panel(w, h, x, y, z, ry, rx, c) { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: c })); m.position.set(x, y, z); m.rotation.set(rx || 0, ry || 0, 0); env.add(m); }
    panel(50, 30, 0, 20, 40, Math.PI, 0.3, 0xfff4e2); panel(30, 30, 45, 5, 20, -Math.PI / 1.6, 0, 0xcfe8ea); panel(60, 60, 0, 29, 0, 0, Math.PI / 2, 0xffffff);
    scene.environment = pm.fromScene(env, 0.04).texture; pm.dispose();
  })();
  scene.add(new THREE.HemisphereLight(0xffffff, 0x20304a, 0.55));
  const key = new THREE.DirectionalLight(0xfff2e0, 2.6); key.position.set(10, 16, 22); key.castShadow = true; key.shadow.mapSize.set(stage.clientWidth < 900 ? 1024 : 2048, stage.clientWidth < 900 ? 1024 : 2048);
  Object.assign(key.shadow.camera, { left: -28, right: 28, top: 12, bottom: -12, near: 1, far: 70 }); key.shadow.radius = 5; key.shadow.bias = -0.0006; key.shadow.normalBias = 0.03; scene.add(key);

  let seed = 11; const rnd = function () { seed = seed * 16807 % 2147483647; return seed / 2147483647; };
  function cv(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
  const yarnC = (function () {
    const c = cv(512, 256), g = c.getContext('2d'); g.fillStyle = '#dcdcdc'; g.fillRect(0, 0, 512, 256);
    for (let b = 0; b < 26; b++) { const ang = (rnd() - 0.5) * 1.5, cx = rnd() * 512, cy = rnd() * 256, len = 300 + rnd() * 300, wdt = 30 + rnd() * 50; g.save(); g.translate(cx, cy); g.rotate(ang);
      for (let s = -wdt; s < wdt; s += 5) { g.strokeStyle = 'rgba(255,255,255,.8)'; g.lineWidth = 3.4; g.beginPath(); g.moveTo(-len, s); g.lineTo(len, s); g.stroke(); g.strokeStyle = 'rgba(60,60,60,.5)'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(-len, s + 2.5); g.lineTo(len, s + 2.5); g.stroke(); } g.restore(); }
    return c; })();
  function tex(c, cs) { const t = new THREE.CanvasTexture(c); t.colorSpace = cs || THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(2, 2); t.anisotropy = 4; return t; }

  /* ---------- wall ---------- */
  const COLS = 46, ROWS = 11, wall = new THREE.Group(); scene.add(wall);
  const W = COLS, H = ROWS, x0 = -W / 2 + 0.5, y0 = -H / 2 + 0.5;
  const back = new THREE.Mesh(new THREE.PlaneGeometry(W + 30, H + 20), new THREE.MeshStandardMaterial({ color: 0x0d203c, roughness: 0.9 })); back.position.z = -0.75; back.receiveShadow = true; wall.add(back);
  const slatM = new THREE.MeshPhysicalMaterial({ color: 0x15305a, roughness: 0.5, clearcoat: 0.3, envMapIntensity: 0.6 });
  const slats = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), slatM, COLS + ROWS + 2); slats.castShadow = slats.receiveShadow = true;
  const d = new THREE.Object3D(); let n = 0;
  for (let c = 0; c <= COLS; c++) { d.position.set(-W / 2 + c, 0, -0.2); d.scale.set(0.07, H + 0.07, 1.1); d.rotation.set(0, 0, 0); d.updateMatrix(); slats.setMatrixAt(n++, d.matrix); }
  for (let r = 0; r <= ROWS; r++) { d.position.set(0, -H / 2 + r, -0.2); d.scale.set(W + 0.07, 0.07, 1.1); d.updateMatrix(); slats.setMatrixAt(n++, d.matrix); }
  wall.add(slats);

  /* kits: 2x2 frames set into the wall */
  const kitImgs = Array.prototype.slice.call(stage.querySelectorAll('[data-cw-kit]'));
  const kitAt = [[29, 7], [20, 8], [24, 3], [36, 4]], taken = {};
  const loader = new THREE.TextureLoader(); loader.crossOrigin = 'anonymous';
  const frames = [];
  kitAt.forEach(function (k, i) {
    if (!kitImgs.length) return; const im = kitImgs[i % kitImgs.length];
    for (let a = 0; a < 2; a++) for (let b = 0; b < 2; b++) taken[(k[0] + a) + ',' + (k[1] + b)] = 1;
    const g = new THREE.Group(); g.position.set(x0 + k[0] + 0.5, y0 + k[1] + 0.5, 0.46);
    const fr = new THREE.Mesh(new THREE.BoxGeometry(1.96, 1.96, 0.12), new THREE.MeshPhysicalMaterial({ color: 0xf4f2ee, roughness: 0.6 })); fr.castShadow = true; g.add(fr);
    const t = loader.load(im.getAttribute('data-cw-kit') || im.currentSrc || im.src); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
    const p = new THREE.Mesh(new THREE.PlaneGeometry(1.72, 1.72), new THREE.MeshPhysicalMaterial({ map: t, roughness: 0.55, clearcoat: 0.25 })); p.position.z = 0.065; g.add(p);
    wall.add(g); frames.push(g);
  });

  /* yarn: one ball per cubby, hue runs across the wall, shade runs down it */
  const cells = [];
  for (let c = 0; c < COLS; c++) for (let r = 0; r < ROWS; r++) if (!taken[c + ',' + r]) cells.push([c, r]);
  const ballM = new THREE.MeshPhysicalMaterial({ map: tex(yarnC), bumpMap: tex(yarnC, THREE.NoColorSpace), bumpScale: 1.3, roughness: 0.78, sheen: 0.35, sheenRoughness: 0.6, sheenColor: new THREE.Color(0xffffff), envMapIntensity: 0.35 });
  const balls = new THREE.InstancedMesh(new THREE.SphereGeometry(0.43, 28, 20), ballM, cells.length); balls.castShadow = balls.receiveShadow = true;
  const col = new THREE.Color(), rot = [], lift = new Float32Array(cells.length);
  cells.forEach(function (ce, i) {
    const u = ce[0] / (COLS - 1), v = ce[1] / (ROWS - 1);
    /* right edge starts at teal, runs through blues, purples, reds, yellows, greens; far left goes to naturals */
    col.setHSL((0.52 + (COLS - 1 - ce[0]) / 20 + (rnd() - 0.5) * 0.02) % 1, 0.78 + rnd() * 0.12, 0.2 + v * 0.3 + (rnd() - 0.5) * 0.04);
    balls.setColorAt(i, col); rot.push(new THREE.Euler(rnd() * 6, rnd() * 6, rnd() * 6));
  });
  wall.add(balls);

  /* ---------- view ---------- */
  stage.insertBefore(canvas, stage.firstChild);
  let tall = false, visible = true, mx = 0, my = 0, has = false, sx = 0, sy = 0, t = 0, intro = still || stage.dataset.intro === 'off' ? 9 : 0;
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2(), plane = new THREE.Plane(), hit = new THREE.Vector3(), nrm = new THREE.Vector3();
  function size() { const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return; R.setSize(w, h, false); cam.aspect = w / h; tall = w / h < 0.9;
    wall.rotation.y = tall ? 0.1 : 0.3; wall.position.set(tall ? -1 : 1.5, tall ? -1.6 : 0, 0);
    cam.fov = tall ? 34 : 26; cam.updateProjectionMatrix(); }
  size(); if (window.ResizeObserver) new ResizeObserver(size).observe(stage); else window.addEventListener('resize', size);
  stage.addEventListener('pointermove', function (e) { const r = stage.getBoundingClientRect(); mx = (e.clientX - r.left) / r.width * 2 - 1; my = -((e.clientY - r.top) / r.height * 2 - 1); has = e.pointerType !== 'touch'; }, { passive: true });
  stage.addEventListener('pointerleave', function () { has = false; });
  if (window.IntersectionObserver) new IntersectionObserver(function (en) { visible = en[0].isIntersecting; }).observe(stage);
  stage.cwReplay = function () { intro = 0; };
  let last = performance.now(), dead = false, frames0 = 0, cost = 0, prev = 0;
  function loop(now) {
    if (dead) return;
    requestAnimationFrame(loop);
    const dt = Math.min(0.05, (now - last) / 1000); last = now; if (!visible || document.hidden) return;
    t += dt; intro += dt;
    sx += (mx - sx) * Math.min(1, dt * 2); sy += (my - sy) * Math.min(1, dt * 2);
    cam.position.set(sx * 0.8, sy * 0.4, tall ? 26 : 21.5); cam.lookAt(0, 0, 0);
    let lx = 1e9, ly = 1e9;
    if (has) { wall.updateMatrixWorld(); nrm.set(0, 0, 1).transformDirection(wall.matrixWorld); plane.setFromNormalAndCoplanarPoint(nrm, wall.getWorldPosition(hit)); ndc.set(mx, my); ray.setFromCamera(ndc, cam); if (ray.ray.intersectPlane(plane, hit)) { wall.worldToLocal(hit); lx = hit.x; ly = hit.y; } }
    for (let i = 0; i < cells.length; i++) {
      const c = cells[i][0], r = cells[i][1], x = x0 + c, y = y0 + r;
      /* intro: the wall fills from the right, column by column; then a slow wave keeps rolling */
      const born = Math.max(0, Math.min(1, (intro - (COLS - c) * 0.045 - r * 0.03) * 2.2)), pop = born * born * (3 - 2 * born);
      const wv = still ? 0 : Math.max(0, Math.sin(c * 0.32 + r * 0.22 - t * 1.1)) ; const wave = wv * wv * wv * 0.42;
      const dd = Math.hypot(x - lx, y - ly), near = dd < 3.2 ? Math.pow(1 - dd / 3.2, 2) : 0;
      lift[i] += (near - lift[i]) * Math.min(1, dt * 7);
      const z = -0.3 + wave + lift[i] * 0.95, s = pop * (1 + lift[i] * 0.28 + wave * 0.12);
      d.position.set(x, y - 0.04, z); d.rotation.copy(rot[i]); d.rotation.y += t * 0.15 + lift[i]; d.scale.setScalar(Math.max(0.0001, s)); d.updateMatrix(); balls.setMatrixAt(i, d.matrix);
    }
    balls.instanceMatrix.needsUpdate = true;
    frames.forEach(function (g, i) { const b = Math.max(0, Math.min(1, (intro - 1.6 - i * 0.18) * 1.6)), e = b * b * (3 - 2 * b); g.scale.setScalar(Math.max(0.0001, e)); g.position.z = 0.46 + (still ? 0 : Math.sin(t * 0.8 + i * 1.7) * 0.05); g.rotation.y = (1 - e) * 1.2; });
    const r0 = performance.now(); R.render(scene, cam);
    /* watchdog: if this device cannot draw the wall smoothly, stop and leave the still picture */
    if (frames0 < 13 && !stage.dataset.force) { if (frames0) cost += performance.now() - r0 + Math.max(0, now - prev - 20); prev = now; frames0++;
      if (frames0 === 13 && cost / 12 > 45) { dead = true; stage.classList.remove('is-on'); canvas.remove(); R.dispose(); } }
  }
  requestAnimationFrame(loop);
  return true;
}
