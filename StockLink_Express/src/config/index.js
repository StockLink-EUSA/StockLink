// Configuración de la aplicación. Los valores se pueden cambiar en el archivo .env
const path = require('node:path');
const crypto = require('node:crypto');

const raiz = path.join(__dirname, '..', '..');
const produccion = process.env.NODE_ENV === 'production';
const cookieSegura = process.env.COOKIE_SEGURA === 'true';

if (produccion && !process.env.SESSION_SECRET) {
  throw new Error('Falta la variable SESSION_SECRET (obligatoria en producción).');
}
if (produccion && !cookieSegura) {
  throw new Error('En producción COOKIE_SEGURA=true es obligatorio. Sirve la aplicación detrás de HTTPS.');
}

module.exports = {
  raiz,
  produccion,
  puerto: Number(process.env.PORT) || 3000,
  // En desarrollo, si no hay secreto, se genera uno nuevo en cada arranque.
  secretoSesion: process.env.SESSION_SECRET || crypto.randomBytes(32).toString('hex'),
  cookieSegura,
  archivoDatos: path.resolve(raiz, process.env.DATA_FILE || 'data/db.json'),
  porPagina: 10,
  // Dirección pública de la web, para los enlaces de los correos
  urlBase: (process.env.APP_URL || `http://localhost:${Number(process.env.PORT) || 3000}`).replace(/\/$/, ''),
  smtpUrl: process.env.SMTP_URL || '',
  correoRemitente: process.env.MAIL_FROM || 'StockLink <no-responder@stocklink.es>',
};
