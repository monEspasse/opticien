/* glass-sidebar-dashboard.js : habille la barre latérale existante du tableau de bord VisioPro */
(() => {
const css = `
body{background:
  radial-gradient(circle at 0% 15%,rgba(139,92,246,.30),transparent 34%),
  radial-gradient(circle at 8% 90%,rgba(236,72,153,.20),transparent 32%),
  radial-gradient(circle at 25% 55%,rgba(6,182,212,.16),transparent 30%),var(--bg)}
:root{--gs-glass:rgba(255,255,255,.48);--gs-edge:rgba(255,255,255,.85);--gs-pill:rgba(139,92,246,.16)}
html[data-theme="dark"]{--gs-glass:rgba(30,41,59,.45);--gs-edge:rgba(255,255,255,.12);--gs-pill:rgba(139,92,246,.30)}
.sidebar{background:var(--gs-glass);border:1px solid var(--gs-edge);border-radius:26px;overflow:visible;
  -webkit-backdrop-filter:blur(24px) saturate(180%);backdrop-filter:blur(24px) saturate(180%);
  box-shadow:0 20px 45px rgba(49,46,129,.16),inset 0 1px 0 var(--gs-edge)}
.sidebar-brand,.sidebar-footer{border-color:var(--gs-edge)}
.sidebar-nav{position:relative;min-height:0}
.sidebar .nav-item{z-index:1;flex-shrink:0;transition:color .2s}
.sidebar .nav-item:hover{background:transparent;transform:none;color:var(--text)}
.sidebar .nav-item.active{background:transparent;box-shadow:none;color:var(--brand-600)}
html[data-theme="dark"] .sidebar .nav-item.active{color:var(--brand-300)}
.sidebar .nav-item.active::before{display:none}
.sidebar .nav-sub{flex-shrink:0}
.gs-pill,.gs-orb{position:absolute;top:0;left:0;pointer-events:none;border:1px solid var(--gs-edge)}
.gs-pill{border-radius:14px;background:var(--gs-pill);transition:transform .55s var(--ease-spring) .05s,width .3s,height .3s}
.gs-orb{z-index:2;width:38px;height:38px;border-radius:50%;
  background:radial-gradient(circle at 30% 25%,rgba(255,255,255,.7),rgba(255,255,255,.05) 45%,rgba(139,92,246,.25));
  box-shadow:0 6px 16px rgba(79,70,229,.30),inset 0 -3px 8px rgba(236,72,153,.25);
  transition:transform .35s var(--ease-spring)}
.gs-toggle{position:absolute;right:-13px;top:50%;width:26px;height:26px;border-radius:50%;display:grid;place-items:center;
  color:#fff;font-size:.65rem;background:linear-gradient(135deg,var(--brand-500),var(--violet));box-shadow:var(--sh-brand)}
.sidebar-collapsed .gs-toggle i{transform:rotate(180deg)}
.gs-tip{position:fixed;z-index:200;transform:translateY(-50%);padding:7px 12px;border-radius:10px;pointer-events:none;
  background:rgba(15,23,42,.88);color:#fff;font-size:.78rem;font-weight:600;white-space:nowrap}
@media(min-width:769px){
  .app{--sidebar-w:288px;--sidebar-w-collapsed:96px}
  .sidebar{margin:12px;height:calc(100vh - 24px);height:calc(100dvh - 24px);position:sticky;top:12px;align-self:start;min-width:0}
  .app.sidebar-collapsed .sidebar-brand{padding-inline:17px}
  .app.sidebar-collapsed .brand-text,.app.sidebar-collapsed .user-meta{display:none}
  .app.sidebar-collapsed .nav-section-label{height:1px;padding:0;margin:8px 12px;overflow:hidden;opacity:1;color:transparent;background:var(--border-strong);flex-shrink:0}
  .app.sidebar-collapsed .nav-item{justify-content:center;gap:0}
  .app.sidebar-collapsed .nav-label{flex:0;width:0;overflow:hidden}
  .app.sidebar-collapsed .nav-item>i{display:none}
  .app.sidebar-collapsed .sidebar-footer{flex-direction:column;padding-inline:8px}
  .app.sidebar-collapsed .user-chip{flex:none}
}
@media(min-width:769px) and (max-width:1024px){
  .app:not(.sidebar-collapsed){grid-template-columns:var(--sidebar-w) 1fr}
  .app:not(.sidebar-collapsed) .brand-text,.app:not(.sidebar-collapsed) .nav-label,
  .app:not(.sidebar-collapsed) .nav-section-label,.app:not(.sidebar-collapsed) .user-meta,
  .app:not(.sidebar-collapsed) .nav-badge{opacity:1;pointer-events:auto}
  .app:not(.sidebar-collapsed) .nav-sub{display:grid}
}
@media(max-width:768px){.sidebar{border-radius:0 26px 26px 0;height:100dvh}.gs-toggle{display:none}}
@media(prefers-reduced-motion:reduce){.gs-pill,.gs-orb{transition:none}}
`;

function init() {
  const app = document.getElementById('app');
  const side = document.getElementById('sidebar');
  const btnMenu = document.getElementById('btnMenu');
  const nav = side && side.querySelector('.sidebar-nav');
  if (!app || !nav || !btnMenu) return;

  document.head.appendChild(Object.assign(document.createElement('style'), { textContent: css }));
  const make = (tag, cls) => Object.assign(document.createElement(tag), { className: cls });
  const pill = make('span', 'gs-pill'), orb = make('span', 'gs-orb');
  nav.append(pill, orb);

  const items = [...nav.querySelectorAll('.nav-item')];
  let current = nav.querySelector('.nav-item.active') || items[0];
  let hovered = null, tip = null;
  const collapsed = () => app.classList.contains('sidebar-collapsed') && window.innerWidth > 768;

  function place() {
    const el = hovered || current;
    const icon = el.querySelector('.nav-icon');
    pill.style.width = el.offsetWidth + 'px';
    pill.style.height = el.offsetHeight + 'px';
    pill.style.transform = `translate(${el.offsetLeft}px,${el.offsetTop}px)`;
    orb.style.transform = `translate(${el.offsetLeft + icon.offsetLeft + icon.offsetWidth / 2 - 19}px,${el.offsetTop + el.offsetHeight / 2 - 19}px)`;
  }
  const hideTip = () => { tip?.remove(); tip = null; };
  function enter(el) {
    hovered = el;
    place();
    hideTip();
    if (!collapsed()) return;
    const r = el.getBoundingClientRect();
    tip = make('div', 'gs-tip');
    tip.textContent = el.querySelector('.nav-label').textContent;
    tip.style.left = r.right + 18 + 'px';
    tip.style.top = r.top + r.height / 2 + 'px';
    document.body.appendChild(tip);
  }
  const leave = () => { hovered = null; hideTip(); place(); };

  items.forEach(el => {
    el.tabIndex = 0;
    el.setAttribute('role', 'button');
    el.addEventListener('mouseenter', () => enter(el));
    el.addEventListener('focus', () => enter(el));
    el.addEventListener('blur', leave);
    el.addEventListener('keydown', e => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); el.click(); }
    });
    el.addEventListener('click', () => {
      current = el;
      items.forEach(i => i.classList.toggle('active', i === el));
      if (collapsed() && el.nextElementSibling?.classList.contains('nav-sub')) btnMenu.click();
      hideTip();
      place();
    });
  });
  nav.addEventListener('mouseleave', leave);
  nav.addEventListener('scroll', hideTip);

  const toggle = make('button', 'gs-toggle');
  toggle.type = 'button';
  toggle.setAttribute('aria-label', 'Replier ou déplier le menu');
  toggle.innerHTML = '<i class="fas fa-chevron-left"></i>';
  toggle.addEventListener('click', () => { hideTip(); btnMenu.click(); });
  side.appendChild(toggle);

  function adapt() {
    const w = window.innerWidth;
    const saved = localStorage.getItem('visiopro-sidebar-collapsed');
    app.classList.toggle('sidebar-collapsed', w > 768 && (saved === 'true' || (saved === null && w <= 1024)));
    place();
  }
  window.addEventListener('resize', adapt);
  const watcher = new ResizeObserver(place);
  items.forEach(i => watcher.observe(i));
  nav.querySelectorAll('.nav-sub').forEach(s => watcher.observe(s));
  adapt();
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
else init();
})();

