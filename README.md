# DRISHTI — Dual Assistive AI

A Mira-style cinematic product showcase for **DRISHTI**, a dual assistive-AI system:

1. **KAI Locket** — wearable AI that *sees* for the blind & elderly
2. **Smart Gloves** — sign-to-Hindi-speech for the deaf & mute

> दृष्टि — जो देखे वो समझे

**Creator:** Atul Malik · age 16 · Gohana, Haryana · Holy Family Convent School
**Competition:** Manak Inspire 2026 · **GitHub:** [github.com/MalikAtul](https://github.com/MalikAtul)

---

## Run it

No build step. Pure HTML/CSS/JS + CDN libraries. Works on `file://` and GitHub Pages.

**Locally:**
```bash
# just open it
open index.html        # macOS
# or serve (recommended so CDN loads cleanly)
python3 -m http.server 8000   # then visit http://localhost:8000
```

**GitHub Pages:**
1. Push to `main`
2. Settings → Pages → Source: `main` / root
3. Visit the published URL

---

## Tech

| Area        | Library |
|-------------|---------|
| 3D scene    | Three.js r128 (+ OrbitControls, GLTFLoader) |
| Animation   | GSAP 3.12 + ScrollTrigger |
| Fonts       | Space Grotesk · Inter |
| Icons       | Tabler Icons webfont |

All scroll-driven product animations use `scrub: true` — **fully reversible** on scroll-up.

---

## Structure

```
index.html
css/   style.css · cursor.css · animations.css
js/    cursor · text-effects · main · three-scene · intro · hero
       kai-sequence · gloves-sequence · lens-view · welcome-cards · x-ray
assets/models/   (drop Akshansh's .glb files here — see README.txt)
assets/video/    (drop glove-signal.mp4 here — see README.txt)
```

## Swapping in real assets

- **3D models:** place the 16 `.glb` files in `assets/models/`, then follow the
  `SWAP TO REAL MODELS` block in `js/three-scene.js`.
- **Signal video:** place `glove-signal.mp4` in `assets/video/`, then uncomment
  the `<video>` tag in `js/lens-view.js` (gloves lens, slide 1).

Until then the site renders animated Three.js geometry primitives so nothing is blank.

---

## Page flow

Orange intro (3 silhouettes) → **KAI Locket** (hero → rotation → lens → welcome cards → x-ray)
→ **Smart Gloves** (same sequence) → **Ecosystem** → stats · problem · how-it-works ·
ISL gallery · architecture · tech stack · timeline · creator · footer.

**Design rule:** exactly one product on screen during showcase sections.

© 2026 Atul Malik · Manak Inspire 2026
