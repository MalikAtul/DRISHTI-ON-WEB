/* ═══════════════════════════════════════════════
   DRISHTI — main.js
   nav · side-nav · Hindi toggle · exhibition · wipe · progress
   ═══════════════════════════════════════════════ */

window.DRISHTI = window.DRISHTI || {};

/* ───── VARIED SECTION TRANSITIONS ─────
   A small library of distinct wipes so we never reuse the same
   effect twice in a row. Driven by the Web Animations API. */
const FX_COLORS = { light: '#FAFAFA', dark: '#0A0A0A', orange: '#FF4500', deep: '#1A1A1A' };
let fxBusy = false;

function fxPanel(styles) {
  const d = document.createElement('div');
  d.className = 'fx-panel';
  Object.assign(d.style, styles);
  document.getElementById('fx').appendChild(d);
  return d;
}

window.playTransition = function (type = 'circle', color = 'light') {
  const fx = document.getElementById('fx');
  if (!fx || fxBusy) return;
  fxBusy = true;
  const bg = FX_COLORS[color] || color;
  const ease = 'cubic-bezier(0.16,1,0.3,1)';
  const done = (ms) => setTimeout(() => { fx.innerHTML = ''; fxBusy = false; }, ms);

  switch (type) {
    case 'circle': {
      const c = fxPanel({ top: '50%', left: '50%', width: '12px', height: '12px', borderRadius: '50%', background: bg, transform: 'translate(-50%,-50%) scale(0)' });
      c.animate([{ transform: 'translate(-50%,-50%) scale(0)', opacity: 1 },
                 { transform: 'translate(-50%,-50%) scale(45)', opacity: 1, offset: 0.6 },
                 { transform: 'translate(-50%,-50%) scale(110)', opacity: 0 }], { duration: 1000, easing: ease });
      done(1000); break;
    }
    case 'slide': {                 // horizontal sweep across and off
      const p = fxPanel({ inset: 0, background: bg, transform: 'translateX(-100%)' });
      p.animate([{ transform: 'translateX(-100%)' }, { transform: 'translateX(0)', offset: 0.5 }, { transform: 'translateX(100%)' }], { duration: 1000, easing: ease });
      done(1000); break;
    }
    case 'reveal-up': {             // vertical sweep upward
      const p = fxPanel({ inset: 0, background: bg, transform: 'translateY(100%)' });
      p.animate([{ transform: 'translateY(100%)' }, { transform: 'translateY(0)', offset: 0.5 }, { transform: 'translateY(-100%)' }], { duration: 1000, easing: ease });
      done(1000); break;
    }
    case 'diagonal': {              // skewed diagonal sweep
      const p = fxPanel({ top: '-30%', left: 0, width: '100%', height: '160%', background: bg, transform: 'translateX(-130%) skewX(-12deg)' });
      p.animate([{ transform: 'translateX(-130%) skewX(-12deg)' }, { transform: 'translateX(0) skewX(-12deg)', offset: 0.5 }, { transform: 'translateX(130%) skewX(-12deg)' }], { duration: 1100, easing: ease });
      done(1100); break;
    }
    case 'blinds': {                // vertical strips close then open
      const n = 8;
      for (let i = 0; i < n; i++) {
        const s = fxPanel({ top: 0, left: (i * 100 / n) + '%', width: (100 / n + 0.4) + '%', height: '100%', background: bg, transform: 'scaleY(0)', transformOrigin: 'center' });
        s.animate([{ transform: 'scaleY(0)' }, { transform: 'scaleY(1)', offset: 0.5 }, { transform: 'scaleY(0)' }],
          { duration: 950, delay: i * 45, easing: 'ease-in-out' });
      }
      done(950 + n * 45); break;
    }
    case 'flash': {                 // quick brand-color flash
      const p = fxPanel({ inset: 0, background: bg, opacity: 0 });
      p.animate([{ opacity: 0 }, { opacity: 0.85, offset: 0.4 }, { opacity: 0 }], { duration: 700, easing: 'ease-out' });
      done(700); break;
    }
    default: { fxBusy = false; }
  }
};

