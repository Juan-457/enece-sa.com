// Hero 3D: un tubérculo de papa que va tomando la forma y el color de cada variedad
// del catálogo, flotando sobre un campo de surcos hecho de partículas que avanza
// lentamente (como un vuelo de dron). Liviano: ~12k vértices + ~11k puntos, 1 draw call c/u.
import * as THREE from "../vendor/three.module.min.js";

const lerp = (a, b, t) => a + (b - a) * t;
const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

// Ruido determinístico barato (suma de senos con direcciones fijas)
function makeNoise(seed = 7) {
  let s = seed;
  const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  const waves = Array.from({ length: 9 }, (_, i) => {
    const v = new THREE.Vector3(rnd() - 0.5, rnd() - 0.5, rnd() - 0.5).normalize();
    return { v, k: i < 4 ? 1.2 + rnd() * 1.3 : 4 + rnd() * 5, a: i < 4 ? 0.065 : 0.011, p: rnd() * 6.28 };
  });
  return { rnd, at: (p) => waves.reduce((acc, w) => acc + w.a * Math.sin(p.dot(w.v) * w.k + w.p), 0) };
}

function buildTuber() {
  const geo = new THREE.SphereGeometry(1, 128, 96);
  const pos = geo.attributes.position;
  const n = makeNoise(11);
  const eyes = Array.from({ length: 11 }, () =>
    new THREE.Vector3(n.rnd() - 0.5, n.rnd() - 0.5, n.rnd() - 0.5).normalize());
  const spots = Array.from({ length: 170 }, () => ({
    v: new THREE.Vector3(n.rnd() - 0.5, n.rnd() - 0.5, n.rnd() - 0.5).normalize(),
    r: 0.00012 + n.rnd() * 0.0006, k: 0.35 + n.rnd() * 0.65
  }));
  const colors = new Float32Array(pos.count * 3);
  const p = new THREE.Vector3();
  for (let i = 0; i < pos.count; i++) {
    p.fromBufferAttribute(pos, i).normalize();
    let r = 1 + n.at(p);
    let eyeShade = 0;
    for (const e of eyes) {
      const d = p.distanceToSquared(e);
      const dimple = Math.exp(-d / 0.0035);
      r -= 0.05 * dimple;
      eyeShade = Math.max(eyeShade, dimple);
    }
    pos.setXYZ(i, p.x * r, p.y * r, p.z * r);
    // lenticelas irregulares + ojos más oscuros
    let spot = 0;
    for (const sp of spots) {
      const d = p.distanceToSquared(sp.v);
      if (d < sp.r * 4) spot = Math.max(spot, Math.exp(-d / sp.r) * sp.k);
    }
    let c = 1 - spot * 0.32 - eyeShade * 0.38;
    c *= 0.92 + 0.08 * Math.sin(p.y * 3.1 + p.x * 2.3) * Math.cos(p.z * 2.2);
    colors[i * 3] = c; colors[i * 3 + 1] = c * 0.98; colors[i * 3 + 2] = c * 0.95;
  }
  geo.setAttribute("color", new THREE.BufferAttribute(colors, 3));
  geo.computeVertexNormals();
  return geo;
}

