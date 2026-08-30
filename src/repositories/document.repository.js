/**
 * src/repositories/document.repository.js
 * Único archivo que le habla directamente a Mongoose para metadatos de
 * Documentos (Multer solo guarda el archivo físico; esto guarda la
 * referencia en la base).
 */

const Document = require('../models/Document');

class DocumentRepository {
  async create(documentData) {
    const doc = await Document.create(documentData);
    return doc.toObject();
  }

  async findById(id) {
    return Document.findById(id).lean();
  }

  async findByOwner(ownerType, ownerId) {
    return Document.find({ ownerType, ownerId }).sort({ createdAt: -1 }).lean();
  }
}

module.exports = new DocumentRepository();
