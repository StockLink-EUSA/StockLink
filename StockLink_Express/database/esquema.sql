
-- =========================================================
-- STOCKLINK
-- Modelo fisico relacional - MySQL 8
-- Propuesta para una futura migracion desde data/db.json
-- Motor: InnoDB
-- Codificacion: utf8mb4
-- =========================================================

CREATE DATABASE IF NOT EXISTS stocklink
    CHARACTER SET utf8mb4
    COLLATE utf8mb4_0900_ai_ci;

USE stocklink;

-- =========================================================
-- 1. USUARIOS
-- =========================================================

CREATE TABLE usuarios (
    id BIGINT UNSIGNED AUTO_INCREMENT,
    nombre VARCHAR(80) NOT NULL,
    email VARCHAR(150) NOT NULL,
    hash VARCHAR(255) NOT NULL,

    rol ENUM(
        'administrador',
        'gerente',
        'encargado',
        'empleado'
    ) NOT NULL,

    estado ENUM('activo', 'inactivo')
        NOT NULL DEFAULT 'activo',

    gerente_id BIGINT UNSIGNED NULL,

    PRIMARY KEY (id),
    UNIQUE KEY uk_usuarios_email (email),
    KEY idx_usuarios_gerente (gerente_id),

    CONSTRAINT fk_usuarios_gerente
        FOREIGN KEY (gerente_id)
        REFERENCES usuarios(id)
        ON UPDATE CASCADE
        ON DELETE RESTRICT,

    CONSTRAINT chk_usuarios_gerente
        CHECK (
            (rol = 'administrador' AND gerente_id IS NULL)
            OR
            (rol = 'gerente' AND gerente_id IS NULL)
            OR
            (rol IN ('encargado', 'empleado') AND gerente_id IS NOT NULL)
        )
) ENGINE=InnoDB;

-- =========================================================
-- 2. EMPRESAS
-- =========================================================

CREATE TABLE empresas (
    id BIGINT UNSIGNED AUTO_INCREMENT,
    razon_social VARCHAR(150) NOT NULL,
    cif VARCHAR(20) NOT NULL,
    email VARCHAR(150) NULL,
    telefono VARCHAR(30) NULL,
    direccion VARCHAR(255) NULL,

    estado ENUM('activa', 'inactiva')
        NOT NULL DEFAULT 'activa',

    gerente_usuario_id BIGINT UNSIGNED NOT NULL,

    PRIMARY KEY (id),
    UNIQUE KEY uk_empresas_cif (cif),
    UNIQUE KEY uk_empresas_id_gerente (id, gerente_usuario_id),
    KEY idx_empresas_gerente (gerente_usuario_id),

    CONSTRAINT fk_empresas_gerente
        FOREIGN KEY (gerente_usuario_id)
        REFERENCES usuarios(id)
        ON UPDATE CASCADE
        ON DELETE RESTRICT
) ENGINE=InnoDB;

-- =========================================================
-- 3. USUARIO_EMPRESAS
-- Relaciona los usuarios con las empresas a las que acceden.
-- Un gerente puede gestionar varias empresas.
-- =========================================================

CREATE TABLE usuario_empresas (
    usuario_id BIGINT UNSIGNED NOT NULL,
    empresa_id BIGINT UNSIGNED NOT NULL,

    PRIMARY KEY (usuario_id, empresa_id),

    KEY idx_usuario_empresas_empresa (empresa_id),

    CONSTRAINT fk_usuario_empresas_usuario
        FOREIGN KEY (usuario_id)
        REFERENCES usuarios(id)
        ON UPDATE CASCADE
        ON DELETE RESTRICT,

    CONSTRAINT fk_usuario_empresas_empresa
        FOREIGN KEY (empresa_id)
        REFERENCES empresas(id)
        ON UPDATE CASCADE
        ON DELETE RESTRICT
) ENGINE=InnoDB;

-- El gerente responsable debe estar relacionado con su empresa.

ALTER TABLE empresas
    ADD CONSTRAINT fk_empresas_gerente_empresa
    FOREIGN KEY (gerente_usuario_id, id)
    REFERENCES usuario_empresas(usuario_id, empresa_id)
    ON UPDATE CASCADE
    ON DELETE RESTRICT;

-- =========================================================
-- 4. ALMACENES
-- =========================================================

CREATE TABLE almacenes (
    id BIGINT UNSIGNED AUTO_INCREMENT,
    empresa_id BIGINT UNSIGNED NOT NULL,
    nombre VARCHAR(100) NOT NULL,
    direccion VARCHAR(255) NULL,
    ciudad VARCHAR(100) NULL,
    capacidad INT UNSIGNED NOT NULL,

    categoria_id BIGINT UNSIGNED NULL,

    PRIMARY KEY (id),
    UNIQUE KEY uk_almacenes_id_empresa (id, empresa_id),
    KEY idx_almacenes_empresa (empresa_id),

    CONSTRAINT fk_almacenes_empresa
        FOREIGN KEY (empresa_id)
        REFERENCES empresas(id)
        ON UPDATE CASCADE
        ON DELETE RESTRICT,

    CONSTRAINT chk_almacenes_capacidad
        CHECK (capacidad > 0)
) ENGINE=InnoDB;

