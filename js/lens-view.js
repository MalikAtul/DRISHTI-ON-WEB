/* ═══════════════════════════════════════════════
   DRISHTI — lens-view.js  (A1)
   Locked device frame + neon-green (#00E65A) HUD.
   3 scenes per product, swapped on scroll via a vertical
   fade (translateY up + opacity). Scrubbed & reversible.
   ═══════════════════════════════════════════════ */
(function () {
  const HUD = 'var(--green-hud)';

  function typewrite(el, text, speed) {
    if (!el || el.dataset.done === text) return;
    el.dataset.done = text; el.textContent = '';
    el.classList.add('typewriter');
    let i = 0;
    const t = setInterval(() => {
      el.textContent = text.slice(0, ++i);
      if (i >= text.length) { clearInterval(t); el.classList.remove('typewriter'); }
    }, speed);
  }

  function swap(slides, idx) {
    slides.forEach((s, i) => {
      s.style.opacity = i === idx ? '1' : '0';
      s.style.transform = i === idx ? 'translateY(0)' : 'translateY(-24px)';
    });
  }

  /* ───────── KAI LENS ───────── */
  const kaiContent = document.getElementById('lens-slide-content');
  const kaiTitle = document.getElementById('lens-title');
  const kaiDots = document.querySelectorAll('#lens-overlay .lp-dot');

  if (kaiContent) {
    kaiContent.innerHTML = `
      <div class="lens-slide" data-i="0">
        <div class="lens-bg" style="background:radial-gradient(circle at 40% 40%,#2a2a2a,#0a0a0a)"></div>
        <div class="bbox b1" style="left:18%;top:30%;width:26%;height:30%"><span class="bbox-label">कुर्सी · Chair · 94%</span></div>
        <div class="bbox b2" style="left:42%;top:24%;width:20%;height:46%"><span class="bbox-label">व्यक्ति · Person · 89%</span></div>
        <div class="bbox b3" style="left:66%;top:22%;width:16%;height:52%"><span class="bbox-label">दरवाज़ा · Door · 92%</span></div>
        <div class="lens-strip"><span class="tw" style="color:var(--green-hud)"></span> <span class="speaker-pulse"><i class="ti ti-volume"></i></span></div>
      </div>
      <div class="lens-slide" data-i="1">
        <div class="lens-bg" style="background:radial-gradient(circle at 50% 60%,#3a2a1a,#0a0a0a)"></div>
        <div class="bbox" style="border-color:#FF6B35;left:28%;top:42%;width:44%;height:20%;opacity:1"><span class="bbox-label" style="background:#FF4500;color:#fff">₹500 Note</span></div>
        <div class="lens-big"><div class="amt">₹500</div><div class="amt-hi">पांच सौ रुपये</div>
          <div style="color:#8A8A8A;font-size:12px;margin-top:8px">Confidence 98%</div>
          <div class="conf-bar"><span></span></div>
        </div>
        <div class="upi-card" style="position:absolute;bottom:13%;right:8%;background:#161616;border:1px solid #2a2a2a;border-radius:8px;padding:10px 14px;color:#fff;font-size:12px;transform:translateX(120%);transition:transform .6s">
          <div style="color:var(--green-hud)">Paytm · ROHIT MEDICAL STORE</div><div style="font-weight:700">₹240</div>
        </div>
        <div class="lens-strip"><span class="tw2" style="color:var(--green-hud)"></span></div>
      </div>
      <div class="lens-slide" data-i="2">
        <div class="lens-bg" style="background:radial-gradient(circle at 50% 40%,#1a2a2a,#0a0a0a)"></div>
        <div style="position:absolute;top:30%;left:10%;width:80%;color:var(--green-hud);font-size:15px">
          <div class="speaker-pulse"><i class="ti ti-microphone"></i> <span class="tw-user"></span></div>
          <div style="margin-top:18px"><i class="ti ti-robot"></i> <span class="tw-ai"></span></div>
        </div>
        <div style="position:absolute;bottom:26%;left:20%;width:60%;height:28px;display:flex;gap:3px;align-items:flex-end">
          ${Array.from({ length: 22 }).map((_, i) => `<span style="flex:1;background:var(--green-hud);height:${20 + 60 * Math.abs(Math.sin(i))}%;border-radius:2px;animation:pulse ${0.6 + i % 5 * 0.1}s infinite"></span>`).join('')}
        </div>
        <div class="lens-strip"><span class="tw3" style="color:var(--green-hud)"></span></div>
      </div>`;
  }
  const kaiTitles = ['Navigate Free', 'Understand More', 'Stay Connected'];
  const kaiSlides = kaiContent ? [...kaiContent.querySelectorAll('.lens-slide')] : [];
  kaiSlides.forEach((s, i) => { s.style.opacity = i ? '0' : '1'; });

  let kaiCur = -1;
  window.updateKaiLens = function (p) {
    const idx = Math.min(2, Math.floor(p * 3));
    if (idx === kaiCur) return;
    kaiCur = idx;
    swap(kaiSlides, idx);
    if (kaiTitle) kaiTitle.textContent = kaiTitles[idx];
    kaiDots.forEach((d, i) => d.classList.toggle('active', i === idx));

    if (idx === 0) {
      kaiSlides[0].querySelectorAll('.bbox').forEach((b, i) => setTimeout(() => b.style.opacity = '1', i * 250));
      typewrite(kaiSlides[0].querySelector('.tw'), 'कमरे में एक कुर्सी, एक व्यक्ति और एक दरवाज़ा है', 45);
    }
    if (idx === 1) {
      const bar = kaiSlides[1].querySelector('.conf-bar span'); if (bar) setTimeout(() => bar.style.width = '98%', 200);
      const upi = kaiSlides[1].querySelector('.upi-card'); if (upi) setTimeout(() => upi.style.transform = 'translateX(0)', 700);
      typewrite(kaiSlides[1].querySelector('.tw2'), 'पाँच सौ का नोट — पेमेंट तैयार है', 50);
    }
    if (idx === 2) {
      typewrite(kaiSlides[2].querySelector('.tw-user'), 'मौसम कैसा है?', 70);
      setTimeout(() => typewrite(kaiSlides[2].querySelector('.tw-ai'), 'आज दिल्ली में धूप है, 28°C', 55), 1300);
      setTimeout(() => typewrite(kaiSlides[2].querySelector('.tw3'), 'आपका साथी, हर पल', 60), 2600);
    }
  };

  /* ───────── GLOVES LENS ───────── */
  const gContent = document.getElementById('gloves-slide-content');
  const gTitle = document.getElementById('gloves-lens-title');
  const gDots = document.querySelectorAll('#lens-overlay-gloves .lp-dot');

  if (gContent) {
    gContent.innerHTML = `
      <div class="lens-slide" data-i="0">
        <!-- VIDEO-READY: swap to ./assets/video/glove-signal.mp4 (see assets/video/README.txt)
        <video src="./assets/video/glove-signal.mp4" autoplay loop muted playsinline
          style="width:100%;height:100%;object-fit:cover"></video> -->
        <div class="signal-css-placeholder" id="signal-css">
          <div class="lens-bg" style="background:radial-gradient(circle at 50% 50%,#1a1a1a,#050505)"></div>
          ${['F0', 'F1', 'F2', 'F3'].map((s, i) =>
            `<div style="position:absolute;left:${16 + i * 9}%;top:34%;color:#FF6B35;font-family:var(--font-display);font-size:11px;text-align:center">
               <div style="width:12px;height:12px;border:1.5px solid #FF4500;border-radius:3px;margin:0 auto 6px"></div>${s}</div>`).join('')}
          <div style="position:absolute;left:58%;top:46%;color:var(--green-hud);font-family:var(--font-display);font-size:11px;text-align:center">
            <div style="width:16px;height:16px;border:1.5px solid var(--green-hud);border-radius:50%;margin:0 auto 6px"></div>ADS1115</div>
          ${Array.from({ length: 4 }).map((_, i) =>
            `<span style="position:absolute;top:38%;left:18%;width:7px;height:7px;background:#FF4500;border-radius:50%;box-shadow:0 0 10px #FF4500;animation:ecoFlow 1.6s ${i * 0.35}s infinite linear;--fx:40vw;--fy:8vh"></span>`).join('')}
          <div class="readout" style="position:absolute;bottom:30%;left:10%;width:80%;display:flex;justify-content:center;gap:1.4rem;color:var(--green-hud);font-family:var(--font-display);font-size:13px">
            <span>F0: <b class="rd" data-base="312">312</b></span><span>F1: <b class="rd" data-base="580">580</b></span><span>GX: <b class="rd gx" data-base="0.4">0.4</b></span>
          </div>
        </div>
        <div class="lens-strip"><span class="tw-g1" style="color:var(--green-hud)"></span></div>
      </div>
      <div class="lens-slide" data-i="1">
        <div class="lens-bg" style="background:radial-gradient(circle at 50% 45%,#101820,#050505)"></div>
        ${Array.from({ length: 16 }).map(() => {
          const x = Math.random() * 100, y = Math.random() * 100;
          return `<span style="position:absolute;left:${x}%;top:${y}%;width:4px;height:4px;background:var(--green-hud);opacity:.4;border-radius:50%"></span>`;
        }).join('')}
        <div style="position:absolute;top:40%;left:0;width:100%;text-align:center">
          <div class="tw-water" style="font-family:var(--font-display);font-weight:700;font-size:72px;color:var(--green-hud)"></div>
          <div style="color:#8A8A8A;font-size:18px;letter-spacing:3px">WATER</div>
          <div class="speaker-pulse" style="justify-content:center;margin-top:10px"><i class="ti ti-volume"></i></div>
        </div>
        <div class="lens-strip"><span class="tw-g2" style="color:var(--green-hud)"></span></div>
      </div>
      <div class="lens-slide" data-i="2">
        <div class="lens-bg" style="background:radial-gradient(circle at 50% 50%,#1a1410,#050505)"></div>
        <div style="position:absolute;top:38%;left:14%;font-size:46px"><i class="ti ti-hand-finger" style="color:#FF6B35"></i></div>
        <div style="position:absolute;top:38%;right:14%;font-size:46px"><i class="ti ti-mood-smile" style="color:var(--green-hud)"></i></div>
        <div style="position:absolute;top:40%;left:30%;width:40%;text-align:center;color:var(--green-hud);font-family:var(--font-display);font-size:20px">
          <span class="tw-connect"></span></div>
        <div class="lens-strip"><span class="tw-g3" style="color:var(--green-hud)"></span></div>
      </div>`;
  }
  const gTitles = ['Express Yourself', 'Speak Hindi', 'Connect Anyone'];
  const gSlides = gContent ? [...gContent.querySelectorAll('.lens-slide')] : [];
  gSlides.forEach((s, i) => { s.style.opacity = i ? '0' : '1'; });

  // live-ticking sensor readouts (gloves scene 1) — isolated interval, paused off-scene
  let tick = null;
  function startTicking() {
    if (tick || !gSlides[0]) return;
    const reads = gSlides[0].querySelectorAll('.rd');
    tick = setInterval(() => {
      reads.forEach(r => {
        const base = parseFloat(r.dataset.base);
        if (r.classList.contains('gx')) r.textContent = (base + (Math.random() - 0.5) * 0.6).toFixed(1);
        else r.textContent = Math.round(base + (Math.random() - 0.5) * 40);
      });
    }, 180);
  }
  function stopTicking() { if (tick) { clearInterval(tick); tick = null; } }

  let gCur = -1;
  window.updateGlovesLens = function (p) {
    const idx = Math.min(2, Math.floor(p * 3));
    if (idx === gCur) return;
    gCur = idx;
    swap(gSlides, idx);
    if (gTitle) gTitle.textContent = gTitles[idx];
    gDots.forEach((d, i) => d.classList.toggle('active', i === idx));

    if (idx === 0) { startTicking(); typewrite(gSlides[0].querySelector('.tw-g1'), 'हर इशारा कैद होता है', 60); }
    else stopTicking();
    if (idx === 1) {
      typewrite(gSlides[1].querySelector('.tw-water'), 'पानी', 220);
      const w = gSlides[1].querySelector('.tw-water');
      if (w) setTimeout(() => { w.style.transition = 'color 0.6s'; w.style.color = '#FF6B35'; }, 1100);   // green → orange
      typewrite(gSlides[1].querySelector('.tw-g2'), 'इशारा बनता है आवाज़', 55);
    }
    if (idx === 2) {
      typewrite(gSlides[2].querySelector('.tw-connect'), 'धन्यवाद → "Thank you"', 60);
      typewrite(gSlides[2].querySelector('.tw-g3'), 'अब हर कोई समझे', 60);
    }
  };
})();
