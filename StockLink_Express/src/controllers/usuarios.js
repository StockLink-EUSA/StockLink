// Gestión de cuentas. El administrador gestiona gerentes y equipos; el gerente, solo su equipo.
// Las cuentas no se borran, se desactivan: así se conserva el historial.
const bcrypt = require('bcryptjs');
const m = require('../models');
const { ADMIN, GERENTE, ROLES, ROLES_DE_EQUIPO } = require('../utils/permisos');

const rolesAsignables = (req) => (req.usuario.rol === ADMIN ? [GERENTE, ...ROLES_DE_EQUIPO] : ROLES_DE_EQUIPO);

function gestionable(u, req) {
  if (req.usuario.rol === ADMIN) return u.rol !== ADMIN;
  return ROLES_DE_EQUIPO.includes(u.rol) && u.gerenteId === req.usuario.id;
}

module.exports = {
  nombre: 'usuarios',
  modelo: m.usuarios,
  filtros: ['rol', 'estado'],

  filas: (req) => m.usuarios.todos()
    .filter((u) => gestionable(u, req))
    .map(({ hash, recuperacion, ...u }) => ({
      ...u,
      almacenes: (u.almacenIds || []).map((id) => m.almacenes.buscar(id)?.nombre).filter(Boolean).join(', '),
    })),
  textoBusqueda: (u) => `${u.nombre} ${u.email} ${u.almacenes}`,
  esVisible: gestionable,
  valoresNuevos: () => ({ estado: 'activo' }),
  opciones: (req) => ({
    roles: rolesAsignables(req).map((r) => [r, ROLES[r]]),
    almacenes: req.misAlmacenes.map((a) => [a.id, `${a.nombre} (${m.empresas.buscar(a.empresaId).razonSocial})`]),
  }),

  validar(v, { req, registro }) {
    v.texto('nombre', { obligatorio: true, max: 80 });
    const email = v.email('email', { obligatorio: true });
    if (email && m.usuarios.todos().some((u) => u.email === email && u.id !== registro?.id)) {
      v.error('email', 'Ya existe una cuenta con este email.');
    }
    const rol = v.opcion('rol', rolesAsignables(req), { obligatorio: true });
    // Un gerente tiene empresas a su nombre: no puede pasar a ser equipo, ni al revés
    if (registro && rol && (registro.rol === GERENTE) !== (rol === GERENTE)) {
      v.error('rol', 'No se puede cambiar entre gerente y equipo. Crea otra cuenta.');
    }
    v.opcion('estado', ['activo', 'inactivo'], { obligatorio: true });
    validarAlmacenes(v, req, rol);

    const contrasena = typeof req.body.contrasena === 'string' ? req.body.contrasena : '';
    if (!registro && !contrasena) v.error('contrasena', 'Este campo es obligatorio.');
    else if (contrasena && contrasena.length < 8) v.error('contrasena', 'Mínimo 8 caracteres.');
    else if (Buffer.byteLength(contrasena) > 72) v.error('contrasena', 'La contraseña es demasiado larga.');
    else if (contrasena && v.valido()) v.valores.hash = bcrypt.hashSync(contrasena, 10);
    if (v.valores.hash || (registro && email !== registro.email)) v.valores.recuperacion = null;
  },
};

// Encargados y empleados necesitan almacenes, y todos del mismo gerente
function validarAlmacenes(v, req, rol) {
  if (!ROLES_DE_EQUIPO.includes(rol)) {
    v.valores.almacenIds = [];
    v.valores.gerenteId = null;
    return;
  }
  const marcados = [req.body.almacenIds].flat().filter(Boolean).map(Number);
  const almacenes = req.misAlmacenes.filter((a) => marcados.includes(a.id));
  v.valores.almacenIds = almacenes.map((a) => a.id);

  const gerentes = new Set(almacenes.map((a) => m.empresas.buscar(a.empresaId).usuarioId));
  if (!almacenes.length || almacenes.length !== new Set(marcados).size) {
    v.error('almacenIds', 'Selecciona al menos un almacén.');
  } else if (gerentes.size > 1) {
    v.error('almacenIds', 'Todos los almacenes deben ser del mismo gerente.');
  }
  [v.valores.gerenteId = null] = gerentes;
}
