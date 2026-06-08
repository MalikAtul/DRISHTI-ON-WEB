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

  // A4 — draw horizontal connector lines from the model toward each callout box
  function drawLines(svg, calloutsEl, group) {
    if (!svg) return;
    svg.innerHTML = '';
    const center = D.toScreen(group);
    const startX = center.x + window.innerWidth * 0.055;
    const boxes = calloutsEl.querySelectorAll('.callout-dark, .callout-orange');
    boxes.forEach((b, i) => {
      const r = b.getBoundingClientRect();
      const y = r.top + r.height / 2;
      const endX = r.left;
      const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
      line.setAttribute('x1', startX); line.setAttribute('y1', y);
      line.setAttribute('x2', endX); line.setAttribute('y2', y);
      if (b.classList.contains('callout-orange')) line.classList.add('hot');
      const len = Math.abs(endX - startX);
      line.style.strokeDasharray = len; line.style.strokeDashoffset = len;
      line.style.transition = `stroke-dashoffset 0.5s ease ${i * 0.08}s`;
      svg.appendChild(line);
      requestAnimationFrame(() => { line.style.strokeDashoffset = '0'; });
    });
  }

  function setupXray(sectionId, data, getGroup, headingId, bulletsId, calloutsId, linesId, baseScale, isKai) {
    const section = document.getElementById(sectionId);
    if (!section) return;
    const headingEl = document.getElementById(headingId);
    const bulletsEl = document.getElementById(bulletsId);
    const calloutsEl = document.getElementById(calloutsId);
    const svg = document.getElementById(linesId);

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
        const dir = new D.THREE.Vector3(Math.sin(i * 1.7), Math.cos(i * 2.3), Math.sin(i * 0.9));
        o.m.position.copy(o.p).addScaledVector(dir, t * 1.4);
      });
    }

    function setPhase(idx) {
      const ph = data.phases[idx];
      headingEl.innerHTML = ph.h;
      bulletsEl.innerHTML = ph.bullets.map(b => `<li>${b}</li>`).join('');
      renderCallouts(calloutsEl, ph.callouts);
      const group = getGroup();
      requestAnimationFrame(() => { if (group) drawLines(svg, calloutsEl, group); });
    }

    function enter() {
      const group = getGroup();
      if (!group) return;
      if (isKai) { D.gloveGroup && (D.gloveGroup.visible = false); }
      else { D.kaiGroup && (D.kaiGroup.visible = false); }
      group.visible = true;
      group.position.set(0, 0, 0);
      group.scale.setScalar(baseScale);
      D.camera.position.set(0, 0, 5);
      captureOriginals(group);
      curPhase = -1;
    }

    function minimizeOut() {
      const g = getGroup();
      if (svg) svg.innerHTML = '';
      if (!g) return;
      D.resetXray(g);
      if (window.gsap) {
        window.gsap.to(g.scale, { x: baseScale * 0.3, y: baseScale * 0.3, z: baseScale * 0.3, duration: 0.6, ease: 'power2.in', overwrite: true });
        window.gsap.to(g.position, { y: -3, duration: 0.6, ease: 'power2.in', overwrite: true, onComplete: () => { g.visible = false; } });
      } else { g.visible = false; }
    }

    window.ScrollTrigger.create({
      trigger: section,
      start: 'top top',
      end: 'bottom bottom',
      scrub: true,
      onEnter: enter,
      onEnterBack: enter,
      onLeave: minimizeOut,                                   // A6 — minimize + glide out
      onLeaveBack: () => { const g = getGroup(); if (g) { D.resetXray(g); g.visible = false; } if (svg) svg.innerHTML = ''; resetPositions(); },
      onUpdate: self => {
        const p = self.progress;
        const group = getGroup();
        if (!group) return;
        group.visible = true;
        group.rotation.y = p * Math.PI * 2;
        // A3 — wireframe blueprint → solid texture across the phases
        D.setXrayBlend(group, Math.min(1, p / 0.6));

        const idx = Math.min(3, Math.floor(p * 4));
        if (idx !== curPhase) { curPhase = idx; setPhase(idx); }

        const ph = data.phases[idx];
        if (ph.explode) explode(group, Math.max(0, Math.min(1, (p - 0.75) / 0.25)));
        else resetPositions();
      }
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    setupXray('x-ray-kai', KAI, () => D.kaiGroup,
      'kai-xray-heading', 'kai-xray-bullets', 'kai-xray-callouts', 'kai-xray-lines', 1.15, true);
    setupXray('x-ray-gloves', GLOVES, () => D.gloveGroup,
      'gloves-xray-heading', 'gloves-xray-bullets', 'gloves-xray-callouts', 'gloves-xray-lines', 0.95, false);
  });
})();
