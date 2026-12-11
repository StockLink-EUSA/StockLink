// Todas las secciones comparten las mismas rutas:
//   GET  /seccion                  listado + formulario de alta
//   GET  /seccion?editar=ID        listado + formulario de edición
//   POST /seccion                  crear
//   POST /seccion/ID               guardar cambios
//   POST /seccion/ID/eliminar      borrar
// Cada ruta exige el permiso "seccion.accion" de utils/permisos.js
const { Router } = require('express');
const crearControlador = require('../controllers/crearControlador');
const { autorizar } = require('../middlewares/permisos');

module.exports = function crearRutasCrud(seccion) {
  const router = Router();
  const c = crearControlador(seccion);
  const para = (accion) => autorizar(`${seccion.nombre}.${accion}`);

  router.get('/', para('ver'), c.listar);
  router.post('/', para('crear'), c.crear);
  router.post('/:id', para('editar'), c.actualizar);
  router.post('/:id/eliminar', para('eliminar'), c.eliminar);

  return router;
};
