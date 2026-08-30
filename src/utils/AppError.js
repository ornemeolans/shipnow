/**
 * src/utils/AppError.js
 *
 * Error de aplicación con status code HTTP asociado. Los Services lanzan
 * este tipo de error cuando algo de negocio falla (ej: "producto no
 * encontrado", "email ya registrado"). El middleware de errores central
 * lo traduce a una respuesta HTTP consistente.
 */

class AppError extends Error {
  constructor(message, statusCode = 400) {
    super(message);
    this.name = 'AppError';
    this.statusCode = statusCode;
    Error.captureStackTrace(this, this.constructor);
  }
}

module.exports = AppError;