function buildField() {
  const rows = 44, perRow = 420, len = 60, spacing = 0.7;
  const count = rows * perRow;
  const positions = new Float32Array(count * 3);
  const seeds = new Float32Array(count);
  let k = 0;
  for (let r = 0; r < rows; r++) {
    for (let j = 0; j < perRow; j++) {
      positions[k * 3] = (r - rows / 2) * spacing;
      positions[k * 3 + 1] = 0;
      positions[k * 3 + 2] = -(j / perRow) * len;
      seeds[k] = Math.random();
      k++;
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  geo.setAttribute("aSeed", new THREE.BufferAttribute(seeds, 1));
  const mat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    uniforms: {
      uTime: { value: 0 }, uLen: { value: len }, uPixel: { value: 1 },
      uNear: { value: new THREE.Color("#e7c98a") }, uFar: { value: new THREE.Color("#8b5bb8") }
    },
    vertexShader: /* glsl */`
      attribute float aSeed;
      uniform float uTime, uLen, uPixel;
      varying float vFade; varying float vDepth; varying float vSeed;
      void main(){
        vec3 p = position;
        p.z = mod(p.z + uTime * 1.1, uLen) - uLen + 4.0;          // avance continuo
        float swell = sin(p.x * 0.22 + p.z * 0.11 + uTime * 0.35) * 0.35
                    + sin(p.x * 0.07 - p.z * 0.05) * 0.6;            // ondulación suave del lote
        float plant = 0.06 * sin(aSeed * 40.0 + uTime * 1.5);          // brisa sobre la planta
        p.y += swell + plant + aSeed * 0.12;
        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        gl_Position = projectionMatrix * mv;
        float dist = -mv.z;
        vDepth = clamp(dist / 42.0, 0.0, 1.0);
        vFade = smoothstep(0.5, 4.0, dist) * (1.0 - smoothstep(26.0, 44.0, dist));
        vSeed = aSeed;
        gl_PointSize = (2.6 + aSeed * 2.8) * uPixel * (10.0 / dist);
      }`,
    fragmentShader: /* glsl */`
      uniform vec3 uNear, uFar;
      varying float vFade; varying float vDepth; varying float vSeed;
      void main(){
        vec2 c = gl_PointCoord - 0.5;
        float d = length(c);
        if (d > 0.5) discard;
        float a = smoothstep(0.5, 0.0, d);
        vec3 col = mix(uNear, uFar, smoothstep(0.05, 0.7, vDepth));
        gl_FragColor = vec4(col, a * vFade * (0.45 + vSeed * 0.55));
      }`
  });
  const pts = new THREE.Points(geo, mat);
  pts.position.y = -2.1;
  pts.frustumCulled = false;
  return pts;
}

function glowSprite() {
  const c = document.createElement("canvas"); c.width = c.height = 256;
  const g = c.getContext("2d");
  const grd = g.createRadialGradient(128, 128, 0, 128, 128, 128);
  grd.addColorStop(0, "rgba(155,98,189,0.55)");
  grd.addColorStop(0.45, "rgba(123,63,152,0.18)");
  grd.addColorStop(1, "rgba(123,63,152,0)");
  g.fillStyle = grd; g.fillRect(0, 0, 256, 256);
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, depthWrite: false, transparent: true }));
  s.scale.set(7, 7, 1);
  return s;
}

