/**
 * src/services/shipment.service.js
 * Lógica de negocio de Envíos: generación de tracking code, validación
 * de transiciones de estado, y asociación de comprobante de entrega.
 * No conoce Mongoose.
 */

const shipmentRepository = require('../repositories/shipment.repository');
const userRepository = require('../repositories/user.repository');
const { NotFoundError, InvalidStateError, InvalidDataError } = require('../errors');
const { SHIPMENT_STATUS, VALID_SHIPMENT_TRANSITIONS } = require('../utils/constants');
const logger = require('../logger');

function generateTrackingCode() {
  const random = Math.random().toString(36).substring(2, 8).toUpperCase();
  return `SN-${Date.now().toString(36).toUpperCase()}-${random}`;
}

class ShipmentService {
  async listShipments({ page, limit, status } = {}) {
    if (status && !Object.values(SHIPMENT_STATUS).includes(status)) {
      throw new InvalidDataError(`Estado de filtro inválido: ${status}`);
    }
    return shipmentRepository.findAll({ page, limit, status });
  }

  async getShipmentById(id) {
    const shipment = await shipmentRepository.findById(id);
    if (!shipment) throw new NotFoundError('Envío');
    return shipment;
  }

  async createShipment(payload) {
    const ownerExists = await userRepository.exists(payload.owner);
    if (!ownerExists) throw new InvalidDataError('El usuario propietario (owner) no existe');

    const trackingCode = payload.trackingCode || generateTrackingCode();

    const shipment = await shipmentRepository.create({
      ...payload,
      trackingCode,
      status: SHIPMENT_STATUS.PENDING,
      history: [{ status: SHIPMENT_STATUS.PENDING, note: 'Envío creado' }],
    });

    logger.info('Envío creado', { shipmentId: shipment._id, trackingCode: shipment.trackingCode });
    return shipment;
  }

  async updateShipment(id, updates) {
    // el status no se cambia por acá: tiene su propio flujo con reglas
    // de transición (ver updateTrackingStatus). Evita inconsistencias.
    delete updates.status;
    delete updates.history;
    const updated = await shipmentRepository.updateById(id, updates);
    if (!updated) throw new NotFoundError('Envío');
    return updated;
  }

  /**
   * Regla de negocio central: valida que la transición de estado
   * solicitada sea válida según VALID_SHIPMENT_TRANSITIONS antes de
   * aplicarla, y agrega el evento al historial de tracking.
   */
  async updateTrackingStatus(id, newStatus, note = '') {
    if (!Object.values(SHIPMENT_STATUS).includes(newStatus)) {
      throw new InvalidDataError(`Estado inválido: ${newStatus}`);
    }

    const shipment = await shipmentRepository.findById(id);
    if (!shipment) throw new NotFoundError('Envío');

    const allowedNext = VALID_SHIPMENT_TRANSITIONS[shipment.status] || [];
    if (!allowedNext.includes(newStatus)) {
      throw new InvalidStateError(
        `No se puede pasar de "${shipment.status}" a "${newStatus}"`
      );
    }

    const updated = await shipmentRepository.pushTrackingEvent(id, {
      status: newStatus,
      note,
      at: new Date(),
    });

    logger.info('Tracking de envío actualizado', {
      shipmentId: id,
      from: shipment.status,
      to: newStatus,
    });

    return updated;
  }

  /**
   * Asocia un comprobante de entrega (Document ya persistido) al envío.
   * Regla de negocio: solo tiene sentido adjuntar comprobante si el
   * envío está EN_TRANSITO o ya fue ENTREGADO.
   */
  async attachProofOfDelivery(id, documentId) {
    const shipment = await shipmentRepository.findById(id);
    if (!shipment) throw new NotFoundError('Envío');

    if (![SHIPMENT_STATUS.IN_TRANSIT, SHIPMENT_STATUS.DELIVERED].includes(shipment.status)) {
      throw new InvalidStateError(
        'Solo se puede adjuntar comprobante a envíos en tránsito o entregados'
      );
    }

    return shipmentRepository.attachProofOfDelivery(id, documentId);
  }

  async deleteShipment(id) {
    const deleted = await shipmentRepository.deleteById(id);
    if (!deleted) throw new NotFoundError('Envío');
    return deleted;
  }
}

module.exports = new ShipmentService();
