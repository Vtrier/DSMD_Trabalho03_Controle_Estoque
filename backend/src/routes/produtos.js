const { Router } = require('express');
const { autenticar, autorizarPerfil } = require('../middlewares/auth');
const ctrl = require('../controllers/produtosController');

const router = Router();

router.use(autenticar);

router.get('/',    ctrl.listar);
router.get('/:id', ctrl.buscarPorId);

router.patch('/:id/quantidade', ctrl.alterarQuantidade);

router.post('/',    autorizarPerfil('ADMIN'), ctrl.criar);
router.put('/:id',  autorizarPerfil('ADMIN'), ctrl.atualizar);
router.delete('/:id', autorizarPerfil('ADMIN'), ctrl.deletar);

module.exports = router;
