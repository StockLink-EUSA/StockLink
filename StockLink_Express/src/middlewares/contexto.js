// Datos que necesitan todas las vistas privadas: menú, empresa activa, permisos y avisos.
const m = require('../models');
const inventario = require('../models/inventario');
const formato = require('../utils/formato');
const { ADMIN, GERENTE, ROLES, puede } = require('../utils/permisos');

// Empresas y almacenes a los que llega cada rol
function alcance(usuario) {
  const empresas = m.empresas.todos();
  const almacenes = m.almacenes.todos();

  // El administrador gestiona todas las empresas, pero no entra en su inventario (lo impiden los permisos)
  if (usuario.rol === ADMIN) return { empresas, almacenes };

  if (usuario.rol === GERENTE) {
    const suyas = empresas.filter((e) => e.usuarioId === usuario.id);
    return { empresas: suyas, almacenes: almacenes.filter((a) => suyas.some((e) => e.id === a.empresaId)) };
  }

  // Encargado y empleado: sus almacenes asignados y las empresas a las que pertenecen
  const delGerente = new Set(empresas.filter((e) => e.usuarioId === usuario.gerenteId).map((e) => e.id));
  const asignados = almacenes.filter((a) => usuario.almacenIds?.includes(a.id) && delGerente.has(a.empresaId));
  return { empresas: empresas.filter((e) => asignados.some((a) => a.empresaId === e.id)), almacenes: asignados };
}

module.exports = function contexto(req, res, next) {
  const { empresas, almacenes } = alcance(req.usuario);
  const ids = new Set(empresas.map((e) => e.id));
  const idsAlmacenes = new Set(almacenes.map((a) => a.id));
  const empresaActiva = empresas.find((e) => e.id === req.session.empresaId) || null;

  const esMio = (r) => ids.has(r.empresaId);
  const enAmbito = (r) => esMio(r) && (!empresaActiva || r.empresaId === empresaActiva.id);

  // Existencias "producto:almacén" limitadas a mis almacenes
  const existencias = () => new Map(
    [...inventario.calcularExistencias()].filter(([k]) => idsAlmacenes.has(Number(k.split(':')[1]))),
  );

  // Productos que me interesan: los que tienen presencia en mis almacenes o aún no están en ninguno
  function misProductos(ex = existencias()) {
    const enAlgunSitio = new Set([...inventario.calcularExistencias().keys()].map((k) => Number(k.split(':')[0])));
    const enLosMios = new Set([...ex.keys()].map((k) => Number(k.split(':')[0])));
    return m.productos.todos()
      .filter(enAmbito)
      .filter((p) => enLosMios.has(p.id) || !enAlgunSitio.has(p.id));
  }

  Object.assign(req, {
    misEmpresas: empresas,
    misAlmacenes: almacenes,
    empresaActiva,
    // ¿El registro es de una de mis empresas?
    esMio,
    // ¿Además hay que mostrarlo según la empresa elegida en el menú?
    enAmbito,
    esMiAlmacen: (a) => idsAlmacenes.has(a.id),
    puede: (permiso) => puede(req.usuario.rol, permiso),
    existencias,
    misProductos,
  });

  let totalAlertas = 0;
  if (req.puede('productos.ver')) {
    const ex = existencias();
    totalAlertas = misProductos(ex)
      .filter((p) => inventario.estadoStock(inventario.stockProducto(p.id, ex), p.stockMinimo) !== 'correcto')
      .length;
  }

  Object.assign(res.locals, {
    formato,
    ROLES,
    puede: req.puede,
    empresasMenu: empresas,
    empresaActiva,
    totalAlertas,
    // El aviso se muestra una sola vez
    aviso: req.session.aviso || null,
  });
  delete req.session.aviso;
  next();
};
