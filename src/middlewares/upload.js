/**
 * src/middlewares/upload.js
 * Configuración de Multer: guarda en disco (uploads/), valida tipo de
 * archivo permitido y limita el tamaño máximo (según config, viene de
 * MAX_FILE_SIZE_BYTES en .env).
 */

const multer = require('multer');
const path = require('path');
const config = require('../config');
const { InvalidFileTypeError } = require('../errors');
const { ALLOWED_MIME_TYPES } = require('../utils/constants');

const UPLOADS_DIR = path.join(__dirname, '../../uploads');

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, UPLOADS_DIR),
  filename: (req, file, cb) => {
    const uniqueSuffix = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
    const ext = path.extname(file.originalname);
    cb(null, `${uniqueSuffix}${ext}`);
  },
});

const fileFilter = (req, file, cb) => {
  if (!ALLOWED_MIME_TYPES.includes(file.mimetype)) {
    return cb(new InvalidFileTypeError(`Tipo de archivo no permitido: ${file.mimetype}`));
  }
  cb(null, true);
};

const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: config.maxFileSizeBytes, files: 1 },
});

module.exports = upload;
