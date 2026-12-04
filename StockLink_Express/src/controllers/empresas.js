const m = require('../models');

module.exports = {
  nombre: 'empresas',
  modelo: m.empresas,
  filtros: ['estado'],

  esVisible: (e, req) => e.usuarioId === req.session.usuarioId,
  alCrear: (req) => ({ usuarioId: req.session.usuarioId }),

  filas: (req) => req.misEmpresas.map((e) => ({
    ...e,
    numAlmacenes: m.almacenes.todos().filter((a) => a.empresaId === e.id).length,
  })),
  textoBusqueda: (e) => `${e.razonSocial} ${e.cif} ${e.email}`,

  validar(v, { registro }) {
    v.texto('razonSocial', { obligatorio: true });
    const cif = v.texto('cif', { obligatorio: true, max: 15 }).toUpperCase();
    v.valores.cif = cif;
    if (m.empresas.todos().some((e) => e.cif === cif && e.id !== registro?.id)) v.error('cif', 'Ya existe una empresa con este CIF.');
    v.email('email', { obligatorio: true });
    v.texto('telefono', { max: 20 });
    v.texto('direccion');
    v.opcion('estado', ['activa', 'inactiva'], { obligatorio: true });
  },

  impedimentoBorrado(e) {
    const enUso = m.almacenes.todos().some((a) => a.empresaId === e.id)
      || m.productos.todos().some((p) => p.empresaId === e.id);
    return enUso ? `No se puede eliminar ${e.razonSocial}: tiene almacenes o productos.` : null;
  },
  alEliminar(e, req) {
    if (req.session.empresaId === e.id) delete req.session.empresaId;
  },
};
