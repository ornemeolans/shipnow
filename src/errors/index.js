/**
 * src/errors/index.js
 *
 * Diccionario de errores del dominio: cada clase fija su statusCode y
 * errorCode, evitando strings/códigos "hardcoded" repartidos por los
 * Services. Los Services solo hacen `throw new NotFoundError('Envío')`.
 */

const AppError = require('./AppError');

class NotFoundError extends AppError {
  constructor(resource = 'Recurso') {
    super(`${resource} no encontrado`, 404, 'NOT_FOUND');
  }
}

class InvalidDataError extends AppError {
  constructor(message = 'Datos inválidos') {
    super(message, 400, 'INVALID_DATA');
  }
}

class InvalidStateError extends AppError {
  constructor(message = 'Transición de estado inválida') {
    super(message, 409, 'INVALID_STATE');
  }
}

class ConflictError extends AppError {
  constructor(message = 'El recurso ya existe') {
    super(message, 409, 'CONFLICT');
  }
}

class UnauthorizedError extends AppError {
  constructor(message = 'No autenticado') {
    super(message, 401, 'UNAUTHORIZED');
  }
}

class ForbiddenError extends AppError {
  constructor(message = 'No tenés permisos para esta acción') {
    super(message, 403, 'FORBIDDEN');
  }
}

class FileRequiredError extends AppError {
  constructor(message = 'Se requiere un archivo') {
    super(message, 400, 'FILE_REQUIRED');
  }
}

class InvalidFileTypeError extends AppError {
  constructor(message = 'Tipo de archivo no permitido') {
    super(message, 400, 'INVALID_FILE_TYPE');
  }
}

class InvalidMockQuantityError extends AppError {
  constructor(message = 'Cantidad de mocks inválida') {
    super(message, 400, 'INVALID_MOCK_QUANTITY');
  }
}

module.exports = {
  AppError,
  NotFoundError,
  InvalidDataError,
  InvalidStateError,
  ConflictError,
  UnauthorizedError,
  ForbiddenError,
  FileRequiredError,
  InvalidFileTypeError,
  InvalidMockQuantityError,
};
