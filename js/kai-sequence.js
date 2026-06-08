/* ═══════════════════════════════════════════════
   DRISHTI — kai-sequence.js  (STEPS 2-5)
   Silhouette→Real → Rotation+Highlights → Camera dive → Lens.
   Fully reversible (scrub: true). KAI ONLY — no gloves.
   ═══════════════════════════════════════════════ */
(function () {
  const D = window.DRISHTI;
  if (!D || !window.gsap || !window.ScrollTrigger) return;
  window.gsap.registerPlugin(window.ScrollTrigger);

  const heroSec = document.getElementById('hero');
  const label = document.getElementById('kai-part-label');
  const lensOverlay = document.getElementById('lens-overlay');
  const glow = document.getElementById('hero-glow');

  const parts = [
    { key: 'lens',    a: 0.15, b: 0.25, name: 'Camera · 5MP' },
    { key: 'mic',     a: 0.25, b: 0.35, name: 'I2S MEMS Mic' },
    { key: 'display', a: 0.35, b: 0.45, name: '1.8" OLED' },
    { key: 'battery', a: 0.45, b: 0.55, name: '2000mAh LiPo' },
    { key: 'speaker', a: 0.55, b: 0.65, name: 'Bone Conduction' }
  ];

  let silReal = null;     // track current material state to avoid thrashing

  function apply(p) {
    if (!D.kaiGroup) return;
    // make sure ONLY KAI is on screen
    D.kaiGroup.visible = true;
    if (D.gloveGroup) D.gloveGroup.visible = false;

    /* 0.00–0.15 : silhouette → real */
    const wantReal = p >= 0.15;
    if (silReal !== wantReal) {
      D.setSilhouette(D.kaiGroup, !wantReal);
      silReal = wantReal;
    }
    // lights ramp in
    const lp = Math.min(p / 0.15, 1);
    D.lights.keyLight.intensity = 0.1 + 0.7 * lp;
    D.lights.fillLight.intensity = 0.1 + 0.5 * lp;
    D.lights.ambient.intensity = 0.3 + 0.2 * lp;

    /* 0.15–0.65 : rotation + highlights */
    if (p >= 0.15 && p <= 0.65) {
      D.kaiGroup.rotation.y = ((p - 0.15) / 0.5) * Math.PI * 2;
    }
    D.clearKaiHighlights();
    let labelShown = false;
    for (const part of parts) {
      if (p >= part.a && p < part.b) {
        D.highlight(D.kaiParts[part.key], true);
        label.textContent = part.name;
        label.style.opacity = '1';
        labelShown = true;
      }
    }
    if (!labelShown) label.style.opacity = '0';

    /* 0.65–0.75 : camera dives into lens */
    if (p >= 0.65) {
      const zp = Math.min((p - 0.65) / 0.10, 1);
      D.camera.position.z = 5 - (5 - 0.8) * zp;
    } else {
      D.camera.position.z = 5;
    }

    /* A7 — ambient orange glow during the dark rotation phase only */
    if (glow) glow.classList.toggle('on', p < 0.66);

    /* hero text + eyebrow fade-out as we move into the showcase */
    const fade = Math.max(0, Math.min(1, 1 - (p - 0.45) / 0.1));
    document.querySelectorAll('#hero .hero-text').forEach(t => t.style.opacity = String(fade));
    const eb = document.querySelector('.hero-eyebrow'); if (eb) eb.style.opacity = String(fade);
    const sh = document.querySelector('#hero .scroll-hint'); if (sh) sh.style.opacity = p > 0.04 ? '0' : '1';

    /* 0.75–1.0 : lens view */
    if (p >= 0.75) {
      lensOverlay.classList.add('active');
      if (window.updateKaiLens) window.updateKaiLens((p - 0.75) / 0.25);
    } else {
      lensOverlay.classList.remove('active');
    }
  }

  window.ScrollTrigger.create({
    trigger: heroSec,
    start: 'top top',
    end: 'bottom bottom',
    scrub: true,
    onUpdate: self => apply(self.progress),
    onLeave: () => { lensOverlay.classList.remove('active'); if (glow) glow.classList.remove('on'); D.kaiGroup && (D.kaiGroup.visible = false); },
    onLeaveBack: () => { if (glow) glow.classList.remove('on'); },
    onEnterBack: () => { D.kaiGroup && (D.kaiGroup.visible = true); }
  });
})();
