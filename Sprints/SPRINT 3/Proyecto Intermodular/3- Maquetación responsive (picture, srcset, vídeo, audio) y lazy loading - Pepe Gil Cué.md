## Integración de recursos multimedia en HTML y CSS

### Imágenes adaptables a distintos tamaños de pantalla
- **`srcset` y `sizes`:** he preparado varias versiones de cada imagen (400, 800 y 1200 px). El navegador elige la que mejor encaja con el ancho de pantalla, así un móvil no descarga una imagen pensada para un monitor grande.
- **`<picture>`:** lo he usado para el banner principal, con una imagen distinta para móvil y para escritorio, y en formato WebP porque pesa menos que JPG.
- **`max-width: 100%` y `height: auto`:** hacen que las imágenes, vídeos e iframes nunca se salgan de su contenedor y se escalen solos.
- **`object-fit: cover`:** recorta la imagen para llenar su espacio sin deformarla.
- **Imágenes de fondo:** en CSS cambio la imagen del `.hero` con una `media query`, una versión ligera para móvil y otra más grande a partir de 768 px.

### Carga diferida
- **`loading="lazy"`:** en imágenes e iframes (por ejemplo un vídeo de YouTube incrustado). Solo se cargan cuando el usuario baja hasta ellos, así la página inicial carga más rápido.
- **`preload="none"` en vídeo y audio:** no se descargan hasta que el usuario pulsa reproducir. En el vídeo he añadido un `poster` para que se vea una imagen mientras tanto.
- **`decoding="async"`:** permite que el navegador procese la imagen sin bloquear el resto de la página.

### Evitar saltos en el diseño
- **`width`, `height` y `aspect-ratio`:** reservan el espacio de cada recurso antes de que cargue, para que el contenido no se mueva cuando aparece la imagen.

### Accesibilidad y buenas prácticas
- Todas las imágenes llevan un `alt` descriptivo.
- Los vídeos incluyen varios formatos (WebM y MP4) y un texto alternativo por si el navegador no los soporta.
- La primera imagen que se ve al abrir la página no lleva `loading="lazy"`, porque necesita cargarse cuanto antes.