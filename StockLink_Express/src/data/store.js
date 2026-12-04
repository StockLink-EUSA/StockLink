// Almacenamiento de datos en un archivo JSON.
// Es la ÚNICA parte que sabe dónde se guardan los datos: para pasar a una base
// de datos real (MySQL, MongoDB...) hay que cambiar este archivo y los modelos.
const fs = require('node:fs');
const path = require('node:path');
const bcrypt = require('bcryptjs');
const config = require('../config');
const semilla = require('./semilla.json');

let datos = null;

function datosIniciales() {
  const copia = structuredClone(semilla);
  // Usuario de demostración
  copia.usuarios.push({
    id: 1,
    nombre: 'Administrador',
    email: 'admin@stocklink.es',
    hash: bcrypt.hashSync('stocklink123', 10),
  });
  return copia;
}

function guardar() {
  fs.mkdirSync(path.dirname(config.archivoDatos), { recursive: true });
  // Se escribe primero en un temporal para no dejar el archivo a medias
  const temporal = `${config.archivoDatos}.tmp`;
  fs.writeFileSync(temporal, JSON.stringify(datos, null, 2));
  fs.renameSync(temporal, config.archivoDatos);
}

function cargar() {
  if (datos) return datos;
  if (fs.existsSync(config.archivoDatos)) {
    datos = JSON.parse(fs.readFileSync(config.archivoDatos, 'utf8'));
  } else {
    datos = datosIniciales();
    guardar();
  }
  return datos;
}

function reiniciar() {
  datos = datosIniciales();
  guardar();
}

module.exports = { cargar, guardar, reiniciar };
