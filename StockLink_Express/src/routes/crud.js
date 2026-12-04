// Todas las secciones comparten las mismas rutas:
//   GET  /seccion                  listado + formulario de alta
//   GET  /seccion?editar=ID        listado + formulario de edición
//   POST /seccion                  crear
//   POST /seccion/ID               guardar cambios
//   POST /seccion/ID/eliminar      borrar
const { Router } = require('express');
const crearControlador = require('../controllers/crearControlador');

module.exports = function crearRutasCrud(seccion) {
  const router = Router();
  const c = crearControlador(seccion);

  router.get('/', c.listar);
  router.post('/', c.crear);
  router.post('/:id', c.actualizar);
  router.post('/:id/eliminar', c.eliminar);

  return router;
};
