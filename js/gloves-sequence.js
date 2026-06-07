/* ═══════════════════════════════════════════════
   DRISHTI — gloves-sequence.js  (STEPS 15-18)
   Both gloves rotate together, part highlights, lens view.
   GLOVES ONLY — KAI never visible here. Reversible.
   ═══════════════════════════════════════════════ */
(function () {
  const D = window.DRISHTI;
  if (!D || !window.gsap || !window.ScrollTrigger) return;

  const heroSec = document.getElementById('hero-gloves');
  const label = document.getElementById('gloves-part-label');
  const lensOverlay = document.getElementById('lens-overlay-gloves');

  function highlightSet(arr, on) { arr.forEach(m => D.highlight(m, on)); }

  const ranges = [
    { a: 0.15, b: 0.27, set: () => D.gloveParts.flex,  name: 'Flex Sensors · ×8' },
    { a: 0.27, b: 0.39, set: () => D.gloveParts.chips, name: 'ADS1115 · 16-bit ADC' },
    { a: 0.39, b: 0.51, set: () => D.gloveParts.gyros, name: 'MPU6050 · Gyro' },
    { a: 0.51, b: 0.60, set: () => D.gloveParts.esp,   name: 'ESP32 · WiFi' },
    { a: 0.60, b: 0.65, set: () => D.gloveParts.batt,  name: 'LiPo Battery' }
  ];

  let silReal = null;

  function showGlovesText(p) {
    document.querySelectorAll('#hero-gloves .hero-text').forEach(t => {
      t.style.opacity = String(Math.min(1, p * 6) * Math.max(0, 1 - (p - 0.55) / 0.1));
    });
  }

  function apply(p) {
    if (!D.gloveGroup) return;
    // ONE product on screen
    D.gloveGroup.visible = true;
    if (D.kaiGroup) D.kaiGroup.visible = false;

    const wantReal = p >= 0.15;
    if (silReal !== wantReal) { D.setSilhouette(D.gloveGroup, !wantReal); silReal = wantReal; }

    if (p >= 0.15 && p <= 0.65) D.gloveGroup.rotation.y = ((p - 0.15) / 0.5) * Math.PI * 2;

    D.clearGloveHighlights();
    let shown = false;
    for (const r of ranges) {
      if (p >= r.a && p < r.b) {
        highlightSet(r.set(), true);
        label.textContent = r.name; label.style.opacity = '1'; shown = true;
      }
    }
    if (!shown) label.style.opacity = '0';

    if (p >= 0.65) {
      const zp = Math.min((p - 0.65) / 0.10, 1);
      D.camera.position.z = 5 - (5 - 1.0) * zp;
    } else D.camera.position.z = 5;

    showGlovesText(p);

    if (p >= 0.75) {
      lensOverlay.classList.add('active');
      if (window.updateGlovesLens) window.updateGlovesLens((p - 0.75) / 0.25);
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
    onEnter: () => {
      // KAI→Gloves handoff: KAI gone, gloves arrive from above
      if (D.kaiGroup) D.kaiGroup.visible = false;
      if (D.gloveGroup) { D.gloveGroup.visible = true; D.gloveGroup.position.y = 0; D.gloveGroup.rotation.set(0, 0, 0); }
      D.camera.position.set(0, 0, 5);
    },
    onLeave: () => { lensOverlay.classList.remove('active'); D.gloveGroup && (D.gloveGroup.visible = false); },
    onLeaveBack: () => { D.gloveGroup && (D.gloveGroup.visible = false); }
  });
})();
