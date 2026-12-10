const m = require('../models');
const inventario = require('../models/inventario');
const movimientos = require('./movimientos');

function ver(req, res) {
  // El administrador no tiene inventario: su inicio es la gestión de usuarios
  if (!req.puede('panel.ver')) return res.redirect('/usuarios');
  const ex = req.existencias();

  const productos = req.misProductos(ex).map((p) => {
    const stock = inventario.stockProducto(p.id, ex);
    const almacenes = req.misAlmacenes
      .filter((a) => ex.has(`${p.id}:${a.id}`))
      .map((a) => a.nombre);
    return { ...p, stock, estado: inventario.estadoStock(stock, p.stockMinimo), almacenes: almacenes.join(', ') || '—' };
  });

  const almacenes = req.misAlmacenes.filter(req.enAmbito).map((a) => {
    const ocupadas = inventario.ocupacionAlmacen(a.id, ex);
    return { ...a, ocupadas, categoria: m.categorias.buscar(a.categoriaId)?.nombre, ...inventario.estadoAlmacen(ocupadas, a.capacidad) };
  });

  res.render('pages/panel/index', {
    resumen: {
      referencias: productos.length,
      unidades: productos.reduce((s, p) => s + p.stock, 0),
      valor: productos.reduce((s, p) => s + p.stock * p.precioCoste, 0),
      criticas: productos.filter((p) => p.estado === 'critico').length,
    },
    alertas: productos.filter((p) => p.estado !== 'correcto'),
    ultimos: movimientos.filas(req).slice(0, 5),
    almacenes,
  });
}

function cambiarEmpresa(req, res) {
  const empresa = req.misEmpresas.find((e) => e.id === Number(req.body.empresaId));
  if (empresa) req.session.empresaId = empresa.id;
  else delete req.session.empresaId;

  // Solo se vuelve a rutas conocidas (evita redirecciones a otras webs)
  const volver = ['/panel', '/productos', '/categorias', '/almacenes', '/movimientos', '/empresas', '/usuarios', '/perfil'];
  res.redirect(volver.includes(req.body.volver) ? req.body.volver : '/panel');
}

module.exports = { ver, cambiarEmpresa };
