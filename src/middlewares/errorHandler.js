/**
 * src/middlewares/errorHandler.js
 *
 * Middleware central de errores. Los Controllers hacen next(err) y
 * todo termina acá: se traduce AppError (errores de negocio) a su
 * status code, y cualquier otro error no controlado a un 500 genérico
 * (sin filtrar detalles internos en producción).
 */

const AppError = require('../utils/AppError');
const config = require('../config');

function errorHandler(err, req, res, next) { // eslint-disable-line no-unused-vars
  if (err instanceof AppError) {
    return res.status(err.statusCode).json({ error: err.message });
  }

  // Error de validación de Mongoose
  if (err.name === 'ValidationError') {
    const messages = Object.values(err.errors).map((e) => e.message);
    return res.status(400).json({ error: messages.join('. ') });
  }

  // Duplicado de índice único de Mongo (ej: sku o email repetido)
  if (err.code === 11000) {
    const field = Object.keys(err.keyValue || {})[0];
    return res.status(409).json({ error: `El valor de "${field}" ya está en uso` });
  }

  console.error('[unhandled error]', err);

  return res.status(500).json({
    error: 'Error interno del servidor',
    ...(config.env === 'development' && { detail: err.message }),
  });
}

module.exports = errorHandler;
