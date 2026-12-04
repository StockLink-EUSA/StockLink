const m = require('../models');
const inventario = require('../models/inventario');

module.exports = {
  nombre: 'almacenes',
  modelo: m.almacenes,
  filtros: ['empresa'],
  campoFiltro: { empresa: 'empresaId' },

  filas(req) {
    const ex = inventario.calcularExistencias();
    return m.almacenes.todos()
      .filter(req.enAmbito)
      .map((a) => {
        const ocupadas = inventario.ocupacionAlmacen(a.id, ex);
        return {
          ...a,
          empresa: m.empresas.buscar(a.empresaId).razonSocial,
          ocupadas,
          ...inventario.estadoAlmacen(ocupadas, a.capacidad),
        };
      });
  },
  textoBusqueda: (a) => `${a.nombre} ${a.ciudad} ${a.empresa}`,
  esVisible: (r, req) => req.esMio(r),
  opciones: (req) => ({ empresas: req.misEmpresas, categorias: m.categorias.todos() }),
  valoresNuevos: (req) => ({ empresaId: req.empresaActiva?.id }),

  validar(v, { req, registro }) {
    v.texto('nombre', { obligatorio: true, max: 80 });
    const empresa = v.referencia('empresaId', m.empresas, {
      obligatorio: true,
      permitido: (e) => req.misEmpresas.includes(e),
    });
    v.texto('direccion');
    v.texto('ciudad', { obligatorio: true, max: 80 });
    const capacidad = v.numero('capacidad', { obligatorio: true, min: 1, entero: true });
    v.referencia('categoriaId', m.categorias);

    if (!registro) return;
    const ocupadas = inventario.ocupacionAlmacen(registro.id);
    if (capacidad !== null && capacidad < ocupadas) v.error('capacidad', `Ya hay ${ocupadas} uds. almacenadas.`);
    if (empresa && empresa.id !== registro.empresaId && enUso(registro.id)) {
      v.error('empresaId', 'No se puede cambiar: el almacén tiene stock o movimientos.');
    }
  },

  impedimentoBorrado: (a) => (enUso(a.id) ? `No se puede eliminar ${a.nombre}: tiene stock o movimientos.` : null),
};

function enUso(id) {
  return m.existenciasIniciales.todos().some((e) => e.almacenId === id)
    || m.movimientos.todos().some((mov) => mov.almacenId === id || mov.destinoId === id);
}
