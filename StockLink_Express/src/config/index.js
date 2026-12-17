// Configuración general de StockLink.
const path = require('node:path');
const crypto = require('node:crypto');

const raiz = path.join(__dirname, '..', '..');
const produccion = process.env.NODE_ENV === 'production';
const cookieSegura = process.env.COOKIE_SEGURA === 'true';

// En producción necesitamos un secreto para proteger las sesiones.
if (produccion && !process.env.SESSION_SECRET) {
  throw new Error('Falta la variable SESSION_SECRET.');
}

// En producción las cookies deben utilizar HTTPS.
if (produccion && !cookieSegura) {
  throw new Error('En producción debes configurar COOKIE_SEGURA=true.');
}

module.exports = {
  raiz,
  produccion,
  puerto: Number(process.env.PORT) || 3000,

  // En desarrollo se genera un secreto si no existe uno configurado.
  secretoSesion: process.env.SESSION_SECRET || crypto.randomBytes(32).toString('hex'),

  cookieSegura,

  archivoDatos: path.resolve(
    raiz,
    process.env.DATA_FILE || 'data/db.json'
  ),

  porPagina: 10,

  // Dirección pública de la aplicación.
  urlBase: (
    process.env.APP_URL ||
    `http://localhost:${Number(process.env.PORT) || 3000}`
  ).replace(/\/$/, ''),

  smtpUrl: process.env.SMTP_URL || '',
  correoRemitente:
    process.env.MAIL_FROM || 'StockLink <no-responder@stocklink.es>',
};