const { Router } = require('express');
const userController = require('../controllers/user.controller');
const upload = require('../middlewares/upload');
const { authenticate } = require('../middlewares/auth');

const router = Router();

router.get('/', userController.list);
router.get('/:id', userController.getById);
router.post('/', userController.create);
router.patch('/:id', authenticate, userController.update);
router.delete('/:id', authenticate, userController.remove);
router.post('/:id/documents', authenticate, upload.single('file'), userController.uploadDocument);

module.exports = router;
