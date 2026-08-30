const { Router } = require('express');
const logController = require('../controllers/log.controller');
const { authenticate, requireRole } = require('../middlewares/auth');
const { ROLES } = require('../utils/constants');

const router = Router();

// Endpoint interno: solo ADMIN autenticado puede ver logs recientes.
router.get('/recent', authenticate, requireRole(ROLES.ADMIN), logController.recent);

module.exports = router;
