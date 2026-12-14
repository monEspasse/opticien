/* ============================================================
   Animation de vérification VisioPro — v2.0
   À placer APRÈS le <script> principal de la page de connexion.
   API compatible : window.showWelcomeMessage(username)
   ============================================================ */
(() => {
  'use strict';

  const box  = document.querySelector('.login-box');
  const form = document.getElementById('login-form');
  const btn  = document.getElementById('loginBtn');
  if (!box || !form || !btn) return;

  // ─────────────────────────────────────────────
  // 1. STYLES
  // ─────────────────────────────────────────────
  document.head.insertAdjacentHTML('beforeend', `<style>
  /* ---- Conteneur plein écran du login-box ---- */
  .vf{
    --c: var(--brand-500);
    --c-glow: color-mix(in srgb, var(--c) 45%, transparent);
    --c-soft: color-mix(in srgb, var(--c) 14%, transparent);
    position:absolute; inset:0; z-index:20;
    background:
      radial-gradient(circle at 50% 40%, var(--c-soft) 0%, transparent 65%),
      color-mix(in srgb, var(--surface) 96%, transparent);
    backdrop-filter: blur(10px) saturate(140%);
    -webkit-backdrop-filter: blur(10px) saturate(140%);
    display:flex; flex-direction:column;
    align-items:center; justify-content:center;
    gap: 22px; padding: 26px; text-align:center;
    opacity:0; visibility:hidden;
    transition: opacity .3s var(--ease), visibility .3s var(--ease), background .4s var(--ease);
    pointer-events:none;
  }
  .vf.on{ opacity:1; visibility:visible; pointer-events:auto; }
  .vf.ok{ --c: var(--success); }
  .vf.ko{ --c: var(--danger); }

  /* ---- Scène centrale ---- */
  .vf-stage{
    position:relative; width:184px; height:184px;
    perspective: 800px;
  }

  /* Halo pulsé derrière la scène */
  .vf-halo{
    position:absolute; inset:-18px; border-radius:50%;
    background: radial-gradient(circle, var(--c-glow) 0%, transparent 70%);
    opacity:.55; filter: blur(8px);
    animation: vfHalo 2.2s ease-in-out infinite;
    transition: background .4s var(--ease);
    pointer-events:none;
  }
  @keyframes vfHalo{
    0%,100%{ transform: scale(.92); opacity:.45; }
    50%    { transform: scale(1.08); opacity:.75; }
  }

  /* SVG : cadre animé + ligne de scan */
  .vf-stage > svg.vf-frame{
    position:absolute; inset:0;
    transition: opacity .35s var(--ease);
    overflow: visible;
  }
  .vf-frame .vf-box{
    fill:none; stroke: var(--c); stroke-width:2.2;
    stroke-dasharray: 100; stroke-dashoffset: 100;
    transition: stroke .35s var(--ease);
    filter: drop-shadow(0 0 6px var(--c-glow));
  }
  .vf.on .vf-box{ animation: vfDraw 1s .2s var(--ease) forwards; }
  @keyframes vfDraw{ to{ stroke-dashoffset:0; } }

  /* Ligne de scan (balaye verticalement) */
  .vf-scan{
    position:absolute; left:26px; right:26px; height:2px;
    top:26px;
    background: linear-gradient(90deg, transparent, var(--c), transparent);
    box-shadow: 0 0 12px var(--c);
    opacity:0;
    transition: opacity .3s var(--ease);
  }
  .vf.on:not(.ok):not(.ko) .vf-scan{
    opacity:.9;
    animation: vfScan 1.6s var(--ease) infinite;
  }
  @keyframes vfScan{
    0%   { top:26px;  opacity:0; }
    15%  { opacity:.9; }
    85%  { opacity:.9; }
    100% { top:150px; opacity:0; }
  }

  /* ---- Nœuds (4 coins) ---- */
  .vf-node{
    position:absolute;
    width:54px; height:54px; border-radius:16px;
    display:grid; place-items:center;
    font-size:1.15rem; font-weight:600;
    color: var(--c);
    background: color-mix(in srgb, var(--surface) 92%, transparent);
    border:2px solid var(--c);
    box-shadow:
      0 0 0 0 var(--c-glow),
      0 6px 18px color-mix(in srgb, var(--c) 25%, transparent);
    transition:
      left .45s var(--ease-spring),
      top  .45s var(--ease-spring),
      opacity .3s var(--ease),
      transform .45s var(--ease-spring),
      color .35s var(--ease),
      border-color .35s var(--ease);
    left: var(--x); top: var(--y);
    will-change: left, top, transform;
  }
  /* Pulsation séquentielle pendant la vérification */
  .vf.on:not(.ok):not(.ko) .vf-node{
    animation: vfPulse 1.25s var(--d) ease-in-out infinite;
  }
  @keyframes vfPulse{
    0%,100%{ transform: scale(1);    box-shadow: 0 0 0 0 var(--c-glow), 0 6px 18px color-mix(in srgb, var(--c) 25%, transparent); }
    50%    { transform: scale(1.08); box-shadow: 0 0 0 6px transparent, 0 8px 24px color-mix(in srgb, var(--c) 40%, transparent); }
  }

  /* Convergence des nœuds vers le centre */
  .vf.merge .vf-node{
    left: 65px; top: 65px;
    opacity:0; transform: scale(.4);
    animation: none;
  }
  .vf.merge .vf-frame,
  .vf.merge .vf-scan,
  .vf.merge .vf-halo{ opacity:0; }

  /* ---- Orbe final (check / photo) ---- */
  .vf-end{
    position:absolute; left:50%; top:50%;
    width:92px; height:92px; border-radius:28px;
    transform: translate(-50%,-50%) scale(.35);
    display:grid; place-items:center;
    font-size:2.2rem; color:#fff;
    background: linear-gradient(135deg, var(--c), color-mix(in srgb, var(--c) 70%, #000));
    box-shadow:
      0 0 0 6px color-mix(in srgb, var(--c) 20%, transparent),
      0 12px 32px var(--c-glow);
    overflow:hidden;
    opacity:0;
    transition:
      opacity .3s var(--ease),
      transform .55s var(--ease-spring),
      box-shadow .4s var(--ease);
  }
  .vf.merge .vf-end{
    opacity:1;
    transform: translate(-50%,-50%) scale(1);
  }
  .vf-end img{
    width:100%; height:100%; object-fit:cover; display:block;
  }
  .vf-end i{
    color:#fff; -webkit-text-fill-color:#fff;
    filter: drop-shadow(0 2px 4px rgba(0,0,0,.25));
  }

  /* Secousse en cas d'échec */
  .vf.ko .vf-stage{ animation: vfShake .5s cubic-bezier(.36,.07,.19,.97) both; }
  @keyframes vfShake{
    0%,100%{ transform: translateX(0); }
    15%,45%,75%{ transform: translateX(-7px); }
    30%,60%,90%{ transform: translateX(7px); }
  }

  /* ---- Textes ---- */
  .vf-text{ position:relative; z-index:2; max-width: 90%; }
  .vf-title{
    font-size:1.15rem; font-weight:800; letter-spacing:-.01em;
    color: var(--text);
    transition: color .35s var(--ease);
  }
  .vf.ok .vf-title{ color: var(--success); }
  .vf.ko .vf-title{ color: var(--danger); }
  .vf-sub{
    font-size:.85rem; color: var(--text-muted);
    margin-top:6px; line-height:1.4;
    overflow-wrap:anywhere;
    animation: vfFadeUp .5s .15s var(--ease) both;
  }
  @keyframes vfFadeUp{
    from{ opacity:0; transform: translateY(6px); }
    to  { opacity:1; transform: translateY(0); }
  }

  /* ---- Barre de progression fine en bas ---- */
  .vf-progress{
    position:absolute; left:0; right:0; bottom:0; height:3px;
    background: color-mix(in srgb, var(--c) 12%, transparent);
    overflow:hidden;
    opacity:0; transition: opacity .3s var(--ease);
  }
  .vf.on .vf-progress{ opacity:1; }
  .vf-progress::after{
    content:''; position:absolute; inset:0;
    background: linear-gradient(90deg, transparent, var(--c), transparent);
    transform: translateX(-100%);
    animation: vfBar 1.4s var(--ease) infinite;
  }
  @keyframes vfBar{
    to{ transform: translateX(100%); }
  }
  .vf.ok .vf-progress::after{ animation-duration: 2.5s; background: linear-gradient(90deg, transparent, var(--success), transparent); }
  .vf.ko .vf-progress::after{ animation-duration: 1s;   background: linear-gradient(90deg, transparent, var(--danger),  transparent); }

  /* ---- Dark mode ---- */
  @media (prefers-color-scheme: dark){
    .vf-node{ background: color-mix(in srgb, var(--n-900) 85%, transparent); }
  }
  html[data-theme="dark"] .vf-node{
    background: color-mix(in srgb, var(--surface) 92%, transparent);
  }

  /* ---- Reduced motion ---- */
  @media (prefers-reduced-motion: reduce){
    .vf-halo, .vf-scan, .vf-progress::after,
    .vf.on:not(.ok):not(.ko) .vf-node,
    .vf.ko .vf-stage{
      animation: none !important;
    }
    .vf-box{ stroke-dashoffset: 0 !important; }
  }
  </style>`);

  // ─────────────────────────────────────────────
  // 2. MARKUP
  // ─────────────────────────────────────────────
  const corners = [
    [0,   0,   'user'],
    [130, 0,   'lock'],
    [130, 130, 'server'],
    [0,   130, 'shield-halved'],
  ];

  box.insertAdjacentHTML('beforeend', `
    <div class="vf" role="status" aria-live="polite" aria-atomic="true">
      <div class="vf-stage" aria-hidden="true">
        <div class="vf-halo"></div>
        <svg class="vf-frame" viewBox="0 0 184 184">
          <rect class="vf-box" x="26" y="26" width="132" height="132" rx="18" pathLength="100"/>
        </svg>
        <div class="vf-scan"></div>
        ${corners.map(([x, y, icon], i) => `
          <div class="vf-node" style="--x:${x}px; --y:${y}px; --d:${(i * 0.15).toFixed(2)}s">
            <i class="fas fa-${icon}"></i>
          </div>
        `).join('')}
        <div class="vf-end"></div>
      </div>
      <div class="vf-text">
        <div class="vf-title"></div>
        <div class="vf-sub"></div>
      </div>
      <div class="vf-progress"></div>
    </div>
  `);

  // ─────────────────────────────────────────────
  // 3. LOGIQUE
  // ─────────────────────────────────────────────
  const vf       = box.querySelector('.vf');
  const end      = vf.querySelector('.vf-end');
  const titleEl  = vf.querySelector('.vf-title');
  const subEl    = vf.querySelector('.vf-sub');

  let succeeded = false;
  let failTimer = null;
  let mergeTimer = null;
  let observer  = null;

  const say = (title, sub) => {
    titleEl.textContent = title;
    subEl.textContent   = sub;
  };

  const resetTimers = () => {
    clearTimeout(failTimer);
    clearTimeout(mergeTimer);
    failTimer = mergeTimer = null;
  };

  // ── Démarrage de la vérification ──
  form.addEventListener('submit', () => {
    if (!btn.classList.contains('loading')) return;

    resetTimers();
    succeeded = false;
    end.replaceChildren();
    end.innerHTML = '<i class="fas fa-check"></i>';
    vf.className = 'vf on';
    say('Vérification en cours', 'Contrôle de vos identifiants…');
  });

  // ── Succès ──
  window.showWelcomeMessage = (username) => {
    succeeded = true;
    resetTimers();

    vf.className = 'vf on ok';
    say('Identité vérifiée', 'Bonjour ' + username);

    // Après un court instant : fusion des nœuds → orbe avec la photo
    mergeTimer = setTimeout(() => {
      vf.classList.add('merge');

      const url = sessionStorage.getItem('userPhoto');
      if (url && url.trim() !== '') {
        const img = new Image();
        img.alt = '';
        img.onload  = () => end.replaceChildren(img);
        img.onerror = () => end.replaceChildren(Object.assign(
          document.createElement('i'), { className: 'fas fa-check' }
        ));
        img.src = url;
      } else {
        end.replaceChildren(Object.assign(
          document.createElement('i'), { className: 'fas fa-check' }
        ));
      }
    }, 600);
  };

  // ── Échec : le bouton quitte l'état "loading" sans succès ──
  observer = new MutationObserver(() => {
    if (btn.classList.contains('loading') || succeeded) return;
    if (!vf.classList.contains('on') || vf.classList.contains('ko')) return;

    vf.classList.add('ko');
    end.replaceChildren(Object.assign(
      document.createElement('i'), { className: 'fas fa-times' }
    ));

    const errEl = document.getElementById('message');
    const msg = (errEl && errEl.textContent.trim()) || 'Identifiants incorrects.';
    say('Connexion refusée', msg);

    // Affiche la croix puis referme
    failTimer = setTimeout(() => {
      vf.classList.add('merge');
      failTimer = setTimeout(() => {
        vf.className = 'vf';
        resetTimers();
      }, 900);
    }, 650);
  });
  observer.observe(btn, { attributes: true, attributeFilter: ['class'] });

  // ── Nettoyage ──
  window.addEventListener('beforeunload', () => {
    resetTimers();
    if (observer) observer.disconnect();
  });
})();