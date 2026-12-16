const m = require('../models');
const { normalizar } = require('../utils/formato');

const aSlug = (t) => normalizar(t).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

module.exports = {
  nombre: 'categorias',
  modelo: m.categorias,

  // Cada empresa tiene sus propias categorías
  filas: (req) => m.categorias.todos().filter(req.enAmbito).map((c) => ({
    ...c,
    empresa: m.empresas.buscar(c.empresaId).razonSocial,
    numProductos: m.productos.todos().filter((p) => p.categoriaId === c.id).length,
  })),
  textoBusqueda: (c) => `${c.nombre} ${c.slug} ${c.descripcion} ${c.empresa}`,
  esVisible: (c, req) => req.esMio(c),
  opciones: (req) => ({ empresas: req.misEmpresas }),
  valoresNuevos: (req) => ({ empresaId: req.empresaActiva?.id }),

  validar(v, { req, registro }) {
    const nombre = v.texto('nombre', { obligatorio: true, max: 60 });
    const empresa = v.referencia('empresaId', m.empresas, {
      obligatorio: true,
      permitido: (e) => req.misEmpresas.includes(e),
    });
    const slug = aSlug(v.texto('slug', { max: 60 }) || nombre);
    v.valores.slug = slug;
    if (nombre && !slug) v.error('slug', 'Usa letras o números.');
    if (m.categorias.todos().some((c) => c.slug === slug && c.empresaId === empresa?.id && c.id !== registro?.id)) {
      v.error('slug', 'Ese identificador ya existe en la empresa.');
    }
    v.texto('descripcion', { max: 300 });
    if (registro && empresa && empresa.id !== registro.empresaId && enUso(registro.id)) {
      v.error('empresaId', 'No se puede cambiar: la categoría está en uso.');
    }
  },

  impedimentoBorrado: (c) => (m.productos.todos().some((p) => p.categoriaId === c.id)
    ? `No se puede eliminar ${c.nombre}: tiene productos.` : null),
  alEliminar(c) {
    for (const a of m.almacenes.todos().filter((x) => x.categoriaId === c.id)) {
      m.almacenes.actualizar(a.id, { categoriaId: null });
    }
  },
};

function enUso(id) {
  return m.productos.todos().some((p) => p.categoriaId === id)
    || m.almacenes.todos().some((a) => a.categoriaId === id);
}
