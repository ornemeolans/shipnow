const shipmentService = require('../services/shipment.service');
const documentService = require('../services/document.service');
const { DOCUMENT_OWNER_TYPES, DOCUMENT_TYPES } = require('../utils/constants');

class ShipmentController {
  async list(req, res, next) {
    try {
      const page = Number(req.query.page) || 1;
      const limit = Number(req.query.limit) || 20;
      const { status } = req.query;
      res.status(200).json(await shipmentService.listShipments({ page, limit, status }));
    } catch (err) { next(err); }
  }

  async getById(req, res, next) {
    try {
      res.status(200).json(await shipmentService.getShipmentById(req.params.id));
    } catch (err) { next(err); }
  }

  async create(req, res, next) {
    try {
      res.status(201).json(await shipmentService.createShipment(req.body));
    } catch (err) { next(err); }
  }

  async update(req, res, next) {
    try {
      res.status(200).json(await shipmentService.updateShipment(req.params.id, req.body));
    } catch (err) { next(err); }
  }

  async updateTracking(req, res, next) {
    try {
      const { status, note } = req.body;
      res.status(200).json(await shipmentService.updateTrackingStatus(req.params.id, status, note));
    } catch (err) { next(err); }
  }

  async uploadProof(req, res, next) {
    try {
      const document = await documentService.saveUploadedFile({
        ownerType: DOCUMENT_OWNER_TYPES.SHIPMENT,
        ownerId: req.params.id,
        type: DOCUMENT_TYPES.PROOF_OF_DELIVERY,
        file: req.file,
      });
      const updated = await shipmentService.attachProofOfDelivery(req.params.id, document._id);
      res.status(201).json({ document, shipment: updated });
    } catch (err) { next(err); }
  }

  async remove(req, res, next) {
    try {
      await shipmentService.deleteShipment(req.params.id);
      res.status(204).send();
    } catch (err) { next(err); }
  }
}

module.exports = new ShipmentController();
