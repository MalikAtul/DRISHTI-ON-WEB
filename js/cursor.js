/* ═══ SQUARE CURSOR + TRAIL ═══
   Mounts 14 fixed square divs, z-index 99999, after DOM ready. */
document.addEventListener('DOMContentLoaded', () => {
  if (window.innerWidth < 1024) return;

  const sizes = [16, 14, 12, 11, 10, 9, 8, 7, 6, 5, 4, 3, 2, 2];
  const opacities = [1, 0.9, 0.78, 0.66, 0.55, 0.45, 0.36,
                     0.28, 0.21, 0.15, 0.1, 0.06, 0.03, 0.02];
  const cursors = [];

  sizes.forEach((sz, i) => {
    const c = document.createElement('div');
    c.className = 'cursor-sq';
    c.style.width = sz + 'px';
    c.style.height = sz + 'px';
    c.style.opacity = opacities[i];
    document.body.appendChild(c);
    cursors.push({ el: c, x: window.innerWidth / 2, y: window.innerHeight / 2 });
  });

  let mx = window.innerWidth / 2, my = window.innerHeight / 2;
  document.addEventListener('mousemove', e => { mx = e.clientX; my = e.clientY; });

  function update() {
    cursors[0].x += (mx - cursors[0].x) * 0.92;
    cursors[0].y += (my - cursors[0].y) * 0.92;
    for (let i = 1; i < cursors.length; i++) {
      cursors[i].x += (cursors[i - 1].x - cursors[i].x) * 0.65;
      cursors[i].y += (cursors[i - 1].y - cursors[i].y) * 0.65;
    }
    cursors.forEach(c => {
      c.el.style.left = c.x + 'px';
      c.el.style.top = c.y + 'px';
    });
    requestAnimationFrame(update);
  }
  update();

  // Color switch by section background (light sections → dark cursor)
  const lightSections = ['#x-ray-kai', '#x-ray-gloves', '#ecosystem',
                         '#how-it-works', '#tech-stack', '#creator',
                         '#problem', '#isl-gallery'];
  let hovering = false;
  const obs = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        const dark = !lightSections.includes('#' + e.target.id);
        const col = dark ? '#FF4500' : '#0A0A0A';
        cursors.forEach(c => { if (!hovering) c.el.style.background = col; });
        document.body.dataset.cursorColor = col;
      }
    });
  }, { threshold: 0.3 });
  document.querySelectorAll('section, #hero, #footer').forEach(s => obs.observe(s));

  const lead = cursors[0].el;
  function leadDefault() {
    lead.style.width = '16px'; lead.style.height = '16px';
    lead.style.background = document.body.dataset.cursorColor || '#FF4500';
    lead.style.border = 'none'; lead.style.borderRadius = '0';
  }

  // Hover scaling on interactive (non-card) elements
  document.querySelectorAll('a, button, .sn-item, .mag-text')
    .forEach(el => {
      el.addEventListener('mouseenter', () => {
        if (el.closest('#footer')) return;     // footer uses brush mode
        hovering = true;
        lead.style.width = '36px'; lead.style.height = '36px';
        lead.style.background = 'transparent'; lead.style.border = '1.5px solid #FF4500';
      });
      el.addEventListener('mouseleave', () => { hovering = false; leadDefault(); });
    });

  // D4 — green focus-lock corner brackets on card hover
  const brackets = ['tl', 'tr', 'bl', 'br'].map(p => {
    const b = document.createElement('div');
    b.className = 'cursor-bracket ' + p;
    document.body.appendChild(b);
    return b;
  });
  function placeBrackets(rect) {
    const pad = 4;
    const pos = [
      [rect.left - pad, rect.top - pad], [rect.right + pad - 12, rect.top - pad],
      [rect.left - pad, rect.bottom + pad - 12], [rect.right + pad - 12, rect.bottom + pad - 12]
    ];
    brackets.forEach((b, i) => { b.style.left = pos[i][0] + 'px'; b.style.top = pos[i][1] + 'px'; b.classList.add('show'); });
  }
  function hideBrackets() { brackets.forEach(b => b.classList.remove('show')); }

  document.querySelectorAll('.welcome-card, .gallery-card, .tech-card').forEach(card => {
    card.addEventListener('mouseenter', () => { hovering = true; lead.style.opacity = '0.25'; placeBrackets(card.getBoundingClientRect()); });
    card.addEventListener('mousemove', () => placeBrackets(card.getBoundingClientRect()));
    card.addEventListener('mouseleave', () => { hovering = false; lead.style.opacity = ''; hideBrackets(); leadDefault(); });
  });

  // Part C — square cursor morphs into a round brush over the drawing footer
  const footer = document.getElementById('footer');
  if (footer) {
    footer.addEventListener('mouseenter', () => {
      hovering = true;
      lead.style.width = '18px'; lead.style.height = '18px';
      lead.style.borderRadius = '50%'; lead.style.background = '#1A0A05'; lead.style.border = 'none';
      for (let i = 1; i < cursors.length; i++) cursors[i].el.style.opacity = '0';
    });
    footer.addEventListener('mouseleave', () => {
      hovering = false; leadDefault();
      cursors.forEach((c, i) => c.el.style.opacity = String(opacities[i]));
    });
  }
});
