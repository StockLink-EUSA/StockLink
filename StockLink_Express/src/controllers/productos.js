const m = require('../models');
const inventario = require('../models/inventario');
const imagenes = require('../utils/imagenes');

module.exports = {
  nombre: 'productos',
  modelo: m.productos,
  filtros: ['categoria', 'estado'],
  campoFiltro: { categoria: 'categoriaId' },

  filas(req) {
    const ex = req.existencias();
    return req.misProductos(ex)
      .map((p) => {
        const stock = inventario.stockProducto(p.id, ex);
        return {
          ...p,
          categoria: m.categorias.buscar(p.categoriaId).nombre,
          stock,
          // Unidades en cada uno de mis almacenes
          desglose: req.misAlmacenes
            .map((a) => ({ nombre: a.nombre, unidades: ex.get(`${p.id}:${a.id}`) || 0 }))
            .filter((a) => a.unidades > 0),
          estado: inventario.estadoStock(stock, p.stockMinimo),
        };
      });
  },
  textoBusqueda: (p) => `${p.nombre} ${p.referencia}`,
  esVisible: (r, req) => req.esMio(r),
  opciones: (req) => ({ empresas: req.misEmpresas, categorias: m.categorias.todos().filter(req.esMio) }),
  valoresNuevos: (req) => ({ empresaId: req.empresaActiva?.id }),

  validar(v, { req, registro }) {
    v.texto('nombre', { obligatorio: true, max: 80 });
    const referencia = v.texto('referencia', { obligatorio: true, max: 20 }).toUpperCase();
    v.valores.referencia = referencia;
    const empresa = v.referencia('empresaId', m.empresas, {
      obligatorio: true,
      permitido: (e) => req.misEmpresas.includes(e),
    });
    v.referencia('categoriaId', m.categorias, { obligatorio: true, permitido: (c) => c.empresaId === empresa?.id });
    if (empresa && m.productos.todos().some((p) => p.empresaId === empresa.id && p.referencia === referencia && p.id !== registro?.id)) {
      v.error('referencia', 'Esa referencia ya existe en la empresa.');
    }
    v.numero('precioCoste', { obligatorio: true });
    v.numero('precioVenta');
    v.numero('stockMinimo', { obligatorio: true, entero: true });
    v.texto('descripcion', { max: 500 });
    if (registro && empresa && empresa.id !== registro.empresaId && enUso(registro.id)) {
      v.error('empresaId', 'No se puede cambiar: el producto tiene stock o movimientos.');
    }
    validarImagen(v, req, registro);
  },
  alCrear: () => ({ imagenAlt: '' }),

  impedimentoBorrado: (p) => (enUso(p.id) ? `No se puede eliminar ${p.nombre}: tiene stock o movimientos.` : null),
  alEliminar: (p) => imagenes.borrar(p.archivoImagen),
};

// El archivo solo se escribe si todo el formulario es correcto
function validarImagen(v, req, registro) {
  const datos = req.file?.buffer;
  if (req.errorImagen) v.error('imagenArchivo', req.errorImagen);
  else if (datos && !imagenes.extension(datos)) v.error('imagenArchivo', 'Usa una imagen JPG, PNG o WebP.');
  if (!v.valido()) return;

  const quitar = req.body.quitarImagen === 'si';
  if (!datos && !quitar) return;
  imagenes.borrar(registro?.archivoImagen);
  v.valores.archivoImagen = datos ? imagenes.guardar(datos) : '';
  // Sustituye a la imagen de ejemplo, si la había
  v.valores.imagen = '';
}

function enUso(id) {
  return m.existenciasIniciales.todos().some((e) => e.productoId === id)
    || m.movimientos.todos().some((mov) => mov.productoId === id);
}
