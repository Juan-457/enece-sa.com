// ENECE — propuesta v3. Lenis + GSAP ScrollTrigger + SplitText + escena 3D (potato-stage.min.js).
// Prototipo: los formularios NO envían datos (no hay fetch/XHR ni action).
import { VARIETIES } from './varieties.js';

const html = document.documentElement;
const qs = (s, r = document) => r.querySelector(s);
const qsa = (s, r = document) => [...r.querySelectorAll(s)];
const params = new URLSearchParams(location.search);
const reduced = html.classList.contains('reduced');
const finePointer = matchMedia('(hover: hover) and (pointer: fine)').matches;
const saveData = navigator.connection && navigator.connection.saveData;
const hasGSAP = typeof window.gsap !== 'undefined' && typeof window.ScrollTrigger !== 'undefined';
window.__eneceReady = true;

if (!hasGSAP && !reduced) { html.classList.remove('motion'); html.classList.add('reduced'); }
const motion = html.classList.contains('motion');

/* ---------- Variedades: contenido (mismo texto que el sitio actual) ---------- */
(function buildVarieties() {
  const list = qs('.var-list');
  const details = qs('.var-details');
  if (!list) return;
  const pad = (n) => String(n).padStart(2, '0');
  const specs = (v) => '<dl class="specs">' + v.specs.map(([k, val]) => `<div><dt>${k}</dt><dd>${val}</dd></div>`).join('') + '</dl>';
  list.innerHTML = VARIETIES.map((v, i) => `
    <li class="var-item" data-reveal>
      <span class="vi-num">${pad(i + 1)}</span>
      <h3 class="vi-name">${v.name}</h3>
      <div class="vi-body"><p class="vd-short">${v.short}</p><p class="vd-desc">${v.desc}</p>${specs(v)}</div>
    </li>`).join('');
  if (details) {
    details.setAttribute('aria-hidden', 'true');
    details.innerHTML = VARIETIES.map((v, i) => `
      <div class="var-detail${i === 0 ? ' is-active' : ''}">
        <p class="vd-index">${pad(i + 1)} — ${v.name}</p>
        <p class="vd-short">${v.short}</p>
        <p class="vd-desc">${v.desc}</p>${specs(v)}
      </div>`).join('');
  }
})();

/* ---------- Lenis ---------- */
let lenis = null;
if (motion && window.Lenis) {
  lenis = new window.Lenis({ lerp: 0.085, smoothWheel: true, wheelMultiplier: 0.95 });
  window.__lenis = lenis;
}
if (hasGSAP) {
  gsap.registerPlugin(ScrollTrigger);
  if (window.SplitText) gsap.registerPlugin(SplitText);
  if (lenis) {
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((t) => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
  }
}

// anclas internas suaves
qsa('a[href^="#"], a[href^="index.html#"]').forEach((a) => {
  a.addEventListener('click', (e) => {
    const href = a.getAttribute('href');
    const id = href.split('#')[1];
    if (href.startsWith('index.html') && !qs('#inicio')) return;
    const el = id && document.getElementById(id);
    if (!el) return;
    e.preventDefault();
    closeMenu();
    if (lenis) lenis.scrollTo(el, { offset: 0, duration: 1.6, easing: (x) => 1 - Math.pow(1 - x, 4) });
    else el.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' });
    if (el.id !== 'inicio') { el.setAttribute('tabindex', '-1'); el.focus({ preventScroll: true }); }
  });
});

/* ---------- Header / tema / capítulos ---------- */
const themed = qsa('main > section[data-theme], .site-footer');
const chapterLinks = qsa('.chapters a');
const chapterSecs = qsa('[data-chapter-section]');
let lastY = window.scrollY;
function onScroll() {
  const y = window.scrollY;
  html.classList.toggle('scrolled', y > 40);
  const menuOpen = qs('.menu-btn')?.getAttribute('aria-expanded') === 'true';
  if (!menuOpen) html.classList.toggle('header-hidden', y > lastY + 2 && y > 400 && !reduced);
  if (y < lastY - 2) html.classList.remove('header-hidden');
  lastY = y;
  const probe = 42;
  for (const s of themed) {
    const r = s.getBoundingClientRect();
    if (r.top <= probe && r.bottom > probe) { html.dataset.ui = s.dataset.theme; break; }
  }
  const mid = window.innerHeight * 0.5;
  let cur = null;
  for (const s of chapterSecs) { const r = s.getBoundingClientRect(); if (r.top <= mid && r.bottom > mid) cur = s.dataset.chapterSection; }
  if (cur) chapterLinks.forEach((a) => a.classList.toggle('is-active', a.dataset.chapter === cur));
}
if (lenis) lenis.on('scroll', onScroll); else window.addEventListener('scroll', onScroll, { passive: true });
onScroll();

/* ---------- Menú móvil ---------- */
const menuBtn = qs('.menu-btn');
const menu = qs('#menu-movil');
function closeMenu() {
  if (!menuBtn || menuBtn.getAttribute('aria-expanded') !== 'true') return;
  menuBtn.setAttribute('aria-expanded', 'false');
  menuBtn.querySelector('.sr-only').textContent = 'Abrir menú';
  menu.hidden = true; lenis && lenis.start(); html.dataset.ui = html.dataset.uiPrev || html.dataset.ui;
}
menuBtn?.addEventListener('click', () => {
  const open = menuBtn.getAttribute('aria-expanded') !== 'true';
  if (!open) return closeMenu();
  menuBtn.setAttribute('aria-expanded', 'true');
  menuBtn.querySelector('.sr-only').textContent = 'Cerrar menú';
  menu.hidden = false; lenis && lenis.stop();
  html.dataset.uiPrev = html.dataset.ui; html.dataset.ui = 'dark';
  if (motion && hasGSAP) gsap.from(qsa('#menu-movil li, #menu-movil .menu-meta'), { yPercent: 40, opacity: 0, stagger: 0.05, duration: 0.8, ease: 'expo.out' });
  menu.querySelector('a')?.focus();
});
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && menuBtn?.getAttribute('aria-expanded') === 'true') { closeMenu(); menuBtn.focus(); } });

