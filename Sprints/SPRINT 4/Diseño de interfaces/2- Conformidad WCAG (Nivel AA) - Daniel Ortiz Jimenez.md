# Sprint 4 - 2. Conformidad WCAG (Nivel AA)

**Responsable:** Daniel Ortiz Jiménez · **Issue:** #140 · **Historias de usuario:** US-4.2 (contraste y percepción) y US-4.3 (operabilidad por teclado)
**Fecha de medición:** 09/12/2026 · **Base de partida:** web del Sprint 4 de `Diseño de interfaces` (con los cambios semánticos de Dani)

## 1. Alcance

Se han revisado las 8 páginas de la web, en tema oscuro y en tema claro:

- **Acceso:** `login.html` y `register.html`.
- **Aplicación:** `dashboard.html`, `productos.html`, `categorias.html`, `almacenes.html`, `movimientos.html` y `empresas.html`.

## 2. Herramientas y método

| Comprobación | Criterio WCAG 2.2 | Cómo se midió |
|---|---|---|
| Contraste de texto (≥ 4,5:1 normal, ≥ 3:1 texto grande) | 1.4.3 | Script propio con Chrome: calcula el ratio de cada texto visible contra su fondo efectivo, en tema oscuro y claro |
| Zoom al 200 % sin pérdida de contenido | 1.4.4 | Ventana de 640 px (equivale a 1280 px con zoom 200 %); se comprueba que no hay desbordamiento horizontal |
| Reflow a 320 px (equivale a zoom 400 %) | 1.4.10 | Ventana de 320 px, mismo método |
| Saltar bloques repetidos | 2.4.1 | Primer Tab + Enter: el foco debe llegar al `<main>` |
| Foco visible | 2.4.7 | Revisión de los estilos `:focus-visible` y captura con el foco en el enlace de salto |

El cálculo de contraste usa la fórmula de luminancia relativa de WCAG y se hizo sobre el mismo código antes y después de los cambios.

## 3. Problemas detectados

| Área | Problema |
|---|---|
| Contraste (tema claro) | Entre 4 y 27 textos por página por debajo de 4,5:1 (texto secundario, azul primario, verde y ámbar sobre fondo blanco) |
| Contraste (tema oscuro) | El texto «tenue» (`--sl-text-faint`, `#5b6677`) daba entre 3,0:1 y 3,3:1 sobre los fondos oscuros; se usa en etiquetas, ayudas, títulos de menú y referencias de tabla |
| Teclado | No existía ningún enlace para saltar el menú; había que pasar por todas las paradas de Tab antes de llegar al contenido |
| Reflow | En `dashboard.html` el contenido desbordaba 8 px a 320 px (328 px de ancho) |
| Foco en formularios | Los campos de texto quitaban el contorno nativo del foco (`outline: none`) y dependían solo del borde y la sombra |
| Tema | El botón «Tema» (claro/oscuro) solo funcionaba en `login`, `register` y `almacenes`: las otras 5 páginas no cargaban `tema.js` |
| Multimedia | La versión de `Diseño de interfaces` no tenía el `<track>` de subtítulos del vídeo de acceso ni el sonido del login (trabajo del Sprint 3) |

## 4. Correcciones aplicadas

1. **Contraste, tema claro** (`light.scss`): `--sl-text-muted` `#556275`, `--sl-text-faint` `#5f6c80`, `--sl-primary` `#1766c6` (hover `#0f52a3`), `--sl-success` `#0f7a43`, `--sl-warning` `#935700`, `--sl-danger` `#c42b2b`. Todos ≥ 5:1 sobre el panel blanco; el texto blanco sobre el botón primario da 5,6:1.
2. **Contraste, tema oscuro** (`_base.scss`): `--sl-text-faint` pasa de `#5b6677` a `#7a8699` (entre 4,7:1 y 5,2:1 según el fondo).
3. **Zoom y reflow** (`_aplicacion.scss`, `_tarjetas.scss`): rejilla principal con `minmax(0, 1fr)` y `min-width: 0` en los paneles, de modo que las tablas anchas hacen scroll dentro de su contenedor en lugar de ensanchar la página.
4. **Salto de bloques** (`_utilidades.scss` y las 8 páginas): enlace «Saltar al contenido principal» al inicio del `<body>`, visible solo con el foco, y `<main id="contenido" tabindex="-1">` como destino.
5. **Foco en formularios** (`_formularios.scss`): se elimina `outline: none` y se añade `:focus-visible` con contorno de 2 px.
6. **Cambio de tema:** se carga `js/tema.js` en las 5 páginas donde faltaba.
7. **Multimedia recuperada:** se restauran `js/sonido-login.js`, el `<track kind="captions">` y `assets/media/fondo-acceso.es.vtt`.

## 5. Resultados antes / después

| Página | Textos bajo el mínimo de contraste (oscuro / claro) | Ancho a 640 px | Ancho a 320 px | Saltar bloques (Tab + Enter → `<main>`) |
|---|---|---|---|---|
| login | 1 / 4 → **0 / 0** | 640 → 640 | 320 → 320 | No → **Sí** |
| register | 1 / 4 → **0 / 0** | 640 → 640 | 320 → 320 | No → **Sí** |
| dashboard | 11 / 16 → **0 / 0** | 640 → 640 | 328 → **320** | No → **Sí** |
| productos | 14 / 27 → **0 / 0**\* | 640 → 640 | 320 → 320 | No → **Sí** |
| movimientos | 11 / 19 → **0 / 0**\* | 640 → 640 | 320 → 320 | No → **Sí** |
| almacenes | 9 / 18 → **0 / 0**\* | 640 → 640 | 320 → 320 | No → **Sí** |
| categorias | 10 / 15 → **0 / 0**\* | 640 → 640 | 320 → 320 | No → **Sí** |
| empresas | 9 / 19 → **0 / 0**\* | 640 → 640 | 320 → 320 | No → **Sí** |

\* En estas páginas el script sigue marcando 2 elementos por página: los enlaces «Anterior» y «Siguiente» de la paginación cuando están desactivados (`paginacion__enlace--desactivado`, 2,2–2,4:1). WCAG 1.4.3 exceptúa los componentes de interfaz inactivos, por lo que no se cuentan como fallo.

## 6. Limitaciones

- El cálculo de contraste cubre el texto visible fuera del vídeo y de fondos con imagen o degradado; no incluye estados `:hover`, placeholders ni componentes no textuales (1.4.11). Se completará con axe DevTools y WAVE.
- No se ha hecho todavía la prueba manual con lector de pantalla (NVDA / VoiceOver) ni la comprobación en un segundo navegador, que pide el SOW. Quedan para el apartado 3 (Evaluación y auditoría) junto con las capturas de WAVE, axe y Lighthouse.
- Las mediciones se hicieron con Chrome. Los archivos CSS compilados se actualizaron junto al SCSS; conviene volver a compilar con Sass para confirmar que coinciden.
- El texto del `<track>` solo describe el contenido del vídeo decorativo de fondo; el vídeo no lleva audio.
- Esta corrección se ha aplicado a la web estática. Las vistas EJS de `StockLink_Express` todavía no la incluyen.
