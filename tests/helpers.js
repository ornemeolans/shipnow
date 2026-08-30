/**
 * tests/helpers.js
 * Utilidades compartidas entre archivos de test: crear un usuario ADMIN
 * y obtener su token JWT para probar endpoints protegidos.
 */

const request = require('supertest');
const app = require('../src/app');
const userService = require('../src/services/user.service');
const { ROLES } = require('../src/utils/constants');

async function createAdminAndLogin() {
  const email = `admin.${Date.now()}@shipnow.com`;
  const password = 'AdminPass123';

  await userService.createUser({ name: 'Admin Test', email, password, role: ROLES.ADMIN });

  const res = await request(app).post('/api/auth/login').send({ email, password });
  return { token: res.body.token, user: res.body.user };
}

async function createUserAndLogin() {
  const email = `user.${Date.now()}@shipnow.com`;
  const password = 'UserPass123';

  await userService.createUser({ name: 'User Test', email, password, role: ROLES.USER });

  const res = await request(app).post('/api/auth/login').send({ email, password });
  return { token: res.body.token, user: res.body.user };
}

module.exports = { createAdminAndLogin, createUserAndLogin };