-- =========================================================
-- 5. CATEGORIAS
-- =========================================================

CREATE TABLE categorias (
    id BIGINT UNSIGNED AUTO_INCREMENT,
    empresa_id BIGINT UNSIGNED NOT NULL,
    nombre VARCHAR(100) NOT NULL,
    slug VARCHAR(120) NULL,
    descripcion VARCHAR(255) NULL,

    PRIMARY KEY (id),

    UNIQUE KEY uk_categorias_id_empresa (id, empresa_id),
    UNIQUE KEY uk_categorias_nombre_empresa (empresa_id, nombre),
    UNIQUE KEY uk_categorias_slug_empresa (empresa_id, slug),

    KEY idx_categorias_empresa (empresa_id),

    CONSTRAINT fk_categorias_empresa
        FOREIGN KEY (empresa_id)
        REFERENCES empresas(id)
        ON UPDATE CASCADE
        ON DELETE RESTRICT
) ENGINE=InnoDB;

-- =========================================================
-- 6. PRODUCTOS
-- =========================================================

CREATE TABLE productos (
    id BIGINT UNSIGNED AUTO_INCREMENT,
    empresa_id BIGINT UNSIGNED NOT NULL,
    categoria_id BIGINT UNSIGNED NOT NULL,

    nombre VARCHAR(80) NOT NULL,
    referencia VARCHAR(20) NOT NULL,

    precio_coste DECIMAL(10,2) NOT NULL,
    precio_venta DECIMAL(10,2) NULL,

    stock_minimo INT UNSIGNED NOT NULL DEFAULT 0,

    descripcion VARCHAR(500) NULL,
    archivo_imagen VARCHAR(255) NULL,
    imagen_alt VARCHAR(255) NULL,

    PRIMARY KEY (id),

    UNIQUE KEY uk_productos_id_empresa (id, empresa_id),
    UNIQUE KEY uk_productos_referencia_empresa
        (empresa_id, referencia),

    KEY idx_productos_empresa (empresa_id),
    KEY idx_productos_categoria (categoria_id, empresa_id),

    CONSTRAINT fk_productos_empresa
        FOREIGN KEY (empresa_id)
        REFERENCES empresas(id)
        ON UPDATE CASCADE
        ON DELETE RESTRICT,

    CONSTRAINT fk_productos_categoria_empresa
        FOREIGN KEY (categoria_id, empresa_id)
        REFERENCES categorias(id, empresa_id)
        ON UPDATE CASCADE
        ON DELETE RESTRICT,

    CONSTRAINT chk_productos_precio_coste
        CHECK (precio_coste >= 0),

    CONSTRAINT chk_productos_precio_venta
        CHECK (precio_venta IS NULL OR precio_venta >= 0),

    CONSTRAINT chk_productos_stock_minimo
        CHECK (stock_minimo >= 0)
) ENGINE=InnoDB;

-- =========================================================
-- 7. RELACION USUARIO_ALMACENES
-- Almacenes asignados a encargados y empleados.
-- =========================================================

CREATE TABLE usuario_almacenes (
    usuario_id BIGINT UNSIGNED NOT NULL,
    almacen_id BIGINT UNSIGNED NOT NULL,
    empresa_id BIGINT UNSIGNED NOT NULL,

    PRIMARY KEY (usuario_id, almacen_id),

    UNIQUE KEY uk_usuario_almacenes_empresa
        (usuario_id, almacen_id, empresa_id),

    KEY idx_usuario_almacenes_almacen
        (almacen_id, empresa_id),

    CONSTRAINT fk_usuario_almacenes_usuario_empresa
        FOREIGN KEY (usuario_id, empresa_id)
        REFERENCES usuario_empresas(usuario_id, empresa_id)
        ON UPDATE CASCADE
        ON DELETE RESTRICT,

    CONSTRAINT fk_usuario_almacenes_almacen_empresa
        FOREIGN KEY (almacen_id, empresa_id)
        REFERENCES almacenes(id, empresa_id)
        ON UPDATE CASCADE
        ON DELETE RESTRICT
) ENGINE=InnoDB;

-- =========================================================
-- 8. EXISTENCIAS INICIALES
-- Cantidad inicial de cada producto en cada almacen.
-- =========================================================

