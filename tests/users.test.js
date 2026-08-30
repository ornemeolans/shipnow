const request = require('supertest');
const { expect } = require('chai');
const app = require('../src/app');
const { createAdminAndLogin } = require('./helpers');

describe('Usuarios', () => {
  describe('POST /api/users', () => {
    it('debería registrar un usuario y devolver los datos esperados', async () => {
      const res = await request(app)
        .post('/api/users')
        .send({ name: 'Orne', email: 'orne@shipnow.com', password: '123456' });

      expect(res.status).to.equal(201);
      expect(res.headers['content-type']).to.match(/json/);
      expect(res.body).to.have.property('_id');
      expect(res.body).to.have.property('email', 'orne@shipnow.com');
      expect(res.body).to.not.have.property('password');
    });

    it('debería rechazar un email duplicado con 409', async () => {
      await request(app).post('/api/users').send({ name: 'A', email: 'dup@shipnow.com', password: '123456' });
      const res = await request(app).post('/api/users').send({ name: 'B', email: 'dup@shipnow.com', password: '123456' });

      expect(res.status).to.equal(409);
      expect(res.body).to.have.property('errorCode', 'CONFLICT');
    });

    it('debería rechazar datos inválidos con 400 (validación de Mongoose)', async () => {
      const res = await request(app).post('/api/users').send({ email: 'sin-nombre@shipnow.com' });
      expect(res.status).to.equal(400);
    });
  });

  describe('GET /api/users/:id', () => {
    it('debería devolver 404 si el usuario no existe', async () => {
      const res = await request(app).get('/api/users/000000000000000000000000');
      expect(res.status).to.equal(404);
      expect(res.body).to.have.property('errorCode', 'NOT_FOUND');
    });
  });

  describe('PATCH /api/users/:id (cambio de rol)', () => {
    it('debería rechazar con 403 si quien pide el cambio no es ADMIN', async () => {
      const created = await request(app)
        .post('/api/users')
        .send({ name: 'Target', email: 'target@shipnow.com', password: '123456' });

      const { token } = await require('./helpers').createUserAndLogin(); // no-admin

      const res = await request(app)
        .patch(`/api/users/${created.body._id}`)
        .set('Authorization', `Bearer ${token}`)
        .send({ role: 'ADMIN' });

      expect(res.status).to.equal(403);
    });

    it('debería permitir el cambio de rol si quien pide es ADMIN', async () => {
      const created = await request(app)
        .post('/api/users')
        .send({ name: 'Target2', email: 'target2@shipnow.com', password: '123456' });

      const { token } = await createAdminAndLogin();

      const res = await request(app)
        .patch(`/api/users/${created.body._id}`)
        .set('Authorization', `Bearer ${token}`)
        .send({ role: 'ADMIN' });

      expect(res.status).to.equal(200);
      expect(res.body.role).to.equal('ADMIN');
    });
  });
});
