const bcrypt = require('bcryptjs');
const m = require('../models');
const validador = require('../utils/validar');

const buscarPorEmail = (email) => m.usuarios.todos().find((u) => u.email === email);

function pintar(res, vista, { valores = {}, errores = {}, estado = 200 } = {}) {
  res.status(estado).render(`pages/auth/${vista}`, { valores, errores });
}

// Se crea una sesión nueva al entrar (evita la fijación de sesión)
function iniciarSesion(req, res, next, usuario, empresaId) {
  req.session.regenerate((error) => {
    if (error) return next(error);
    req.session.usuarioId = usuario.id;
    if (empresaId) req.session.empresaId = empresaId;
    res.redirect('/panel');
  });
}

module.exports = {
  verLogin: (req, res) => pintar(res, 'login'),
  verRegistro: (req, res) => pintar(res, 'registro'),

  async entrar(req, res, next) {
    const v = validador(req.body);
    const email = v.email('email', { obligatorio: true });
    const password = typeof req.body.password === 'string' ? req.body.password : '';
    const usuario = buscarPorEmail(email);

    if (!usuario || !(await bcrypt.compare(password, usuario.hash))) {
      return pintar(res, 'login', { valores: v.valores, errores: { general: 'Email o contraseña incorrectos.' }, estado: 401 });
    }
    iniciarSesion(req, res, next, usuario);
  },

  async registrar(req, res, next) {
    const v = validador(req.body);
    v.texto('nombre', { obligatorio: true, max: 80 });
    const email = v.email('email', { obligatorio: true });
    v.texto('empresa', { obligatorio: true });
    const { contrasena = '', confirmarContrasena = '' } = req.body;
    if (typeof contrasena !== 'string' || contrasena.length < 8) v.error('contrasena', 'Mínimo 8 caracteres.');
    else if (Buffer.byteLength(contrasena) > 72) v.error('contrasena', 'La contraseña es demasiado larga.');
    if (contrasena !== confirmarContrasena) v.error('confirmarContrasena', 'Las contraseñas no coinciden.');

    const hash = v.valido() ? await bcrypt.hash(contrasena, 10) : null;
    if (email && buscarPorEmail(email)) v.error('email', 'Ya existe una cuenta con este email.');
    if (!v.valido()) return pintar(res, 'registro', { valores: v.valores, errores: v.errores, estado: 422 });

    const usuario = m.usuarios.crear({ nombre: v.valores.nombre, email, hash });
    const empresa = m.empresas.crear({
      usuarioId: usuario.id, razonSocial: v.valores.empresa, cif: '', email, telefono: '', direccion: '', estado: 'activa',
    });
    iniciarSesion(req, res, next, usuario, empresa.id);
  },

  salir(req, res, next) {
    req.session.destroy((error) => {
      if (error) return next(error);
      res.clearCookie('stocklink.sid');
      res.redirect('/login');
    });
  },
};
