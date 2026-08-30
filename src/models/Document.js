const mongoose = require('mongoose');
const { DOCUMENT_OWNER_TYPES, DOCUMENT_TYPES } = require('../utils/constants');

const documentSchema = new mongoose.Schema(
  {
    ownerType: { type: String, enum: Object.values(DOCUMENT_OWNER_TYPES), required: true },
    ownerId: { type: mongoose.Schema.Types.ObjectId, required: true },
    type: { type: String, enum: Object.values(DOCUMENT_TYPES), default: DOCUMENT_TYPES.OTHER },
    originalName: { type: String, required: true },
    storedName: { type: String, required: true },
    path: { type: String, required: true },
    mimetype: { type: String, required: true },
    size: { type: Number, required: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Document', documentSchema);
