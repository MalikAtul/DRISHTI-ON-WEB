/* ═══════════════════════════════════════════════
   DRISHTI — x-ray.js  (STEPS 9-12 & 21-22)
   4 phases each. Translucent CAD look, rotating model,
   floating callouts, Phase D explosion view.
   ═══════════════════════════════════════════════ */
(function () {
  const D = window.DRISHTI;
  if (!D || !window.gsap || !window.ScrollTrigger) return;

  /* ───── phase content ───── */
  const KAI = {
    phases: [
      { h: 'Privacy<br>by Design', bullets: [
          'All AI runs on-device by default',
          'Optional cloud only when you choose',
          'Voice never leaves your locket',
          'Hindi speech stays offline always'],
        callouts: [
          { type: 'dark', icon: 'ti-eye-off', t: 'No Cloud Required', sub: 'All AI on-device', top: '14%' },
          { type: 'orange', icon: 'ti-lock', t: '100% Offline Hindi', top: '62%' }] },
      { h: 'Intelligence<br>Inside', bullets: [
          'YOLOv8 Nano object detection (40fps)',
          'MobileNetV2 currency recognition',
          'Vosk Hindi STT (offline)',
          'Gemini API for advanced conversations'],
        callouts: [
          { type: 'orange', t: '<400ms', sub: 'response time', top: '10%' },
          { type: 'orange', t: 'Real-time', sub: 'Hindi audio', top: '36%' },
          { type: 'dark', t: 'Live captioning', sub: 'What others say → display', top: '60%' },
          { type: 'dark', t: '5+ AI models', sub: 'running locally', top: '82%' }] },
      { h: 'Always<br>with You', solid: true, bullets: [
          'Wear it anywhere — work, outside, home',
          'Activates with Hindi wake words',
          'Private audio via bone conduction',
          'Hands-free always'],
        callouts: [
          { type: 'orange', t: '24/7', sub: 'AI companion', top: '12%' },
          { type: 'dark', t: 'Wake words', sub: 'KAI dekho · KAI suno', top: '38%' },
          { type: 'orange', t: '<60g', sub: 'wearable design', top: '60%' },
          { type: 'dark', t: 'Bone conduction', sub: 'private hands-free audio', top: '82%' }] },
      { h: 'Hardware<br>& Comfort', explode: true, bullets: [
          'Pi Zero 2WH (camera + mic + speaker)',
          'RPi 4 2GB hidden backend (pocket-worn)',
          'INMP441 mic + bone conduction speaker',
          'Total hardware: ~₹4,000'],
        callouts: [
          { type: 'orange', t: '₹4,000', sub: 'total hardware', top: '12%' },
          { type: 'dark', t: 'Pi Zero + RPi 4', sub: 'edge + backend split', top: '38%' },
          { type: 'orange', t: 'All-day', sub: 'battery life', top: '60%' },
          { type: 'dark', t: '3D printed', sub: 'lightweight enclosure', top: '82%' }] }
    ]
  };

  const GLOVES = {
    phases: [
      { h: 'Sensor<br>Magic', bullets: [
          '8 flex sensors (4 per glove)',
          '2 MPU6050 6-axis gyroscopes',
          'ADS1115 16-bit ADCs',
          '14 features sampled at 50Hz'],
        callouts: [
          { type: 'orange', t: '8 sensors', sub: 'per pair', top: '12%' },
          { type: 'orange', t: '50Hz', sub: 'sampling rate', top: '38%' },
          { type: 'dark', t: '0.1° precision', sub: 'wrist rotation', top: '60%' },
          { type: 'dark', t: '14 features', sub: 'per gesture', top: '82%' }] },
      { h: 'AI<br>Intelligence', bullets: [
          'RandomForest classifier (scikit-learn)',
          'StandardScaler normalization',
          '0.75 confidence threshold',
          'Trained on 1500+ gesture samples'],
        callouts: [
          { type: 'orange', t: '82%+', sub: 'accuracy', top: '12%' },
          { type: 'orange', t: '40+', sub: 'ISL signs', top: '38%' },
          { type: 'dark', t: 'RandomForest', sub: 'scikit-learn ML', top: '60%' },
          { type: 'dark', t: '<400ms', sub: 'total latency', top: '82%' }] },
      { h: 'Offline<br>Forever', solid: true, bullets: [
          'Zero internet dependency',
          'Local laptop backend (Kali Linux)',
          'Privacy guaranteed by design',
          'Works in remote villages'],
        callouts: [
          { type: 'orange', t: 'Zero', sub: 'internet needed', top: '12%' },
          { type: 'dark', t: 'Local backend', sub: 'i3, 4GB RAM', top: '38%' },
          { type: 'orange', t: 'Private', sub: 'no data leaves', top: '60%' },
          { type: 'dark', t: 'Works anywhere', sub: 'no SIM, no WiFi', top: '82%' }] },
      { h: 'Hardware<br>& Comfort', explode: true, bullets: [
          'Modular per-hand design',
          'Replaceable LiPo battery',
          'Washable glove fabric',
          'Total cost: ~₹4,000'],
        callouts: [
          { type: 'orange', t: '₹4,000', sub: 'per pair', top: '12%' },
          { type: 'dark', t: 'ESP32 + WiFi UDP', sub: 'wireless link', top: '38%' },
          { type: 'orange', t: 'All-day', sub: 'battery life', top: '60%' },
          { type: 'dark', t: 'Modular', sub: 'swap parts easily', top: '82%' }] }
    ]
  };

  function renderCallouts(container, callouts) {
    container.innerHTML = '';
    callouts.forEach(c => {
      const el = document.createElement('div');
      el.className = c.type === 'orange' ? 'callout-orange' : 'callout-dark';
      el.style.top = c.top; el.style.right = '8%';
      el.innerHTML = `${c.icon ? `<i class="ti ${c.icon}"></i>` : ''}${c.t}${c.sub ? `<span class="sub">${c.sub}</span>` : ''}`;
      container.appendChild(el);
      requestAnimationFrame(() => el.classList.add('show'));
    });
  }

  function setupXray(sectionId, data, getGroup, getParts, headingId, bulletsId, calloutsId) {
    const section = document.getElementById(sectionId);
    if (!section) return;
    const headingEl = document.getElementById(headingId);
    const bulletsEl = document.getElementById(bulletsId);
    const calloutsEl = document.getElementById(calloutsId);

    let curPhase = -1;
    let originals = null;

    function captureOriginals(group) {
      originals = [];
      group.traverse(o => { if (o.isMesh) originals.push({ m: o, p: o.position.clone() }); });
    }
    function resetPositions() { if (originals) originals.forEach(o => o.m.position.copy(o.p)); }

    function explode(group, t) {
      if (!originals) return;
      originals.forEach((o, i) => {
        const dir = new D.THREE.Vector3(
          Math.sin(i * 1.7), Math.cos(i * 2.3), Math.sin(i * 0.9));
        o.m.position.copy(o.p).addScaledVector(dir, t * 1.4);
      });
    }

    function setPhase(idx) {
      const ph = data.phases[idx];
      headingEl.innerHTML = ph.h;
      if (headingEl.classList.contains('mag-text') && window.DRISHTI_applyMagnetic) {
        // keep heading static (magnetic re-init optional)
      }
      bulletsEl.innerHTML = ph.bullets.map(b => `<li>${b}</li>`).join('');
      renderCallouts(calloutsEl, ph.callouts);
      // material: solid in phase C, xray otherwise
      const group = getGroup();
      if (group) {
        if (ph.solid || ph.explode) D.setXray(group, false);
        else D.setXray(group, true);
      }
    }

    window.ScrollTrigger.create({
      trigger: section,
      start: 'top top',
      end: 'bottom bottom',
      scrub: true,
      onEnter: () => {
        const group = getGroup();
        if (!group) return;
        // ONE product on screen
        if (sectionId === 'x-ray-kai') { D.gloveGroup && (D.gloveGroup.visible = false); }
        else { D.kaiGroup && (D.kaiGroup.visible = false); }
        group.visible = true;
        group.position.set(0, 0, 0);
        D.camera.position.set(0, 0, 5);
        captureOriginals(group);
      },
      onLeave: () => { const g = getGroup(); if (g) g.visible = false; resetPositions(); },
      onLeaveBack: () => { const g = getGroup(); if (g) g.visible = false; resetPositions(); },
      onEnterBack: () => { const g = getGroup(); if (g) { g.visible = true; if (!originals) captureOriginals(g); } },
      onUpdate: self => {
        const p = self.progress;
        const group = getGroup();
        if (!group) return;
        group.visible = true;
        // continuous rotation throughout the phases
        group.rotation.y = p * Math.PI * 2;

        const idx = Math.min(3, Math.floor(p * 4));
        if (idx !== curPhase) { curPhase = idx; setPhase(idx); }

        // phase D explosion (local progress within last quarter)
        const ph = data.phases[idx];
        if (ph.explode) {
          const local = (p - 0.75) / 0.25;
          explode(group, Math.max(0, Math.min(1, local)));
        } else {
          resetPositions();
        }
      }
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    setupXray('x-ray-kai', KAI, () => D.kaiGroup, () => D.kaiParts,
      'kai-xray-heading', 'kai-xray-bullets', 'kai-xray-callouts');
    setupXray('x-ray-gloves', GLOVES, () => D.gloveGroup, () => D.gloveParts,
      'gloves-xray-heading', 'gloves-xray-bullets', 'gloves-xray-callouts');
  });
})();
