const { Router } = require('express');
const { soloInvitados } = require('../middlewares/auth');
const auth = require('../controllers/auth');
const recuperar = require('../controllers/recuperar');

const router = Router();

router.get('/login', soloInvitados, auth.verLogin);
router.post('/login', soloInvitados, auth.entrar);
router.get('/registro', soloInvitados, auth.verRegistro);
router.post('/registro', soloInvitados, auth.registrar);
router.get('/recuperar', soloInvitados, recuperar.verSolicitud);
router.post('/recuperar', soloInvitados, recuperar.solicitar);
router.get('/restablecer/:codigo', soloInvitados, recuperar.verCambio);
router.post('/restablecer/:codigo', soloInvitados, recuperar.cambiar);
router.post('/logout', auth.salir);

module.exports = router;
