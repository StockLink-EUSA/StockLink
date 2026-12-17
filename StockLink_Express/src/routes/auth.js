const { Router } = require('express');

const { soloInvitados } = require('../middlewares/auth');
const intentosLogin = require('../middlewares/intentosLogin');

const auth = require('../controllers/auth');
const recuperar = require('../controllers/recuperar');

const router = Router();

router.get('/login', soloInvitados, auth.verLogin);

// Controlamos los intentos antes de ejecutar el inicio de sesión.
router.post(
  '/login',
  soloInvitados,
  intentosLogin,
  auth.entrar
);

router.get('/registro', soloInvitados, auth.verRegistro);
router.post('/registro', soloInvitados, auth.registrar);

router.get('/recuperar', soloInvitados, recuperar.verSolicitud);
router.post('/recuperar', soloInvitados, recuperar.solicitar);

router.get('/restablecer/:codigo', soloInvitados, recuperar.verCambio);
router.post('/restablecer/:codigo', soloInvitados, recuperar.cambiar);

router.post('/logout', auth.salir);

module.exports = router;