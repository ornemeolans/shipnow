const { Router } = require('express');
const mockController = require('../controllers/mock.controller');
const { authenticate, requireRole } = require('../middlewares/auth');
const { ROLES } = require('../utils/constants');

const router = Router();

// Endpoints internos: solo ADMIN autenticado puede generar mocks.
router.post('/users', authenticate, requireRole(ROLES.ADMIN), mockController.createUsers);
router.post('/shipments', authenticate, requireRole(ROLES.ADMIN), mockController.createShipments);

module.exports = router;
