/* ═══════════════════════════════════════════════
   DRISHTI — particles.js  (B2)
   Sparse drifting particle field behind the lower sections.
   Cursor repel (spring ease-back). Pauses off-screen.
   Respects prefers-reduced-motion. Lower sections only —
   never behind the main 3D showcases.
   ═══════════════════════════════════════════════ */
(function () {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // id → isDark (dark sections get faint orange, light get grey)
  const SECTIONS = {
    stats: true, problem: false, 'how-it-works': false, 'isl-gallery': false,
    gallery: false, 'tech-stack': false, faq: false, timeline: true, creator: false
  };

  const mouse = { x: -9999, y: -9999 };
  document.addEventListener('mousemove', e => { mouse.x = e.clientX; mouse.y = e.clientY; }, { passive: true });
  document.addEventListener('mouseleave', () => { mouse.x = mouse.y = -9999; });

  const fields = [];

  function build(section, isDark) {
    const canvas = document.createElement('canvas');
    canvas.className = 'particle-canvas';
    canvas.setAttribute('aria-hidden', 'true');
    section.insertBefore(canvas, section.firstChild);
    const ctx = canvas.getContext('2d');
    const color = isDark ? 'rgba(255,69,0,0.30)' : 'rgba(200,200,200,0.9)';
    const field = { section, canvas, ctx, color, particles: [], active: false, w: 0, h: 0 };

    function size() {
      const r = section.getBoundingClientRect();
      field.w = canvas.width = section.offsetWidth;
      field.h = canvas.height = section.offsetHeight;
      const count = Math.min(70, Math.round((field.w * field.h) / 26000));
      field.particles = Array.from({ length: count }, () => ({
        x: Math.random() * field.w, y: Math.random() * field.h,
        ox: 0, oy: 0, vx: (Math.random() - 0.5) * 0.18, vy: (Math.random() - 0.5) * 0.18,
        r: 2 + Math.random() * 2, dx: 0, dy: 0
      }));
      field.particles.forEach(p => { p.ox = p.x; p.oy = p.y; });
    }
    field.size = size;
    size();

    new IntersectionObserver(es => es.forEach(e => { field.active = e.isIntersecting; }),
      { threshold: 0 }).observe(section);

    fields.push(field);
  }

  function draw(field) {
    const { ctx, w, h, particles, color, section } = field;
    ctx.clearRect(0, 0, w, h);
    const rect = section.getBoundingClientRect();
    const mx = mouse.x - rect.left, my = mouse.y - rect.top;   // mouse in section space
    ctx.fillStyle = color;
    for (const p of particles) {
      if (!reduce) {
        // drift
        p.ox += p.vx; p.oy += p.vy;
        if (p.ox < 0 || p.ox > w) p.vx *= -1;
        if (p.oy < 0 || p.oy > h) p.vy *= -1;
        // cursor repel within 120px
        const ddx = p.x - mx, ddy = p.y - my;
        const dist = Math.hypot(ddx, ddy);
        let tx = p.ox, ty = p.oy;
        if (dist < 120 && dist > 0.001) {
          const force = (120 - dist) / 120;
          tx = p.ox + (ddx / dist) * force * 60;
          ty = p.oy + (ddy / dist) * force * 60;
        }
        // spring ease toward target (stiffness/damping)
        p.dx += (tx - p.x) * 0.08; p.dy += (ty - p.y) * 0.08;
        p.dx *= 0.82; p.dy *= 0.82;
        p.x += p.dx; p.y += p.dy;
      }
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function loop() {
    requestAnimationFrame(loop);
    for (const f of fields) {
      if (!f.active) continue;
      if (reduce && f._drawnStatic) continue;
      draw(f);
      if (reduce) f._drawnStatic = true;
    }
  }

  document.addEventListener('DOMContentLoaded', () => {
    Object.entries(SECTIONS).forEach(([id, isDark]) => {
      const sec = document.getElementById(id);
      if (sec) build(sec, isDark);
    });
    loop();
    let rt;
    window.addEventListener('resize', () => {
      clearTimeout(rt);
      rt = setTimeout(() => fields.forEach(f => { f.size(); f._drawnStatic = false; }), 200);
    });
  });
})();
