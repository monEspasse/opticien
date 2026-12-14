/* ============================================================
   Saisie animée des codes à 6 chiffres — v2.0 "WOW"
   VisioPro · Stock.html / Caisse.html
   À placer avant </body>, après le script principal.
   API 100 % compatible avec la v1 (mêmes IDs).
   ============================================================ */
(() => {
  'use strict';

  // ─────────────────────────────────────────────
  // 0. CONFIG
  // ─────────────────────────────────────────────
  const FIELDS = {
    codeInput:         { btn: 'btnVerifierCode',         msg: 'codeMessage',         label: 'Code inventaire'   },
    transferCodeInput: { btn: 'btnValidateTransferCode', msg: 'transferCodeMessage', label: 'Code transfert'    },
    depenseCodeInput:  { btn: 'btnValidateDepenseCode',  msg: 'depenseCodeMessage',  label: 'Code dépense'      }
  };

  const root = document.getElementById('modal-container');
  if (!root) return;

  if (window.__vcWow) return;
  window.__vcWow = true;

  // ─────────────────────────────────────────────
  // 1. STYLES
  // ─────────────────────────────────────────────
  document.head.insertAdjacentHTML('beforeend', `<style>
  /* ═══════════════════════════════════════════════
     CONTENEUR PRINCIPAL
     ═══════════════════════════════════════════════ */
  .vc{
    --c: var(--brand-500);
    --c-glow: color-mix(in srgb, var(--c) 45%, transparent);
    --c-soft: color-mix(in srgb, var(--c) 14%, transparent);
    --c-line: color-mix(in srgb, var(--c) 55%, transparent);
    position: relative;
    height: 188px;
    display: grid;
    place-items: center;
    perspective: 900px;
  }
  .vc.ok{ --c: var(--success); }
  .vc.ko{ --c: var(--danger); animation: vcShake .45s cubic-bezier(.36,.07,.19,.97); }

  @keyframes vcShake{
    0%,100%{ transform: translateX(0); }
    15%,45%,75%{ transform: translateX(-8px); }
    30%,60%,90%{ transform: translateX(8px); }
  }

  /* ═══════════════════════════════════════════════
     HALO DERRIÈRE LA SCÈNE
     ═══════════════════════════════════════════════ */
  .vc::before{
    content: '';
    position: absolute; left: 50%; top: 50%;
    width: 340px; height: 220px;
    transform: translate(-50%,-50%);
    background: radial-gradient(ellipse,
      var(--c-soft) 0%, transparent 65%);
    opacity: .5;
    filter: blur(20px);
    transition: opacity .4s var(--ease), background .4s var(--ease);
    animation: vcHaloBreath 3.4s ease-in-out infinite;
    pointer-events: none;
  }
  @keyframes vcHaloBreath{
    0%,100%{ opacity: .35; transform: translate(-50%,-50%) scale(.95); }
    50%    { opacity: .65; transform: translate(-50%,-50%) scale(1.08); }
  }

  /* ═══════════════════════════════════════════════
     INPUT INVISIBLE
     ═══════════════════════════════════════════════ */
  .vc input{
    position: absolute; inset: 0;
    width: 100%; height: 100%;
    opacity: 0; z-index: 10;
    cursor: text;
    font-size: 16px;
    letter-spacing: 2px;
  }

  /* ═══════════════════════════════════════════════
     RANGÉE DES 6 BOÎTES
     ═══════════════════════════════════════════════ */
  .vc-box{
    position: absolute;
    left: 50%; top: 50%;
    width: 46px; height: 56px;
    margin: -28px 0 0 -23px;
    display: grid; place-items: center;
    border-radius: 14px;
    border: 2px solid var(--border);
    background: color-mix(in srgb, var(--surface) 96%, transparent);
    color: var(--text);
    font-size: 1.5rem;
    font-weight: 800;
    font-variant-numeric: tabular-nums;
    transform: translate(var(--x, 0), var(--y, 0));
    transition:
      transform .4s var(--ease-spring),
      border-color .3s var(--ease),
      box-shadow .3s var(--ease),
      background .3s var(--ease),
      color .3s var(--ease);
    will-change: transform;
    z-index: 2;
  }

  /* Champ vide : pointillé discret */
  .vc-box:empty::before{
    content: '';
    width: 8px; height: 8px;
    border-radius: 50%;
    background: var(--border-strong);
    opacity: .55;
    transition: opacity .3s var(--ease);
  }

  /* Champ "next" (position d'insertion) */
  .vc:focus-within .vc-box.next{
    border-color: var(--c);
    box-shadow:
      0 0 0 3px color-mix(in srgb, var(--c) 18%, transparent),
      0 0 18px var(--c-glow);
    animation: vcCaret 1.1s ease-in-out infinite;
  }
  @keyframes vcCaret{
    0%,100%{ box-shadow: 0 0 0 3px color-mix(in srgb, var(--c) 18%, transparent), 0 0 18px var(--c-glow); }
    50%    { box-shadow: 0 0 0 5px color-mix(in srgb, var(--c) 10%, transparent), 0 0 26px var(--c-glow); }
  }

  /* Champ rempli */
  .vc-box.full{
    border-color: var(--c);
    background: color-mix(in srgb, var(--c) 8%, var(--surface));
    color: var(--c);
    box-shadow:
      0 0 0 2px color-mix(in srgb, var(--c) 22%, transparent),
      0 6px 18px color-mix(in srgb, var(--c) 25%, transparent);
  }

  /* Petit flash à chaque frappe */
  .vc-box.pop{
    animation: vcPop .3s var(--ease-spring);
  }
  @keyframes vcPop{
    0%  { transform: translate(var(--x,0), var(--y,0)) scale(1); }
    45% { transform: translate(var(--x,0), var(--y,0)) scale(1.12); }
    100%{ transform: translate(var(--x,0), var(--y,0)) scale(1); }
  }

  /* ═══════════════════════════════════════════════
     SVG : connecteurs entre les boîtes + anneau final
     ═══════════════════════════════════════════════ */
  .vc svg.vc-wire{
    position: absolute; left: 50%; top: 50%;
    width: 340px; height: 340px;
    transform: translate(-50%,-50%);
    pointer-events: none;
    overflow: visible;
    z-index: 1;
  }
  .vc-wire .vc-line{
    stroke: var(--c-line);
    stroke-width: 1.5;
    fill: none;
    stroke-dasharray: 3 5;
    opacity: 0;
    transition: opacity .35s var(--ease), stroke .35s var(--ease);
  }
  .vc.run .vc-line,
  .vc.done .vc-line{ opacity: .8; }

  /* ═══════════════════════════════════════════════
     PHASE "RUN" — LES BOÎTES CONVERGENT EN CERCLE
     ═══════════════════════════════════════════════ */
  .vc.run .vc-box{
    transform: translate(var(--rx), var(--ry)) scale(.92);
    border-color: var(--c);
    box-shadow:
      0 0 0 2px color-mix(in srgb, var(--c) 22%, transparent),
      0 8px 22px color-mix(in srgb, var(--c) 35%, transparent);
    animation: vcOrbit 2.4s linear infinite;
  }
  .vc.run .vc-box:nth-of-type(1){ animation-delay: 0s; }
  .vc.run .vc-box:nth-of-type(2){ animation-delay: -.4s; }
  .vc.run .vc-box:nth-of-type(3){ animation-delay: -.8s; }
  .vc.run .vc-box:nth-of-type(4){ animation-delay: -1.2s; }
  .vc.run .vc-box:nth-of-type(5){ animation-delay: -1.6s; }
  .vc.run .vc-box:nth-of-type(6){ animation-delay: -2s; }

  @keyframes vcOrbit{
    0%,100%{ filter: brightness(1); }
    50%    { filter: brightness(1.25); }
  }

  /* ═══════════════════════════════════════════════
     PHASE "DONE" — TOUT FUSIONNE EN UNE ORBE
     ═══════════════════════════════════════════════ */
  .vc.done .vc-box{
    transform: translate(0, 0) scale(.2);
    opacity: 0;
    animation: none;
    transition:
      transform .55s var(--ease-spring),
      opacity .4s var(--ease);
  }
  .vc.done .vc-line{ opacity: 0; }

  /* Orbe final avec check */
  .vc-end{
    position: absolute;
    left: 50%; top: 50%;
    width: 96px; height: 96px;
    transform: translate(-50%,-50%) scale(.3);
    display: grid; place-items: center;
    border-radius: 50%;
    background: linear-gradient(135deg, var(--success), color-mix(in srgb, var(--success) 65%, #000));
    color: #fff;
    font-size: 2.4rem;
    box-shadow:
      0 0 0 6px color-mix(in srgb, var(--success) 22%, transparent),
      0 16px 40px color-mix(in srgb, var(--success) 45%, transparent);
    opacity: 0;
    z-index: 3;
    transition:
      opacity .35s var(--ease),
      transform .6s var(--ease-spring),
      box-shadow .4s var(--ease);
  }
  .vc.done .vc-end{
    opacity: 1;
    transform: translate(-50%,-50%) scale(1);
  }
  .vc-end i{ filter: drop-shadow(0 2px 4px rgba(0,0,0,.3)); }

  /* Onde de choc */
  .vc.done::after{
    content: '';
    position: absolute;
    left: 50%; top: 50%;
    width: 96px; height: 96px;
    border-radius: 50%;
    border: 3px solid var(--success);
    transform: translate(-50%,-50%) scale(1);
    animation: vcShock .9s .15s var(--ease) forwards;
    opacity: 0;
    pointer-events: none;
  }
  @keyframes vcShock{
    0%  { opacity: .9; transform: translate(-50%,-50%) scale(1); }
    100%{ opacity: 0;  transform: translate(-50%,-50%) scale(3.4); }
  }

  /* ═══════════════════════════════════════════════
     ÉTAT ERREUR — SECOUSSE + ROUGE
     ═══════════════════════════════════════════════ */
  .vc.ko .vc-box{
    border-color: var(--danger);
    background: color-mix(in srgb, var(--danger) 8%, var(--surface));
    color: var(--danger);
    box-shadow:
      0 0 0 2px color-mix(in srgb, var(--danger) 22%, transparent),
      0 6px 18px color-mix(in srgb, var(--danger) 30%, transparent);
  }

  /* ═══════════════════════════════════════════════
     LABEL OPTIONNEL AU-DESSUS
     ═══════════════════════════════════════════════ */
  .vc-label{
    position: absolute;
    top: 4px; left: 50%;
    transform: translateX(-50%);
    font-size: .72rem;
    font-weight: 700;
    letter-spacing: .08em;
    text-transform: uppercase;
    color: var(--text-muted);
    opacity: .8;
    pointer-events: none;
  }

  /* ═══════════════════════════════════════════════
     OVERLAY PLEIN ÉCRAN DE SUCCÈS (page-level)
     ═══════════════════════════════════════════════ */
  .vc-ok-overlay{
    position: fixed; inset: 0;
    z-index: 9500;
    background: radial-gradient(circle at 50% 50%,
      color-mix(in srgb, var(--success) 22%, transparent) 0%,
      transparent 65%);
    pointer-events: none;
    animation: vcOkFlash .95s var(--ease) forwards;
  }
  @keyframes vcOkFlash{
    0%  { opacity: 0; }
    25% { opacity: 1; }
    100%{ opacity: 0; }
  }

  /* ═══════════════════════════════════════════════
     DARK MODE
     ═══════════════════════════════════════════════ */
  @media (prefers-color-scheme: dark){
    .vc-box{ background: color-mix(in srgb, var(--n-900) 80%, transparent); }
  }
  html[data-theme="dark"] .vc-box{
    background: color-mix(in srgb, var(--surface) 92%, transparent);
  }

  /* ═══════════════════════════════════════════════
     REDUCED MOTION
     ═══════════════════════════════════════════════ */
  @media (prefers-reduced-motion: reduce){
    .vc::before,
    .vc-box.pop,
    .vc.run .vc-box,
    .vc.done::after,
    .vc-ok-overlay{
      animation: none !important;
    }
  }
  </style>`);

  // ─────────────────────────────────────────────
  // 2. ENHANCEMENT D'UN INPUT
  // ─────────────────────────────────────────────
  function enhance(input) {
    const cfg = FIELDS[input.id];
    if (!cfg) return;

    // ── 2.1 Conteneur ──
    const vc = document.createElement('div');
    vc.className = 'vc';
    vc.setAttribute('role', 'group');
    vc.setAttribute('aria-label', cfg.label + ' — 6 chiffres');

    // ── 2.2 Positions des 6 boîtes (ligne horizontale) ──
    const SPACING = 52;
    const boxPositions = Array.from({ length: 6 }, (_, i) => ({
      x: (i - 2.5) * SPACING,
      y: 0
    }));

    // ── 2.3 Positions des 6 boîtes en cercle (pour la phase RUN) ──
    const RADIUS = 62;
    const orbitPositions = Array.from({ length: 6 }, (_, i) => {
      const a = (i * 60 - 90) * Math.PI / 180;
      return {
        x: Math.round(RADIUS * Math.cos(a)),
        y: Math.round(RADIUS * Math.sin(a))
      };
    });

    // ── 2.4 Markup ──
    vc.innerHTML = `
      <div class="vc-label" aria-hidden="true">${cfg.label}</div>

      <!-- Connecteurs entre boîtes (ligne pointillée) -->
      <svg class="vc-wire" viewBox="-170 -170 340 340" aria-hidden="true">
        ${boxPositions.slice(0, -1).map((p, i) => {
          const n = boxPositions[i + 1];
          return `<line class="vc-line"
            x1="${p.x + 20}" y1="${p.y}"
            x2="${n.x - 20}" y2="${n.y}" />`;
        }).join('')}
      </svg>

      <!-- 6 boîtes -->
      ${boxPositions.map((p, i) => `
        <div class="vc-box"
             data-index="${i}"
             aria-hidden="true"
             style="--x:${p.x}px; --y:${p.y}px; --rx:${orbitPositions[i].x}px; --ry:${orbitPositions[i].y}px">
        </div>
      `).join('')}

      <!-- Orbe final -->
      <div class="vc-end" aria-hidden="true">
        <i class="fas fa-check"></i>
      </div>
    `;

    // ── 2.5 Injection de l'input dans le conteneur ──
    input.before(vc);
    vc.append(input);

    // ── 2.6 Accessibilité & attributs ──
    input.setAttribute('aria-label', cfg.label + ' — 6 chiffres');
    input.setAttribute('inputmode', 'numeric');
    input.setAttribute('pattern', '\\d*');
    input.setAttribute('maxlength', '6');
    input.setAttribute('autocomplete', 'one-time-code');
    input.setAttribute('autocapitalize', 'off');
    input.setAttribute('spellcheck', 'false');

    // ── 2.7 Références ──
    const boxes = [...vc.querySelectorAll('.vc-box')];
    const endEl = vc.querySelector('.vc-end');
    const msgEl = document.getElementById(cfg.msg);
    const btnEl = document.getElementById(cfg.btn);

    let waiting = false;
    let prevLength = 0;

    // ── 2.8 Rendu des boîtes ──
    const paint = (animate = false) => {
      const val = input.value;
      boxes.forEach((b, i) => {
        const hadChar = b.textContent !== '';
        const hasChar = i < val.length;
        b.textContent = val[i] || '';
        b.classList.toggle('full', hasChar);
        b.classList.toggle('next', i === Math.min(val.length, 5));

        // Pop sur la dernière frappe
        if (animate && hasChar && !hadChar) {
          b.classList.remove('pop');
          void b.offsetWidth;
          b.classList.add('pop');
        }
      });
      prevLength = val.length;
    };

    // ── 2.9 Filtre : chiffres uniquement ──
    input.addEventListener('input', () => {
      const digits = input.value.replace(/\D/g, '').slice(0, 6);
      if (digits !== input.value) input.value = digits;

      vc.classList.remove('ko');
      paint(true);
    });

    // ── 2.10 Entrée = clic sur le bouton ──
    input.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        btnEl?.click();
      }
    });

    // ── 2.11 Clic sur le bouton = lance la phase RUN ──
    btnEl?.addEventListener('click', () => {
      if (input.value.length !== 6) return;
      waiting = true;
      input.readOnly = true;
      vc.classList.remove('ko', 'done');
      vc.classList.add('run');
    });

    // ── 2.12 Observation du résultat ──
    if (msgEl) {
      new MutationObserver(() => {
        const failed = msgEl.classList.contains('alert-error');
        const passed = msgEl.classList.contains('alert-success') &&
                       /vérifié|validé/i.test(msgEl.textContent);

        if (!waiting || !(failed || passed)) return;
        waiting = false;

        if (passed) {
          // ── Succès ──
          vc.classList.remove('run');
          vc.classList.add('ok');
          setTimeout(() => vc.classList.add('done'), 200);

          // Flash plein écran
          const flash = document.createElement('div');
          flash.className = 'vc-ok-overlay';
          document.body.appendChild(flash);
          setTimeout(() => flash.remove(), 1100);
        } else {
          // ── Échec ──
          vc.classList.remove('run', 'done', 'ok');
          vc.classList.add('ko');
          input.readOnly = false;
          input.value = '';
          paint();
          input.focus();
        }
      }).observe(msgEl, {
        attributes: true,
        attributeFilter: ['class'],
        childList: true,
        characterData: true,
        subtree: true
      });
    }

    // ── 2.13 Init ──
    paint();
    setTimeout(() => input.focus(), 100);
  }

  // ─────────────────────────────────────────────
  // 3. AUTO-ENHANCEMENT SUR AJOUT AU DOM
  // ─────────────────────────────────────────────
  const tryEnhanceAll = () => {
    Object.keys(FIELDS).forEach((id) => {
      const input = document.getElementById(id);
      if (input && !input.closest('.vc')) enhance(input);
    });
  };

  new MutationObserver(tryEnhanceAll).observe(root, {
    childList: true,
    subtree: true
  });

  // Init si déjà présents
  tryEnhanceAll();

  // Nettoyage
  window.addEventListener('beforeunload', () => {
    document.querySelectorAll('.vc-ok-overlay').forEach(el => el.remove());
  });
})();