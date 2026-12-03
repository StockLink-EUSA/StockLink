# Sprint 4 - 1. Estándares W3C y Arquitectura Semántica

Se han revisado las dos versiones de la web , con 8 páginas cada una:

- **Acceso:** `login.html` y `register.html`.
- **Aplicación:** `dashboard.html`, `productos.html`, `categorias.html`, `almacenes.html`, `movimientos.html` y `empresas.html`.

## 3. Herramientas utilizadas

- **Nu Html Checker (validador del W3C)**, ejecutado en local, para HTML y CSS.
- **Sass**, para compilar el SCSS.
- **Capturas en navegador**, en tamaño escritorio y móvil, para la revisión visual.

## 4. Problemas detectados

| Área | Problema |
|---|---|
| HTML | Ninguna página tenía `footer` |
| HTML | `login` y `register` no tenían `header` ni `nav` |
| HTML | El menú principal estaba dentro de un `aside` |
| Accesibilidad | En móvil, las páginas de acceso se quedaban sin `h1` visible |
| HTML | 10 avisos por enlaces desactivados con `href` y `aria-disabled` (Proyecto Intermodular) |
| HTML | `span` vacíos que descuadraban los iconos del menú (Proyecto Intermodular) |
| HTML | Clase sin estilos en `register` (`acceso__footer`) |
| CSS / SCSS | Errata `position: relativ;` en `_acceso.scss` |
| CSS / SCSS | Aviso de error en la propiedad `mask` |
| CSS / SCSS | El SCSS y el CSS compilado no coincidían |

## 5. Mejoras realizadas

### 5.1. Arquitectura semántica

| Etiqueta | Uso en StockLink |
|---|---|
| `header` | Cabecera de acceso, barra lateral de la aplicación y cabeceras de contenido y paneles |
| `nav` | Menú principal, navegación entre acceso y registro, y paginación |
| `main` | Contenido principal, uno por página |
| `footer` | Pie de página en las 8 páginas |
| `section` | Bloques temáticos: paneles, listados y formularios |
| `article` | Elementos independientes: tarjetas de estadísticas y almacenes |

Estructura de las páginas de la aplicación:

```html
<body>
  <div class="aplicacion">
    <header class="aplicacion__barra-lateral">
      <!-- Logo -->
      <nav class="navegacion" aria-label="Navegación principal">...</nav>
      <!-- Usuario -->
    </header>

    <div class="aplicacion__principal">
      <main class="aplicacion__contenido">...</main>
      <footer class="pie">...</footer>
    </div>
  </div>
</body>
```

Estructura de las páginas de acceso:

```html
<body class="pagina-acceso">
  <header class="cabecera-acceso">
    <!-- Logo -->
    <nav aria-label="Navegación de acceso">...</nav>
  </header>

  <main class="acceso">...</main>

  <footer class="pie">...</footer>
</body>
```

### 5.2. Correcciones de HTML

- Sustitución de `aside` por `header` en la barra lateral.
- Un único `h1` por página, visible también en móvil en las pantallas de acceso.
- Eliminación de los logos duplicados en `login` y `register`.
- Sustitución de los enlaces de paginación desactivados por `span`.
- Eliminación de los `span` vacíos del menú.
- Corrección de la clase `acceso__footer` por `acceso__pie`.

### 5.3. Correcciones de CSS y SCSS

- Corrección de `position: relativ` a `position: relative`.
- Eliminación de las reglas `mask` que no se aplicaban en el CSS.
- Incorporación al SCSS de los estilos de las miniaturas de producto.
- Creación de `_estructura.scss` con los estilos de la cabecera de acceso y el pie.
- Recompilación de `main.css` y `main.min.css` a partir del SCSS.
- En Diseño de interfaces, desactivación de las animaciones en el SCSS para igualarlo al CSS (se conserva `_animaciones.scss`).

## 6. Resultados

| Comprobación | Antes | Después |
|---|---|---|
| Errores de HTML | 0 | 0 |
| Avisos de HTML (Proyecto Intermodular) | 10 | 0 |
| Errores de CSS | Detectados | 0 |
| Páginas con `footer` | 0 de 8 | 8 de 8 |
| Páginas con `header` | 6 de 8 | 8 de 8 |
| Páginas con `nav` | 6 de 8 | 8 de 8 |
| Páginas con `main` | 8 de 8 | 8 de 8 |

Las cifras de páginas se refieren a cada una de las dos versiones.

## 7. Mejoras pendientes

- Sustituir los enlaces `href="#"` por destinos reales.
- Valorar el uso de `<progress>` en los medidores de almacén.
- Ajustar el pequeño desplazamiento vertical de las páginas de acceso en pantallas de 800 px de alto.

## 8. Conclusión

Las páginas de StockLink quedan organizadas con una estructura semántica común basada en `header`, `nav`, `main` y `footer`, y superan la validación sin errores ni avisos. Esto mejora la accesibilidad, la legibilidad del código y su mantenimiento.

## 9. IMAGENES de validaciones
<img width="778" height="437" alt="image" src="https://github.com/user-attachments/assets/a6807996-6745-4612-905d-851d3f7d7117" />

<img width="1402" height="542" alt="image" src="https://github.com/user-attachments/assets/c8acf46d-0e2c-4901-82dd-6455a912d1d5" />