/* ---------- Animaciones de texto y reveals ---------- */
function splitLines(el) {
  if (!window.SplitText) { el.classList.add('is-split'); return null; }
  const s = SplitText.create(el, { type: 'lines', mask: 'lines', linesClass: 'split-line', autoSplit: true,
    onSplit(self) { el.classList.add('is-split'); return null; } });
  return s;
}
if (motion && hasGSAP) {
  const heroTitle = qs('.hero-title');
  document.fonts.ready.then(() => {
    qsa('[data-split]').forEach((el) => {
      const s = splitLines(el);
      if (!s) return;
      const isHero = el === heroTitle;
      gsap.from(s.lines, {
        yPercent: 112, rotate: 2.5, transformOrigin: '0% 0%', duration: isHero ? 1.5 : 1.25, ease: 'expo.out', stagger: isHero ? 0.11 : 0.09,
        delay: isHero ? 0.15 : 0,
        scrollTrigger: isHero ? undefined : { trigger: el, start: 'top 86%', once: true }
      });
    });
    // hero: secundarios
    gsap.to(qsa('.hero [data-reveal]'), { opacity: 1, y: 0, duration: 1.3, ease: 'expo.out', stagger: 0.08, delay: 0.55 });
    ScrollTrigger.batch(qsa('[data-reveal]').filter((e) => !e.closest('.hero')), {
      start: 'top 90%', once: true,
      onEnter: (b) => gsap.to(b, { opacity: 1, y: 0, duration: 1.2, ease: 'expo.out', stagger: 0.09, overwrite: true })
    });
    // manifiesto: relleno palabra por palabra
    const mt = qs('.manifesto-text');
    if (mt && window.SplitText) {
      const ws = SplitText.create(mt, { type: 'words', wordsClass: 'w' });
      const tl = gsap.timeline({ scrollTrigger: { trigger: mt, start: 'top 78%', end: 'bottom 42%', scrub: 0.6 } });
      ws.words.forEach((w, i) => tl.to(w, { color: w.closest('em') ? '#554b93' : '#17151c', duration: 1, ease: 'none' }, i * 0.55));
    }
    ScrollTrigger.refresh();
  });

  // parallax de imágenes
  qsa('[data-parallax]').forEach((box) => {
    const k = parseFloat(box.dataset.parallax) || 0.1;
    const img = box.querySelector('img');
    if (!img) return;
    gsap.fromTo(img, { yPercent: -k * 50 }, { yPercent: k * 50, ease: 'none', scrollTrigger: { trigger: box, start: 'top bottom', end: 'bottom top', scrub: true } });
  });
  // reveal de imágenes (cortina)
  qsa('.media').forEach((m) => {
    gsap.fromTo(m, { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.5, ease: 'expo.inOut', scrollTrigger: { trigger: m, start: 'top 88%', once: true } });
  });

  // hero: salida con scroll
  gsap.to('.hero-inner', { yPercent: -18, opacity: 0.0, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
  gsap.to('.hero-stage', { yPercent: 14, scale: 0.86, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });

  // film: el cuadro se abre a pantalla completa
  const ff = qs('.film-frame');
  if (ff) gsap.fromTo(ff, { clipPath: getComputedStyle(ff).clipPath }, { clipPath: 'inset(0% 0px 0% 0px round 0px)', ease: 'none', scrollTrigger: { trigger: '.film', start: 'top 85%', end: 'top 10%', scrub: true } });

  // footer: logotipo entra desde abajo
  const fm = qs('.footer-mark .logo');
  if (fm) gsap.from(fm, { yPercent: 40, opacity: 0, ease: 'none', scrollTrigger: { trigger: '.footer-mark', start: 'top bottom', end: 'bottom bottom', scrub: true } });
}

/* ---------- Servicios: imagen que sigue al cursor ---------- */
if (motion && finePointer && hasGSAP) {
  qsa('.svc').forEach((li) => {
    const media = li.querySelector('.svc-media');
    if (!media) return;
    const xTo = gsap.quickTo(media, '--mx', { duration: 0.7, ease: 'power3', unit: 'px' });
    const yTo = gsap.quickTo(media, '--my', { duration: 0.7, ease: 'power3', unit: 'px' });
    li.addEventListener('pointerenter', (e) => { const r = li.getBoundingClientRect(); gsap.set(media, { '--mx': (e.clientX - r.left) + 'px', '--my': (e.clientY - r.top) + 'px' }); });
    li.addEventListener('pointermove', (e) => { const r = li.getBoundingClientRect(); xTo(e.clientX - r.left); yTo(e.clientY - r.top); });
  });
}

/* ---------- Cursor y botones magnéticos ---------- */
if (motion && finePointer && hasGSAP) {
  const cur = qs('.cursor');
  const dot = qs('.cursor-dot'), ring = qs('.cursor-ring');
  const dx = gsap.quickTo(dot, 'x', { duration: 0.12, ease: 'power3' }), dy = gsap.quickTo(dot, 'y', { duration: 0.12, ease: 'power3' });
  const rx = gsap.quickTo(ring, 'x', { duration: 0.55, ease: 'power3' }), ry = gsap.quickTo(ring, 'y', { duration: 0.55, ease: 'power3' });
  html.classList.add('cursor-off');
  let seen = false;
  window.addEventListener('pointermove', (e) => { if (!seen) { seen = true; gsap.set([dot, ring], { x: e.clientX, y: e.clientY }); html.classList.remove('cursor-off'); } dx(e.clientX); dy(e.clientY); rx(e.clientX); ry(e.clientY); }, { passive: true });
  document.addEventListener('pointerover', (e) => { cur.classList.toggle('is-link', !!e.target.closest('a, button, [data-magnetic], label[for], select, input[type="file"]')); });
  document.addEventListener('pointerleave', () => html.classList.add('cursor-off'));
  document.addEventListener('pointerenter', () => html.classList.remove('cursor-off'));
  qsa('[data-magnetic]').forEach((el) => {
    const mx = gsap.quickTo(el, 'x', { duration: 0.6, ease: 'elastic.out(1, 0.5)' }), my = gsap.quickTo(el, 'y', { duration: 0.6, ease: 'elastic.out(1, 0.5)' });
    el.addEventListener('pointermove', (e) => { const r = el.getBoundingClientRect(); mx((e.clientX - r.left - r.width / 2) * 0.22); my((e.clientY - r.top - r.height / 2) * 0.3); });
    el.addEventListener('pointerleave', () => { mx(0); my(0); });
  });
}

/* ---------- Video ---------- */
(function film() {
  const v = qs('.film-video'); const btn = qs('.film-toggle');
  if (!v || !btn) return;
  const lbl = btn.querySelector('.ft-label');
  let userPaused = reduced;
  const setState = (playing) => { btn.dataset.state = playing ? 'playing' : 'paused'; lbl.textContent = playing ? 'Pausar video' : 'Reproducir video'; };
  const ensureSrc = () => { if (!v.src) { v.src = window.innerWidth > 900 ? v.dataset.srcLg : v.dataset.srcSm; } };
  setState(false);
  if (reduced) setState(false);
  btn.addEventListener('click', () => {
    ensureSrc();
    if (v.paused) { userPaused = false; v.play().then(() => setState(true)).catch(() => setState(false)); }
    else { userPaused = true; v.pause(); setState(false); }
  });
  new IntersectionObserver(([e]) => {
    if (e.isIntersecting && !userPaused) { ensureSrc(); v.play().then(() => setState(true)).catch(() => setState(false)); }
    else if (!e.isIntersecting && !v.paused) { v.pause(); setState(false); }
  }, { threshold: 0.25 }).observe(v);
})();

/* ---------- 3D ---------- */
function webglOK() { try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch (e) { return false; } }
const want3D = !reduced && !saveData && params.get('3d') !== '0' && webglOK();
let stageLib = null;
function loadStageLib() {
  if (stageLib) return stageLib;
  stageLib = new Promise((res, rej) => { const s = document.createElement('script'); s.src = 'assets/js/potato-stage.min.js'; s.async = true; s.onload = () => res(window.EnecePotato); s.onerror = rej; document.head.appendChild(s); });
  return stageLib;
}
const MODEL = 'assets/models/papa-escaneo.glb';
const heroCanvas = qs('.hero-canvas');
let heroP = 0;
if (want3D && heroCanvas) {
  if (hasGSAP) ScrollTrigger.create({ trigger: '.hero', start: 'top top', end: 'bottom top', onUpdate: (st) => { heroP = st.progress; } });
  const start = () => loadStageLib().then((lib) => lib.createStage(heroCanvas, {
    url: MODEL, fit: window.innerWidth < 820 ? 0.66 : 0.5, autoRotate: 0.14, maxDpr: window.innerWidth < 820 ? 1.5 : 1.75,
    getProgress: () => heroP * 0.42
  })).catch(() => {});
  if (document.readyState === 'complete') setTimeout(start, 60); else window.addEventListener('load', () => setTimeout(start, 60));
}

/* ---------- Variedades: pieza destacada (pin + escena) ---------- */
const desktopPin = matchMedia('(min-width: 1000px) and (min-height: 620px)').matches;
if (motion && hasGSAP && desktopPin && qs('.var-pin')) {
  html.classList.add('var-pinned');
  const names = qsa('.var-names li'); const dets = qsa('.var-detail'); const now = qs('.vc-now');
  const orbit = qs('.var-orbit');
  const prog = document.createElement('div'); prog.className = 'var-progress'; prog.innerHTML = '<i></i>'; qs('.var-pin').appendChild(prog);
  let idx = -1, varP = 0;
  const setIdx = (i) => {
    if (i === idx) return; idx = i;
    names.forEach((n, k) => n.classList.toggle('is-active', k === i));
    dets.forEach((d, k) => d.classList.toggle('is-active', k === i));
    now.textContent = String(i + 1).padStart(2, '0');
  };
  setIdx(0);
  ScrollTrigger.create({
    trigger: '.var-pin', start: 'top top', end: () => '+=' + window.innerHeight * 3.2, pin: true, pinSpacing: true, anticipatePin: 1,
    snap: { snapTo: 1 / 4, duration: { min: 0.35, max: 0.9 }, delay: 0.06, ease: 'power2.inOut' },
    onUpdate: (st) => {
      varP = st.progress; setIdx(Math.round(st.progress * 4));
      prog.style.setProperty('--p', st.progress.toFixed(4));
      orbit.style.setProperty('--orbit', (st.progress * 288).toFixed(2) + 'deg');
    }
  });
  const vc = qs('.var-canvas');
  if (want3D && vc) {
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return; io.disconnect();
      loadStageLib().then((lib) => lib.createStage(vc, { url: MODEL, fit: 0.6, autoRotate: 0.06, maxDpr: 1.5, getProgress: () => varP * 0.8 })).catch(() => {});
    }, { rootMargin: '600px' });
    io.observe(vc);
  }
}

