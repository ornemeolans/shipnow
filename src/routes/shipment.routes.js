const { Router } = require('express');
const shipmentController = require('../controllers/shipment.controller');
const upload = require('../middlewares/upload');
const { authenticate } = require('../middlewares/auth');

const router = Router();

router.get('/', shipmentController.list);
router.get('/:id', shipmentController.getById);
router.post('/', authenticate, shipmentController.create);
router.patch('/:id', authenticate, shipmentController.update);
router.patch('/:id/tracking', authenticate, shipmentController.updateTracking);
router.post('/:id/proof', authenticate, upload.single('file'), shipmentController.uploadProof);
router.delete('/:id', authenticate, shipmentController.remove);

module.exports = router;
