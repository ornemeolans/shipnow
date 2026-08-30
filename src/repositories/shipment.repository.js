/**
 * src/repositories/shipment.repository.js
 * Único archivo que le habla directamente a Mongoose para Envíos.
 */

const Shipment = require('../models/Shipment');

const DEFAULT_PROJECTION = '-__v';

class ShipmentRepository {
  async findAll({ page = 1, limit = 20, status } = {}) {
    const filter = status ? { status } : {};
    const skip = (page - 1) * limit;
    const [items, total] = await Promise.all([
      Shipment.find(filter, DEFAULT_PROJECTION)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      Shipment.countDocuments(filter),
    ]);
    return { items, total, page, limit };
  }

  async findById(id) {
    return Shipment.findById(id, DEFAULT_PROJECTION).lean();
  }

  async findByTrackingCode(trackingCode) {
    return Shipment.findOne({ trackingCode: trackingCode.toUpperCase() }, DEFAULT_PROJECTION).lean();
  }

  async create(shipmentData) {
    const shipment = await Shipment.create(shipmentData);
    return shipment.toObject();
  }

  async updateById(id, updates) {
    return Shipment.findByIdAndUpdate(id, updates, { new: true, runValidators: true })
      .select(DEFAULT_PROJECTION)
      .lean();
  }

  /**
   * Agrega un evento de tracking al historial y actualiza el status
   * actual, de forma atómica.
   */
  async pushTrackingEvent(id, event) {
    return Shipment.findByIdAndUpdate(
      id,
      { $set: { status: event.status }, $push: { history: event } },
      { new: true, runValidators: true }
    )
      .select(DEFAULT_PROJECTION)
      .lean();
  }

  async attachProofOfDelivery(id, documentId) {
    return Shipment.findByIdAndUpdate(
      id,
      { proofOfDeliveryDocumentId: documentId },
      { new: true }
    )
      .select(DEFAULT_PROJECTION)
      .lean();
  }

  async deleteById(id) {
    return Shipment.findByIdAndDelete(id).select(DEFAULT_PROJECTION).lean();
  }
}

module.exports = new ShipmentRepository();
