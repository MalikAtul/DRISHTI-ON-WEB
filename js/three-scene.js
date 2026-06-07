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

  /* ═══════════ KAI LOCKET (geometry placeholder) ═══════════ */
  const kaiGroup = new THREE.Group();
  const kaiParts = {};

  const casingMat = new THREE.MeshStandardMaterial({ color: 0x1A1A1A, metalness: 0.9, roughness: 0.15 });
  const casing = new THREE.Mesh(new THREE.CylinderGeometry(0.8, 0.8, 2.0, 48), casingMat);
  casing.name = 'casing'; kaiGroup.add(casing); kaiParts.casing = casing;

  const lensMat = new THREE.MeshStandardMaterial({ color: 0x000000, metalness: 1.0, roughness: 0.05 });
  const lens = new THREE.Mesh(new THREE.CircleGeometry(0.25, 48), lensMat);
  lens.position.z = 0.81; lens.name = 'camera-lens'; kaiGroup.add(lens); kaiParts.lens = lens;

  const lensRing = new THREE.Mesh(new THREE.TorusGeometry(0.27, 0.04, 16, 48),
    new THREE.MeshStandardMaterial({ color: 0x2A2A2A, metalness: 1, roughness: 0.2 }));
  lensRing.position.z = 0.8; kaiGroup.add(lensRing);

  const mic = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.12, 16), casingMat.clone());
  mic.position.set(-0.5, 0.7, 0.4); mic.name = 'microphone'; kaiGroup.add(mic); kaiParts.mic = mic;

  const display = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.4, 0.05),
    new THREE.MeshStandardMaterial({ color: 0x4A4A4A, emissive: 0x00C8D4, emissiveIntensity: 0.12 }));
  display.position.z = -0.78; display.name = 'display'; kaiGroup.add(display); kaiParts.display = display;

  const battery = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.9, 0.3),
    new THREE.MeshStandardMaterial({ color: 0x222222, metalness: 0.4, roughness: 0.6 }));
  battery.position.set(0, -0.2, -0.2); battery.name = 'battery'; kaiGroup.add(battery); kaiParts.battery = battery;

  const speaker = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.1, 24), casingMat.clone());
  speaker.rotation.x = Math.PI / 2; speaker.position.set(0.45, -0.6, 0.4);
  speaker.name = 'speaker'; kaiGroup.add(speaker); kaiParts.speaker = speaker;

  const pizero = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.7, 0.06),
    new THREE.MeshStandardMaterial({ color: 0x0d3b1e, metalness: 0.3, roughness: 0.7 }));
  pizero.position.set(0, 0.1, -0.1); pizero.name = 'pizero'; kaiGroup.add(pizero); kaiParts.pizero = pizero;

  const chain = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.04, 12, 32),
    new THREE.MeshStandardMaterial({ color: 0xC8C8C8, metalness: 1, roughness: 0.25 }));
  chain.position.set(0, 1.1, 0); chain.name = 'chain'; kaiGroup.add(chain); kaiParts.chain = chain;

  scene.add(kaiGroup);
  kaiGroup.visible = false;

  /* ═══════════ GLOVES (geometry placeholder) ═══════════ */
  const gloveGroup = new THREE.Group();
  const gloveParts = { flex: [], chips: [], gyros: [], esp: [], batt: [] };

  function buildGlove(sign) {
    const g = new THREE.Group();
    const fabricMat = new THREE.MeshStandardMaterial({ color: 0x2A2A2A, metalness: 0.1, roughness: 0.9 });
    const palm = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.8, 0.25), fabricMat);
    palm.name = 'palm'; g.add(palm);
    // fingers
    for (let i = 0; i < 4; i++) {
      const finger = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.6, 12), fabricMat);
      finger.position.set(-0.27 + i * 0.18, 0.65, 0); g.add(finger);
      // flex sensor strip on each finger
      const flex = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.5, 0.02),
        new THREE.MeshStandardMaterial({ color: 0xFF6B35, metalness: 0.3, roughness: 0.5 }));
      flex.position.set(-0.27 + i * 0.18, 0.65, 0.14); flex.name = 'flex'; g.add(flex);
      gloveParts.flex.push(flex);
    }
    const wrist = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.4, 0.3, 24), fabricMat);
    wrist.position.y = -0.6; g.add(wrist);
    // ADS1115 chip
    const chip = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.16, 0.05),
      new THREE.MeshStandardMaterial({ color: 0x111111, metalness: 0.5, roughness: 0.5 }));
    chip.position.set(0, -0.2, 0.16); chip.name = 'ads1115'; g.add(chip); gloveParts.chips.push(chip);
    // MPU6050 gyro
    const gyro = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.14, 0.05),
      new THREE.MeshStandardMaterial({ color: 0x1f5e3a, metalness: 0.4, roughness: 0.6 }));
    gyro.position.set(0.22, -0.55, 0.16); gyro.name = 'mpu6050'; g.add(gyro); gloveParts.gyros.push(gyro);
    // ESP32
    const esp = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.2, 0.05),
      new THREE.MeshStandardMaterial({ color: 0x222831, metalness: 0.5, roughness: 0.5 }));
    esp.position.set(-0.22, -0.55, 0.16); esp.name = 'esp32'; g.add(esp); gloveParts.esp.push(esp);
    // battery
    const batt = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.16, 0.08),
      new THREE.MeshStandardMaterial({ color: 0x333333, metalness: 0.3, roughness: 0.7 }));
    batt.position.set(0, -0.62, -0.16); batt.name = 'battery'; g.add(batt); gloveParts.batt.push(batt);

    g.scale.x = sign;            // mirror right glove
    g.position.x = sign * 1.1;
    return g;
  }
  const leftGlove = buildGlove(1);
  const rightGlove = buildGlove(-1);
  gloveGroup.add(leftGlove, rightGlove);
  scene.add(gloveGroup);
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
    THREE
  });
})();
