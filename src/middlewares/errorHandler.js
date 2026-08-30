/**
 * src/middlewares/errorHandler.js
 *
 * Middleware global de errores. Traduce cualquier error (AppError de
 * negocio, error de Multer, validación de Mongoose, duplicado de índice,
 * o error no controlado) a una respuesta JSON consistente. Todo se
 * registra con Winston (nunca console.log/error directamente).
 */

const multer = require('multer');
const { AppError } = require('../errors');
const config = require('../config');
const logger = require('../logger');

function errorHandler(err, req, res, next) { // eslint-disable-line no-unused-vars
  // Errores de negocio (incluye NotFoundError, InvalidStateError, etc.)
  if (err instanceof AppError) {
    logger.warn(err.message, { errorCode: err.errorCode, statusCode: err.statusCode, path: req.originalUrl });
    return res.status(err.statusCode).json({ error: err.message, errorCode: err.errorCode });
  }

  // Errores propios de Multer (ej: LIMIT_FILE_SIZE)
  if (err instanceof multer.MulterError) {
    logger.warn(`Multer: ${err.message}`, { code: err.code, path: req.originalUrl });
    const statusCode = err.code === 'LIMIT_FILE_SIZE' ? 413 : 400;
    return res.status(statusCode).json({ error: err.message, errorCode: `MULTER_${err.code}` });
  }

  // Validación de Mongoose
  if (err.name === 'ValidationError') {
    const messages = Object.values(err.errors).map((e) => e.message);
    logger.warn('Error de validación de Mongoose', { messages, path: req.originalUrl });
    return res.status(400).json({ error: messages.join('. '), errorCode: 'VALIDATION_ERROR' });
  }

  // Duplicado de índice único
  if (err.code === 11000) {
    const field = Object.keys(err.keyValue || {})[0];
    logger.warn('Duplicado de índice único', { field, path: req.originalUrl });
    return res.status(409).json({
      error: `El valor de "${field}" ya está en uso`,
      errorCode: 'DUPLICATE_KEY',
    });
  }

  // No controlado: nunca se expone el detalle real fuera de development
  logger.error('Error no controlado', { message: err.message, stack: err.stack, path: req.originalUrl });

  return res.status(500).json({
    error: 'Error interno del servidor',
    errorCode: 'INTERNAL_ERROR',
    ...(config.env === 'development' && { detail: err.message }),
  });
}

module.exports = errorHandler;