/* ---------- Mapa (click para cargar) ---------- */
const mapBtn = qs('.map-load');
mapBtn?.addEventListener('click', () => {
  const f = qs('.map-frame');
  f.innerHTML = '<iframe title="Mapa: ubicación de ENECE en Comandante Nicanor Otamendi" loading="lazy" referrerpolicy="no-referrer-when-downgrade" src="https://www.google.com/maps?q=-38.101861,-57.846528&z=14&output=embed"></iframe>';
  f.hidden = false; mapBtn.remove(); hasGSAP && ScrollTrigger.refresh();
});

/* ---------- Formularios demo (no envían nada) ---------- */
qsa('.demo-form').forEach((form) => {
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const status = form.querySelector('.form-status');
    let first = null;
    qsa('input, textarea, select', form).forEach((f) => {
      const bad = !f.checkValidity();
      f.setAttribute('aria-invalid', bad ? 'true' : 'false');
      if (bad && !first) first = f;
    });
    if (first) { status.classList.remove('is-demo'); status.textContent = 'Revisá los campos marcados: son obligatorios o tienen un formato inválido.'; first.focus(); return; }
    status.classList.add('is-demo');
    status.textContent = 'Demo: en este prototipo el formulario no envía datos.';
  });
  qsa('input, textarea, select', form).forEach((f) => f.addEventListener('input', () => f.removeAttribute('aria-invalid')));
  const file = form.querySelector('.file-input');
  if (file) file.addEventListener('change', () => { const n = form.querySelector('.file-name'); n.textContent = file.files[0] ? file.files[0].name : n.dataset.empty; });
});

/* refrescos */
window.addEventListener('load', () => hasGSAP && ScrollTrigger.refresh());
