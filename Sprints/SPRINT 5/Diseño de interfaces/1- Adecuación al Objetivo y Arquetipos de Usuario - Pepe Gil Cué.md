## 1. Adecuación al objetivo y arquetipos de usuario

### ¿En qué consiste?
Es comprobar que la interfaz sirve para **lo que la aplicación promete** y para **las personas que la van a usar**. El objetivo de StockLink es controlar el stock de forma sencilla y consultar varios locales desde un mismo sitio.

Un **arquetipo de usuario** (*User Persona*) es un usuario ficticio que representa a un grupo real: qué sabe hacer, dónde usa la aplicación y qué necesita. Sirve para decidir pensando en él y no en nuestros gustos.

### Nuestros arquetipos
| Perfil | Nivel digital | Cómo la usa | Qué necesita |
|---|---|---|---|
| **Gerente** | Medio | Móvil y portátil, consultas rápidas | Ver el stock de todos los locales y las alertas |
| **Encargado de local** | Medio-bajo | Tablet u ordenador, a diario | Consultar y actualizar el inventario, preparar reposiciones |
| **Personal operativo** | Básico | Móvil o tablet, de pie y con prisa | Registrar entradas y salidas rápido y sin errores |

### Qué se busca eliminar
- **Fricción:** pasos de más o cosas que frenan una tarea.
- **Sobrecarga cognitiva:** demasiada información a la vez, que obliga a pensar de más.
- **Barreras:** algo que impide terminar la tarea.

### Tareas clave a revisar
| Perfil | Tarea | Qué se comprueba |
|---|---|---|
| Gerente | Ver qué productos están bajo mínimos | Las alertas se ven nada más entrar |
| Encargado | Buscar un producto y actualizarlo | Se encuentra y se edita en pocos pasos |
| Operativo | Registrar una salida desde el móvil | El formulario se alcanza rápido y los botones son cómodos de pulsar |

### Problemas detectados y mejoras
| Problema | A quién afecta | Mejora propuesta | Estado |
|---|---|---|---|
| Hay enlaces con `href="#"` que no llevan a ninguna página | Todos | Enlazarlos a su vista o quitarlos | Pendiente |
| En movimientos, el formulario va después del listado (comprobar en móvil) | Operativo | Añadir arriba un botón "Nuevo movimiento" | Pendiente |