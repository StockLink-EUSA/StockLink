# StockLink · Node + Express + EJS

Gestión de stock multiempresa. Proyecto intermodular de 2º de DAW.

## Puesta en marcha

Necesitas Node 22.9 o superior.

```bash
npm install
npm run dev        # http://localhost:3000 (se reinicia al guardar)
```

Usuarios de demostración (contraseña `stocklink123`): `admin@stocklink.es`, `gerente@stocklink.es`,
`encargado@stocklink.es` y `empleado@stocklink.es`.

| Comando | Qué hace |
| --- | --- |
| `npm start` | Arranca la aplicación |
| `npm run dev` | Arranca y reinicia al detectar cambios |
| `npm run css` | Compila `scss/` a `public/css/` |
| `npm run css:watch` | Compila los estilos al guardar |
| `npm test` | Pruebas automáticas |
| `npm run datos:reiniciar` | Restaura los datos de ejemplo (con el servidor parado) |

Para configurar puerto o secreto de sesión, copia `.env.example` como `.env`.

Con Docker: crea `.env` con `SESSION_SECRET=...` y ejecuta `docker compose up --build`.
La cookie segura está desactivada por defecto; actívala (`COOKIE_SEGURA=true`) detrás de HTTPS.

## Estructura

```text
server.js              Arranque del servidor
src/
  app.js               Configuración de Express
  config/              Variables de entorno
  routes/              Qué URL llama a qué controlador
  controllers/         Lógica de cada sección
  models/              Acceso a datos y cálculo de stock
  middlewares/         Sesión, CSRF, contexto común y errores
  data/                Persistencia en JSON y datos de ejemplo
  utils/               Validación y formato
views/
  partials/            Trozos reutilizables (cabecera, menú, campos...)
  pages/               Una carpeta por sección
public/                CSS, JavaScript del navegador, imágenes y vídeo
scss/                  Fuentes de los estilos
test/                  Pruebas
```

## Cómo viaja una petición (patrón MVC)

`GET /productos` → `routes/` → middlewares (¿hay sesión?) → `controllers/crearControlador.js`
+ `controllers/productos.js` → `models/` → `views/pages/productos/index.ejs`

Las cinco secciones comparten un controlador genérico. Cada archivo de `controllers/`
solo define lo propio: qué se lista, cómo se valida y cuándo se puede borrar.

## Rutas

| Método y ruta | Acción |
| --- | --- |
| `GET/POST /login`, `GET/POST /registro`, `POST /logout` | Acceso |
| `GET/POST /recuperar`, `GET/POST /restablecer/CODIGO` | Recuperar la contraseña |
| `GET /panel` | Panel de control |
| `GET /productos/ID/imagen` | Imagen subida de un producto |
| `GET/POST /perfil` | Datos y contraseña propios |
| `GET/POST /configuracion` | Configuración general (administrador) |
| `POST /empresa-activa` | Cambiar de empresa |
| `GET /{seccion}` | Listado (`?q=`, filtros, `?pagina=`, `?editar=ID`) |
| `POST /{seccion}` | Crear |
| `POST /{seccion}/ID` | Modificar |
| `POST /{seccion}/ID/eliminar` | Eliminar |

`{seccion}`: `usuarios` (sin eliminar: se desactivan), `empresas`, `almacenes`, `categorias`, `productos`, `movimientos`.

## Reglas de negocio

- El stock no se guarda: se calcula con las existencias iniciales y los movimientos.
- No se permite stock negativo ni superar la capacidad de un almacén.
- Estado **crítico**: sin stock o menos de la mitad del mínimo. **Bajo**: en el mínimo o por debajo.
- No se puede borrar un registro que otros estén usando.
- Una empresa inactiva no admite crear, editar ni borrar movimientos.
- Cada usuario solo ve los datos de sus empresas. Cada empresa tiene sus categorías.

## Roles y permisos

| Rol | Puede |
| --- | --- |
| Administrador | Usuarios, empresas y configuración. No accede al inventario |
| Gerente | Todo en sus empresas, incluido su equipo |
| Encargado | Productos y categorías; movimientos de sus almacenes |
| Empleado | Consultar stock y registrar entradas y salidas en sus almacenes |

La matriz completa está en `src/utils/permisos.js` y se comprueba en el servidor.

## Seguridad

Contraseñas cifradas con bcrypt, sesiones con cookie `httpOnly`, token CSRF en todos los
formularios, validación en el servidor y salida escapada en EJS.

## Limitaciones y siguientes pasos

- Datos en un archivo JSON (`data/db.json`). Siguiente paso: base de datos real.
- Sesiones en memoria: se pierden al reiniciar.
- No hay límite de intentos de acceso.
- Los usuarios de demostración se crean también en producción: cambia sus contraseñas.
- Las imágenes subidas no se redimensionan ni se convierten.
- Para enviar correos reales hay que configurar `SMTP_URL` y `APP_URL`.
