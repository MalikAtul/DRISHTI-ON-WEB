/* ═══════════════════════════════════════════════
   DRISHTI — intro.js  (STEP 0: orange intro screen)
   3 black silhouettes zoom forward, gloves fade,
   circle-wipe → hero. The ONLY moment all 3 appear.
   ═══════════════════════════════════════════════ */
(function () {
  const introEl = document.getElementById('intro');
  const introCanvas = document.getElementById('intro-canvas');
  if (!window.THREE || !introCanvas || !introEl) {
    // No 3D — still hand off to hero, but never a text-only DRISHTI hero.
    if (introEl) introEl.style.display = 'none';
    window.dispatchEvent(new Event('drishti:intro-done'));
    return;
  }

  const THREE = window.THREE;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.1, 100);
  camera.position.set(0, 0, 5);
  const renderer = new THREE.WebGLRenderer({ canvas: introCanvas, alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);

  const blackMat = () => new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 1 });

  // glove silhouette (simple)
  function gloveSil(sign) {
    const g = new THREE.Group();
    const palm = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.7, 0.2), blackMat());
    g.add(palm);
    for (let i = 0; i < 4; i++) {
      const f = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.5, 8), blackMat());
      f.position.set(-0.22 + i * 0.15, 0.55, 0); g.add(f);
    }
    g.scale.x = sign;
    return g;
  }
  // KAI silhouette (tablet pendant)
  function kaiSil() {
    const g = new THREE.Group();
    const body = new THREE.Mesh(new THREE.BoxGeometry(1.0, 1.5, 0.4), blackMat());
    g.add(body);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.04, 8, 24), blackMat());
    ring.position.y = 0.9; g.add(ring);
    return g;
  }

  const leftGlove = gloveSil(1);   leftGlove.position.set(-2.5, 0, -15);
  const kaiLocket = kaiSil();      kaiLocket.position.set(0, 0, -15); kaiLocket.scale.setScalar(1.25);
  const rightGlove = gloveSil(-1); rightGlove.position.set(2.5, 0, -15);
  scene.add(leftGlove, kaiLocket, rightGlove);

  let running = true;
  (function render() {
    if (!running) return;
    requestAnimationFrame(render);
    leftGlove.rotation.y = rightGlove.rotation.y = kaiLocket.rotation.y += 0.004;
    renderer.render(scene, camera);
  })();

  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });

  function finish() {
    running = false;
    if (window.triggerCircleWipe) window.triggerCircleWipe();
    introEl.style.transition = 'opacity 0.5s';
    introEl.style.opacity = '0';
    setTimeout(() => { introEl.style.display = 'none'; }, 500);
    window.dispatchEvent(new Event('drishti:intro-done'));
  }

  function start() {
    if (!window.gsap) {           // fallback timing without GSAP
      [leftGlove, kaiLocket, rightGlove].forEach(o => o.position.z = 0);
      setTimeout(finish, 2800);
      return;
    }
    const tl = window.gsap.timeline();
    tl.to([leftGlove.position, kaiLocket.position, rightGlove.position],
        { z: 0, duration: 2.2, ease: 'power3.out' })
      .to({}, { duration: 0.4 })
      .to([leftGlove.material, ...leftGlove.children.map(c => c.material),
           rightGlove.material, ...rightGlove.children.map(c => c.material)].filter(Boolean),
        { opacity: 0, duration: 0.5 })
      .call(finish);
  }

  if (document.readyState === 'complete') start();
  else window.addEventListener('load', start);
})();
