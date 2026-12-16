// Controlador genérico. Cada sección (productos, almacenes...) solo define lo
// que la hace diferente: cómo listar, validar y cuándo se puede borrar.
const config = require('../config');
const validador = require('../utils/validar');
const { normalizar } = require('../utils/formato');
const { sinPermiso } = require('../middlewares/permisos');

module.exports = function crearControlador(seccion) {
  const { nombre, modelo } = seccion;

  function pintar(req, res, { registro = null, valores, errores = {}, estado = 200 } = {}) {
    const filtros = {};
    for (const campo of ['q', ...(seccion.filtros || [])]) {
      filtros[campo] = typeof req.query[campo] === 'string' ? req.query[campo] : '';
    }

    let filas = seccion.filas(req);
    const q = normalizar(filtros.q.trim());
    if (q) filas = filas.filter((f) => normalizar(seccion.textoBusqueda(f)).includes(q));
    for (const campo of seccion.filtros || []) {
      if (filtros[campo]) filas = filas.filter((f) => String(f[seccion.campoFiltro?.[campo] || campo]) === filtros[campo]);
    }

    const total = filas.length;
    const paginas = Math.max(1, Math.ceil(total / config.porPagina));
    const pagina = Math.min(paginas, Math.max(1, parseInt(req.query.pagina, 10) || 1));
    const desde = (pagina - 1) * config.porPagina;

    res.status(estado).render(`pages/${nombre}/index`, {
      filas: filas.slice(desde, desde + config.porPagina),
      filtros,
      paginacion: { total, pagina, paginas, desde: total ? desde + 1 : 0, hasta: Math.min(desde + config.porPagina, total) },
      registro,
      valores: valores || registro || seccion.valoresNuevos?.(req) || {},
      errores,
      ...seccion.opciones?.(req),
    });
  }

  function buscarOFallar(req, id) {
    const registro = modelo.buscar(id);
    // Un registro de otro usuario se trata como si no existiera
    if (!registro || seccion.esVisible?.(registro, req) === false) {
      const error = new Error('El registro no existe.');
      error.status = 404;
      throw error;
    }
    return registro;
  }

  // Para modificar o borrar no basta con ver el registro
  function buscarModificable(req, id) {
    const registro = buscarOFallar(req, id);
    if (seccion.esModificable?.(registro, req) === false) throw sinPermiso();
    return registro;
  }

  function terminar(req, res, texto, tipo = 'correcto') {
    req.session.aviso = { texto, tipo };
    res.redirect(`/${nombre}`);
  }

  function guardar(req, res, registro) {
    const v = validador(req.body);
    seccion.validar(v, { req, registro });
    if (!v.valido()) {
      return pintar(req, res, { registro, valores: v.valores, errores: v.errores, estado: 422 });
    }
    if (registro) modelo.actualizar(registro.id, v.valores);
    else modelo.crear({ ...v.valores, ...seccion.alCrear?.(req, res) });
    terminar(req, res, registro ? 'Cambios guardados.' : 'Registro creado.');
  }

  return {
    listar(req, res) {
      if (req.query.editar && !req.puede(`${nombre}.editar`)) throw sinPermiso();
      const registro = req.query.editar ? buscarModificable(req, req.query.editar) : null;
      pintar(req, res, { registro });
    },
    crear(req, res) {
      guardar(req, res, null);
    },
    actualizar(req, res) {
      guardar(req, res, buscarModificable(req, req.params.id));
    },
    eliminar(req, res) {
      const registro = buscarModificable(req, req.params.id);
      const impedimento = seccion.impedimentoBorrado?.(registro);
      if (impedimento) return terminar(req, res, impedimento, 'error');
      modelo.eliminar(registro.id);
      seccion.alEliminar?.(registro, req);
      terminar(req, res, 'Registro eliminado.');
    },
  };
};