CREATE TABLE existencias_iniciales (
    id BIGINT UNSIGNED AUTO_INCREMENT,

    producto_id BIGINT UNSIGNED NOT NULL,
    almacen_id BIGINT UNSIGNED NOT NULL,
    empresa_id BIGINT UNSIGNED NOT NULL,

    cantidad INT UNSIGNED NOT NULL DEFAULT 0,

    PRIMARY KEY (id),

    UNIQUE KEY uk_existencias_producto_almacen
        (producto_id, almacen_id),

    KEY idx_existencias_empresa (empresa_id),

    CONSTRAINT fk_existencias_producto_empresa
        FOREIGN KEY (producto_id, empresa_id)
        REFERENCES productos(id, empresa_id)
        ON UPDATE CASCADE
        ON DELETE RESTRICT,

    CONSTRAINT fk_existencias_almacen_empresa
        FOREIGN KEY (almacen_id, empresa_id)
        REFERENCES almacenes(id, empresa_id)
        ON UPDATE CASCADE
        ON DELETE RESTRICT,

    CONSTRAINT chk_existencias_cantidad
        CHECK (cantidad >= 0)
) ENGINE=InnoDB;

-- =========================================================
-- 9. MOVIMIENTOS
-- Entradas, salidas y traspasos entre almacenes.
-- =========================================================

CREATE TABLE movimientos (
    id BIGINT UNSIGNED AUTO_INCREMENT,

    producto_id BIGINT UNSIGNED NOT NULL,
    almacen_id BIGINT UNSIGNED NOT NULL,
    destino_id BIGINT UNSIGNED NULL,

    empresa_id BIGINT UNSIGNED NOT NULL,
    usuario_id BIGINT UNSIGNED NOT NULL,

    tipo ENUM('entrada', 'salida', 'traspaso')
        NOT NULL,

    fecha DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    cantidad INT UNSIGNED NOT NULL,

    documento VARCHAR(40) NULL,
    motivo VARCHAR(300) NULL,

    PRIMARY KEY (id),

    KEY idx_movimientos_producto (producto_id, empresa_id),
    KEY idx_movimientos_almacen (almacen_id, empresa_id),
    KEY idx_movimientos_destino (destino_id, empresa_id),
    KEY idx_movimientos_usuario_empresa (usuario_id, empresa_id),
    KEY idx_movimientos_fecha (fecha),
    KEY idx_movimientos_tipo (tipo),

    CONSTRAINT fk_movimientos_producto_empresa
        FOREIGN KEY (producto_id, empresa_id)
        REFERENCES productos(id, empresa_id)
        ON UPDATE CASCADE
        ON DELETE RESTRICT,

    CONSTRAINT fk_movimientos_almacen_empresa
        FOREIGN KEY (almacen_id, empresa_id)
        REFERENCES almacenes(id, empresa_id)
        ON UPDATE CASCADE
        ON DELETE RESTRICT,

    CONSTRAINT fk_movimientos_destino_empresa
        FOREIGN KEY (destino_id, empresa_id)
        REFERENCES almacenes(id, empresa_id)
        ON UPDATE CASCADE
        ON DELETE RESTRICT,

    CONSTRAINT fk_movimientos_usuario_empresa
        FOREIGN KEY (usuario_id, empresa_id)
        REFERENCES usuario_empresas(usuario_id, empresa_id)
        ON UPDATE CASCADE
        ON DELETE RESTRICT,

    CONSTRAINT chk_movimientos_cantidad
        CHECK (cantidad > 0),

    CONSTRAINT chk_movimientos_destino
        CHECK (
            (
                tipo = 'traspaso'
                AND destino_id IS NOT NULL
                AND destino_id <> almacen_id
            )
            OR
            (
                tipo IN ('entrada', 'salida')
                AND destino_id IS NULL
            )
        )
) ENGINE=InnoDB;

-- =========================================================
-- 10. TOKENS DE RECUPERACION
-- Almacena el resumen del token, nunca el token original.
-- =========================================================

CREATE TABLE tokens_recuperacion (
    id BIGINT UNSIGNED AUTO_INCREMENT,
    usuario_id BIGINT UNSIGNED NOT NULL,

    resumen_token CHAR(64) NOT NULL,

    fecha_caducidad DATETIME NOT NULL,
    fecha_uso DATETIME NULL,

    PRIMARY KEY (id),

    UNIQUE KEY uk_tokens_resumen (resumen_token),
    KEY idx_tokens_usuario (usuario_id),
    KEY idx_tokens_caducidad (fecha_caducidad),

    CONSTRAINT fk_tokens_usuario
        FOREIGN KEY (usuario_id)
        REFERENCES usuarios(id)
        ON UPDATE CASCADE
        ON DELETE RESTRICT,

    CONSTRAINT chk_tokens_fechas
        CHECK (
            fecha_uso IS NULL
            OR fecha_uso <= fecha_caducidad
        )
) ENGINE=InnoDB;

-- =========================================================
-- 11. CONFIGURACION GENERAL
-- =========================================================

CREATE TABLE configuracion (
    id TINYINT UNSIGNED NOT NULL DEFAULT 1,
    registro_abierto BOOLEAN NOT NULL DEFAULT TRUE,

    PRIMARY KEY (id),

    CONSTRAINT chk_configuracion_id
        CHECK (id = 1)
) ENGINE=InnoDB;

-- Registro inicial de configuracion.
INSERT INTO configuracion (id, registro_abierto)
VALUES (1, TRUE);
