// Configuración general de la plataforma (solo administrador).
const configuracion = require('../models/configuracion');

function ver(req, res) {
  res.render('pages/configuracion/index', { configuracion: configuracion.leer() });
}

function guardar(req, res) {
  configuracion.guardar({ registroAbierto: req.body.registroAbierto === 'si' });
  req.session.aviso = { texto: 'Configuración guardada.', tipo: 'correcto' };
  res.redirect('/configuracion');
}

module.exports = { ver, guardar };
