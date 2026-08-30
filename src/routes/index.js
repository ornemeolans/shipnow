const { Router } = require('express');
const userRoutes = require('./user.routes');
const shipmentRoutes = require('./shipment.routes');
const authRoutes = require('./auth.routes');
const mockRoutes = require('./mock.routes');
const logRoutes = require('./log.routes');

const router = Router();

router.use('/users', userRoutes);
router.use('/shipments', shipmentRoutes);
router.use('/auth', authRoutes);
router.use('/mocks', mockRoutes);
router.use('/logs', logRoutes);

module.exports = router;
