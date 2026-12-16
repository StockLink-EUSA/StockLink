// Cada usuario puede cambiar su nombre, email y contraseña. Su rol, no.
const bcrypt = require('bcryptjs');
const m = require('../models');
const validador = require('../utils/validar');

function pintar(req, res, { valores = req.usuario, errores = {}, estado = 200 } = {}) {
  res.status(estado).render('pages/perfil/index', { valores, errores });
}

async function guardar(req, res) {
  const v = validador(req.body);
  v.texto('nombre', { obligatorio: true, max: 80 });
  const email = v.email('email', { obligatorio: true });
  if (email && m.usuarios.todos().some((u) => u.email === email && u.id !== req.usuario.id)) {
    v.error('email', 'Ya existe una cuenta con este email.');
  }

  const texto = (campo) => (typeof req.body[campo] === 'string' ? req.body[campo] : '');
  const actual = texto('actual');
  const nueva = texto('contrasena');
  // Cambiar el email o la contraseña exige la contraseña actual
  if ((nueva || email !== req.usuario.email) && !(await bcrypt.compare(actual, req.usuario.hash))) {
    v.error('actual', 'Escribe tu contraseña actual.');
  }
  if (nueva && nueva.length < 8) v.error('contrasena', 'Mínimo 8 caracteres.');
  else if (Buffer.byteLength(nueva) > 72) v.error('contrasena', 'La contraseña es demasiado larga.');

  if (!v.valido()) return pintar(req, res, { valores: v.valores, errores: v.errores, estado: 422 });
  if (nueva || email !== req.usuario.email) v.valores.recuperacion = null;
  if (nueva) v.valores.hash = await bcrypt.hash(nueva, 10);
  m.usuarios.actualizar(req.usuario.id, v.valores);
  req.session.aviso = { texto: 'Cambios guardados.', tipo: 'correcto' };
  res.redirect('/perfil');
}

module.exports = { ver: (req, res) => pintar(req, res), guardar };
