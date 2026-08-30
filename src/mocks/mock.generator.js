/**
 * src/mocks/mock.generator.js
 *
 * Genera datos simulados consistentes con los modelos reales del
 * dominio, usando SIEMPRE las constantes del proyecto (nunca strings
 * sueltos) para los campos de tipo enum (role, status).
 */

const { faker } = require('@faker-js/faker');
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const Shipment = require('../models/Shipment');
const { ROLES, USER_STATUS, SHIPMENT_STATUS } = require('../utils/constants');

async function generateMockUsers(count) {
  const passwordHash = await bcrypt.hash('mockPassword123', 10);

  const usersData = Array.from({ length: count }).map(() => ({
    name: faker.person.fullName(),
    email: faker.internet.email().toLowerCase(),
    password: passwordHash,
    role: faker.helpers.arrayElement(Object.values(ROLES)),
    status: faker.helpers.arrayElement(Object.values(USER_STATUS)),
  }));

  const created = await User.insertMany(usersData, { ordered: false });
  return created.map((u) => {
    const obj = u.toObject();
    delete obj.password;
    return obj;
  });
}

async function generateMockShipments(count) {
  // Los envíos mock necesitan un owner válido; si no hay usuarios,
  // se crean algunos primero.
  let owners = await User.find().limit(count).lean();
  if (owners.length === 0) {
    owners = await generateMockUsers(Math.min(count, 5));
  }

  const shipmentsData = Array.from({ length: count }).map(() => {
    const status = faker.helpers.arrayElement(Object.values(SHIPMENT_STATUS));
    const owner = faker.helpers.arrayElement(owners);
    return {
      trackingCode: `SN-MOCK-${faker.string.alphanumeric(8).toUpperCase()}`,
      origin: faker.location.city(),
      destination: faker.location.city(),
      owner: owner._id,
      status,
      history: [{ status, note: 'Generado por mocks', at: new Date() }],
    };
  });

  const created = await Shipment.insertMany(shipmentsData, { ordered: false });
  return created.map((s) => s.toObject());
}

module.exports = { generateMockUsers, generateMockShipments };
