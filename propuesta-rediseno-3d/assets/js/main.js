import { VARIETIES } from "./varieties.js";

document.documentElement.classList.add("js");
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
const params = new URLSearchParams(location.search);

/* ---------- Header: fondo sólido al scrollear + menú mobile ---------- */
const header = document.querySelector("[data-header]");
const toggle = document.querySelector("[data-nav-toggle]");
const nav = document.querySelector("[data-nav]");
const onScroll = () => header?.classList.toggle("is-solid", window.scrollY > 40);
onScroll();
window.addEventListener("scroll", onScroll, { passive: true });
toggle?.addEventListener("click", () => {
  const open = header.classList.toggle("nav-open");
  toggle.setAttribute("aria-expanded", String(open));
  toggle.querySelector(".sr-only").textContent = open ? "Cerrar menú" : "Abrir menú";
});
nav?.addEventListener("click", (e) => {
  if (e.target.closest("a") && header.classList.contains("nav-open")) toggle.click();
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && header?.classList.contains("nav-open")) { toggle.click(); toggle.focus(); }
});
document.querySelectorAll("a[aria-disabled='true']").forEach((a) => a.addEventListener("click", (e) => e.preventDefault()));

/* ---------- Reveal on scroll ---------- */
const revealEls = document.querySelectorAll(".reveal");
revealEls.forEach((el) => el.dataset.delay && el.style.setProperty("--d", `${el.dataset.delay}ms`));
if ("IntersectionObserver" in window && !reduceMotion.matches && !params.has("capture")) {
  const io = new IntersectionObserver((entries) => {
    entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add("is-in"); io.unobserve(en.target); } });
  }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
  revealEls.forEach((el) => io.observe(el));
} else {
  revealEls.forEach((el) => el.classList.add("is-in"));
}

/* ---------- Rotador de palabras del hero ---------- */
const rot = document.querySelector("[data-rotator]");
if (rot && !reduceMotion.matches) {
  const words = [...rot.children];
  let i = 0;
  setInterval(() => {
    const cur = words[i];
    cur.classList.remove("is-active"); cur.classList.add("is-leaving");
    setTimeout(() => cur.classList.remove("is-leaving"), 520);
    i = (i + 1) % words.length;
    words[i].classList.add("is-active");
  }, 2600);
}

/* ---------- Hero: foto real de surcos en dos capas + papa fotoescaneada en 3D ----------
   Capas lejos/cerca con parallax (mouse + scroll) y zoom lento; encima la papa real
   (escaneo CC BY 4.0) renderizada con Three.js. En mobile y reduced-motion queda la
   misma composición con un render estático del modelo (póster). */
const hero = document.querySelector("[data-hero]");
const live = params.get("motion") === "1" ||
  (!reduceMotion.matches && window.matchMedia("(min-width: 768px) and (pointer: fine)").matches && params.get("motion") !== "0");
const stage = document.querySelector("[data-stage]");
const st = { x: 0, y: 0, tx: 0, ty: 0, s: 0, ts: 0 };
if (hero && live) {
  hero.classList.add("is-live");
  let raf = 0, visible = true;
  const set = () => {
    st.x += (st.tx - st.x) * 0.06; st.y += (st.ty - st.y) * 0.06; st.s += (st.ts - st.s) * 0.12;
    hero.style.setProperty("--px", st.x.toFixed(4));
    hero.style.setProperty("--py", st.y.toFixed(4));
    hero.style.setProperty("--sy", st.s.toFixed(4));
    const moving = Math.abs(st.tx - st.x) + Math.abs(st.ty - st.y) + Math.abs(st.ts - st.s) > 0.0005;
    raf = moving && visible ? requestAnimationFrame(set) : 0;
  };
  const kick = () => { if (!raf && visible) raf = requestAnimationFrame(set); };
  window.addEventListener("pointermove", (e) => {
    st.tx = (e.clientX / window.innerWidth) * 2 - 1;
    st.ty = (e.clientY / window.innerHeight) * 2 - 1;
    kick();
  }, { passive: true });
  window.addEventListener("scroll", () => { st.ts = Math.min(1, window.scrollY / window.innerHeight); kick(); }, { passive: true });
  new IntersectionObserver(([en]) => {
    visible = en.isIntersecting;
    hero.classList.toggle("is-paused", !visible);
    if (visible) kick();
  }).observe(hero);
  document.addEventListener("visibilitychange", () => hero.classList.toggle("is-paused", document.hidden));
  if (params.has("capture")) window.__heroPointer = (x, y) => { st.x = st.tx = x; st.y = st.ty = y; set(); };

  // Escena 3D (se carga después del primer pintado; si no hay WebGL queda el póster)
  const canvas = stage?.querySelector(".hero-canvas");
  const webgl = (() => { try { const c = document.createElement("canvas"); return !!(c.getContext("webgl2") || c.getContext("webgl")); } catch (e) { return false; } })();
  const saveData = navigator.connection && navigator.connection.saveData;
  if (canvas && webgl && !saveData && params.get("3d") !== "0") {
    const start = () => {
      const s = document.createElement("script");
      s.src = "assets/js/potato-stage.min.js"; s.async = true;
      s.onload = () => window.EnecePotato.createStage(canvas, {
        url: "assets/models/papa-escaneo.glb", preset: "field", fit: 0.5, autoRotate: 0.14, maxDpr: 1.75,
        getProgress: () => st.s * 0.45,
        onReady: () => stage.classList.add("is-ready")
      });
      document.head.appendChild(s);
    };
    if (document.readyState === "complete") setTimeout(start, 60); else window.addEventListener("load", () => setTimeout(start, 60));
  }
}

