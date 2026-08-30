/**
 * src/services/document.service.js
 * Guarda los METADATOS del archivo ya recibido por Multer (Multer se
 * encarga solo del transporte/guardado físico; esto persiste la
 * referencia en la base de datos).
 */

const documentRepository = require('../repositories/document.repository');
const { FileRequiredError, NotFoundError } = require('../errors');
const logger = require('../logger');

class DocumentService {
  async saveUploadedFile({ ownerType, ownerId, type, file }) {
    if (!file) throw new FileRequiredError('Se requiere un archivo para esta operación');

    const document = await documentRepository.create({
      ownerType,
      ownerId,
      type,
      originalName: file.originalname,
      storedName: file.filename,
      path: file.path,
      mimetype: file.mimetype,
      size: file.size,
    });

    logger.info('Documento guardado', {
      documentId: document._id,
      ownerType,
      ownerId,
      mimetype: file.mimetype,
      size: file.size,
    });

    return document;
  }

  async getById(id) {
    const doc = await documentRepository.findById(id);
    if (!doc) throw new NotFoundError('Documento');
    return doc;
  }

  async listByOwner(ownerType, ownerId) {
    return documentRepository.findByOwner(ownerType, ownerId);
  }
}

module.exports = new DocumentService();