export function initHero(canvas, { varieties, onReady, onVariety, onProgress, capture = false }) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "low-power" });
  renderer.setClearColor(0x000000, 0);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 80);
  camera.position.set(0, 0.9, 8.2);

  // Luces: cálida principal + contraluz violeta de marca + relleno hemisférico
  scene.add(new THREE.HemisphereLight(0xf6ead6, 0x2a1838, 1.1));
  const key = new THREE.DirectionalLight(0xffe6c4, 2.1); key.position.set(-4, 5, 5); scene.add(key);
  const rim = new THREE.DirectionalLight(0xa070e0, 3.4); rim.position.set(4, 1.5, -5); scene.add(rim);
  const rim2 = new THREE.DirectionalLight(0xe9d2ff, 1.0); rim2.position.set(-5, -1, -3); scene.add(rim2);

  const field = buildField(); scene.add(field);

  const group = new THREE.Group(); scene.add(group);
  const glow = glowSprite(); glow.position.z = -1.2; group.add(glow);
  const tuberMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9, metalness: 0, color: new THREE.Color(varieties[0].skin) });
  const tuber = new THREE.Mesh(buildTuber(), tuberMat);
  group.add(tuber);

  // Estado de la animación de variedades
  const HOLD = 4.2, MORPH = 1.5;
  let idx = 0, next = 1, phaseT = 0, lastShown = -1;
  const fromCol = new THREE.Color(), toCol = new THREE.Color();
  const pointer = { x: 0, y: 0, tx: 0, ty: 0 };

  let started = false, running = false;
  const layout = () => {
    const w = canvas.clientWidth || window.innerWidth, h = canvas.clientHeight || window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, capture ? 2 : 1.75);
    renderer.setPixelRatio(dpr);
    renderer.setSize(w, h, false);
    camera.aspect = w / h; camera.updateProjectionMatrix();
    field.material.uniforms.uPixel.value = dpr;
    const aspect = w / h;
    if (aspect > 1.15) {             // desktop: tubérculo a la derecha del texto
      group.position.set(Math.min(3.2, 1.5 * aspect), 0.3, 0);
      group.scale.setScalar(0.95);
    } else {                          // vertical: arriba y centrado
      group.position.set(0, 1.5, 0);
      group.scale.setScalar(0.62);
    }
    if (!running && started) renderer.render(scene, camera); // tras un resize el canvas se limpia
  };
  layout();
  const ro = new ResizeObserver(layout); ro.observe(canvas);

  const onMove = (e) => {
    pointer.tx = (e.clientX / window.innerWidth) * 2 - 1;
    pointer.ty = (e.clientY / window.innerHeight) * 2 - 1;
  };
  window.addEventListener("pointermove", onMove, { passive: true });

  // Pausa cuando el hero no se ve o la pestaña está oculta
  let visible = true, raf = 0;
  const io = new IntersectionObserver(([en]) => { visible = en.isIntersecting; tick(); }, { threshold: 0 });
  io.observe(canvas);
  document.addEventListener("visibilitychange", () => tick());

  const clock = new THREE.Clock();
  let t = 0;

  function update(dt) {
    t += dt;
    phaseT += dt;
    const cycle = HOLD + MORPH;
    if (phaseT >= cycle) { phaseT -= cycle; idx = next; next = (next + 1) % varieties.length; }
    const m = phaseT > HOLD ? ease((phaseT - HOLD) / MORPH) : 0;
    const a = varieties[idx], b = varieties[next];
    tuber.scale.set(lerp(a.shape[0], b.shape[0], m), lerp(a.shape[1], b.shape[1], m), lerp(a.shape[2], b.shape[2], m));
    fromCol.set(a.skin); toCol.set(b.skin);
    tuberMat.color.copy(fromCol).lerp(toCol, m);
    tuberMat.roughness = lerp(a.rough, b.rough, m);
    const shown = m > 0.5 ? next : idx;
    if (shown !== lastShown) { lastShown = shown; onVariety?.(shown); }
    onProgress?.(phaseT / cycle);

    pointer.x = lerp(pointer.x, pointer.tx, 0.04);
    pointer.y = lerp(pointer.y, pointer.ty, 0.04);
    tuber.rotation.y = t * 0.32 + pointer.x * 0.5;
    tuber.rotation.x = 0.35 + Math.sin(t * 0.4) * 0.12 + pointer.y * 0.25;
    tuber.rotation.z = -0.25 + Math.sin(t * 0.27) * 0.08;
    group.position.y += (Math.sin(t * 0.9) * 0.0016);
    camera.position.x = pointer.x * 0.35;
    camera.position.y = 0.9 - pointer.y * 0.18;
    camera.lookAt(0, 0.1, 0);
    field.material.uniforms.uTime.value = t;
  }

  function frame() {
    raf = 0;
    if (!running) return;
    update(Math.min(clock.getDelta(), 0.05));
    renderer.render(scene, camera);
    raf = requestAnimationFrame(frame);
  }
  function tick() {
    const should = visible && !document.hidden && !capture;
    if (should && !running) { running = true; clock.getDelta(); raf = requestAnimationFrame(frame); }
    else if (!should && running) { running = false; if (raf) cancelAnimationFrame(raf); raf = 0; }
  }

  // primer cuadro
  update(capture ? 1.2 : 0);
  renderer.render(scene, camera);
  started = true;
  onReady?.();
  if (capture) {
    // Modo captura (solo para generar fallback/video): cuadros determinísticos
    window.__heroAdvance = (dt, mx = 0, my = 0) => { pointer.tx = mx; pointer.ty = my; update(dt); renderer.render(scene, camera); };
    window.__heroCaptured = true;
  } else tick();

  return () => { running = false; ro.disconnect(); io.disconnect(); window.removeEventListener("pointermove", onMove); renderer.dispose(); };
}
