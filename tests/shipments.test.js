const request = require('supertest');
const { expect } = require('chai');
const app = require('../src/app');
const { createUserAndLogin } = require('./helpers');

async function createOwner() {
  const res = await request(app)
    .post('/api/users')
    .send({ name: 'Owner', email: `owner.${Date.now()}@shipnow.com`, password: '123456' });
  return res.body._id;
}

describe('Envíos', () => {
  describe('Flujo principal: crear envío y actualizar tracking', () => {
    it('debería crear un envío en estado PENDING', async () => {
      const ownerId = await createOwner();
      const { token } = await createUserAndLogin();

      const res = await request(app)
        .post('/api/shipments')
        .set('Authorization', `Bearer ${token}`)
        .send({ origin: 'Córdoba', destination: 'Buenos Aires', owner: ownerId });

      expect(res.status).to.equal(201);
      expect(res.body.status).to.equal('PENDING');
      expect(res.body).to.have.property('trackingCode');
      expect(res.body.history).to.have.lengthOf(1);
    });

    it('debería permitir la transición PENDING -> IN_TRANSIT -> DELIVERED', async () => {
      const ownerId = await createOwner();
      const { token } = await createUserAndLogin();

      const created = await request(app)
        .post('/api/shipments')
        .set('Authorization', `Bearer ${token}`)
        .send({ origin: 'Córdoba', destination: 'Rosario', owner: ownerId });

      const toTransit = await request(app)
        .patch(`/api/shipments/${created.body._id}/tracking`)
        .set('Authorization', `Bearer ${token}`)
        .send({ status: 'IN_TRANSIT', note: 'Salió del depósito' });

      expect(toTransit.status).to.equal(200);
      expect(toTransit.body.status).to.equal('IN_TRANSIT');

      const toDelivered = await request(app)
        .patch(`/api/shipments/${created.body._id}/tracking`)
        .set('Authorization', `Bearer ${token}`)
        .send({ status: 'DELIVERED' });

      expect(toDelivered.status).to.equal(200);
      expect(toDelivered.body.status).to.equal('DELIVERED');
      expect(toDelivered.body.history).to.have.lengthOf(3);
    });

    it('debería rechazar una transición inválida con 409 (InvalidStateError)', async () => {
      const ownerId = await createOwner();
      const { token } = await createUserAndLogin();

      const created = await request(app)
        .post('/api/shipments')
        .set('Authorization', `Bearer ${token}`)
        .send({ origin: 'Córdoba', destination: 'Mendoza', owner: ownerId });

      // PENDING -> DELIVERED directo no está permitido
      const res = await request(app)
        .patch(`/api/shipments/${created.body._id}/tracking`)
        .set('Authorization', `Bearer ${token}`)
        .send({ status: 'DELIVERED' });

      expect(res.status).to.equal(409);
      expect(res.body.errorCode).to.equal('INVALID_STATE');
    });
  });

  describe('GET /api/shipments/:id', () => {
    it('debería devolver 404 si el envío no existe', async () => {
      const res = await request(app).get('/api/shipments/000000000000000000000000');
      expect(res.status).to.equal(404);
    });
  });

  describe('POST /api/shipments', () => {
    it('debería rechazar un owner inexistente con 400', async () => {
      const { token } = await createUserAndLogin();
      const res = await request(app)
        .post('/api/shipments')
        .set('Authorization', `Bearer ${token}`)
        .send({ origin: 'A', destination: 'B', owner: '000000000000000000000000' });

      expect(res.status).to.equal(400);
      expect(res.body.errorCode).to.equal('INVALID_DATA');
    });

    it('debería rechazar la creación sin autenticar con 401', async () => {
      const ownerId = await createOwner();
      const res = await request(app)
        .post('/api/shipments')
        .send({ origin: 'A', destination: 'B', owner: ownerId });

      expect(res.status).to.equal(401);
    });
  });
});
