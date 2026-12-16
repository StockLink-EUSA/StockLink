// Comprueba en el servidor que el rol del usuario permite la acción.
const { puede } = require('../utils/permisos');

function sinPermiso() {
  const error = new Error('No tienes permiso para realizar esta acción.');
  error.status = 403;
  return error;
}

const autorizar = (permiso) => (req, res, next) => (puede(req.usuario.rol, permiso) ? next() : next(sinPermiso()));

module.exports = { autorizar, sinPermiso };
