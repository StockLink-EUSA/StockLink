// Protección CSRF: cada formulario POST debe enviar el token guardado en la sesión.
const crypto = require('node:crypto');

module.exports = function csrf(req, res, next) {
  req.session.csrf ??= crypto.randomBytes(24).toString('hex');
  res.locals.csrf = req.session.csrf;

  if (['GET', 'HEAD', 'OPTIONS'].includes(req.method)) return next();
  if (req.body?._csrf === req.session.csrf) return next();

  const error = new Error('El formulario ha caducado. Vuelve atrás, recarga la página e inténtalo de nuevo.');
  error.status = 403;
  next(error);
};
