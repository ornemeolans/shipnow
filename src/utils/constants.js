/**
 * src/utils/constants.js
 *
 * Valores inmutables del dominio. Se usan en vez de strings sueltos en
 * cualquier parte del código (modelos, services, mocks, validaciones).
 */

const ROLES = Object.freeze({
  ADMIN: 'ADMIN',
  USER: 'USER',
});

const USER_STATUS = Object.freeze({
  ACTIVE: 'ACTIVE',
  SUSPENDED: 'SUSPENDED',
  DELETED: 'DELETED',
});

const SHIPMENT_STATUS = Object.freeze({
  PENDING: 'PENDING',
  IN_TRANSIT: 'IN_TRANSIT',
  DELIVERED: 'DELIVERED',
  CANCELLED: 'CANCELLED',
});

// Transiciones de estado válidas para un envío. ShipmentService rechaza
// cualquier cambio de estado que no tenga sentido en el flujo real.
const VALID_SHIPMENT_TRANSITIONS = Object.freeze({
  [SHIPMENT_STATUS.PENDING]: [SHIPMENT_STATUS.IN_TRANSIT, SHIPMENT_STATUS.CANCELLED],
  [SHIPMENT_STATUS.IN_TRANSIT]: [SHIPMENT_STATUS.DELIVERED, SHIPMENT_STATUS.CANCELLED],
  [SHIPMENT_STATUS.DELIVERED]: [],
  [SHIPMENT_STATUS.CANCELLED]: [],
});

const DOCUMENT_OWNER_TYPES = Object.freeze({
  USER: 'USER',
  SHIPMENT: 'SHIPMENT',
});

const DOCUMENT_TYPES = Object.freeze({
  ID_DOCUMENT: 'ID_DOCUMENT',
  PROOF_OF_DELIVERY: 'PROOF_OF_DELIVERY',
  OTHER: 'OTHER',
});

// Tipos de archivo aceptados en las cargas via Multer.
const ALLOWED_MIME_TYPES = Object.freeze([
  'image/jpeg',
  'image/png',
  'application/pdf',
]);

const MOCK_LIMITS = Object.freeze({
  MIN: 1,
  MAX: 100,
});

module.exports = {
  ROLES,
  USER_STATUS,
  SHIPMENT_STATUS,
  VALID_SHIPMENT_TRANSITIONS,
  DOCUMENT_OWNER_TYPES,
  DOCUMENT_TYPES,
  ALLOWED_MIME_TYPES,
  MOCK_LIMITS,
};
