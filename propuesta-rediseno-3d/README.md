# ENECE S.A. — Propuesta de rediseño v3 (prototipo, NO productivo)

Prototipo estático (HTML/CSS/JS sin build obligatorio) para mostrar una dirección de arte premium.
**No es el sitio en producción**: `noindex` (meta + header `X-Robots-Tag` en `vercel.json` + `robots.txt`),
formularios demo sin `action` ni requests (muestran "Demo: en este prototipo el formulario no envía datos.").

## Dirección de arte
- **Concepto:** "estudio + campo". Hero oscuro tipo fotografía de producto (papa real escaneada en 3D, luz de estudio),
  alternado con secciones editoriales en papel cálido y fotografía documental propia de ENECE.
- **Tipografía:** *Instrument Serif* (display, itálicas como acento) + *Inter Tight* (texto/UI). Ambas OFL, self-hosted.
- **Paleta:** tinta `#0d0c11`, papel `#f0ece4`; violeta de marca `#766da7` sólo como acento
  (`#554b93` para texto sobre claro y `#a99fdc` sobre oscuro, ambos AA). Barras del logo `#aa8abf` (color del asset oficial).
- **Grilla:** 12 columnas, márgenes `clamp(20px, 4.2vw, 72px)`; ritmo de secciones a pantalla completa con índice
  lateral de capítulos (guiño a la referencia drakarsrl.com) y alternancia oscuro/claro.
- **Movimiento:** Lenis (scroll suave), GSAP ScrollTrigger (reveals, parallax, pin), SplitText (títulos por líneas,
  manifiesto que se "rellena" palabra por palabra), cursor sutil + botones magnéticos, imagen que sigue al cursor en
  "Qué hacemos", video que se abre a pantalla completa, variedades como pieza fija (pin) con escena 3D.
- **Movimiento reducido / sin JS / sin WebGL:** sin Lenis ni pins; la escena 3D se reemplaza por un render del mismo
  modelo (póster AVIF/WebP con alfa), el video no se reproduce solo y las variedades se muestran como lista completa.
  En móvil el 3D corre con DPR ≤ 1.5 y el póster se muestra hasta que la escena está lista.

## Estructura
```
index.html, trabaja-con-nosotros.html   (generados desde src/*.tpl.html con `python3 src/build.py`)
assets/css/styles.css
assets/js/main.js, varieties.js         (módulos ES)
assets/js/potato-stage.min.js           (bundle de src/potato-stage.js: three.js + GLTFLoader + meshopt)
assets/js/{gsap,ScrollTrigger,SplitText,lenis}.min.js  (vendor)
assets/models/papa-escaneo.glb          (762 KB, meshopt + texturas WebP 2K)
assets/img/*.avif|webp, assets/video/campo-*.mp4, assets/fonts/*.woff2
src/3d/*.py                             (pipeline Blender: centrado, remesh+decimado, UV, bake albedo/normal/AO, export)
```
Rebuild del bundle 3D: `NODE_PATH=… npx esbuild src/potato-stage.js --bundle --minify --format=iife --outfile=assets/js/potato-stage.min.js`

## Fuentes y licencias de cada asset
| Asset | Fuente | Licencia | Tratamiento |
|---|---|---|---|
| `assets/models/papa-escaneo.glb` y `papa-escaneo-poster-*.avif/webp` | **"Potato (3D Scan)"** por **tanophotogrammetry** — https://sketchfab.com/3d-models/potato-3d-scan-c2b5ee64fbf64dd9b84ddae3521018c5 (descargado del espejo Objaverse, allenai/objaverse) | **CC BY 4.0** — atribución visible en el footer | 1,38 M triángulos → remesh voxel + decimado a 40 k, UV, bake de color (vertex colors), normal y AO a texturas 2K, GLB meshopt; póster = render del mismo modelo |
| `flor-*`, `surcos-*`, `seleccion-*`, `cosecha-*`, `camara-*`, `galpon-*`, `mano-*`, `tuberculos-*`, `brote-*` | Fotos del repo del sitio actual de ENECE (`3.jpeg`, `2.jpeg`, `4.jpeg`, `6.jpeg`, `7.jpeg`, `9.jpeg`, `8.jpeg`, `5.jpeg`, `DSC_5528.jpg`) | Material del cliente | recorte, leve etalonado (saturación −10 %), AVIF + WebP en 2 tamaños |
| `assets/video/campo-1600.mp4` (2,3 MB), `campo-960.mp4` (1,0 MB), `campo-poster.*` | `0715(1).mp4` del repo de ENECE | Material del cliente | recorte a 12,3 s, sin audio, H.264 |
| Logo (`logo-enece.svg` / símbolo inline) | `logoblanco.png` del repo de ENECE (logo vigente "Producción agrícola", commit c98ee92) | Material del cliente | vectorizado con potrace (×8) |
| Instrument Serif, Inter Tight | Google Fonts / Fontsource | SIL OFL 1.1 | subset latin woff2 |
| three.js 0.186, GSAP 3.15 (+ScrollTrigger, SplitText), Lenis 1.3 | npm | MIT / licencia estándar GSAP (gratuita) / MIT | vendor local |

No se usaron imágenes generadas por IA ni bancos de imágenes. **Ninguna imagen se asocia a una variedad:** la papa 3D
se rotula como "ilustrativa, no corresponde a una variedad en particular".

## Pendientes de contenido (marcados con ◌ y subrayado punteado)
- Detalle del proceso de **procesamiento**; **exportación**: destinos y modalidad.
- **Horario** de atención; URL directa de **Facebook**.
- Versiones **EN / PT** (el sitio actual las tiene; el prototipo es sólo ES).
- Fotos por variedad (hoy no hay material que identifique cada variedad con certeza).

## Ver local
```bash
python3 -m http.server 8000   # y abrir http://localhost:8000/
```
`?motion=0` fuerza la versión de movimiento reducido; `?3d=0` fuerza el póster en lugar de WebGL.
