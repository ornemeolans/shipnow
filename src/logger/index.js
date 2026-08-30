/**
 * src/logger/index.js
 *
 * Logger centralizado con Winston. Todo el código (Services, Controllers,
 * errorHandler) importa este módulo en vez de usar console.log/error
 * directamente.
 *
 * - error.log: solo eventos de nivel 'error'.
 * - combined.log: toda la actividad (info, warn, error).
 * - Consola: SOLO en desarrollo/test, para no ensuciar la salida en
 *   producción (donde la plataforma de hosting ya gestiona stdout).
 * - Formato JSON: facilita búsqueda y análisis automatizado.
 *
 * Los archivos de logs.log NO se suben al repo (ver .gitignore); en
 * Docker, la carpeta logs/ se monta como volumen para persistirlos
 * fuera del contenedor.
 */

const winston = require('winston');
const path = require('path');
const fs = require('fs');
const config = require('../config');

const logsDir = path.join(__dirname, '../../logs');
if (!fs.existsSync(logsDir)) {
  fs.mkdirSync(logsDir, { recursive: true });
}

const transports = [
  new winston.transports.File({
    filename: path.join(logsDir, 'error.log'),
    level: 'error',
  }),
  new winston.transports.File({
    filename: path.join(logsDir, 'combined.log'),
  }),
];

// La consola solo se agrega fuera de producción.
if (config.env !== 'production') {
  transports.push(
    new winston.transports.Console({
      format: winston.format.combine(
        winston.format.colorize(),
        winston.format.simple()
      ),
    })
  );
}

const logger = winston.createLogger({
  level: config.env === 'production' ? 'info' : 'debug',
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.errors({ stack: true }),
    winston.format.json()
  ),
  transports,
  // evita que un logging error tumbe el proceso
  exitOnError: false,
});

module.exports = logger;
