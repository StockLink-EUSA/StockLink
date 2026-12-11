// Recuperación de contraseña con un enlace de un solo uso que caduca en una hora.
const crypto = require('node:crypto');
const bcrypt = require('bcryptjs');
const config = require('../config');
const m = require('../models');
const correo = require('../utils/correo');
const validador = require('../utils/validar');

const CADUCIDAD = 60 * 60 * 1000;
const ESPERA = 60 * 1000; // entre dos correos a la misma cuenta

// En los datos solo se guarda el resumen del código, nunca el código
const resumir = (codigo) => crypto.createHash('sha256').update(codigo).digest('hex');

function buscarPorCodigo(codigo) {
  const resumen = resumir(codigo);
  return m.usuarios.todos().find((u) => u.estado !== 'inactivo'
    && u.recuperacion?.resumen === resumen && u.recuperacion.caduca > Date.now());
}

const pintarSolicitud = (res, { valores = {}, errores = {}, enviado = false, estado = 200 } = {}) => res
  .status(estado).render('pages/auth/recuperar', { valores, errores, enviado });

const pintarCambio = (res, { codigo, valido, errores = {}, estado = 200 }) => res
  .status(estado).render('pages/auth/restablecer', { codigo, valido, errores });

function solicitar(req, res) {
  const v = validador(req.body);
  const email = v.email('email', { obligatorio: true });
  if (!v.valido()) return pintarSolicitud(res, { valores: v.valores, errores: v.errores, estado: 422 });

  const usuario = m.usuarios.todos().find((u) => u.email === email && u.estado !== 'inactivo');
  const reciente = usuario?.recuperacion && usuario.recuperacion.caduca - CADUCIDAD + ESPERA > Date.now();
  if (usuario && !reciente) {
    const codigo = crypto.randomBytes(32).toString('hex');
    m.usuarios.actualizar(usuario.id, { recuperacion: { resumen: resumir(codigo), caduca: Date.now() + CADUCIDAD } });
    // No se espera al envío: la respuesta no debe revelar si la cuenta existe
    correo.enviar({
      para: usuario.email,
      asunto: 'Restablecer tu contraseña de StockLink',
      // La dirección sale de la configuración, no de la petición
      texto: `Para elegir una contraseña nueva abre este enlace (caduca en 1 hora):\n${config.urlBase}/restablecer/${codigo}\n\nSi no lo has pedido, ignora este mensaje.`,
    }).catch((error) => console.error('Error al enviar el correo:', error.message));
  }
  pintarSolicitud(res, { enviado: true });
}

async function cambiar(req, res) {
  const { codigo } = req.params;
  if (!buscarPorCodigo(codigo)) return pintarCambio(res, { codigo, valido: false, estado: 404 });

  const errores = {};
  const { contrasena = '', confirmarContrasena = '' } = req.body;
  if (typeof contrasena !== 'string' || contrasena.length < 8) errores.contrasena = 'Mínimo 8 caracteres.';
  else if (Buffer.byteLength(contrasena) > 72) errores.contrasena = 'La contraseña es demasiado larga.';
  if (contrasena !== confirmarContrasena) errores.confirmarContrasena = 'Las contraseñas no coinciden.';
  if (Object.keys(errores).length) return pintarCambio(res, { codigo, valido: true, errores, estado: 422 });

  const hash = await bcrypt.hash(contrasena, 10);
  // Se vuelve a comprobar: el enlace solo sirve una vez
  const usuario = buscarPorCodigo(codigo);
  if (!usuario) return pintarCambio(res, { codigo, valido: false, estado: 404 });
  m.usuarios.actualizar(usuario.id, { hash, recuperacion: null });
  req.session.aviso = { texto: 'Contraseña cambiada. Ya puedes entrar.', tipo: 'correcto' };
  res.redirect('/login');
}

module.exports = {
  verSolicitud: (req, res) => pintarSolicitud(res),
  solicitar,
  verCambio(req, res) {
    const { codigo } = req.params;
    const valido = Boolean(buscarPorCodigo(codigo));
    pintarCambio(res, { codigo, valido, estado: valido ? 200 : 404 });
  },
  cambiar,
};
