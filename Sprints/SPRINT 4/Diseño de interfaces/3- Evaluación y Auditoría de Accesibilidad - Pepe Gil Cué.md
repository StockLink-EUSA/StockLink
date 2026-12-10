## 3. Evaluación y auditoría de accesibilidad

### ¿En qué consiste?
Auditar es comprobar, con pruebas, si cualquier persona puede usar la web, incluidas las que no ven la pantalla, ven con dificultad o no pueden usar el ratón. La referencia son las pautas **WCAG** del W3C y nuestro objetivo es el **nivel AA**.

WCAG se basa en cuatro principios:
- **Perceptible:** la información se puede percibir (texto alternativo, buen contraste).
- **Operable:** todo se puede manejar, también con teclado.
- **Comprensible:** el contenido y los formularios se entienden.
- **Robusto y adaptable:** funciona con distintos navegadores y lectores de pantalla.

### Herramientas automáticas
| Herramienta | Qué hace |
|---|---|
| **WAVE** | Marca los errores y avisos sobre la propia página |
| **axe DevTools** | Lista los fallos por gravedad y explica cómo arreglarlos |
| **Lighthouse** | Da una puntuación de 0 a 100 sobre la calidad de la web |

Las herramientas automáticas **solo detectan una parte de los problemas**. Por ejemplo, saben si una imagen tiene `alt`, pero no si ese texto la describe bien. Por eso hacen falta las pruebas manuales.

### Pruebas manuales con teclado
| Tecla | Qué se comprueba |
|---|---|
| `Tab` / `Shift+Tab` | Se llega a todos los controles, en un orden lógico |
| `Enter` / `Espacio` | Se activan enlaces y botones |
| `Esc` | Se cierran menús y ventanas |

Además, el foco debe verse siempre, no debe quedarse atrapado y debe existir un enlace para saltar al contenido.

### Pruebas con lector de pantalla
Usamos **NVDA** (gratuito, para Windows). Comprobamos que lee el título de la página, que se puede saltar entre encabezados (`H`) y zonas (`D`), y que cada campo de formulario anuncia su etiqueta.

### Criterios para darlo por bueno
- Lighthouse Accesibilidad de **90 o más** en las vistas principales.
- **0 errores críticos** en WAVE y axe DevTools.
- Contraste mínimo de **4,5:1** en texto normal y **3:1** en texto grande y componentes.
- Navegación completa por teclado y prueba con lector documentada.
- Pruebas en al menos **dos navegadores**.

### Resultados
| Vista | Lighthouse antes / después | WAVE antes / después | axe antes / después |
|---|---|---|---|

| | | | | |