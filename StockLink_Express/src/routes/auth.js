const { Router } = require('express');
const { soloInvitados } = require('../middlewares/auth');
const auth = require('../controllers/auth');

const router = Router();

router.get('/login', soloInvitados, auth.verLogin);
router.post('/login', soloInvitados, auth.entrar);
router.get('/registro', soloInvitados, auth.verRegistro);
router.post('/registro', soloInvitados, auth.registrar);
router.post('/logout', auth.salir);

module.exports = router;
