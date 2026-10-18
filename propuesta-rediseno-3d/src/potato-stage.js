// Escena 3D de la papa escaneada (fotogrametría real, CC BY 4.0 — ver README).
// Fuente; se empaqueta con esbuild a assets/js/potato-stage.min.js (ver README).
import {
  WebGLRenderer, Scene, PerspectiveCamera, ACESFilmicToneMapping, SRGBColorSpace, PMREMGenerator,
  DirectionalLight, HemisphereLight, Group, Mesh, PlaneGeometry, MeshBasicMaterial, CanvasTexture,
  Color, MeshPhysicalMaterial, Box3, Vector3, MathUtils
} from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

let modelPromise = null;
function loadModel(url) {
  if (!modelPromise) {
    const loader = new GLTFLoader();
    loader.setMeshoptDecoder(MeshoptDecoder);
    modelPromise = loader.loadAsync(url);
  }
  return modelPromise;
}

function shadowTexture() {
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const g = c.getContext('2d');
  const gr = g.createRadialGradient(128, 128, 0, 128, 128, 128);
  gr.addColorStop(0, 'rgba(0,0,0,0.8)');
  gr.addColorStop(0.35, 'rgba(0,0,0,0.42)');
  gr.addColorStop(0.7, 'rgba(0,0,0,0.08)');
  gr.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = gr;
  g.fillRect(0, 0, 256, 256);
  const t = new CanvasTexture(c);
  t.colorSpace = SRGBColorSpace;
  return t;
}

// Look "campo": integra la papa con la foto de surcos al atardecer (cielo violeta detrás, sombra lejana = flotando).
const PRESETS = {
  field: { exposure: 0.64, env: 0.1, key: [0xffd9b8, 2.4, -3.0, 3.4, 1.0], rim: [0xb0a2ff, 8.0, 2.4, 1.5, -3.0], kick: [0xffb07a, 2.6, -2.8, 0.8, -3.0],
    fill: [0x6e5ca0, 0.6, 2.5, -0.5, 2.4], hemi: [0xa99fd8, 0x241a14, 0.3], tint: [0.93, 0.79, 0.62], shadowY: -0.8, shadowSize: 1.3, shadowOpacity: 1.0, lift: 0.12 }
};

const damp = (a, b, l, dt) => MathUtils.damp(a, b, l, dt);

/**
 * createStage(canvas, opts)
 *  opts.url        GLB
 *  opts.fit        fracción del lado menor del canvas que ocupa la papa (0..1)
 *  opts.getProgress() -> número (rotación extra en vueltas, guiada por el scroll)
 *  opts.autoRotate velocidad rad/s
 *  opts.still      render único (póster / reduced motion)
 *  opts.pointer    reaccionar al puntero
 */
