const { usuarios } = require('../models');

// Usuario de la sesión, siempre que la cuenta siga activa
function usuarioActivo(req) {
  const usuario = req.session.usuarioId && usuarios.buscar(req.session.usuarioId);
  return usuario && usuario.estado !== 'inactivo' ? usuario : null;
}

// Solo deja pasar si hay una sesión iniciada
function requiereSesion(req, res, next) {
  const usuario = usuarioActivo(req);
  if (!usuario) return res.redirect('/login');
  req.usuario = usuario;
  res.locals.usuario = { id: usuario.id, nombre: usuario.nombre, rol: usuario.rol };
  next();
}

// Para login y registro: si ya has entrado, vas al panel
function soloInvitados(req, res, next) {
  if (usuarioActivo(req)) return res.redirect('/panel');
  next();
}

module.exports = { requiereSesion, soloInvitados };