// backward-compatible: the signature opening wipe
window.triggerCircleWipe = function (color) { window.playTransition('circle', color || 'light'); };

document.addEventListener('DOMContentLoaded', () => {

  /* ───── SCROLL PROGRESS BAR ───── */
  const bar = document.getElementById('scroll-progress');
  function onScroll() {
    const h = document.documentElement;
    const p = h.scrollTop / (h.scrollHeight - h.clientHeight || 1);
    bar.style.transform = `scaleX(${p})`;
  }
  document.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ───── LENIS SMOOTH SCROLL (synced with ScrollTrigger) ───── */
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let lenis = null;
  if (window.Lenis && !reduceMotion) {
    lenis = new window.Lenis({ duration: 1.05, easing: t => Math.min(1, 1.001 - Math.pow(2, -10 * t)), smoothWheel: true, wheelMultiplier: 1 });
    if (window.ScrollTrigger) lenis.on('scroll', window.ScrollTrigger.update);
    if (window.gsap && window.gsap.ticker) {
      window.gsap.ticker.add(time => lenis.raf(time * 1000));
      window.gsap.ticker.lagSmoothing(0);
    } else {
      const raf = t => { lenis.raf(t); requestAnimationFrame(raf); };
      requestAnimationFrame(raf);
    }
    window.DRISHTI.lenis = lenis;
  }
  // helper used by nav links / side-nav
  window.DRISHTI.scrollToEl = function (t) {
    if (lenis) lenis.scrollTo(t, { offset: 0, duration: 1.1 });
    else t.scrollIntoView({ behavior: 'smooth' });
  };
  // smooth in-page anchor links
  document.querySelectorAll('a[href^="#"]').forEach(a => {
    a.addEventListener('click', e => {
      const id = a.getAttribute('href').slice(1);
      const t = document.getElementById(id);
      if (t) { e.preventDefault(); window.DRISHTI.scrollToEl(t); }
    });
  });

  /* ───── SIDE NAV ───── */
  const sideNav = document.getElementById('side-nav');
  const snItems = [...document.querySelectorAll('.sn-item')];
  const xrayKai = document.getElementById('x-ray-kai');

  snItems.forEach(it => it.addEventListener('click', () => {
    const t = document.getElementById(it.dataset.target);
    if (t) window.DRISHTI.scrollToEl(t);
  }));

  const sideObs = new IntersectionObserver(es => {
    es.forEach(e => {
      if (e.target === xrayKai) {
        if (e.isIntersecting || e.boundingClientRect.top < 0) sideNav.classList.add('visible');
      }
    });
  }, { threshold: 0 });
  sideObs.observe(xrayKai);
  // keep visible once past KAI x-ray
  document.addEventListener('scroll', () => {
    const top = xrayKai.getBoundingClientRect().top;
    sideNav.classList.toggle('visible', top < window.innerHeight * 0.8);
  }, { passive: true });

  // active highlight on side-nav
  const targets = snItems.map(it => document.getElementById(it.dataset.target));
  const activeObs = new IntersectionObserver(es => {
    es.forEach(e => {
      if (e.isIntersecting) {
        const idx = targets.indexOf(e.target);
        snItems.forEach((it, i) => it.classList.toggle('active', i === idx));
      }
    });
  }, { threshold: 0.25 });
  targets.forEach(t => t && activeObs.observe(t));

  /* ───── VARIED TRANSITION ON MAJOR SECTION ENTRY ─────
     Each boundary uses a different effect (never the same twice running). */
  const sectionFx = {
    'x-ray-kai':    ['reveal-up', 'light'],
    'x-ray-gloves': ['slide', 'light'],
    'ecosystem':    ['diagonal', 'light'],
    'how-it-works': ['flash', 'orange']
  };
  Object.entries(sectionFx).forEach(([id, [type, color]]) => {
    const sec = document.getElementById(id);
    if (!sec) return;
    let fired = false;
    new IntersectionObserver(es => {
      es.forEach(e => {
        if (e.isIntersecting && !fired) { fired = true; window.playTransition(type, color); }
        if (!e.isIntersecting) fired = false;
      });
    }, { threshold: 0.05 }).observe(sec);
  });

  /* ───── HIDE SHARED CANVAS PAST THE SHOWCASE ───── */
  const canvasWrap = document.getElementById('hero-canvas-wrap');
  const ecoSec = document.getElementById('ecosystem');
  if (canvasWrap && ecoSec) {
    document.addEventListener('scroll', () => {
      const pastShowcase = ecoSec.getBoundingClientRect().top < window.innerHeight * 0.5;
      canvasWrap.style.opacity = pastShowcase ? '0' : '';
      canvasWrap.style.visibility = pastShowcase ? 'hidden' : '';
    }, { passive: true });
  }

  /* ───── HINDI / ENGLISH TOGGLE ───── */
  let hindi = false;
  const langBtn = document.getElementById('lang-toggle');
  langBtn.addEventListener('click', () => {
    hindi = !hindi;
    langBtn.textContent = hindi ? 'EN / हि' : 'हि / EN';
    document.querySelectorAll('[data-en]').forEach(el => {
      const next = hindi ? el.getAttribute('data-hi') : el.getAttribute('data-en');
      if (!next) return;
      el.style.transition = 'opacity 0.3s';
      el.style.opacity = '0';
      setTimeout(() => {
        el.textContent = next;
        if (el.classList.contains('mag-text') && window.DRISHTI_applyMagnetic) {
          window.DRISHTI_applyMagnetic(el);
        }
        el.style.opacity = '1';
      }, 300);
    });
  });

  /* ───── EXHIBITION MODE ───── */
  const exoBtn = document.getElementById('exhibition-btn');
  const exoOverlay = document.getElementById('exhibition-overlay');
  let exo = { on: false, paused: false, raf: null };

  function startExhibition() {
    if (document.documentElement.requestFullscreen) {
      document.documentElement.requestFullscreen().catch(() => {});
    }
    document.body.style.cursor = 'none';
    exo.on = true; exo.paused = false;
    exoOverlay.classList.add('show');
    setTimeout(() => exoOverlay.classList.remove('show'), 3000);
    const step = () => {
      if (!exo.on) return;
      if (!exo.paused) window.scrollBy(0, 0.5);
      exo.raf = requestAnimationFrame(step);
    };
    exo.raf = requestAnimationFrame(step);
  }
  function stopExhibition() {
    exo.on = false;
    cancelAnimationFrame(exo.raf);
    exoOverlay.classList.remove('show');
    document.body.style.cursor = '';
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
  }
  exoBtn.addEventListener('click', startExhibition);
  document.addEventListener('touchstart', () => { if (exo.on) exo.paused = !exo.paused; });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && exo.on) stopExhibition(); });
  document.addEventListener('dblclick', e => {
    if (exo.on && e.clientX < 50 && e.clientY < 50) stopExhibition();
  });
  document.addEventListener('fullscreenchange', () => {
    if (!document.fullscreenElement && exo.on) stopExhibition();
  });

  /* ───── REVEAL ON SCROLL (B1) ───── */
  document.querySelectorAll('.problem-card, .tl-card, .isl-card, .tech-card, .creator-card, .eco-usecase, .gallery-card, .faq-item, .skill-tier, .proj')
    .forEach(el => el.classList.add('reveal'));
  const revObs = new IntersectionObserver(es => {
    es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); revObs.unobserve(e.target); } });
  }, { threshold: 0.15 });
  document.querySelectorAll('.reveal').forEach(el => revObs.observe(el));

  // watermark section headings slide up (start 'top 80%')
  const headObs = new IntersectionObserver(es => {
    es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); headObs.unobserve(e.target); } });
  }, { threshold: 0, rootMargin: '0px 0px -20% 0px' });
  document.querySelectorAll('.section-heading').forEach(el => headObs.observe(el));

  /* ───── FAQ ACCORDION — one open at a time (D3) ───── */
  const faqItems = [...document.querySelectorAll('.faq-item')];
  faqItems.forEach(item => {
    item.querySelector('summary').addEventListener('click', () => {
      if (!item.open) faqItems.forEach(o => { if (o !== item) o.open = false; });
    });
  });

  // problem tagline stagger
  const tagline = document.querySelector('.problem-tagline');
  if (tagline) {
    new IntersectionObserver((es, o) => {
      es.forEach(e => {
        if (e.isIntersecting) {
          [...tagline.children].forEach((s, i) => setTimeout(() => s.classList.add('in'), i * 220));
          o.disconnect();
        }
      });
    }, { threshold: 0.4 }).observe(tagline);
  }

  /* ───── COUNT-UP STATS ───── */
  document.querySelectorAll('.stat-num').forEach(el => {
    new IntersectionObserver((es, o) => {
      es.forEach(e => {
        if (!e.isIntersecting) return;
        o.disconnect();
        const target = +el.dataset.count;
        const prefix = el.dataset.prefix || '';
        const suffix = el.dataset.suffix || '';
        const dur = 1400; const start = performance.now();
        const tick = now => {
          const p = Math.min((now - start) / dur, 1);
          const val = Math.floor((1 - Math.pow(1 - p, 3)) * target);
          el.textContent = prefix + val.toLocaleString('en-IN') + suffix;
          if (p < 1) requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
      });
    }, { threshold: 0.5 }).observe(el);
  });

  /* ───── TECH STACK CARDS ───── */
  const tech = [
    ['ti-brand-python', 'Python'], ['ti-cpu', 'Raspberry Pi'], ['ti-camera', 'OpenCV'],
    ['ti-cube-3d-sphere', 'Three.js'], ['ti-binary-tree', 'scikit-learn'], ['ti-sparkles', 'Gemini'],
    ['ti-arrows-shuffle', 'GSAP'], ['ti-scan-eye', 'YOLOv8'], ['ti-microphone', 'Vosk'],
    ['ti-volume', 'pyttsx3'], ['ti-wifi', 'ESP32'], ['ti-adjustments', 'ADS1115'], ['ti-rotate-360', 'MPU6050']
  ];
  const grid = document.getElementById('tech-grid');
  if (grid) tech.forEach(([icon, name]) => {
    const c = document.createElement('div');
    c.className = 'tech-card';
    c.innerHTML = `<i class="ti ${icon}"></i><span>${name}</span>`;
    grid.appendChild(c);
  });

  /* ───── ARCHITECTURE NETWORK (2D canvas) ───── */
  (function arch() {
    const cv = document.getElementById('arch-canvas');
    if (!cv) return;
    const ctx = cv.getContext('2d');
    const labels = ['Camera', 'Mic', 'YOLOv8', 'Vosk', 'Gemini', 'Pi Zero', 'RPi 4', 'Display',
      'Speaker', 'Flex×8', 'Gyro', 'ADS1115', 'ESP32', 'RandomForest', 'pyttsx3', 'WiFi UDP', 'DRISHTI'];
    let nodes = [];
    function size() {
      cv.width = cv.clientWidth * (window.devicePixelRatio || 1);
      cv.height = cv.clientHeight * (window.devicePixelRatio || 1);
      ctx.setTransform(window.devicePixelRatio || 1, 0, 0, window.devicePixelRatio || 1, 0, 0);
    }
    size();
    const W = () => cv.clientWidth, H = () => cv.clientHeight;
    nodes = labels.map((l, i) => {
      const center = i === labels.length - 1;
      return {
        l, center,
        x: center ? W() / 2 : Math.random() * W() * 0.8 + W() * 0.1,
        y: center ? H() / 2 : Math.random() * H() * 0.7 + H() * 0.15,
        vx: (Math.random() - 0.5) * 0.3, vy: (Math.random() - 0.5) * 0.3
      };
    });
    const hub = nodes[nodes.length - 1];
    let raf, running = false;
    function draw() {
      if (!running) return;
      raf = requestAnimationFrame(draw);
      ctx.clearRect(0, 0, W(), H());
      nodes.forEach(n => {
        if (n.center) return;
        n.x += n.vx; n.y += n.vy;
        if (n.x < 20 || n.x > W() - 20) n.vx *= -1;
        if (n.y < 20 || n.y > H() - 20) n.vy *= -1;
        ctx.strokeStyle = 'rgba(255,69,0,0.18)';
        ctx.beginPath(); ctx.moveTo(hub.x, hub.y); ctx.lineTo(n.x, n.y); ctx.stroke();
      });
      nodes.forEach(n => {
        ctx.fillStyle = n.center ? '#FF4500' : '#C8C8C8';
        ctx.beginPath(); ctx.arc(n.x, n.y, n.center ? 9 : 4, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = n.center ? '#FF6B35' : '#8A8A8A';
        ctx.font = (n.center ? '700 16px ' : '12px ') + "'Space Grotesk', sans-serif";
        ctx.fillText(n.l, n.x + 10, n.y - 8);
      });
    }
    new IntersectionObserver(es => es.forEach(e => {
      running = e.isIntersecting;
      if (running) draw(); else cancelAnimationFrame(raf);
    }), { threshold: 0 }).observe(cv);
    window.addEventListener('resize', () => { clearTimeout(window.__archRt); window.__archRt = setTimeout(size, 200); });
  })();

  /* ───── ECOSYSTEM USE CASES (scroll-driven) ───── */
  const ecoCases = [
    ['01', 'Two-Way Communication', 'बातचीत बिना सीमाओं के'],
    ['02', 'Independent Navigation', 'आत्मनिर्भर जीवन'],
    ['03', 'Inclusive Education', 'हर बच्चा सीखे'],
    ['04', 'Bharat First', '70M+ भारतीय · ₹8,000 · हिंदी पहले']
  ];
  const ecoEl = document.getElementById('eco-usecase');
  const ecoSection = document.getElementById('ecosystem');
  if (ecoEl && ecoSection) {
    let cur = -1;
    document.addEventListener('scroll', () => {
      const r = ecoSection.getBoundingClientRect();
      if (r.top > window.innerHeight || r.bottom < 0) return;
      const prog = Math.min(Math.max(-r.top / (r.height - window.innerHeight || 1), 0), 0.999);
      const idx = Math.floor(prog * 4);
      if (idx !== cur) {
        cur = idx;
        const [n, t, h] = ecoCases[idx];
        ecoEl.querySelector('.eco-uc-num').textContent = n;
        ecoEl.querySelector('.eco-uc-title').textContent = t;
        ecoEl.querySelector('.eco-uc-hindi').textContent = h;
        ecoEl.style.opacity = '0';
        requestAnimationFrame(() => { ecoEl.style.transition = 'opacity 0.4s'; ecoEl.style.opacity = '1'; });
      }
    }, { passive: true });
    // floating particle stream
    const pc = document.getElementById('eco-particles');
    for (let i = 0; i < 10; i++) {
      const p = document.createElement('span');
      p.className = 'p';
      p.style.left = (40 + Math.random() * 20) + '%';
      p.style.top = (30 + Math.random() * 40) + '%';
      p.style.setProperty('--fx', (Math.random() * 80 - 40) + 'px');
      p.style.setProperty('--fy', (-40 - Math.random() * 60) + 'px');
      p.style.animation = `ecoFlow ${2 + Math.random() * 2}s ${Math.random() * 2}s infinite ease-in-out`;
      pc.appendChild(p);
    }
  }
});
