-- StockLink · esquema MySQL 8.4
-- Se ejecuta una sola vez, al crear el volumen de datos (docker-entrypoint-initdb.d).
-- Longitudes y campos obligatorios copiados de las validaciones de StockLink_Express.
-- Reglas que NO van aquí porque se calculan en la aplicación: el stock (existencias
-- iniciales + movimientos), la capacidad de los almacenes y el stock negativo.

SET NAMES utf8mb4;

CREATE TABLE usuarios (
  id                   INT UNSIGNED NOT NULL AUTO_INCREMENT,
  nombre               VARCHAR(80)  NOT NULL,
  email                VARCHAR(200) NOT NULL,
  hash                 VARCHAR(100) NOT NULL,          -- bcrypt
  rol                  ENUM('administrador','gerente','encargado','empleado') NOT NULL,
  estado               ENUM('activo','inactivo') NOT NULL DEFAULT 'activo',
  gerente_id           INT UNSIGNED NULL,              -- solo encargados y empleados
  recuperacion_resumen CHAR(64)     NULL,              -- SHA-256 del enlace de recuperación
  recuperacion_caduca  BIGINT UNSIGNED NULL,           -- milisegundos (Date.now())
  creado_en            TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_usuarios_email (email),
  KEY ix_usuarios_gerente (gerente_id),
  CONSTRAINT fk_usuarios_gerente FOREIGN KEY (gerente_id) REFERENCES usuarios (id) ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE empresas (
  id           INT UNSIGNED NOT NULL AUTO_INCREMENT,
  razon_social VARCHAR(200) NOT NULL,
  cif          VARCHAR(15)  NOT NULL,
  email        VARCHAR(200) NOT NULL,
  telefono     VARCHAR(20)  NOT NULL DEFAULT '',
  direccion    VARCHAR(200) NOT NULL DEFAULT '',
  estado       ENUM('activa','inactiva') NOT NULL DEFAULT 'activa',
  usuario_id   INT UNSIGNED NOT NULL,                  -- gerente propietario
  PRIMARY KEY (id),
  UNIQUE KEY uq_empresas_cif (cif),
  KEY ix_empresas_usuario (usuario_id),
  CONSTRAINT fk_empresas_usuario FOREIGN KEY (usuario_id) REFERENCES usuarios (id) ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE categorias (
  id          INT UNSIGNED NOT NULL AUTO_INCREMENT,
  nombre      VARCHAR(60)  NOT NULL,
  slug        VARCHAR(60)  NOT NULL,
  descripcion VARCHAR(300) NOT NULL DEFAULT '',
  empresa_id  INT UNSIGNED NOT NULL,                   -- cada empresa tiene las suyas
  PRIMARY KEY (id),
  UNIQUE KEY uq_categorias_empresa_slug (empresa_id, slug),
  CONSTRAINT fk_categorias_empresa FOREIGN KEY (empresa_id) REFERENCES empresas (id) ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE almacenes (
  id           INT UNSIGNED NOT NULL AUTO_INCREMENT,
  nombre       VARCHAR(80)  NOT NULL,
  empresa_id   INT UNSIGNED NOT NULL,
  direccion    VARCHAR(200) NOT NULL DEFAULT '',
  ciudad       VARCHAR(80)  NOT NULL,
  capacidad    INT UNSIGNED NOT NULL,
  categoria_id INT UNSIGNED NULL,
  PRIMARY KEY (id),
  KEY ix_almacenes_empresa (empresa_id),
  KEY ix_almacenes_categoria (categoria_id),
  CONSTRAINT ck_almacenes_capacidad CHECK (capacidad >= 1),
  CONSTRAINT fk_almacenes_empresa   FOREIGN KEY (empresa_id)   REFERENCES empresas (id)   ON DELETE RESTRICT,
  CONSTRAINT fk_almacenes_categoria FOREIGN KEY (categoria_id) REFERENCES categorias (id) ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE productos (
  id             INT UNSIGNED NOT NULL AUTO_INCREMENT,
  nombre         VARCHAR(80)  NOT NULL,
  referencia     VARCHAR(20)  NOT NULL,
  categoria_id   INT UNSIGNED NOT NULL,
  empresa_id     INT UNSIGNED NOT NULL,
  precio_coste   DECIMAL(10,2) NOT NULL,
  precio_venta   DECIMAL(10,2) NULL,
  stock_minimo   INT UNSIGNED NOT NULL,
  descripcion    VARCHAR(500) NOT NULL DEFAULT '',
  imagen         VARCHAR(100) NOT NULL DEFAULT '',     -- imagen de ejemplo (public/img/productos)
  imagen_alt     VARCHAR(200) NOT NULL DEFAULT '',
  archivo_imagen VARCHAR(60)  NOT NULL DEFAULT '',     -- imagen subida (data/imagenes)
  PRIMARY KEY (id),
  UNIQUE KEY uq_productos_empresa_referencia (empresa_id, referencia),
  KEY ix_productos_categoria (categoria_id),
  CONSTRAINT fk_productos_empresa   FOREIGN KEY (empresa_id)   REFERENCES empresas (id)   ON DELETE RESTRICT,
  CONSTRAINT fk_productos_categoria FOREIGN KEY (categoria_id) REFERENCES categorias (id) ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Almacenes a los que tiene acceso cada encargado o empleado
CREATE TABLE usuario_almacenes (
  usuario_id INT UNSIGNED NOT NULL,
  almacen_id INT UNSIGNED NOT NULL,
  PRIMARY KEY (usuario_id, almacen_id),
  KEY ix_usuario_almacenes_almacen (almacen_id),
  CONSTRAINT fk_ua_usuario FOREIGN KEY (usuario_id) REFERENCES usuarios (id)  ON DELETE CASCADE,
  CONSTRAINT fk_ua_almacen FOREIGN KEY (almacen_id) REFERENCES almacenes (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE existencias_iniciales (
  id          INT UNSIGNED NOT NULL AUTO_INCREMENT,
  producto_id INT UNSIGNED NOT NULL,
  almacen_id  INT UNSIGNED NOT NULL,
  cantidad    INT UNSIGNED NOT NULL,
  PRIMARY KEY (id),
  UNIQUE KEY uq_existencias_producto_almacen (producto_id, almacen_id),
  KEY ix_existencias_almacen (almacen_id),
  CONSTRAINT fk_existencias_producto FOREIGN KEY (producto_id) REFERENCES productos (id) ON DELETE RESTRICT,
  CONSTRAINT fk_existencias_almacen  FOREIGN KEY (almacen_id)  REFERENCES almacenes (id) ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE movimientos (
  id          INT UNSIGNED NOT NULL AUTO_INCREMENT,
  tipo        ENUM('entrada','salida','traspaso') NOT NULL,
  fecha       DATE         NOT NULL,
  producto_id INT UNSIGNED NOT NULL,
  almacen_id  INT UNSIGNED NOT NULL,                   -- origen (o único almacén)
  destino_id  INT UNSIGNED NULL,                       -- solo en traspasos
  cantidad    INT UNSIGNED NOT NULL,
  documento   VARCHAR(40)  NOT NULL DEFAULT '',
  motivo      VARCHAR(300) NOT NULL DEFAULT '',
  usuario     VARCHAR(80)  NOT NULL DEFAULT '',        -- nombre en el momento del registro
  usuario_id  INT UNSIGNED NULL,
  PRIMARY KEY (id),
  KEY ix_movimientos_fecha (fecha),
  KEY ix_movimientos_producto (producto_id),
  KEY ix_movimientos_almacen (almacen_id),
  KEY ix_movimientos_destino (destino_id),
  KEY ix_movimientos_usuario (usuario_id),
  CONSTRAINT ck_movimientos_cantidad CHECK (cantidad >= 1),
  CONSTRAINT fk_mov_producto FOREIGN KEY (producto_id) REFERENCES productos (id) ON DELETE RESTRICT,
  CONSTRAINT fk_mov_almacen  FOREIGN KEY (almacen_id)  REFERENCES almacenes (id) ON DELETE RESTRICT,
  CONSTRAINT fk_mov_destino  FOREIGN KEY (destino_id)  REFERENCES almacenes (id) ON DELETE RESTRICT,
  CONSTRAINT fk_mov_usuario  FOREIGN KEY (usuario_id)  REFERENCES usuarios (id)  ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE configuracion (
  clave VARCHAR(50)  NOT NULL,
  valor VARCHAR(255) NOT NULL,
  PRIMARY KEY (clave)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
