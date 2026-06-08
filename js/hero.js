/* ═══════════════════════════════════════════════
   DRISHTI — hero.js  (STEP 1: KAI hero entry)
   On intro-done: reveal shared canvas with KAI only
   (silhouette), fade in hero text.
   ═══════════════════════════════════════════════ */
(function () {
  const D = window.DRISHTI || {};
  const wrap = document.getElementById('hero-canvas-wrap');
  const heroTexts = document.querySelectorAll('#hero .hero-text, #hero ~ .hero-eyebrow, .hero-eyebrow, #hero .scroll-hint');

  function revealHeroText(show) {
    document.querySelectorAll('#hero .hero-text').forEach(t => t.style.opacity = show ? '1' : '0');
    const eb = document.querySelector('.hero-eyebrow'); if (eb) eb.style.opacity = show ? '1' : '0';
    const sh = document.querySelector('#hero .scroll-hint'); if (sh) sh.style.opacity = show ? '1' : '0';
  }

  function enterHero() {
    if (wrap) wrap.classList.add('visible');
    const g = document.getElementById('hero-glow'); if (g) g.classList.add('on');   // A7
    if (D.kaiGroup) {
      D.gloveGroup && (D.gloveGroup.visible = false);   // ONE product on screen
      D.kaiGroup.visible = true;
      D.kaiGroup.rotation.set(0, 0, 0);
      D.setSilhouette && D.setSilhouette(D.kaiGroup, true);
    }
    if (D.camera) D.camera.position.set(0, 0, 5);
    // fade text in
    if (window.gsap) {
      window.gsap.fromTo('#hero .hero-text', { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 1, stagger: 0.15, delay: 0.3 });
      window.gsap.to('.hero-eyebrow, #hero .scroll-hint', { opacity: 1, duration: 1, delay: 0.6 });
    } else {
      revealHeroText(true);
    }
  }

  window.addEventListener('drishti:intro-done', enterHero);
  // safety: if intro never fires within 4s, enter anyway (never blank)
  setTimeout(() => { if (wrap && !wrap.classList.contains('visible')) enterHero(); }, 4000);

  D.revealHeroText = revealHeroText;
})();
