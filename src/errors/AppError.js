/**
 * src/errors/AppError.js
 *
 * Clase base de error de aplicación. Tiene un status code HTTP y un
 * errorCode interno (para trazabilidad y para que el cliente pueda
 * reaccionar a un error específico sin parsear el mensaje en texto libre).
 */

class AppError extends Error {
  constructor(message, statusCode = 400, errorCode = 'APP_ERROR') {
    super(message);
    this.name = this.constructor.name;
    this.statusCode = statusCode;
    this.errorCode = errorCode;
    Error.captureStackTrace(this, this.constructor);
  }
}

module.exports = AppError;
