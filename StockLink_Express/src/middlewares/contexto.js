// Datos que necesitan todas las vistas privadas: menú, empresa activa y avisos.
const m = require('../models');
const inventario = require('../models/inventario');
const formato = require('../utils/formato');

module.exports = function contexto(req, res, next) {
  // Cada usuario solo ve sus propias empresas y lo que cuelga de ellas
  const empresas = m.empresas.todos().filter((e) => e.usuarioId === req.session.usuarioId);
  const ids = new Set(empresas.map((e) => e.id));
  const empresaActiva = empresas.find((e) => e.id === req.session.empresaId) || null;
  const existencias = inventario.calcularExistencias();

  Object.assign(req, {
    misEmpresas: empresas,
    empresaActiva,
    // ¿El registro es de una empresa mía?
    esMio: (r) => ids.has(r.empresaId),
    // ¿Además hay que mostrarlo según la empresa elegida en el menú?
    enAmbito: (r) => ids.has(r.empresaId) && (!empresaActiva || r.empresaId === empresaActiva.id),
  });

  Object.assign(res.locals, {
    formato,
    empresasMenu: empresas,
    empresaActiva,
    totalAlertas: m.productos.todos()
      .filter(req.enAmbito)
      .filter((p) => inventario.estadoStock(inventario.stockProducto(p.id, existencias), p.stockMinimo) !== 'correcto')
      .length,
    // El aviso se muestra una sola vez
    aviso: req.session.aviso || null,
  });
  delete req.session.aviso;
  next();
};
