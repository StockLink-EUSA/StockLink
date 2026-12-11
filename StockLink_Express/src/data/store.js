// Almacenamiento de datos en un archivo JSON.
// Es la ÚNICA parte que sabe dónde se guardan los datos: para pasar a una base
// de datos real (MySQL, MongoDB...) hay que cambiar este archivo y los modelos.
const fs = require('node:fs');
const path = require('node:path');
const bcrypt = require('bcryptjs');
const config = require('../config');
const semilla = require('./semilla.json');
const migrar = require('./migrar');

let datos = null;

// Usuarios de demostración, uno por rol. Todos con la contraseña "stocklink123".
const DEMO = [
  { id: 1, nombre: 'Administrador', email: 'admin@stocklink.es', rol: 'administrador' },
  { id: 2, nombre: 'Gema Gerente', email: 'gerente@stocklink.es', rol: 'gerente' },
  { id: 3, nombre: 'Elena Encargada', email: 'encargado@stocklink.es', rol: 'encargado', gerenteId: 2, almacenIds: [5] },
  { id: 4, nombre: 'Emilio Empleado', email: 'empleado@stocklink.es', rol: 'empleado', gerenteId: 2, almacenIds: [5] },
];

function datosIniciales() {
  const copia = structuredClone(semilla);
  const hash = bcrypt.hashSync('stocklink123', 10);
  copia.usuarios.push(...DEMO.map((u) => ({ ...structuredClone(u), hash, estado: 'activo' })));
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
    if (migrar(datos)) guardar();
  } else {
    datos = datosIniciales();
    guardar();
  }
  return datos;
}

function reiniciar() {
  // Las imágenes subidas pertenecen a los datos que se descartan
  fs.rmSync(path.join(path.dirname(config.archivoDatos), 'imagenes'), { recursive: true, force: true });
  datos = datosIniciales();
  guardar();
}

module.exports = { cargar, guardar, reiniciar };
