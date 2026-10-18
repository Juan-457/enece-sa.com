# ENECE S.A. — Propuesta de rediseño con hero 3D (PROTOTIPO)

> **No es producción.** Esta carpeta vive solo en la rama `propuesta-rediseno-3d`.
> GitHub Pages publica desde `main` (raíz), así que nada de esto llega a enece-sa.com
> mientras no se haga merge. Todas las páginas llevan `noindex,nofollow` y el
> `robots.txt` de la carpeta bloquea todo.

## Qué es
- `index.html`: home rediseñada (hero 3D, qué hacemos, empresa, banda de compromiso,
  variedades interactivas, Instagram, ubicación + contacto, trabajá con nosotros).
- `trabaja-con-nosotros.html`: postulación (mismos campos que el sitio actual).
- **Formularios DEMO:** no tienen `action` ni hacen `fetch`; el submit valida y muestra
  "Demo: en este prototipo el formulario no envía datos". (El sitio real usa
  `form.umanoai.com.ar/enece` y `/enece-trabaja`; reconectar recién al pasar a producción.)
- Sin build. Three.js r170 vendorizado en `assets/vendor/three.module.min.js` (MIT),
  cargado con `import()` dinámico **solo** en desktop (≥768px), sin `prefers-reduced-motion`,
  sin Save-Data y con WebGL. En el resto se ve `assets/img/hero-fallback-*.webp`
  (render estático de la misma escena).

## Animación del hero (`assets/js/hero3d.js`)
Un tubérculo de papa (esfera deformada con ruido, "ojos" y lenticelas) que cada ~5,7 s
cambia de forma y color de piel según las 5 variedades del catálogo (Atlantic redondeado,
Innovator oblongo, Taurus grande redondeado, Spunta y Sagitta oval alargadas), flotando
sobre un campo de surcos hecho de ~18k partículas que avanza como un vuelo de dron.
Parallax suave con el mouse. Se pausa fuera de pantalla y con la pestaña oculta;
DPR limitado a 1,75; `powerPreference: low-power`.

Parámetros de debug: `?3d=1` fuerza 3D (también en mobile), `?3d=0` lo apaga,
`?capture=1` deja un cuadro fijo (usado para generar el fallback y el video).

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