export function createStage(canvas, opts = {}) {
  const o = Object.assign({ look: {}, stillAngle: 2, fit: 0.62, autoRotate: 0.16, still: false, pointer: true, maxDpr: 1.75, getProgress: () => 0, onReady: () => {} }, opts);
  let renderer;
  try {
    renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance', preserveDrawingBuffer: o.still });
  } catch (e) {
    return null;
  }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, o.maxDpr));
  renderer.toneMapping = ACESFilmicToneMapping;
  const L = Object.assign({ exposure: 0.86, env: 0.14, key: [0xffeedd, 3.6, -3.6, 2.6, 0.9], rim: [0xa89bff, 7.5, 3.0, 1.8, -2.6], kick: [0xffc98f, 2.4, -2.8, 0.2, -2.8], fill: [0x9c94c8, 0.35, 2.8, -0.8, 2.0], hemi: [0xf4efe6, 0x0d0c11, 0.12], tint: [1.0, 0.86, 0.64], shadowY: -0.55, shadowSize: 1.35, shadowOpacity: 0.9, lift: 0 }, PRESETS[o.preset] || {}, o.look);
  renderer.toneMappingExposure = L.exposure;
  renderer.outputColorSpace = SRGBColorSpace;
  renderer.setClearColor(0x000000, 0);

  const scene = new Scene();
  const pmrem = new PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = L.env;

  const cam = new PerspectiveCamera(24, 1, 0.1, 50);
  const DIST = 4.2;
  cam.position.set(0, 0.18, DIST);
  cam.lookAt(0, -0.02, 0);

  // Luz de estudio: key cálida arriba-izquierda, contraluces (uno violeta de marca) y fill muy bajo.
  for (const [c, i, x, y, z] of [L.key, L.rim, L.kick, L.fill]) { const d = new DirectionalLight(c, i); d.position.set(x, y, z); scene.add(d); }
  scene.add(new HemisphereLight(L.hemi[0], L.hemi[1], L.hemi[2]));

  const root = new Group(); scene.add(root);
  const tilt = new Group(); root.add(tilt);
  const spin = new Group(); tilt.add(spin);
  const shadow = new Mesh(new PlaneGeometry(L.shadowSize, L.shadowSize), new MeshBasicMaterial({ map: shadowTexture(), transparent: true, depthWrite: false, opacity: L.shadowOpacity }));
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = L.shadowY;
  root.add(shadow);

  let ready = false, raf = 0, visible = true, last = performance.now(), t = 0;
  const ptr = { x: 0, y: 0, tx: 0, ty: 0 };
  let prog = 0;

  function resize() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    cam.aspect = w / h;
    cam.updateProjectionMatrix();
    const visH = 2 * Math.tan(MathUtils.degToRad(cam.fov / 2)) * DIST;
    const visMin = Math.min(visH, visH * cam.aspect);
    root.scale.setScalar(visMin * o.fit);
    root.position.y = L.lift * root.scale.y;
    if (!raf || o.still) render();
  }

  function render() { renderer.render(scene, cam); }

  function frame(now) {
    raf = requestAnimationFrame(frame);
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    if (!visible) return;
    t += dt;
    prog = damp(prog, o.getProgress(), 4.5, dt);
    ptr.x = damp(ptr.x, ptr.tx, 3, dt); ptr.y = damp(ptr.y, ptr.ty, 3, dt);
    spin.rotation.y = 0.6 + o.stillAngle + t * o.autoRotate + prog * Math.PI * 2;
    tilt.rotation.x = 0.16 + ptr.y * 0.18;
    tilt.rotation.z = -0.1 - ptr.x * 0.14;
    const bob = Math.sin(t * 0.9) * 0.022;
    tilt.position.y = bob;
    const s = 1 - bob * 2.2; shadow.scale.set(s, s, s); shadow.material.opacity = L.shadowOpacity * (1 - bob * 4.5);
    render();
  }

  if (o.pointer && !o.still) {
    window.addEventListener('pointermove', (e) => {
      ptr.tx = (e.clientX / window.innerWidth) * 2 - 1;
      ptr.ty = (e.clientY / window.innerHeight) * 2 - 1;
    }, { passive: true });
  }

  const ro = new ResizeObserver(resize); ro.observe(canvas);
  const io = new IntersectionObserver((es) => { visible = es[0].isIntersecting; }, { rootMargin: '120px' });
  io.observe(canvas);
  document.addEventListener('visibilitychange', () => { last = performance.now(); });

  loadModel(o.url).then((gltf) => {
    const src = gltf.scene.clone(true);
    src.traverse((m) => {
      if (m.isMesh) {
        const old = m.material;
        m.material = new MeshPhysicalMaterial({
          map: old.map, normalMap: old.normalMap, normalScale: old.normalScale.clone().multiplyScalar(1.35),
          color: new Color(L.tint[0], L.tint[1], L.tint[2]), roughness: 0.64, metalness: 0,
          sheen: 0.5, sheenRoughness: 0.75, sheenColor: new Color(1.0, 0.86, 0.66),
          clearcoat: 0.06, clearcoatRoughness: 0.5
        });
        if (m.material.map) m.material.map.anisotropy = 8;
      }
    });
    const box = new Box3().setFromObject(src);
    const c = box.getCenter(new Vector3());
    src.position.sub(c);
    // orientación base: mostrar la cara con ojos y la forma más alargada
    src.rotation.set(-0.35, 0, 0.25);
    spin.add(src);
    resize();
    tilt.rotation.set(0.16, 0, -0.1);
    spin.rotation.y = 0.6 + o.stillAngle;
    render();
    ready = true;
    canvas.classList.add('is-ready');
    o.onReady();
    if (!o.still) { last = performance.now(); raf = requestAnimationFrame(frame); }
    else { window.__potatoStill = true; }
  }).catch(() => { canvas.classList.add('is-failed'); });

  return {
    get ready() { return ready; },
    setPointer(x, y) { ptr.tx = x; ptr.ty = y; },
    destroy() { cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); renderer.dispose(); }
  };
}

window.EnecePotato = { createStage };
