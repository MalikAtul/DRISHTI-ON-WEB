/* ═══════════════════════════════════════════════
   DRISHTI — three-scene.js
   Shared scene for hero · KAI showcase · Gloves showcase.
   ONE product visible at a time (kaiGroup XOR gloveGroup).
   ═══════════════════════════════════════════════ */
(function () {
  window.DRISHTI = window.DRISHTI || {};
  const D = window.DRISHTI;

  const canvas = document.getElementById('scene-canvas');
  if (!window.THREE || !canvas) {
    const err = document.getElementById('scene-error');
    if (err) err.hidden = false;
    console.error('[DRISHTI] Three.js failed to load — showing error state (no text-only fallback).');
    return;
  }

  /* ── renderer / scene / camera ── */
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.1, 100);
  camera.position.set(0, 0, 5);

  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(window.innerWidth < 768 ? 1 : Math.min(window.devicePixelRatio, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.outputEncoding = THREE.sRGBEncoding;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.0;

  /* ── lighting (3-point) ── */
  const ambient = new THREE.AmbientLight(0xFFFFFF, 0.5);
  const keyLight = new THREE.DirectionalLight(0xFF4500, 0.8); keyLight.position.set(4, 5, 4);
  const fillLight = new THREE.DirectionalLight(0xFFFFFF, 0.6); fillLight.position.set(-3, 2, 3);
  const rimLight = new THREE.DirectionalLight(0xFFFFFF, 0.4); rimLight.position.set(0, -2, 6);
  scene.add(ambient, keyLight, fillLight, rimLight);

  /* ───── small helpers for nicer placeholder geometry ───── */
  function roundedRectShape(w, h, r) {
    const s = new THREE.Shape();
    const x = -w / 2, y = -h / 2;
    s.moveTo(x, y + r);
    s.lineTo(x, y + h - r);
    s.quadraticCurveTo(x, y + h, x + r, y + h);
    s.lineTo(x + w - r, y + h);
    s.quadraticCurveTo(x + w, y + h, x + w, y + h - r);
    s.lineTo(x + w, y + r);
    s.quadraticCurveTo(x + w, y, x + w - r, y);
    s.lineTo(x + r, y);
    s.quadraticCurveTo(x, y, x, y + r);
    return s;
  }
  function roundedBox(w, h, depth, r, mat) {
    const bevel = Math.min(0.06, depth * 0.35, r * 0.5);   // keep bevel < depth so thin parts don't self-intersect
    const geo = new THREE.ExtrudeGeometry(roundedRectShape(w, h, r), {
      depth: depth - bevel * 2, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 3, steps: 1, curveSegments: 20
    });
    geo.center();
    return new THREE.Mesh(geo, mat);
  }

  /* ═══════════ KAI LOCKET — realistic placeholder ═══════════ */
  const kaiGroup = new THREE.Group();
  const kaiParts = {};

  // premium matte-charcoal body (flat tablet pendant, rounded + beveled edges)
  const casingMat = new THREE.MeshStandardMaterial({ color: 0x202024, metalness: 0.6, roughness: 0.35 });
  const casing = roundedBox(1.15, 1.7, 0.5, 0.45, casingMat);
  casing.name = 'casing'; kaiGroup.add(casing); kaiParts.casing = casing;

  // darker front fascia inset
  const fascia = roundedBox(1.0, 1.55, 0.06, 0.4,
    new THREE.MeshStandardMaterial({ color: 0x111114, metalness: 0.4, roughness: 0.5 }));
  fascia.position.z = 0.3; kaiGroup.add(fascia);

  // ── camera assembly (front, upper) ──
  const lensRing = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.05, 20, 48),
    new THREE.MeshStandardMaterial({ color: 0x3a3a3e, metalness: 1, roughness: 0.25 }));
  lensRing.position.set(0, 0.42, 0.33); kaiGroup.add(lensRing);
  const lensGlass = new THREE.Mesh(new THREE.SphereGeometry(0.18, 40, 24, 0, Math.PI * 2, 0, Math.PI / 2),
    new THREE.MeshStandardMaterial({ color: 0x05060a, metalness: 1.0, roughness: 0.04 }));
  lensGlass.position.set(0, 0.42, 0.34); lensGlass.scale.z = 0.55;
  lensGlass.name = 'camera-lens'; kaiGroup.add(lensGlass); kaiParts.lens = lensGlass;
  const iris = new THREE.Mesh(new THREE.CircleGeometry(0.05, 24),
    new THREE.MeshStandardMaterial({ color: 0x0a1a14, emissive: 0x0a3d28, emissiveIntensity: 0.4 }));
  iris.position.set(0, 0.42, 0.45); kaiGroup.add(iris);

  // status LED
  const led = new THREE.Mesh(new THREE.CircleGeometry(0.035, 16),
    new THREE.MeshStandardMaterial({ color: 0x00C853, emissive: 0x00C853, emissiveIntensity: 0.7 }));
  led.position.set(0.33, 0.42, 0.34); kaiGroup.add(led);

  // ── microphone grille (front lower-left) ──
  const mic = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.04, 32),
    new THREE.MeshStandardMaterial({ color: 0x2a2a2e, metalness: 0.8, roughness: 0.4 }));
  mic.rotation.x = Math.PI / 2; mic.position.set(-0.3, -0.35, 0.33);
  mic.name = 'microphone'; kaiGroup.add(mic); kaiParts.mic = mic;
  for (let i = 0; i < 6; i++) {                       // grille holes
    const a = (i / 6) * Math.PI * 2;
    const hole = new THREE.Mesh(new THREE.CircleGeometry(0.012, 8), new THREE.MeshBasicMaterial({ color: 0x000000 }));
    hole.position.set(-0.3 + Math.cos(a) * 0.05, -0.35 + Math.sin(a) * 0.05, 0.36);
    kaiGroup.add(hole);
  }

  // ── speaker grille (front lower-right) ──
  const speaker = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.04, 32),
    new THREE.MeshStandardMaterial({ color: 0x2a2a2e, metalness: 0.8, roughness: 0.4 }));
  speaker.rotation.x = Math.PI / 2; speaker.position.set(0.3, -0.35, 0.33);
  speaker.name = 'speaker'; kaiGroup.add(speaker); kaiParts.speaker = speaker;

  // ── back display (OLED) ──
  const display = roundedBox(0.8, 0.95, 0.04, 0.12,
    new THREE.MeshStandardMaterial({ color: 0x0b0b0d, emissive: 0x00C8D4, emissiveIntensity: 0.18 }));
  display.position.z = -0.3; display.name = 'display'; kaiGroup.add(display); kaiParts.display = display;

  // ── internals (visible in x-ray / explosion) ──
  const pizero = roundedBox(0.7, 0.85, 0.05, 0.06,
    new THREE.MeshStandardMaterial({ color: 0x0d3b1e, metalness: 0.3, roughness: 0.7 }));
  pizero.position.set(0, 0.05, -0.05); pizero.name = 'pizero'; kaiGroup.add(pizero); kaiParts.pizero = pizero;
  const battery = roundedBox(0.6, 0.55, 0.18, 0.06,
    new THREE.MeshStandardMaterial({ color: 0x1c1c20, metalness: 0.4, roughness: 0.6 }));
  battery.position.set(0, -0.35, -0.12); battery.name = 'battery'; kaiGroup.add(battery); kaiParts.battery = battery;

  // ── chain bail (top) ──
  const bail = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.045, 16, 40),
    new THREE.MeshStandardMaterial({ color: 0xB8B8BC, metalness: 1, roughness: 0.2 }));
  bail.position.set(0, 0.97, 0); bail.name = 'chain'; kaiGroup.add(bail); kaiParts.chain = bail;
  const bailNeck = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.07, 0.16, 16), casingMat);
  bailNeck.position.set(0, 0.86, 0); kaiGroup.add(bailNeck);

  scene.add(kaiGroup);
  kaiGroup.scale.setScalar(1.15);
  kaiGroup.visible = false;

  /* ═══════════ GLOVES — realistic placeholder ═══════════ */
  const gloveGroup = new THREE.Group();
  const gloveParts = { flex: [], chips: [], gyros: [], esp: [], batt: [] };

  function buildFinger(g, mat, flexMat, baseX, baseY, length, bend, store) {
    const seg1 = length * 0.55, seg2 = length * 0.45;
    const p1 = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.065, seg1, 14), mat);
    p1.position.set(baseX, baseY + seg1 / 2, 0); g.add(p1);
    const knuckle = new THREE.Mesh(new THREE.SphereGeometry(0.062, 16, 12), mat);
    knuckle.position.set(baseX, baseY + seg1, 0); g.add(knuckle);
    const p2 = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.058, seg2, 14), mat);
    p2.position.set(baseX, baseY + seg1 + seg2 / 2, bend); p2.rotation.x = -bend * 1.5; g.add(p2);
    const tip = new THREE.Mesh(new THREE.SphereGeometry(0.05, 14, 10), mat);
    tip.position.set(baseX, baseY + seg1 + seg2, bend * 1.6); g.add(tip);
    const flex = new THREE.Mesh(new THREE.BoxGeometry(0.04, length * 0.9, 0.015), flexMat.clone());
    flex.position.set(baseX, baseY + length * 0.45, 0.08); flex.name = 'flex'; g.add(flex); store.push(flex);
  }

  function buildGlove(sign) {
    const g = new THREE.Group();
    const fabricMat = new THREE.MeshStandardMaterial({ color: 0x26262b, metalness: 0.05, roughness: 0.95 });
    const flexMat = new THREE.MeshStandardMaterial({ color: 0xFF6B35, metalness: 0.2, roughness: 0.5 });

    const hand = roundedBox(0.62, 0.7, 0.22, 0.18, fabricMat);
    hand.position.set(0, 0.1, 0); g.add(hand);

    const fx = [-0.21, -0.07, 0.07, 0.21];
    const flen = [0.5, 0.56, 0.52, 0.44];
    fx.forEach((x, i) => buildFinger(g, fabricMat, flexMat, x, 0.42, flen[i], 0.05, gloveParts.flex));

    const thumb = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.07, 0.42, 14), fabricMat);
    thumb.position.set(-0.34, 0.12, 0.06); thumb.rotation.z = 0.9; thumb.rotation.x = -0.3; g.add(thumb);
    const thumbTip = new THREE.Mesh(new THREE.SphereGeometry(0.058, 14, 10), fabricMat);
    thumbTip.position.set(-0.5, 0.28, 0.12); g.add(thumbTip);

    const cuff = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.4, 0.34, 32, 1, true), fabricMat);
    cuff.position.set(0, -0.42, 0); g.add(cuff);
    const cuffBand = new THREE.Mesh(new THREE.TorusGeometry(0.37, 0.04, 12, 40),
      new THREE.MeshStandardMaterial({ color: 0x16161a, roughness: 0.8 }));
    cuffBand.rotation.x = Math.PI / 2; cuffBand.position.set(0, -0.55, 0); g.add(cuffBand);

    // ── electronics on the back of the hand ──
    const esp = roundedBox(0.26, 0.34, 0.06, 0.03,
      new THREE.MeshStandardMaterial({ color: 0x1b1f27, metalness: 0.5, roughness: 0.5 }));
    esp.position.set(0, 0.1, 0.14); esp.name = 'esp32'; g.add(esp); gloveParts.esp.push(esp);
    const shield = roundedBox(0.16, 0.12, 0.02, 0.02,
      new THREE.MeshStandardMaterial({ color: 0x9a9aa0, metalness: 1, roughness: 0.3 }));
    shield.position.set(0, 0.16, 0.18); g.add(shield);

    const chip = roundedBox(0.2, 0.14, 0.05, 0.02,
      new THREE.MeshStandardMaterial({ color: 0x0e0e10, metalness: 0.5, roughness: 0.5 }));
    chip.position.set(-0.16, -0.12, 0.13); chip.name = 'ads1115'; g.add(chip); gloveParts.chips.push(chip);

    const gyro = roundedBox(0.13, 0.13, 0.05, 0.02,
      new THREE.MeshStandardMaterial({ color: 0x1f5e3a, metalness: 0.4, roughness: 0.6 }));
    gyro.position.set(0.18, -0.12, 0.13); gyro.name = 'mpu6050'; g.add(gyro); gloveParts.gyros.push(gyro);

    const batt = roundedBox(0.3, 0.16, 0.09, 0.03,
      new THREE.MeshStandardMaterial({ color: 0x303036, metalness: 0.3, roughness: 0.7 }));
    batt.position.set(0, -0.42, 0.12); batt.name = 'battery'; g.add(batt); gloveParts.batt.push(batt);

    g.scale.x = sign;            // mirror right glove
    g.position.x = sign * 1.05;
    g.rotation.z = sign * -0.08;
    return g;
  }
  const leftGlove = buildGlove(1);
  const rightGlove = buildGlove(-1);
  gloveGroup.add(leftGlove, rightGlove);
  scene.add(gloveGroup);
  gloveGroup.scale.setScalar(0.95);
  gloveGroup.visible = false;

  /* ═══════════════════════════════════════════════
     SWAP TO REAL MODELS (when Akshansh delivers):
     1. Place .glb files in ./assets/models/
     2. Uncomment the GLTFLoader block below
     3. Comment out the geometry primitive blocks above
     ───────────────────────────────────────────────
     const loader = new THREE.GLTFLoader();
     loader.load('./assets/models/kai_assembled.glb', g => { kaiGroup.add(g.scene); });
     loader.load('./assets/models/glove_left_assembled.glb', g => { gloveGroup.add(g.scene); });
     loader.load('./assets/models/glove_right_assembled.glb', g => { gloveGroup.add(g.scene); });
     ... (see assets/models/README.txt for the full 16-file list)
     ═══════════════════════════════════════════════ */

  /* ── helpers exposed to sequence scripts ── */
  function setSilhouette(group, on) {
    group.traverse(o => {
      if (!o.isMesh) return;
      if (on) {
        if (!o.userData.realMat) o.userData.realMat = o.material;
        o.material = new THREE.MeshBasicMaterial({ color: 0x000000 });
      } else if (o.userData.realMat) {
        o.material = o.userData.realMat;
      }
    });
  }

  function setXray(group, on) {
    group.traverse(o => {
      if (!o.isMesh) return;
      if (on) {
        if (!o.userData.realMat) o.userData.realMat = o.material;
        o.material = new THREE.MeshStandardMaterial({
          transparent: true, opacity: 0.4, color: 0x999999,
          emissive: 0xFF4500, emissiveIntensity: 0.05
        });
      } else if (o.userData.realMat) {
        o.material = o.userData.realMat;
      }
    });
  }

  function highlight(mesh, on) {
    if (!mesh || !mesh.material || !mesh.material.emissive) return;
    if (on) { mesh.material.emissive.setHex(0xFF4500); mesh.material.emissiveIntensity = 0.6; }
    else { mesh.material.emissive.setHex(0x000000); mesh.material.emissiveIntensity = 0; }
  }

  function clearKaiHighlights() {
    Object.values(kaiParts).forEach(m => highlight(m, false));
  }
  function clearGloveHighlights() {
    [...gloveParts.flex, ...gloveParts.chips, ...gloveParts.gyros, ...gloveParts.esp, ...gloveParts.batt]
      .forEach(m => highlight(m, false));
  }

  /* ── A3: wireframe → texture blend ── */
  function collectMeshes(group) {
    const arr = [];
    group.traverse(o => { if (o.isMesh) arr.push(o); });
    return arr;
  }
  function ensureWire(group) {
    if (group.userData.wires) return group.userData.wires;
    const meshes = collectMeshes(group);
    const wires = [];
    meshes.forEach(o => {
      if (!o.geometry) return;
      const w = new THREE.LineSegments(new THREE.WireframeGeometry(o.geometry),
        new THREE.LineBasicMaterial({ color: 0xC8C8C8, transparent: true, opacity: 0 }));
      w.userData.isWire = true; w.visible = false;
      o.add(w); wires.push(w);
    });
    group.userData.wires = wires;
    group.userData.meshes = meshes;
    return wires;
  }
  // t = 0 → blueprint wireframe; t = 1 → solid textured
  function setXrayBlend(group, t) {
    t = Math.max(0, Math.min(1, t));
    const wires = ensureWire(group);
    wires.forEach(w => { w.visible = t < 0.6; w.material.opacity = Math.max(0, 1 - t * 2); });
    group.userData.meshes.forEach(o => {
      if (!o.userData.realMat) o.userData.realMat = o.material;
      if (t >= 0.92) {
        o.material = o.userData.realMat;
      } else {
        if (!o.userData.xrayMat) o.userData.xrayMat = new THREE.MeshStandardMaterial({
          transparent: true, color: 0x999999, emissive: 0xFF4500, emissiveIntensity: 0.05
        });
        o.material = o.userData.xrayMat;
        o.material.opacity = 0.2 + 0.72 * t;
      }
    });
  }
  function resetXray(group) {
    if (group.userData.wires) group.userData.wires.forEach(w => { w.visible = false; });
    group.traverse(o => { if (o.isMesh && o.userData.realMat) o.material = o.userData.realMat; });
  }

  /* ── A4: project a 3D object's world position to viewport pixels ── */
  const _v = new THREE.Vector3();
  function toScreen(obj) {
    obj.getWorldPosition(_v); _v.project(camera);
    return { x: (_v.x * 0.5 + 0.5) * window.innerWidth, y: (-_v.y * 0.5 + 0.5) * window.innerHeight };
  }

  /* ── render loop (only when canvas visible) ── */
  const wrap = document.getElementById('hero-canvas-wrap');
  D.renderEnabled = false;
  new IntersectionObserver(es => {
    es.forEach(e => { D.renderEnabled = e.isIntersecting; });
  }, { threshold: 0 }).observe(wrap);
  // wrap is fixed full-screen so always "intersecting"; gate on group visibility instead
  D.renderEnabled = true;

  function loop() {
    requestAnimationFrame(loop);
    if (!D.renderEnabled) return;
    if (typeof D.onFrame === 'function') D.onFrame();
    renderer.render(scene, camera);
  }
  loop();

  /* ── resize (debounced) ── */
  let rt;
  window.addEventListener('resize', () => {
    clearTimeout(rt);
    rt = setTimeout(() => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setPixelRatio(window.innerWidth < 768 ? 1 : Math.min(window.devicePixelRatio, 2));
      renderer.setSize(window.innerWidth, window.innerHeight);
    }, 200);
  });

  /* ── expose ── */
  Object.assign(D, {
    scene, camera, renderer,
    kaiGroup, kaiParts,
    gloveGroup, gloveParts, leftGlove, rightGlove,
    lights: { ambient, keyLight, fillLight, rimLight },
    setSilhouette, setXray, highlight, clearKaiHighlights, clearGloveHighlights,
    setXrayBlend, resetXray, toScreen,
    THREE
  });
})();
