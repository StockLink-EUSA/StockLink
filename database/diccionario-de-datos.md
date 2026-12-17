# Diccionario de datos de StockLink

Generado a partir de `database/schema.sql` (MySQL 8.4, InnoDB, utf8mb4). Si cambia el esquema, se regenera y siempre coincide con él.

Las reglas que se calculan en la aplicación (no en la base de datos): el stock (existencias iniciales + movimientos), la capacidad de los almacenes y que el stock no sea negativo.

## usuarios

| Columna | Tipo | ¿Obligatorio? | Por defecto | Clave | Descripción |
|---|---|---|---|---|---|
| `id` | `INT UNSIGNED` | Sí | autonumérico | PK |  |
| `nombre` | `VARCHAR(80)` | Sí |  |  |  |
| `email` | `VARCHAR(200)` | Sí |  | único (uq_usuarios_email) |  |
| `hash` | `VARCHAR(100)` | Sí |  |  | bcrypt |
| `rol` | `ENUM('administrador','gerente','encargado','empleado')` | Sí |  |  |  |
| `estado` | `ENUM('activo','inactivo')` | Sí | 'activo' |  |  |
| `gerente_id` | `INT UNSIGNED` | No |  | FK → usuarios.id | solo encargados y empleados |
| `recuperacion_resumen` | `CHAR(64)` | No |  |  | SHA-256 del enlace de recuperación |
| `recuperacion_caduca` | `BIGINT UNSIGNED` | No |  |  | milisegundos (Date.now()) |
| `creado_en` | `TIMESTAMP` | Sí | CURRENT_TIMESTAMP |  |  |

## empresas

| Columna | Tipo | ¿Obligatorio? | Por defecto | Clave | Descripción |
|---|---|---|---|---|---|
| `id` | `INT UNSIGNED` | Sí | autonumérico | PK |  |
| `razon_social` | `VARCHAR(200)` | Sí |  |  |  |
| `cif` | `VARCHAR(15)` | Sí |  | único (uq_empresas_cif) |  |
| `email` | `VARCHAR(200)` | Sí |  |  |  |
| `telefono` | `VARCHAR(20)` | Sí | vacío |  |  |
| `direccion` | `VARCHAR(200)` | Sí | vacío |  |  |
| `estado` | `ENUM('activa','inactiva')` | Sí | 'activa' |  |  |
| `usuario_id` | `INT UNSIGNED` | Sí |  | FK → usuarios.id | gerente propietario |

## categorias

| Columna | Tipo | ¿Obligatorio? | Por defecto | Clave | Descripción |
|---|---|---|---|---|---|
| `id` | `INT UNSIGNED` | Sí | autonumérico | PK |  |
| `nombre` | `VARCHAR(60)` | Sí |  |  |  |
| `slug` | `VARCHAR(60)` | Sí |  | único (uq_categorias_empresa_slug) |  |
| `descripcion` | `VARCHAR(300)` | Sí | vacío |  |  |
| `empresa_id` | `INT UNSIGNED` | Sí |  | FK → empresas.id, único (uq_categorias_empresa_slug) | cada empresa tiene las suyas |

## almacenes

| Columna | Tipo | ¿Obligatorio? | Por defecto | Clave | Descripción |
|---|---|---|---|---|---|
| `id` | `INT UNSIGNED` | Sí | autonumérico | PK |  |
| `nombre` | `VARCHAR(80)` | Sí |  |  |  |
| `empresa_id` | `INT UNSIGNED` | Sí |  |  |  |
| `direccion` | `VARCHAR(200)` | Sí | vacío |  |  |
| `ciudad` | `VARCHAR(80)` | Sí |  |  |  |
| `capacidad` | `INT UNSIGNED` | Sí |  |  |  |
| `categoria_id` | `INT UNSIGNED` | No |  | FK → categorias.id |  |

## productos

| Columna | Tipo | ¿Obligatorio? | Por defecto | Clave | Descripción |
|---|---|---|---|---|---|
| `id` | `INT UNSIGNED` | Sí | autonumérico | PK |  |
| `nombre` | `VARCHAR(80)` | Sí |  |  |  |
| `referencia` | `VARCHAR(20)` | Sí |  | único (uq_productos_empresa_referencia) |  |
| `categoria_id` | `INT UNSIGNED` | Sí |  | FK → categorias.id |  |
| `empresa_id` | `INT UNSIGNED` | Sí |  | único (uq_productos_empresa_referencia) |  |
| `precio_coste` | `DECIMAL(10,2)` | Sí |  |  |  |
| `precio_venta` | `DECIMAL(10,2)` | No |  |  |  |
| `stock_minimo` | `INT UNSIGNED` | Sí |  |  |  |
| `descripcion` | `VARCHAR(500)` | Sí | vacío |  |  |
| `imagen` | `VARCHAR(100)` | Sí | vacío |  | imagen de ejemplo (public/img/productos) |
| `imagen_alt` | `VARCHAR(200)` | Sí | vacío |  |  |
| `archivo_imagen` | `VARCHAR(60)` | Sí | vacío |  | imagen subida (data/imagenes) |

## usuario_almacenes

| Columna | Tipo | ¿Obligatorio? | Por defecto | Clave | Descripción |
|---|---|---|---|---|---|
| `usuario_id` | `INT UNSIGNED` | Sí |  | PK compuesta, FK → usuarios.id |  |
| `almacen_id` | `INT UNSIGNED` | Sí |  | PK compuesta, FK → almacenes.id |  |

## existencias_iniciales

| Columna | Tipo | ¿Obligatorio? | Por defecto | Clave | Descripción |
|---|---|---|---|---|---|
| `id` | `INT UNSIGNED` | Sí | autonumérico | PK |  |
| `producto_id` | `INT UNSIGNED` | Sí |  | FK → productos.id, único (uq_existencias_producto_almacen) |  |
| `almacen_id` | `INT UNSIGNED` | Sí |  | único (uq_existencias_producto_almacen) |  |
| `cantidad` | `INT UNSIGNED` | Sí |  |  |  |

## movimientos

| Columna | Tipo | ¿Obligatorio? | Por defecto | Clave | Descripción |
|---|---|---|---|---|---|
| `id` | `INT UNSIGNED` | Sí | autonumérico | PK |  |
| `tipo` | `ENUM('entrada','salida','traspaso')` | Sí |  |  |  |
| `fecha` | `DATE` | Sí |  |  |  |
| `producto_id` | `INT UNSIGNED` | Sí |  | FK → productos.id |  |
| `almacen_id` | `INT UNSIGNED` | Sí |  |  | origen (o único almacén) |
| `destino_id` | `INT UNSIGNED` | No |  |  | solo en traspasos |
| `cantidad` | `INT UNSIGNED` | Sí |  |  |  |
| `documento` | `VARCHAR(40)` | Sí | vacío |  |  |
| `motivo` | `VARCHAR(300)` | Sí | vacío |  |  |
| `usuario` | `VARCHAR(80)` | Sí | vacío |  | nombre en el momento del registro |
| `usuario_id` | `INT UNSIGNED` | No |  |  |  |

## configuracion

| Columna | Tipo | ¿Obligatorio? | Por defecto | Clave | Descripción |
|---|---|---|---|---|---|
| `clave` | `VARCHAR(50)` | Sí |  | PK |  |
| `valor` | `VARCHAR(255)` | Sí |  |  |  |
