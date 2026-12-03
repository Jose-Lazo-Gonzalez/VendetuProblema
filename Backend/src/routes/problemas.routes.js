const { Router } = require('express');
const ctrl = require('../controllers/problemas.controller');

const router = Router();

router.get('/', ctrl.listar);
router.get('/:id', ctrl.obtener);
router.post('/', ctrl.crear);
router.put('/:id', ctrl.modificar);
router.patch('/:id/cancelar', ctrl.cancelar);

module.exports = router;