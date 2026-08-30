const mongoose = require('mongoose');
const { SHIPMENT_STATUS } = require('../utils/constants');

const trackingEventSchema = new mongoose.Schema(
  {
    status: { type: String, enum: Object.values(SHIPMENT_STATUS), required: true },
    note: { type: String, trim: true, default: '' },
    at: { type: Date, default: Date.now },
  },
  { _id: false }
);

const shipmentSchema = new mongoose.Schema(
  {
    trackingCode: { type: String, required: true, unique: true, uppercase: true, trim: true },
    origin: { type: String, required: [true, 'El origen es obligatorio'], trim: true },
    destination: { type: String, required: [true, 'El destino es obligatorio'], trim: true },
    owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    status: { type: String, enum: Object.values(SHIPMENT_STATUS), default: SHIPMENT_STATUS.PENDING },
    history: { type: [trackingEventSchema], default: [] },
    proofOfDeliveryDocumentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Document', default: null },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Shipment', shipmentSchema);
