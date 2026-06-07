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

    function setActive(idx) {
      cards.forEach((c, i) => {
        const off = (i - idx);
        c.classList.toggle('active', i === idx);
        c.classList.toggle('inactive', i !== idx);
        c.style.transform = i === idx
          ? 'translateX(0) scale(1)'
          : `translateX(${off * 64}px) scale(0.88)`;
        c.style.zIndex = i === idx ? 5 : 5 - Math.abs(off);
      });
      if (descEl) descEl.textContent = cards[idx].dataset.desc;
      dots.forEach((d, i) => d.classList.toggle('active', i === idx));
    }
    setActive(0);

    let wiped = false;
    window.ScrollTrigger.create({
      trigger: section,
      start: 'top top',
      end: 'bottom bottom',
      scrub: true,
      onUpdate: self => {
        const p = self.progress;
        const idx = Math.min(3, Math.floor(p * 4));
        setActive(idx);
        // cards merge → transition near the very end (varied per section)
        if (p > 0.96 && !wiped) { wiped = true; if (window.playTransition) window.playTransition(fxType, fxColor); }
        if (p < 0.9) wiped = false;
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
