// Almacenamiento de datos en un archivo JSON.
const fs = require('node:fs');
const path = require('node:path');
const bcrypt = require('bcryptjs');
const config = require('../config');
const semilla = require('./semilla.json');
const migrar = require('./migrar');

let datos = null;

// Usuarios de demostración.
const DEMO = [
  {
    id: 1,
    nombre: 'Administrador',
    email: 'admin@stocklink.es',
    rol: 'administrador'
  },
  {
    id: 2,
    nombre: 'Gema Gerente',
    email: 'gerente@stocklink.es',
    rol: 'gerente'
  },
  {
    id: 3,
    nombre: 'Elena Encargada',
    email: 'encargado@stocklink.es',
    rol: 'encargado',
    gerenteId: 2,
    almacenIds: [5]
  },
  {
    id: 4,
    nombre: 'Emilio Empleado',
    email: 'empleado@stocklink.es',
    rol: 'empleado',
    gerenteId: 2,
    almacenIds: [5]
  }
];

function datosIniciales() {
  const copia = structuredClone(semilla);

  // Las cuentas de demostración solo se crean en desarrollo.
  if (!config.produccion) {
    const hash = bcrypt.hashSync('stocklink123', 10);

    copia.usuarios.push(
      ...DEMO.map((usuario) => ({
        ...structuredClone(usuario),
        hash,
        estado: 'activo'
      }))
    );
  }

  return copia;
}

function guardar() {
  fs.mkdirSync(path.dirname(config.archivoDatos), {
    recursive: true
  });

  // Guardamos primero en un archivo temporal.
  const temporal = `${config.archivoDatos}.tmp`;

  fs.writeFileSync(
    temporal,
    JSON.stringify(datos, null, 2)
  );

  fs.renameSync(temporal, config.archivoDatos);
}

function cargar() {
  if (datos) {
    return datos;
  }

  if (fs.existsSync(config.archivoDatos)) {
    datos = JSON.parse(
      fs.readFileSync(config.archivoDatos, 'utf8')
    );

    if (migrar(datos)) {
      guardar();
    }
  } else {
    datos = datosIniciales();
    guardar();
  }

  return datos;
}

function reiniciar() {
  // Eliminamos las imágenes asociadas a los datos anteriores.
  fs.rmSync(
    path.join(path.dirname(config.archivoDatos), 'imagenes'),
    {
      recursive: true,
      force: true
    }
  );

  datos = datosIniciales();
  guardar();
}

module.exports = {
  cargar,
  guardar,
  reiniciar
};