// Imágenes de producto subidas por los usuarios. Se guardan junto a los datos, no en public/.
const crypto = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');
const multer = require('multer');
const config = require('../config');

const MAXIMO = 2 * 1024 * 1024;
const carpeta = path.join(path.dirname(config.archivoDatos), 'imagenes');

const leer = multer({ storage: multer.memoryStorage(), limits: { fileSize: MAXIMO, files: 1, fields: 20 } }).single('imagenArchivo');

// Lee el formulario multipart. Debe ir antes de la comprobación CSRF.
function recibir(req, res, next) {
  if (!req.session.usuarioId) return next();
  leer(req, res, (error) => {
    if (error) req.errorImagen = error.code === 'LIMIT_FILE_SIZE' ? 'La imagen no puede superar los 2 MB.' : 'No se ha podido leer la imagen.';
    next();
  });
}

// El tipo se decide por el contenido, no por el nombre del archivo
function extension(datos) {
  if (datos.subarray(0, 3).equals(Buffer.from([0xff, 0xd8, 0xff]))) return 'jpg';
  if (datos.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return 'png';
  if (datos.toString('latin1', 0, 4) === 'RIFF' && datos.toString('latin1', 8, 12) === 'WEBP') return 'webp';
  return null;
}

function guardar(datos) {
  const nombre = `${crypto.randomBytes(16).toString('hex')}.${extension(datos)}`;
  fs.mkdirSync(carpeta, { recursive: true });
  fs.writeFileSync(path.join(carpeta, nombre), datos);
  return nombre;
}

const borrar = (nombre) => nombre && fs.rmSync(path.join(carpeta, nombre), { force: true });

module.exports = { carpeta, recibir, extension, guardar, borrar };
