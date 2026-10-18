# ENECE S.A. — Propuesta de rediseño (PROTOTIPO)

> **No es producción.** Esta carpeta vive solo en la rama `propuesta-rediseno-3d`.
> GitHub Pages publica desde `main` (raíz), así que nada de esto llega a enece-sa.com
> mientras no se haga merge. Todas las páginas llevan `noindex,nofollow` y el
> `robots.txt` de la carpeta bloquea todo.

## Qué es
- `index.html`: home rediseñada (hero fotográfico con profundidad, qué hacemos, empresa, banda de compromiso,
  variedades interactivas, Instagram, ubicación + contacto, trabajá con nosotros).
- `trabaja-con-nosotros.html`: postulación (mismos campos que el sitio actual).
- **Formularios DEMO:** no tienen `action` ni hacen `fetch`; el submit valida y muestra
  "Demo: en este prototipo el formulario no envía datos". (El sitio real usa
  `form.umanoai.com.ar/enece` y `/enece-trabaja`; reconectar recién al pasar a producción.)
- Sin build y sin librerías: el hero es HTML + CSS 3D + ~40 líneas de JS.

## Hero fotográfico con profundidad (v2)
Reemplaza a la papa 3D procedural de la v1 (descartada: "media fea").
- **Fondo:** foto real de surcos con tractor (`2.jpg` del repo) etalonada oscura con
  cielo violeta, partida en dos capas (lejos / cerca, con borde difuminado) que se
  desplazan a distinta velocidad con el mouse y el scroll, más un Ken Burns lento.
- **Papas:** 3 papas reales recortadas de la foto `5.jpeg` del repo (cajón de papas),
  sin fondo, con sombra, luz cálida/violeta, flotación suave y tilt 3D
  (`perspective` + `translateZ` por capa). La de atrás va desenfocada (profundidad de campo).
- Se pausa fuera de pantalla / pestaña oculta. Solo se anima en desktop con puntero fino
  y sin `prefers-reduced-motion`; en mobile y reduced-motion queda la misma composición
  estática (es su propio fallback; no hay WebGL).
- **Sin rotación por variedad:** no hay fotos por variedad, así que el hero no asocia
  ninguna papa a Atlantic/Spunta/etc. Las variedades siguen en su sección, como texto.
- Debug: `?motion=1` fuerza la animación, `?motion=0` la apaga.

## Fuentes y licencias de imágenes
Todas las fotos son **del propio repo/sitio de ENECE** (material del cliente). No se usaron
bancos de imágenes ni imágenes generadas por IA.

| Archivo | Origen (repo `enece-sa.com`) | Tratamiento |
|---|---|---|
| `campo-surcos-*.webp`, `campo-surcos-cerca-*.webp` | `2.jpg` (surcos + tractor) | etalonado oscuro, cielo violeta, capa "cerca" con alfa |
| resto de `assets/img/*.webp` | fotos del sitio actual (surcos, procesamiento, cámaras, etc.) | redimensionado a WebP |
| `assets/video/dron-floracion-720.mp4` | `dron-floracion.mp4` | recodificado 720p |


## v4 — hero con papa 3D fotoescaneada sobre el campo
- Fondo: foto real de surcos con tractor (`2.jpg` del repo ENECE) en dos capas (lejos/cerca) con parallax de mouse/scroll y zoom lento (AVIF + WebP).
- Papa: modelo **"Potato (3D Scan)"** de **tanophotogrammetry** (https://sketchfab.com/3d-models/potato-3d-scan-c2b5ee64fbf64dd9b84ddae3521018c5), licencia **CC BY 4.0** (atribución en el footer), descargado del espejo Objaverse; optimizado en Blender (remesh + decimado a 40 k tris, bake de color/normal/AO, GLB meshopt 762 KB; scripts en `src/3d/`). Render en Three.js (`src/potato-stage.js` → `assets/js/potato-stage.min.js` con esbuild) con preset de luz "campo": key cálida de atardecer, contraluz violeta del cielo, sombra de contacto separada del tubérculo (flotando) y luz de rebote en los surcos.
- Mobile / reduced-motion / sin WebGL: `papa-campo-*.avif|webp` = render estático del mismo modelo con la misma luz, sobre la misma foto.
- Debajo del hero: diseño v1/v2 sin cambios visuales; mejoras invisibles: logo vectorial "Producción agrícola" (vectorizado de `logoblanco.png`), estilo del input de CV, crédito CC BY.

## Ver local
```bash
cd propuesta-rediseno-3d && python3 -m http.server 8000
```

## Pendientes de contenido (marcados en amarillo punteado en la página)
- Detalle del proceso de **procesamiento** (lavado/selección/embolsado…).
- **Exportación**: destinos y modalidad.
- **Horario** de atención.
- URL directa de la **página de Facebook** (hoy el sitio enlaza a una búsqueda).
- Instagram: mantener widget RSS.app o grilla curada.
- Versiones **EN / PT** del prototipo (los botones están, deshabilitados).
- Fotos: se usaron las del repo actual; idealmente sumar fotos propias de cámaras/planta en alta.
