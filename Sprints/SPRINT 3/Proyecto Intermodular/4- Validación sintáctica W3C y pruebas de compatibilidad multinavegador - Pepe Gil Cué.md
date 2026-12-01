## Validación W3C y pruebas en distintos navegadores

### 1. Validación del HTML
- **Herramienta:** W3C Markup Validation Service (https://validator.w3.org), subiendo cada archivo o pegando el código.
- **Qué se revisa:** que haya `<!DOCTYPE html>`, `lang` en `<html>`, `charset` y `viewport` en el `<head>`, etiquetas bien cerradas y anidadas, ids únicos, `alt` en todas las imágenes y atributos válidos.
- **Páginas validadas:** login, register, dashboard, productos, categorías, almacenes, movimientos y empresas.

### 2. Validación del CSS
- **Herramienta:** W3C CSS Validation Service (https://jigsaw.w3.org/css-validator), subiendo el archivo CSS final.
- **Importante:** como se trabaja con SCSS, se valida el CSS ya compilado, no el archivo `.scss`.
- **Qué se revisa:** propiedades mal escritas, valores no válidos y llaves sin cerrar.
- **Resultado:** El esperado, ningún fallo_.

### 3. Pruebas en distintos navegadores
Se prueba la aplicación en los navegadores más usados, comprobando que se vea igual y funcione igual.

| Navegador | Versión | Diseño | Imágenes y vídeo |
|---|---|---|---|---|---|
| Google Chrome | _(Versión 158.0.8127.88 )_ | _(OK)_ | _(OK)_ | 
| Microsoft Edge  | _(Versión 158.0.4370.33  )_ | _(OK)_ | _(OK)_ | 
| Safari |  | _(Versión iOs27 )_ | _(OK )_ | _(OK)_ | 

- **Qué se comprueba en cada uno:** que los estilos se apliquen igual, que el diseño se adapte al cambiar el tamaño de la ventana, que las imágenes con `srcset` y la carga diferida funcionen, que los formularios validen los campos y que los vídeos se reproduzcan.
- **Modo responsive:** se prueba con las herramientas de desarrollo del navegador (F12) simulando móvil, tableta y escritorio.
- **Compatibilidad de propiedades:** se consulta https://caniuse.com para saber si una propiedad CSS está soportada en cada navegador.

### Conclusión
Tras corregir los errores detectados, todas las páginas pasan la validación del W3C y la aplicación funciona correctamente en los navegadores probados.