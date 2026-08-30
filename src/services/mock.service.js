/**
 * src/services/mock.service.js
 * Valida la cantidad solicitada y delega la generación al módulo de mocks.
 */

const { generateMockUsers, generateMockShipments } = require('../mocks/mock.generator');
const { InvalidMockQuantityError } = require('../errors');
const { MOCK_LIMITS } = require('../utils/constants');
const logger = require('../logger');

function validateCount(count) {
  const n = Number(count);
  if (!Number.isInteger(n) || n < MOCK_LIMITS.MIN || n > MOCK_LIMITS.MAX) {
    throw new InvalidMockQuantityError(
      `La cantidad debe ser un entero entre ${MOCK_LIMITS.MIN} y ${MOCK_LIMITS.MAX}`
    );
  }
  return n;
}

class MockService {
  async createMockUsers(count) {
    const n = validateCount(count);
    const users = await generateMockUsers(n);
    logger.info('Mocks de usuarios generados', { count: n });
    return users;
  }

  async createMockShipments(count) {
    const n = validateCount(count);
    const shipments = await generateMockShipments(n);
    logger.info('Mocks de envíos generados', { count: n });
    return shipments;
  }
}

module.exports = new MockService();