/* ===== Le même verre et la même bulle sur le reste de la page ===== */
(() => {
const css = `
.card,.chart-card,.quick-card,.header,.mobile-nav,.summary-item,.modal,.palette{
  background:var(--gs-glass);border-color:var(--gs-edge);
  -webkit-backdrop-filter:blur(22px) saturate(180%);backdrop-filter:blur(22px) saturate(180%)}
.modal,.palette,.modal-head:not(.gradient){background-color:color-mix(in srgb,var(--surface) 85%,transparent)}
.card,.chart-card,.quick-card{box-shadow:0 14px 32px rgba(49,46,129,.10),inset 0 1px 0 var(--gs-edge)}
.pagination,.table thead{background:var(--gs-glass)}
.quick-card:hover,.page-btn:hover:not(:disabled),.summary-item:hover{transform:none}
.table tbody tr:hover,.palette-item:hover,.btn-header:hover,.btn-menu:hover,.nav-sub a:hover{background:transparent}
.gs-glide,.gs-lens{position:fixed;top:0;left:0;z-index:10001;pointer-events:none;opacity:0;border:1px solid var(--gs-edge);
  transition:transform .5s var(--ease-spring),width .3s,height .3s,opacity .2s}
.gs-glide{background:var(--gs-pill)}
.gs-lens{border-radius:50%;background:radial-gradient(circle at 30% 25%,rgba(255,255,255,.6),rgba(255,255,255,.04) 45%,rgba(139,92,246,.22));
  box-shadow:0 6px 16px rgba(79,70,229,.28)}
@media(prefers-reduced-motion:reduce){.gs-glide,.gs-lens{transition:opacity .2s}}
`;
const CIBLES = '.quick-card,.table tbody tr,.page-btn:not(:disabled),.btn-header,.btn-menu,.search-trigger,.palette-item,.mobile-nav-item,.summary-item,.nav-sub a,.btn-small';
const ICONES = '.quick-icon,.mobile-nav-icon,.palette-item-icon,.nav-sub a i';

function init() {
  document.head.appendChild(Object.assign(document.createElement('style'), { textContent: css }));
  const [glide, lens] = ['gs-glide', 'gs-lens'].map(c => {
    const el = Object.assign(document.createElement('span'), { className: c });
    document.body.appendChild(el);
    return el;
  });
  let cible = null;

  function poser(el, r) {
    const neuf = el.style.opacity !== '1';   // apparition : pas de glissade depuis l'ancien endroit
    if (neuf) el.style.transition = 'none';
    el.style.width = r.width + 'px';
    el.style.height = r.height + 'px';
    el.style.transform = `translate(${r.left}px,${r.top}px)`;
    if (neuf) { void el.offsetWidth; el.style.transition = ''; }
    el.style.opacity = '1';
  }
  function cacher() { cible = null; glide.style.opacity = lens.style.opacity = '0'; }

  document.addEventListener('mouseover', e => {
    const el = e.target.closest(CIBLES);
    if (!el) return cacher();
    if (el === cible) return;
    cible = el;
    glide.style.borderRadius = parseFloat(getComputedStyle(el).borderRadius) ? getComputedStyle(el).borderRadius : '12px';
    poser(glide, el.getBoundingClientRect());
    const icone = el.querySelector(ICONES);
    if (!icone) { lens.style.opacity = '0'; return; }
    const r = icone.getBoundingClientRect();
    const t = Math.max(r.width, r.height) + 8;
    poser(lens, { width: t, height: t, left: r.left + r.width / 2 - t / 2, top: r.top + r.height / 2 - t / 2 });
  });
  document.addEventListener('scroll', cacher, true);
  document.addEventListener('click', cacher);
  document.documentElement.addEventListener('mouseleave', cacher);
  window.addEventListener('resize', cacher);
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
else init();
})();