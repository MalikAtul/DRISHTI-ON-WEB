/* ═══ MAGNETIC + SLIME + BOLD TEXT ═══ */
function applyMagneticText(el) {
  if (el.dataset.magInit) return;
  el.dataset.magInit = '1';
  const text = el.textContent;
  el.innerHTML = '';
  const spans = [];
  for (const ch of text) {
    const span = document.createElement('span');
    span.textContent = ch === ' ' ? ' ' : ch;
    span.style.display = 'inline-block';
    span.style.transition = 'transform 0.4s cubic-bezier(0.16,1,0.3,1), font-weight 0.3s';
    span.style.willChange = 'transform';
    el.appendChild(span);
    spans.push(span);
  }

  const radius = window.innerWidth < 768 ? 50 : 100;

  el.addEventListener('mousemove', e => {
    spans.forEach(span => {
      const rect = span.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const dx = e.clientX - cx;
      const dy = e.clientY - cy;
      const dist = Math.sqrt(dx * dx + dy * dy);

      if (dist < radius) {
        const force = (radius - dist) / radius;
        const tx = -dx * force * 0.3;
        const ty = -dy * force * 0.3;
        const sy = 1 + (force * 0.25);
        const sx = 1 - (force * 0.05);
        const wt = 400 + Math.round(force * 500);
        span.style.transform = `translate(${tx}px,${ty}px) scale(${sx},${sy})`;
        span.style.fontWeight = wt;
      } else {
        span.style.transform = 'translate(0,0) scale(1,1)';
        span.style.fontWeight = 700;
      }
    });
  });

  el.addEventListener('mouseleave', () => {
    spans.forEach(span => {
      span.style.transform = 'translate(0,0) scale(1,1)';
      span.style.fontWeight = 700;
    });
  });
}

// Re-apply after a language toggle (textContent rewritten)
window.DRISHTI_applyMagnetic = function (el) {
  el.dataset.magInit = '';
  applyMagneticText(el);
};

/* A9 — character-split reveal on scroll-in (reuses the magnetic spans).
   Separate from the magnetic hover effect; both coexist. */
const REDUCE = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function splitReveal(el) {
  const spans = [...el.children].filter(c => c.tagName === 'SPAN');
  if (!spans.length) return;
  if (REDUCE) return;                       // show instantly; no stagger
  spans.forEach(s => {
    s.style.opacity = '0';
    s.style.transform = 'translateY(20px)';
    s.style.transition = 'transform 0.5s cubic-bezier(0.16,1,0.3,1), opacity 0.5s ease-out, font-weight 0.3s';
  });
  new IntersectionObserver((entries, obs) => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      obs.disconnect();
      spans.forEach((s, i) => setTimeout(() => {
        s.style.opacity = '1';
        s.style.transform = 'translateY(0)';
      }, i * 20));
    });
  }, { threshold: 0.4 }).observe(el);
}

document.addEventListener('DOMContentLoaded', () => {
  document.querySelectorAll('h1, h2, h3, .mag-text').forEach(applyMagneticText);
  // char-split reveal on copy that lives in normal flow (not the fixed hero, not dynamic x-ray headings)
  document.querySelectorAll('.welcome-left h1, .eco-heading, .cb-heading').forEach(splitReveal);
});
