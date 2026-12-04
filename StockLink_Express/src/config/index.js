// Configuración de la aplicación. Los valores se pueden cambiar en el archivo .env
const path = require('node:path');
const crypto = require('node:crypto');

const raiz = path.join(__dirname, '..', '..');
const produccion = process.env.NODE_ENV === 'production';

if (produccion && !process.env.SESSION_SECRET) {
  throw new Error('Falta la variable SESSION_SECRET (obligatoria en producción).');
}

module.exports = {
  raiz,
  produccion,
  puerto: Number(process.env.PORT) || 3000,
  // En desarrollo, si no hay secreto, se genera uno nuevo en cada arranque.
  secretoSesion: process.env.SESSION_SECRET || crypto.randomBytes(32).toString('hex'),
  cookieSegura: process.env.COOKIE_SEGURA === 'true',
  archivoDatos: path.resolve(raiz, process.env.DATA_FILE || 'data/db.json'),
  porPagina: 10,
};
