/* ═══════════════════════════════════════════════
   DRISHTI — footer-draw.js  (Part C)
   Interactive drawing canvas in the orange footer.
   Smooth black strokes (quadratic smoothing); strokes
   persist. Mouse + touch. Clear button.
   ═══════════════════════════════════════════════ */
(function () {
  const canvas = document.getElementById('footer-draw');
  const footer = document.getElementById('footer');
  const clearBtn = document.getElementById('footer-clear');
  if (!canvas || !footer) return;
  const ctx = canvas.getContext('2d');

  function size() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = footer.offsetWidth * dpr;
    canvas.height = footer.offsetHeight * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = '#1A0A05';
    ctx.lineWidth = 7;
  }
  size();
  let rt;
  window.addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(size, 200); });

  let drawing = false, lastX = 0, lastY = 0, midX = 0, midY = 0;

  function pos(e) {
    const r = footer.getBoundingClientRect();
    const t = e.touches ? e.touches[0] : e;
    return { x: t.clientX - r.left, y: t.clientY - r.top };
  }
  function start(e) {
    drawing = true;
    const p = pos(e);
    lastX = midX = p.x; lastY = midY = p.y;
    ctx.beginPath();
    ctx.moveTo(p.x, p.y);
    ctx.lineTo(p.x + 0.1, p.y + 0.1);   // a dot for a single tap
    ctx.stroke();
  }
  function move(e) {
    if (!drawing) return;
    if (e.cancelable && e.touches) e.preventDefault();
    const p = pos(e);
    const mx = (lastX + p.x) / 2, my = (lastY + p.y) / 2;
    ctx.beginPath();
    ctx.moveTo(midX, midY);
    ctx.quadraticCurveTo(lastX, lastY, mx, my);   // bezier smoothing through last point
    ctx.stroke();
    lastX = p.x; lastY = p.y; midX = mx; midY = my;
  }
  function end() { drawing = false; }

  footer.addEventListener('mousedown', start);
  window.addEventListener('mousemove', move, { passive: false });
  window.addEventListener('mouseup', end);
  footer.addEventListener('touchstart', start, { passive: true });
  footer.addEventListener('touchmove', move, { passive: false });
  window.addEventListener('touchend', end);

  if (clearBtn) clearBtn.addEventListener('click', () =>
    ctx.clearRect(0, 0, canvas.width, canvas.height));
})();
