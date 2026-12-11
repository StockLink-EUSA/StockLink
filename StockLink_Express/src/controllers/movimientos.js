const m = require('../models');
const inventario = require('../models/inventario');
const { EMPLEADO } = require('../utils/permisos');

const TIPOS = ['entrada', 'salida', 'traspaso'];

module.exports = {
  nombre: 'movimientos',
  modelo: m.movimientos,
  filtros: ['tipo', 'almacen'],

  filas(req) {
    return m.movimientos.todos()
      .filter((mov) => visible(mov, req))
      .map((mov) => {
        const producto = m.productos.buscar(mov.productoId);
        return {
          ...mov,
          producto,
          empresaId: producto.empresaId,
          almacen: String(mov.almacenId),
          nombreAlmacen: m.almacenes.buscar(mov.almacenId).nombre,
          nombreDestino: mov.destinoId ? m.almacenes.buscar(mov.destinoId).nombre : null,
          modificable: modificable(mov, req),
        };
      })
      .filter(req.enAmbito)
      .sort((a, b) => b.fecha.localeCompare(a.fecha) || b.id - a.id);
  },
  textoBusqueda: (f) => `${f.producto.nombre} ${f.producto.referencia} ${f.motivo} ${f.documento} ${f.usuario}`,
  // El origen debe ser un almacén propio; el destino puede ser cualquiera de la empresa
  // Las empresas inactivas no admiten movimientos: no se ofrecen sus productos ni almacenes
  opciones: (req) => {
    const admite = (r) => req.enAmbito(r) && !inactiva(r.empresaId);
    return {
      productos: m.productos.todos().filter(admite),
      almacenes: req.misAlmacenes.filter(admite),
      destinos: m.almacenes.todos().filter(admite),
    };
  },
  esVisible: (mov, req) => visible(mov, req),
  esModificable: (mov, req) => modificable(mov, req),
  valoresNuevos: () => ({ fecha: new Date().toLocaleDateString('sv-SE', { timeZone: 'Europe/Madrid' }) }),

  validar(v, { req, registro }) {
    const mio = { obligatorio: true, permitido: req.esMio };
    const tipo = v.opcion('tipo', TIPOS, { obligatorio: true });
    if (tipo === 'traspaso' && !req.puede('movimientos.traspasar')) v.error('tipo', 'No tienes permiso para hacer traspasos.');
    v.fecha('fecha');
    const producto = v.referencia('productoId', m.productos, mio);
    const origen = v.referencia('almacenId', m.almacenes, { obligatorio: true, permitido: req.esMiAlmacen });
    let destino;
    if (tipo === 'traspaso') {
      destino = v.referencia('destinoId', m.almacenes, mio);
      if (destino && destino.id === origen?.id) v.error('destinoId', 'Elige un almacén distinto al de origen.');
    } else {
      v.valores.destinoId = null;
    }
    v.numero('cantidad', { obligatorio: true, min: 1, entero: true });
    v.texto('documento', { max: 40 });
    v.texto('motivo', { max: 300 });

    if (producto && inactiva(producto.empresaId)) v.error('productoId', 'La empresa está inactiva: no admite movimientos.');
    if (producto && origen && origen.empresaId !== producto.empresaId) v.error('almacenId', 'El almacén no es de la empresa del producto.');
    if (producto && destino && destino.empresaId !== producto.empresaId) v.error('destinoId', 'El almacén no es de la empresa del producto.');
    if (!v.valido()) return;

    const otros = m.movimientos.todos().filter((x) => x.id !== registro?.id);
    const problema = inventario.comprobarMovimientos(
      [...otros, v.valores],
      [v.valores.almacenId, v.valores.destinoId, registro?.almacenId, registro?.destinoId],
    );
    if (problema) v.error('cantidad', problema);
  },
  alCrear: (req) => ({ usuario: req.usuario.nombre, usuarioId: req.usuario.id }),

  impedimentoBorrado(mov) {
    return inventario.comprobarMovimientos(
      m.movimientos.todos().filter((x) => x.id !== mov.id),
      [mov.almacenId, mov.destinoId],
    );
  },
};

// Se ven los movimientos que entran o salen de mis almacenes. El empleado, solo los suyos.
function visible(mov, req) {
  if (req.usuario.rol === EMPLEADO && mov.usuarioId !== req.usuario.id) return false;
  return [mov.almacenId, mov.destinoId].some((id) => id && req.esMiAlmacen({ id }));
}

// Solo se corrigen los que parten de mis almacenes y son de una empresa activa
function modificable(mov, req) {
  return req.puede('movimientos.editar') && req.esMiAlmacen({ id: mov.almacenId })
    && !inactiva(m.productos.buscar(mov.productoId).empresaId);
}

function inactiva(empresaId) {
  return m.empresas.buscar(empresaId).estado === 'inactiva';
}