/* ---------- Variedades (tabs accesibles) ---------- */
const varRoot = document.querySelector("[data-varieties]");
if (varRoot) {
  const tabs = [...varRoot.querySelectorAll("[role=tab]")];
  const panel = varRoot.querySelector("[data-var-panel]");
  const $ = (s) => panel.querySelector(s);
  const skin = $("[data-var-skin]"), shade = $("[data-var-shade]"), tuber = $("[data-var-tuber]");
  const fleshWrap = $(".var-flesh"), fleshSw = $("[data-var-flesh-swatch]"), fleshLb = $("[data-var-flesh-label]");
  const render = (idx, animate = true) => {
    const v = VARIETIES[idx];
    const apply = () => {
      $("[data-var-index]").textContent = `${String(idx + 1).padStart(2, "0")} / ${String(VARIETIES.length).padStart(2, "0")}`;
      $("[data-var-name]").textContent = v.name;
      $("[data-var-desc]").textContent = v.desc;
      $("[data-var-specs]").innerHTML = v.specs.map(([k, val]) => `<div><dt>${k}</dt><dd>${val}</dd></div>`).join("");
      panel.classList.remove("is-swapping");
    };
    const [sx, sy] = v.shape;
    const rx = 92 * sx, ry = 92 * sy;
    [skin, shade].forEach((el) => { el.setAttribute("rx", rx.toFixed(1)); el.setAttribute("ry", ry.toFixed(1)); });
    skin.style.setProperty("--skin", v.skin);
    tuber.style.transform = `rotate(${sx > 1.3 ? -8 : 0}deg)`;
    if (v.flesh) { fleshWrap.hidden = false; fleshSw.style.setProperty("--flesh", v.flesh); fleshLb.textContent = v.fleshLabel; }
    else { fleshWrap.hidden = true; }
    panel.setAttribute("aria-labelledby", tabs[idx].id);
    if (animate && !reduceMotion.matches) { panel.classList.add("is-swapping"); setTimeout(apply, 220); } else apply();
  };
  const select = (idx, focus) => {
    tabs.forEach((t, i) => { t.setAttribute("aria-selected", String(i === idx)); t.tabIndex = i === idx ? 0 : -1; });
    if (focus) tabs[idx].focus();
    render(idx);
  };
  tabs.forEach((t, i) => {
    t.addEventListener("click", () => select(i));
    t.addEventListener("keydown", (e) => {
      const k = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
      if (k) { e.preventDefault(); select((i + k + tabs.length) % tabs.length, true); }
      if (e.key === "Home") { e.preventDefault(); select(0, true); }
      if (e.key === "End") { e.preventDefault(); select(tabs.length - 1, true); }
    });
  });
  render(0, false);
}

/* ---------- Video de la banda: carga diferida ---------- */
const lazyVideo = document.querySelector("[data-lazy-video]");
if (lazyVideo && !reduceMotion.matches && "IntersectionObserver" in window) {
  const vio = new IntersectionObserver(([en]) => {
    if (en.isIntersecting) {
      const src = lazyVideo.querySelector("source[data-src]");
      if (src && !src.src) { src.src = src.dataset.src; lazyVideo.load(); }
      lazyVideo.play().catch(() => {});
    } else lazyVideo.pause();
  }, { rootMargin: "200px" });
  vio.observe(lazyVideo);
}

/* ---------- Mapa: se carga solo al pedirlo ---------- */
document.querySelector("[data-map-load]")?.addEventListener("click", (e) => {
  const shell = e.currentTarget.closest("[data-map]");
  const f = document.createElement("iframe");
  f.title = "Mapa de ubicación de ENECE";
  f.loading = "lazy";
  f.referrerPolicy = "no-referrer-when-downgrade";
  f.src = "https://www.google.com/maps?q=-38.101861,-57.846528&z=15&output=embed";
  shell.innerHTML = ""; shell.appendChild(f);
});

/* ---------- Formularios DEMO: no envían nada a ningún endpoint ---------- */
document.querySelectorAll("[data-demo-form]").forEach((form) => {
  const status = form.querySelector("[data-form-status]");
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    let firstInvalid = null;
    form.querySelectorAll("input,textarea,select").forEach((el) => {
      const ok = el.checkValidity();
      el.setAttribute("aria-invalid", ok ? "false" : "true");
      if (!ok && !firstInvalid) firstInvalid = el;
    });
    if (firstInvalid) {
      status.className = "form-status is-error";
      status.textContent = "Revisá los campos marcados.";
      firstInvalid.focus();
      return;
    }
    status.className = "form-status is-demo";
    status.textContent = "Demo: en este prototipo el formulario no envía datos.";
  });
  form.addEventListener("input", (e) => { if (e.target.getAttribute("aria-invalid") === "true" && e.target.checkValidity()) e.target.setAttribute("aria-invalid", "false"); });
});
