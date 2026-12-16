## 4. Visibilidad y posicionamiento en buscadores (SEO técnico)

### ¿Qué es el SEO técnico?
SEO son las siglas de *Search Engine Optimization*, u optimización para buscadores. El SEO técnico no trata de escribir más contenido, sino de preparar el código para que un buscador pueda **encontrar** las páginas y **entenderlas**.

Un buscador trabaja en tres fases:
1. **Rastreo:** un robot recorre la web siguiendo enlaces.
2. **Indexación:** analiza cada página y la guarda en su índice.
3. **Posicionamiento:** ordena los resultados según la búsqueda del usuario.

Nuestro trabajo consiste en facilitar las dos primeras fases, lo que ayuda a la tercera.

### Título de la página (`<title>`)
Es el texto de la pestaña del navegador y, normalmente, el enlace azul del resultado en Google. Cada vista debe tener uno distinto que diga qué contiene, por ejemplo `StockLink · Productos`. Si todas tuvieran el mismo, ni el usuario ni el buscador podrían distinguirlas.

### Meta descripción
Es un resumen corto de la página que suele aparecer debajo del título en los resultados. No sube la posición por sí sola, pero una buena descripción anima a hacer clic. Google puede sustituirla por otro texto de la página.

```html
<meta name="description" content="Alta, consulta y gestión de productos y su stock.">
```

### Jerarquía de encabezados
Los encabezados (`<h1>` a `<h6>`) funcionan como el índice de un libro. El `<h1>` es el tema de la página y debe ser único; los `<h2>` son sus apartados y los `<h3>` los subapartados. Se eligen por significado, no por tamaño de letra, porque el tamaño se cambia con CSS.

También mejora la accesibilidad: quien usa un lector de pantalla puede saltar de un encabezado a otro. En StockLink, los títulos del menú son `<h2>` y aparecen antes del `<h1>`, así que conviene cambiarlos a `<p>`.

### Open Graph
Son metadatos que controlan la tarjeta que se ve al compartir un enlace en WhatsApp, LinkedIn o Facebook. No mejoran directamente la posición en Google, pero hacen el enlace más reconocible.

```html
<meta property="og:title" content="StockLink · Productos">
<meta property="og:description" content="Alta, consulta y gestión de productos y su stock.">
<meta property="og:type" content="website">
<meta property="og:url" content="https://TU-DOMINIO/productos.html">
<meta property="og:image" content="https://TU-DOMINIO/assets/og-stocklink.png">
```

### URLs amigables
Son direcciones cortas que se entienden al leerlas. `/productos.html` dice lo que hay; `/pagina?id=37` no.

### robots.txt
Es un archivo de texto en la raíz del sitio que indica a los robots qué pueden rastrear y dónde está el sitemap.

```txt
User-agent: *
Allow: /

Sitemap: https://TU-DOMINIO/sitemap.xml
```

`User-agent: *` significa "para todos los robots" y `Allow: /`, "pueden rastrear todo el sitio". **No es una medida de seguridad:** no impide que alguien entre en una página.

### sitemap.xml
Es el mapa del sitio: una lista de las URLs que queremos que el buscador conozca. Ayuda a descubrirlas, pero no garantiza que se indexen.

```xml
<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url><loc>https://TU-DOMINIO/login.html</loc></url>
  <url><loc>https://TU-DOMINIO/productos.html</loc></url>
  <!-- una entrada por cada vista -->
</urlset>
```

### Cómo se comprueba
Se pasa la auditoría SEO de **Google Lighthouse** antes y después de los cambios, y se revisa que la web se vea bien en al menos dos navegadores y en varias resoluciones.