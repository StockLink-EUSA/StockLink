const m = require('../models');
const { normalizar } = require('../utils/formato');

const aSlug = (t) => normalizar(t).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

module.exports = {
  nombre: 'categorias',
  modelo: m.categorias,

  // Las categorías son comunes; el recuento de productos respeta la empresa activa
  filas: (req) => m.categorias.todos().map((c) => ({
    ...c,
    numProductos: m.productos.todos()
      .filter((p) => p.categoriaId === c.id && req.enAmbito(p))
      .length,
  })),
  textoBusqueda: (c) => `${c.nombre} ${c.slug} ${c.descripcion}`,

  validar(v, { registro }) {
    const nombre = v.texto('nombre', { obligatorio: true, max: 60 });
    const slug = aSlug(v.texto('slug', { max: 60 }) || nombre);
    v.valores.slug = slug;
    if (nombre && !slug) v.error('slug', 'Usa letras o números.');
    if (m.categorias.todos().some((c) => c.slug === slug && c.id !== registro?.id)) v.error('slug', 'Ese identificador ya existe.');
    v.texto('descripcion', { max: 300 });
  },

  impedimentoBorrado: (c) => (m.productos.todos().some((p) => p.categoriaId === c.id)
    ? `No se puede eliminar ${c.nombre}: tiene productos.` : null),
  alEliminar(c) {
    for (const a of m.almacenes.todos().filter((x) => x.categoriaId === c.id)) {
      m.almacenes.actualizar(a.id, { categoriaId: null });
    }
  },
};
