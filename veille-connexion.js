/* ============================================================
   Veille optique VisioPro — v2.0
   À placer APRÈS animation-connexion.js
   - 25 scènes optiques différentes, tirées au hasard à chaque veille
   - Rotation automatique toutes les 8 s si la veille reste active
   - Déclenche après 30 s d'inactivité (configurable)
   - Se réveille au premier geste (mouse, key, touch, scroll)
   - Ne s'affiche pas pendant une vérification (.vf.on)
   ============================================================ */
(() => {
  'use strict';

  const IDLE_MS   = 30_000;   // ⏱️ inactivité avant veille
  const FADE_MS   = 600;      // 🎞️ fondu d'apparition
  const ROTATE_MS = 8_000;    // 🔁 rotation auto de scène

  if (window.__visioVeille) return;
  window.__visioVeille = true;

  // ─────────────────────────────────────────────
  // 1. STYLES
  // ─────────────────────────────────────────────
  document.head.insertAdjacentHTML('beforeend', `<style>
  .veille{
    --vc: var(--brand-500);
    --vc-glow: color-mix(in srgb, var(--vc) 55%, transparent);
    --vc-soft: color-mix(in srgb, var(--vc) 12%, transparent);
    position: fixed; inset: 0; z-index: 9000;
    display: grid; place-items: center;
    background:
      radial-gradient(circle at 50% 50%, var(--vc-soft) 0%, transparent 60%),
      radial-gradient(circle at 50% 50%, #050914 0%, #02040a 70%);
    opacity: 0; visibility: hidden;
    transition: opacity ${FADE_MS}ms var(--ease), visibility ${FADE_MS}ms var(--ease);
    cursor: pointer;
    user-select: none;
    -webkit-tap-highlight-color: transparent;
    overflow: hidden;
  }
  .veille.on{ opacity: 1; visibility: visible; }

  /* Grille lumineuse de fond */
  .veille::before{
    content: ''; position: absolute; inset: -10%;
    background-image:
      linear-gradient(color-mix(in srgb, var(--vc) 18%, transparent) 1px, transparent 1px),
      linear-gradient(90deg, color-mix(in srgb, var(--vc) 18%, transparent) 1px, transparent 1px);
    background-size: 56px 56px;
    mask-image: radial-gradient(ellipse at center, black 20%, transparent 70%);
    -webkit-mask-image: radial-gradient(ellipse at center, black 20%, transparent 70%);
    animation: veilleGrid 40s linear infinite;
    opacity: .55;
  }
  @keyframes veilleGrid{
    from{ transform: translate(0,0); }
    to  { transform: translate(56px,56px); }
  }

  /* Halo pulsé global */
  .veille::after{
    content: ''; position: absolute; inset: 0;
    background: radial-gradient(circle at 50% 50%, var(--vc-glow) 0%, transparent 55%);
    animation: veilleBreath 4s ease-in-out infinite;
    pointer-events: none;
  }
  @keyframes veilleBreath{
    0%,100%{ opacity:.35; transform: scale(.96); }
    50%    { opacity:.65; transform: scale(1.04); }
  }

  /* ── Zone de scène ── */
  .veille-scene{
    position: relative;
    width: min(520px, 86vw); aspect-ratio: 1;
    display: grid; place-items: center;
    z-index: 2;
  }
  .veille-scene > *{ grid-area: 1 / 1; }

  /* ── Contenu textuel ── */
  .veille-info{
    position: absolute; left: 50%; bottom: 6%;
    transform: translateX(-50%);
    text-align: center; z-index: 3;
    color: #e6ecff;
    animation: veilleFadeUp 1s .3s var(--ease) both;
    pointer-events: none;
  }
  .veille-clock{
    font-size: clamp(2rem, 6vw, 3.2rem);
    font-weight: 800; letter-spacing: -.03em;
    background: linear-gradient(135deg, #fff, var(--vc));
    -webkit-background-clip: text; background-clip: text;
    -webkit-text-fill-color: transparent;
    filter: drop-shadow(0 0 18px var(--vc-glow));
    font-variant-numeric: tabular-nums;
  }
  .veille-date{
    font-size: .8rem; font-weight: 500;
    color: #9fb0d6; margin-top: 4px;
    text-transform: capitalize; letter-spacing: .04em;
  }
  .veille-hint{
    margin-top: 14px;
    font-size: .78rem; font-weight: 600;
    color: #c8d4f0;
    display: inline-flex; align-items: center; gap: 8px;
    padding: 6px 14px; border-radius: 999px;
    background: rgba(255,255,255,.06);
    border: 1px solid rgba(255,255,255,.12);
    backdrop-filter: blur(6px);
    animation: veilleHintPulse 2.4s ease-in-out infinite;
  }
  .veille-hint i{ color: var(--vc); }
  @keyframes veilleHintPulse{
    0%,100%{ opacity:.65; transform: translateY(0); }
    50%    { opacity:1;   transform: translateY(-2px); }
  }
  @keyframes veilleFadeUp{
    from{ opacity:0; transform: translate(-50%, 12px); }
    to  { opacity:1; transform: translate(-50%, 0); }
  }

  /* Barre de progression */
  .veille-progress{
    position: absolute; left: 0; right: 0; bottom: 0; height: 2px;
    background: rgba(255,255,255,.06);
    overflow: hidden;
  }
  .veille-progress::after{
    content: ''; position: absolute; inset: 0;
    background: linear-gradient(90deg, transparent, var(--vc), transparent);
    transform: translateX(-100%);
    animation: veilleProg 3s linear infinite;
  }
  @keyframes veilleProg{
    to{ transform: translateX(100%); }
  }

  /* ============================================================
     SCÈNES — 25 animations optiques
     ============================================================ */

  /* ---- 1. Halo pulsé central ---- */
  .sc-halo{ width: 60%; aspect-ratio: 1; border-radius: 50%;
    background: radial-gradient(circle, #fff 0%, var(--vc) 35%, transparent 70%);
    filter: blur(2px);
    animation: scHalo 3s ease-in-out infinite; }
  @keyframes scHalo{ 0%,100%{ transform: scale(.85); opacity:.55; } 50%{ transform: scale(1.15); opacity:1; } }

  /* ---- 2. Anneaux rotatifs ---- */
  .sc-rings{ position: relative; width: 100%; aspect-ratio: 1; }
  .sc-rings i{ position: absolute; inset: 0; border-radius: 50%;
    border: 2px solid transparent;
    background: conic-gradient(from 0deg, transparent, var(--vc), transparent 90deg) border-box;
    -webkit-mask: linear-gradient(#000 0 0) padding-box, linear-gradient(#000 0 0);
    -webkit-mask-composite: xor; mask-composite: exclude;
    animation: scSpin 8s linear infinite; }
  .sc-rings i:nth-child(2){ inset: 14%; animation-duration: 11s; animation-direction: reverse; opacity:.7; }
  .sc-rings i:nth-child(3){ inset: 28%; animation-duration: 15s; opacity:.5; }
  @keyframes scSpin{ to{ transform: rotate(360deg); } }

  /* ---- 3. Radar ---- */
  .sc-radar{ position: relative; width: 100%; aspect-ratio: 1; border-radius: 50%;
    background: radial-gradient(circle, transparent 0%, color-mix(in srgb, var(--vc) 15%, transparent) 55%, transparent 75%);
    overflow: hidden; }
  .sc-radar::before{ content:''; position:absolute; inset:0; border-radius:50%;
    background: conic-gradient(from 0deg, transparent 0deg, var(--vc) 60deg, transparent 90deg);
    animation: scSpin 2.5s linear infinite; filter: blur(4px); }
  .sc-radar::after{ content:''; position:absolute; inset: 0; border-radius:50%;
    border: 1px solid color-mix(in srgb, var(--vc) 30%, transparent); }

  /* ---- 4. Grille de points pulsés ---- */
  .sc-dots{ display:grid; grid-template-columns: repeat(7,1fr); gap: 8%;
    width: 82%; aspect-ratio: 1; }
  .sc-dots i{ border-radius: 50%; background: #fff;
    box-shadow: 0 0 12px var(--vc);
    animation: scDotPulse 1.6s ease-in-out infinite; }
  @keyframes scDotPulse{ 0%,100%{ transform: scale(.4); opacity:.35; } 50%{ transform: scale(1); opacity:1; } }

  /* ---- 5. Scanner horizontal ---- */
  .sc-scan{ position: relative; width: 80%; aspect-ratio: 1; overflow: hidden;
    border: 1.5px solid color-mix(in srgb, var(--vc) 40%, transparent);
    border-radius: 12px; }
  .sc-scan::before{ content:''; position:absolute; left:0; right:0; height: 2px;
    background: linear-gradient(90deg, transparent, var(--vc), transparent);
    box-shadow: 0 0 14px var(--vc);
    animation: scScan 2s var(--ease) infinite; }
  @keyframes scScan{ 0%{ top:0; opacity:0; } 15%{ opacity:1; } 85%{ opacity:1; } 100%{ top:100%; opacity:0; } }

  /* ---- 6. Orbites ---- */
  .sc-orbit{ position: relative; width: 80%; aspect-ratio: 1; }
  .sc-orbit i{ position: absolute; inset: 0; animation: scSpin 10s linear infinite; }
  .sc-orbit i::before{ content:''; position: absolute; left: 50%; top: 0;
    width: 14px; height: 14px; margin-left: -7px; border-radius: 50%;
    background: #fff; box-shadow: 0 0 18px var(--vc), 0 0 40px var(--vc-glow); }
  .sc-orbit i:nth-child(2){ inset: 14%; animation-duration: 14s; animation-direction: reverse; }
  .sc-orbit i:nth-child(3){ inset: 28%; animation-duration: 18s; }
  .sc-orbit i:nth-child(2)::before{ background: var(--vc); }
  .sc-orbit i:nth-child(3)::before{ background: #fff; opacity:.7; }

  /* ---- 7. Étoile filante (shooting star) ---- */
  .sc-star{ position: relative; width: 86%; aspect-ratio: 1; overflow: hidden; border-radius: 50%; }
  .sc-star i{ position: absolute; width: 2px; height: 2px; border-radius: 50%;
    background: #fff; box-shadow: 0 0 12px var(--vc);
    animation: scStar 2.4s linear infinite; }
  .sc-star i::after{ content:''; position:absolute; right:0; top:50%; transform: translateY(-50%);
    width: 80px; height: 2px;
    background: linear-gradient(90deg, transparent, var(--vc));
    filter: blur(1px); }
  .sc-star i:nth-child(1){ top: 15%; left: 10%; animation-delay: 0s; }
  .sc-star i:nth-child(2){ top: 35%; left: 55%; animation-delay: 1.2s; }
  .sc-star i:nth-child(3){ top: 65%; left: 25%; animation-delay: 2s; }
  @keyframes scStar{ 0%{ transform: translate(-30px,0); opacity:0; } 20%{ opacity:1; } 100%{ transform: translate(400px,120px); opacity:0; } }

  /* ---- 8. Vagues concentriques ---- */
  .sc-waves{ position: relative; width: 100%; aspect-ratio: 1; display: grid; place-items: center; }
  .sc-waves i{ position: absolute; width: 100%; aspect-ratio: 1; border-radius: 50%;
    border: 2px solid var(--vc); opacity: 0;
    animation: scWave 3s var(--ease) infinite; }
  .sc-waves i:nth-child(2){ animation-delay: 1s; }
  .sc-waves i:nth-child(3){ animation-delay: 2s; }
  @keyframes scWave{ 0%{ transform: scale(.1); opacity:.9; } 100%{ transform: scale(1); opacity:0; } }

  /* ---- 9. Labyrinthe tournant (spiral) ---- */
  .sc-spiral{ width: 70%; aspect-ratio: 1; border-radius: 50%;
    background: conic-gradient(from 0deg, var(--vc), transparent, var(--vc), transparent, var(--vc));
    filter: blur(1px);
    animation: scSpin 6s linear infinite;
    -webkit-mask: radial-gradient(circle, #000 30%, transparent 70%);
            mask: radial-gradient(circle, #000 30%, transparent 70%); }

  /* ---- 10. Pluie de particules ---- */
  .sc-rain{ position: relative; width: 86%; aspect-ratio: 1; overflow: hidden; border-radius: 50%; }
  .sc-rain i{ position: absolute; top: -20px; width: 2px; height: 40px;
    background: linear-gradient(180deg, transparent, var(--vc));
    animation: scRain 2.6s linear infinite; }
  .sc-rain i:nth-child(1){ left: 15%; animation-delay: 0s; }
  .sc-rain i:nth-child(2){ left: 35%; animation-delay: .4s; }
  .sc-rain i:nth-child(3){ left: 55%; animation-delay: .8s; }
  .sc-rain i:nth-child(4){ left: 75%; animation-delay: 1.2s; }
  .sc-rain i:nth-child(5){ left: 90%; animation-delay: 1.6s; }
  @keyframes scRain{ to{ transform: translateY(600px); } }

  /* ---- 11. Cœur battant (double battement) ---- */
  .sc-heart{ width: 55%; aspect-ratio: 1; border-radius: 50%;
    background: radial-gradient(circle at 35% 30%, #fff, var(--vc) 60%);
    box-shadow: 0 0 60px var(--vc-glow), 0 0 140px color-mix(in srgb,var(--vc) 40%,transparent);
    animation: scHeart 1.2s ease-in-out infinite; }
  @keyframes scHeart{ 0%,100%{ transform: scale(1); } 15%{ transform: scale(1.12); } 30%{ transform: scale(1); } 45%{ transform: scale(1.08); } 60%{ transform: scale(1); } }

  /* ---- 12. Prisme tournant ---- */
  .sc-prism{ width: 60%; aspect-ratio: 1;
    background: conic-gradient(from 0deg, #fff, var(--vc), #fff, var(--vc), #fff, var(--vc), #fff);
    clip-path: polygon(50% 0, 100% 100%, 0 100%);
    filter: drop-shadow(0 0 30px var(--vc));
    animation: scPrism 6s linear infinite; }
  @keyframes scPrism{ from{ transform: rotate(0); } to{ transform: rotate(360deg); } }

  /* ---- 13. Cube néon ---- */
  .sc-cube{ width: 50%; aspect-ratio: 1;
    border: 2px solid var(--vc); border-radius: 12px;
    box-shadow: 0 0 40px var(--vc-glow), inset 0 0 40px color-mix(in srgb,var(--vc) 30%,transparent);
    animation: scCube 4s var(--ease) infinite; }
  @keyframes scCube{ 0%,100%{ transform: rotate(0) scale(1); } 50%{ transform: rotate(180deg) scale(1.15); } }

  /* ---- 14. Éventail de rayons ---- */
  .sc-rays{ width: 80%; aspect-ratio: 1; position: relative; }
  .sc-rays i{ position: absolute; left: 50%; top: 50%; width: 2px; height: 50%;
    background: linear-gradient(180deg, var(--vc), transparent);
    transform-origin: 0 0; filter: blur(.5px);
    animation: scRay 3s ease-in-out infinite; }
  .sc-rays i:nth-child(1){ transform: rotate(0deg) translateY(-50%); animation-delay: 0s; }
  .sc-rays i:nth-child(2){ transform: rotate(45deg) translateY(-50%); animation-delay: .15s; }
  .sc-rays i:nth-child(3){ transform: rotate(90deg) translateY(-50%); animation-delay: .3s; }
  .sc-rays i:nth-child(4){ transform: rotate(135deg) translateY(-50%); animation-delay: .45s; }
  .sc-rays i:nth-child(5){ transform: rotate(180deg) translateY(-50%); animation-delay: .6s; }
  .sc-rays i:nth-child(6){ transform: rotate(225deg) translateY(-50%); animation-delay: .75s; }
  .sc-rays i:nth-child(7){ transform: rotate(270deg) translateY(-50%); animation-delay: .9s; }
  .sc-rays i:nth-child(8){ transform: rotate(315deg) translateY(-50%); animation-delay: 1.05s; }
  @keyframes scRay{ 0%,100%{ opacity:.25; height: 30%; } 50%{ opacity:1; height: 55%; } }

  /* ---- 15. Sphère wireframe (grille latitudinale) ---- */
  .sc-wire{ width: 70%; aspect-ratio: 1; border-radius: 50%;
    background:
      repeating-radial-gradient(circle at 50% 50%, transparent 0, transparent 12px, color-mix(in srgb,var(--vc) 45%,transparent) 13px, transparent 14px),
      conic-gradient(from 0deg, transparent, var(--vc), transparent);
    animation: scSpin 8s linear infinite;
    -webkit-mask: radial-gradient(circle, #000 60%, transparent 71%);
            mask: radial-gradient(circle, #000 60%, transparent 71%); }

  /* ---- 16. Pendule oscillant ---- */
  .sc-pendule{ position: relative; width: 80%; aspect-ratio: 1; display: grid; place-items: center; }
  .sc-pendule i{ position: absolute; top: 0; left: 50%; width: 2px; height: 50%;
    background: linear-gradient(180deg, var(--vc), transparent);
    transform-origin: 50% 0; animation: scPend 2s ease-in-out infinite; }
  .sc-pendule i::after{ content:''; position: absolute; bottom: -12px; left: 50%; transform: translateX(-50%);
    width: 20px; height: 20px; border-radius: 50%; background: #fff;
    box-shadow: 0 0 20px var(--vc), 0 0 40px var(--vc-glow); }
  .sc-pendule i:nth-child(2){ animation-delay: .4s; opacity:.6; }
  .sc-pendule i:nth-child(3){ animation-delay: .8s; opacity:.35; }
  @keyframes scPend{ 0%,100%{ transform: rotate(-25deg); } 50%{ transform: rotate(25deg); } }

  /* ---- 17. Galaxie spiralée ---- */
  .sc-galaxy{ width: 80%; aspect-ratio: 1; border-radius: 50%;
    background:
      radial-gradient(circle, #fff 0%, transparent 12%),
      conic-gradient(from 0deg, transparent, var(--vc), transparent 120deg, var(--vc), transparent 260deg);
    filter: blur(1px);
    animation: scSpin 12s linear infinite;
    -webkit-mask: radial-gradient(circle, #000 55%, transparent 72%);
            mask: radial-gradient(circle, #000 55%, transparent 72%); }

  /* ---- 18. Comète ---- */
  .sc-comet{ position: relative; width: 86%; aspect-ratio: 1; overflow: hidden; border-radius: 50%; }
  .sc-comet i{ position: absolute; top: 30%; left: -20px; width: 8px; height: 8px; border-radius: 50%;
    background: #fff; box-shadow: 0 0 20px var(--vc), 0 0 40px var(--vc-glow);
    animation: scComet 3s linear infinite; }
  .sc-comet i::after{ content:''; position:absolute; right:0; top:50%; transform: translateY(-50%);
    width: 60px; height: 4px;
    background: linear-gradient(90deg, transparent, var(--vc));
    filter: blur(2px); }
  .sc-comet i:nth-child(2){ top: 55%; animation-delay: 1.5s; }
  @keyframes scComet{ 0%{ transform: translate(-40px,0); opacity:0; } 20%{ opacity:1; } 100%{ transform: translate(600px,-40px); opacity:0; } }

  /* ---- 19. Polygones tournants ---- */
  .sc-poly{ position: relative; width: 70%; aspect-ratio: 1; }
  .sc-poly i{ position: absolute; inset: 0; border: 2px solid var(--vc);
    clip-path: polygon(50% 0, 100% 100%, 0 100%);
    animation: scSpin 6s linear infinite; }
  .sc-poly i:nth-child(2){ inset: 12%; animation-duration: 9s; animation-direction: reverse; opacity:.7; }
  .sc-poly i:nth-child(3){ inset: 24%; animation-duration: 12s; opacity:.5; }

  /* ---- 20. Champ d'étoiles ---- */
  .sc-field{ position: relative; width: 86%; aspect-ratio: 1; border-radius: 50%; overflow: hidden; }
  .sc-field i{ position: absolute; width: 3px; height: 3px; border-radius: 50%;
    background: #fff; box-shadow: 0 0 8px var(--vc);
    animation: scTwinkle 2s ease-in-out infinite; }
  .sc-field i:nth-child(1){ top: 20%; left: 30%; animation-delay: 0s; }
  .sc-field i:nth-child(2){ top: 40%; left: 70%; animation-delay: .3s; }
  .sc-field i:nth-child(3){ top: 65%; left: 25%; animation-delay: .6s; }
  .sc-field i:nth-child(4){ top: 80%; left: 55%; animation-delay: .9s; }
  .sc-field i:nth-child(5){ top: 15%; left: 80%; animation-delay: 1.2s; }
  .sc-field i:nth-child(6){ top: 55%; left: 15%; animation-delay: 1.5s; }
  .sc-field i:nth-child(7){ top: 75%; left: 85%; animation-delay: 1.8s; }
  .sc-field i:nth-child(8){ top: 30%; left: 50%; animation-delay: .2s; }
  @keyframes scTwinkle{ 0%,100%{ transform: scale(.5); opacity:.2; } 50%{ transform: scale(1.4); opacity:1; } }

  /* ---- 21. Sablier (double cône) ---- */
  .sc-hourglass{ width: 60%; aspect-ratio: 1;
    background:
      radial-gradient(circle at 50% 20%, var(--vc), transparent 30%),
      radial-gradient(circle at 50% 80%, var(--vc), transparent 30%);
    animation: scHour 4s ease-in-out infinite; }
  @keyframes scHour{ 0%,100%{ transform: rotate(0) scale(1); } 50%{ transform: rotate(180deg) scale(1.1); } }

  /* ---- 22. Ondes sinusoïdales ---- */
  .sc-sin{ width: 86%; aspect-ratio: 1; position: relative; }
  .sc-sin i{ position: absolute; left: 0; right: 0; height: 2px; top: 50%;
    background: linear-gradient(90deg, transparent, var(--vc), transparent);
    transform-origin: center; filter: blur(1px);
    animation: scSin 2s ease-in-out infinite; }
  .sc-sin i:nth-child(2){ animation-delay: .3s; opacity:.7; }
  .sc-sin i:nth-child(3){ animation-delay: .6s; opacity:.5; }
  .sc-sin i:nth-child(4){ animation-delay: .9s; opacity:.35; }
  @keyframes scSin{ 0%,100%{ transform: translateY(-40px) rotate(-8deg); } 50%{ transform: translateY(40px) rotate(8deg); } }

  /* ---- 23. Spectre chromatique ---- */
  .sc-spectrum{ width: 80%; aspect-ratio: 1; border-radius: 50%;
    background: conic-gradient(from 0deg, #ff5f6d, #ffc371, #4facfe, #8e2de2, #ff5f6d);
    filter: blur(2px);
    animation: scSpin 6s linear infinite;
    -webkit-mask: radial-gradient(circle, transparent 35%, #000 40%, #000 60%, transparent 65%);
            mask: radial-gradient(circle, transparent 35%, #000 40%, #000 60%, transparent 65%); }

  /* ---- 24. Hélice de particules ---- */
  .sc-helix{ position: relative; width: 80%; aspect-ratio: 1; }
  .sc-helix i{ position: absolute; inset: 0; animation: scSpin 4s linear infinite; }
  .sc-helix i::before{ content:''; position: absolute; left: 50%; top: 50%; width: 10px; height: 10px;
    margin: -5px; border-radius: 50%; background: #fff; box-shadow: 0 0 16px var(--vc);
    transform: rotate(0) translateY(-40%); }
  .sc-helix i:nth-child(2)::before{ transform: rotate(90deg) translateY(-40%); opacity:.8; }
  .sc-helix i:nth-child(3)::before{ transform: rotate(180deg) translateY(-40%); opacity:.6; }
  .sc-helix i:nth-child(4)::before{ transform: rotate(270deg) translateY(-40%); opacity:.4; }

  /* ---- 25. Portail circulaire ---- */
  .sc-portal{ position: relative; width: 80%; aspect-ratio: 1; border-radius: 50%;
    background: conic-gradient(from 0deg, transparent, var(--vc), transparent);
    animation: scSpin 3s linear infinite;
    -webkit-mask: radial-gradient(circle, transparent 55%, #000 58%, #000 78%, transparent 82%);
            mask: radial-gradient(circle, transparent 55%, #000 58%, #000 78%, transparent 82%); }

  /* ── Reduced motion ── */
  @media (prefers-reduced-motion: reduce){
    .veille::before, .veille::after,
    .veille-progress::after, .veille-hint,
    .veille-scene *{
      animation: none !important;
    }
  }

  /* ── Responsive ── */
  @media (max-width: 480px){
    .veille-scene{ width: 90vw; }
    .veille-info{ bottom: 8%; }
  }
  </style>`);

  // ─────────────────────────────────────────────
  // 2. MARKUP
  // ─────────────────────────────────────────────
  const veil = document.createElement('div');
  veil.className = 'veille';
  veil.setAttribute('role', 'dialog');
  veil.setAttribute('aria-label', 'Écran de veille — VisioPro');
  veil.setAttribute('aria-hidden', 'true');
  veil.innerHTML = `
    <div class="veille-scene" id="veilleScene" aria-hidden="true"></div>
    <div class="veille-info">
      <div class="veille-clock" id="veilleClock">--:--</div>
      <div class="veille-date" id="veilleDate"></div>
      <div class="veille-hint">
        <i class="fas fa-hand-pointer"></i>
        VisioPro
      </div>
    </div>
    <div class="veille-progress"></div>
  `;
  document.body.appendChild(veil);

  const sceneEl = veil.querySelector('#veilleScene');
  const clockEl = veil.querySelector('#veilleClock');
  const dateEl  = veil.querySelector('#veilleDate');

  // ─────────────────────────────────────────────
  // 3. LES 25 SCÈNES
  // ─────────────────────────────────────────────
  const SCENES = [
    { name: 'halo',     html: `<div class="sc-halo"></div>` },
    { name: 'rings',    html: `<div class="sc-rings"><i></i><i></i><i></i></div>` },
    { name: 'radar',    html: `<div class="sc-radar"></div>` },
    { name: 'dots',     html: `<div class="sc-dots">${'<i></i>'.repeat(49)}</div>` },
    { name: 'scan',     html: `<div class="sc-scan"></div>` },
    { name: 'orbit',    html: `<div class="sc-orbit"><i></i><i></i><i></i></div>` },
    { name: 'star',     html: `<div class="sc-star"><i></i><i></i><i></i></div>` },
    { name: 'waves',    html: `<div class="sc-waves"><i></i><i></i><i></i></div>` },
    { name: 'spiral',   html: `<div class="sc-spiral"></div>` },
    { name: 'rain',     html: `<div class="sc-rain"><i></i><i></i><i></i><i></i><i></i></div>` },
    { name: 'heart',    html: `<div class="sc-heart"></div>` },
    { name: 'prism',    html: `<div class="sc-prism"></div>` },
    { name: 'cube',     html: `<div class="sc-cube"></div>` },
    { name: 'rays',     html: `<div class="sc-rays">${'<i></i>'.repeat(8)}</div>` },
    { name: 'wire',     html: `<div class="sc-wire"></div>` },
    { name: 'pendule',  html: `<div class="sc-pendule"><i></i><i></i><i></i></div>` },
    { name: 'galaxy',   html: `<div class="sc-galaxy"></div>` },
    { name: 'comet',    html: `<div class="sc-comet"><i></i><i></i></div>` },
    { name: 'poly',     html: `<div class="sc-poly"><i></i><i></i><i></i></div>` },
    { name: 'field',    html: `<div class="sc-field">${'<i></i>'.repeat(8)}</div>` },
    { name: 'hourglass',html: `<div class="sc-hourglass"></div>` },
    { name: 'sin',      html: `<div class="sc-sin"><i></i><i></i><i></i><i></i></div>` },
    { name: 'spectrum', html: `<div class="sc-spectrum"></div>` },
    { name: 'helix',    html: `<div class="sc-helix"><i></i><i></i><i></i><i></i></div>` },
    { name: 'portal',   html: `<div class="sc-portal"></div>` },
  ];

  // ─────────────────────────────────────────────
  // 4. LOGIQUE
  // ─────────────────────────────────────────────
  let idleTimer   = null;
  let clockTimer  = null;
  let rotateTimer = null;
  let isVeiled    = false;
  let lastScene   = -1;

  // Choisit une scène différente de la précédente
  const pickScene = () => {
    if (SCENES.length === 1) return 0;
    let idx;
    do { idx = Math.floor(Math.random() * SCENES.length); }
    while (idx === lastScene);
    lastScene = idx;
    return idx;
  };

  // Applique une scène avec un fondu
  const applyScene = (idx) => {
    const sc = SCENES[idx];
    sceneEl.style.opacity = '0';
    setTimeout(() => {
      sceneEl.innerHTML = sc.html;
      // Force reflow pour relancer les animations CSS
      void sceneEl.offsetWidth;
      sceneEl.style.opacity = '1';
    }, 220);
  };

  const nextScene = () => applyScene(pickScene());

  const updateClock = () => {
    const now = new Date();
    clockEl.textContent = now.toLocaleTimeString('fr-FR', {
      hour: '2-digit', minute: '2-digit'
    });
    dateEl.textContent = now.toLocaleDateString('fr-FR', {
      weekday: 'long', day: 'numeric', month: 'long'
    });
  };

  const showVeil = () => {
    // Ne pas masquer pendant une vérification en cours
    const vf = document.querySelector('.vf.on');
    if (vf && !vf.classList.contains('ko')) { scheduleIdle(); return; }
    if (isVeiled) return;

    isVeiled = true;
    updateClock();
    clockTimer  = setInterval(updateClock, 1000);
    rotateTimer = setInterval(nextScene, ROTATE_MS);

    // Première scène aléatoire
    const idx = pickScene();
    sceneEl.innerHTML = SCENES[idx].html;
    sceneEl.style.opacity = '1';

    veil.classList.add('on');
    veil.setAttribute('aria-hidden', 'false');
  };

  const hideVeil = () => {
    if (!isVeiled) return;
    isVeiled = false;
    clearInterval(clockTimer);
    clearInterval(rotateTimer);
    clockTimer = rotateTimer = null;
    veil.classList.remove('on');
    veil.setAttribute('aria-hidden', 'true');
  };

  const scheduleIdle = () => {
    clearTimeout(idleTimer);
    idleTimer = setTimeout(showVeil, IDLE_MS);
  };

  const onActivity = () => {
    if (isVeiled) hideVeil();
    scheduleIdle();
  };

  const events = ['mousemove', 'mousedown', 'keydown', 'touchstart', 'scroll', 'wheel', 'focus'];
  events.forEach(ev => window.addEventListener(ev, onActivity, { passive: true }));
  veil.addEventListener('click', hideVeil);

  // Démarrer
  scheduleIdle();

  // Nettoyage
  window.addEventListener('beforeunload', () => {
    clearTimeout(idleTimer);
    clearInterval(clockTimer);
    clearInterval(rotateTimer);
  });
})();