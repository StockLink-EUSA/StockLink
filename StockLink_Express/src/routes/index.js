// Mapa de todas las rutas de la aplicación.
const { Router } = require('express');
const { requiereSesion } = require('../middlewares/auth');
const contexto = require('../middlewares/contexto');
const crearRutasCrud = require('./crud');
const auth = require('./auth');
const panel = require('../controllers/panel');
const perfil = require('../controllers/perfil');
const configuracion = require('../controllers/configuracion');
const imagenProducto = require('../controllers/imagenProducto');
const { autorizar } = require('../middlewares/permisos');

const router = Router();

router.get('/', (req, res) => res.redirect('/panel'));
router.use(auth);

// A partir de aquí hace falta haber iniciado sesión
const privadas = Router();
privadas.get('/panel', panel.ver);
privadas.get('/productos/:id/imagen', autorizar('productos.ver'), imagenProducto);
privadas.get('/perfil', perfil.ver);
privadas.post('/perfil', perfil.guardar);
privadas.get('/configuracion', autorizar('configuracion.editar'), configuracion.ver);
privadas.post('/configuracion', autorizar('configuracion.editar'), configuracion.guardar);
privadas.post('/empresa-activa', panel.cambiarEmpresa);
for (const recurso of ['usuarios', 'empresas', 'almacenes', 'categorias', 'productos', 'movimientos']) {
  privadas.use(`/${recurso}`, crearRutasCrud(require(`../controllers/${recurso}`)));
}

const RUTAS_PRIVADAS = ['/panel', '/empresa-activa', '/empresas', '/almacenes', '/categorias', '/productos', '/movimientos', '/usuarios', '/perfil', '/configuracion'];
router.use(RUTAS_PRIVADAS, requiereSesion, contexto);
router.use(privadas);

module.exports = router;
