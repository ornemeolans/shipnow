const request = require('supertest');
const { expect } = require('chai');
const app = require('../src/app');
const { createAdminAndLogin, createUserAndLogin } = require('./helpers');

describe('Mocks', () => {
  it('debería rechazar sin autenticación con 401', async () => {
    const res = await request(app).post('/api/mocks/users?count=3');
    expect(res.status).to.equal(401);
  });

  it('debería rechazar si el usuario no es ADMIN con 403', async () => {
    const { token } = await createUserAndLogin();
    const res = await request(app)
      .post('/api/mocks/users?count=3')
      .set('Authorization', `Bearer ${token}`);
    expect(res.status).to.equal(403);
  });

  it('debería generar usuarios mock siendo ADMIN', async () => {
    const { token } = await createAdminAndLogin();
    const res = await request(app)
      .post('/api/mocks/users?count=3')
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).to.equal(201);
    expect(res.body.created).to.equal(3);
    expect(res.body.users).to.have.lengthOf(3);
  });

  it('debería generar envíos mock siendo ADMIN', async () => {
    const { token } = await createAdminAndLogin();
    const res = await request(app)
      .post('/api/mocks/shipments?count=2')
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).to.equal(201);
    expect(res.body.created).to.equal(2);
  });

  it('debería rechazar una cantidad inválida con 400 (InvalidMockQuantityError)', async () => {
    const { token } = await createAdminAndLogin();
    const res = await request(app)
      .post('/api/mocks/users?count=0')
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).to.equal(400);
    expect(res.body.errorCode).to.equal('INVALID_MOCK_QUANTITY');
  });

  it('debería rechazar una cantidad mayor al máximo permitido', async () => {
    const { token } = await createAdminAndLogin();
    const res = await request(app)
      .post('/api/mocks/users?count=999')
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).to.equal(400);
  });
});
