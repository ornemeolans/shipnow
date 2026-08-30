/**
 * src/middlewares/auth.js
 * Decodifica el JWT y setea req.user. requireRole restringe endpoints
 * internos/sensibles (mocks, logs, cambios de rol, tracking, uploads).
 */

const jwt = require('jsonwebtoken');
const config = require('../config');
const { UnauthorizedError, ForbiddenError } = require('../errors');

function authenticate(req, res, next) {
  try {
    const header = req.headers.authorization;
    if (!header || !header.startsWith('Bearer ')) {
      throw new UnauthorizedError('Token no proporcionado');
    }
    const token = header.split(' ')[1];
    const payload = jwt.verify(token, config.jwt.secret);
    req.user = payload;
    next();
  } catch (err) {
    if (err instanceof UnauthorizedError) return next(err);
    next(new UnauthorizedError('Token inválido o expirado'));
  }
}

function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return next(new ForbiddenError('No tenés permisos para acceder a este recurso'));
    }
    next();
  };
}

module.exports = { authenticate, requireRole };
