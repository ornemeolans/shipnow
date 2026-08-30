/**
 * tests/rootHooks.js
 *
 * Root hooks de Mocha (cargados con --require). Usa una base de datos
 * de PRUEBA independiente (MONGODB_URI_TEST), y limpia todas las
 * colecciones después de CADA test para garantizar aislamiento entre
 * pruebas (ningún test depende del estado que dejó otro).
 */

process.env.NODE_ENV = 'test';

const mongoose = require('mongoose');
const config = require('../src/config');

const TEST_URI = config.mongodbUriTest;

exports.mochaHooks = {
  async beforeAll() {
    await mongoose.connect(TEST_URI);
  },
  async afterEach() {
    const collections = mongoose.connection.collections;
    await Promise.all(Object.values(collections).map((c) => c.deleteMany({})));
  },
  async afterAll() {
    await mongoose.connection.close();
  },
};
