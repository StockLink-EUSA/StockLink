const { usuarios } = require('../models');

// Solo deja pasar si hay una sesión iniciada
function requiereSesion(req, res, next) {
  const usuario = req.session.usuarioId && usuarios.buscar(req.session.usuarioId);
  if (!usuario) return res.redirect('/login');
  res.locals.usuario = { id: usuario.id, nombre: usuario.nombre };
  next();
}

// Para login y registro: si ya has entrado, vas al panel
function soloInvitados(req, res, next) {
  if (req.session.usuarioId && usuarios.buscar(req.session.usuarioId)) return res.redirect('/panel');
  next();
}

module.exports = { requiereSesion, soloInvitados };
