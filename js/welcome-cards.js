/* ═══════════════════════════════════════════════
   DRISHTI — welcome-cards.js  (STEPS 7-8 & 19-20)
   4-card carousel driven by scroll (scrub).
   Active card sharp + green brackets; others blurred.
   ═══════════════════════════════════════════════ */
(function () {
  if (!window.gsap || !window.ScrollTrigger) return;

  function setupCarousel(sectionId, carouselId, descId, progressId, fxType, fxColor) {
    const section = document.getElementById(sectionId);
    const carousel = document.getElementById(carouselId);
    const descEl = document.getElementById(descId);
    const progress = document.getElementById(progressId);
    if (!section || !carousel) return;

    const cards = [...carousel.querySelectorAll('.welcome-card')];
    const dots = progress ? [...progress.querySelectorAll('button')] : [];

    let lastIdx = -1;
    function setActive(idx) {
      cards.forEach((c, i) => {
        const off = (i - idx);
        c.classList.toggle('active', i === idx);
        c.classList.toggle('inactive', i !== idx);
        // A8 — crisp elastic lock for the focused card (slight overshoot, never bounce)
        c.style.transition = i === idx
          ? 'transform 0.5s cubic-bezier(0.34, 1.3, 0.64, 1), filter 0.5s, opacity 0.5s'
          : 'transform 0.5s cubic-bezier(0.16,1,0.3,1), filter 0.5s, opacity 0.5s';
        c.style.transform = i === idx
          ? 'translateX(0) scale(1)'
          : `translateX(${off * 64}px) scale(0.88)`;
        c.style.zIndex = i === idx ? 5 : 5 - Math.abs(off);
      });
      if (descEl) descEl.textContent = cards[idx].dataset.desc;
      dots.forEach((d, i) => d.classList.toggle('active', i === idx));
      lastIdx = idx;
    }
    setActive(0);

    // A2 — exit: active card content fades, 4 green corner dots converge → wipe
    function doExit() {
      const active = cards[3];
      const r = active.getBoundingClientRect();
      const cx = window.innerWidth / 2, cy = window.innerHeight / 2;
      const overlay = document.createElement('div');
      overlay.style.cssText = 'position:fixed;inset:0;z-index:806;pointer-events:none';
      const corners = [[r.left, r.top], [r.right, r.top], [r.left, r.bottom], [r.right, r.bottom]];
      corners.forEach(([x, y]) => {
        const d = document.createElement('div');
        d.style.cssText = `position:absolute;left:${x}px;top:${y}px;width:14px;height:14px;background:#00C853;transform:translate(-50%,-50%)`;
        overlay.appendChild(d);
        d.animate(
          [{ transform: 'translate(0,0) translate(-50%,-50%)' },
           { transform: `translate(${cx - x}px, ${cy - y}px) translate(-50%,-50%) scale(0.5)` }],
          { duration: 600, easing: 'cubic-bezier(0.55, 0, 0.85, 0.3)', fill: 'forwards' });   // power2.in, no bounce
      });
      document.body.appendChild(overlay);
      const title = active.querySelector('.welcome-card-title');
      if (title) { title.style.transition = 'opacity 0.4s'; title.style.opacity = '0'; }
      setTimeout(() => { if (window.playTransition) window.playTransition(fxType, fxColor); }, 560);
      setTimeout(() => { overlay.remove(); if (title) title.style.opacity = ''; }, 1400);
    }

    let exited = false;
    window.ScrollTrigger.create({
      trigger: section,
      start: 'top top',
      end: 'bottom bottom',
      scrub: true,
      onUpdate: self => {
        const p = self.progress;
        const idx = Math.min(3, Math.floor(p * 4));
        if (idx !== lastIdx) setActive(idx);
        // dots converge first, then wipe
        if (p > 0.93 && !exited) { exited = true; doExit(); }
        if (p < 0.88) exited = false;
      }
    });

    // click dots to scroll
    dots.forEach((d, i) => d.addEventListener('click', () => {
      const st = section.offsetTop;
      const h = section.offsetHeight - window.innerHeight;
      window.scrollTo({ top: st + h * (i / 4) + 10, behavior: 'smooth' });
    }));
  }

  document.addEventListener('DOMContentLoaded', () => {
    setupCarousel('welcome-kai', 'kai-carousel', 'kai-card-desc', 'kai-cards-progress', 'blinds', 'dark');
    setupCarousel('welcome-gloves', 'gloves-carousel', 'gloves-card-desc', 'gloves-cards-progress', 'circle', 'dark');
  });
})();
