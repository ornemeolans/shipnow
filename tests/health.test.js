const request = require('supertest');
const { expect } = require('chai');
const app = require('../src/app');

describe('GET /health', () => {
  it('debería responder 200 con estado ok y conexión a la base', async () => {
    const res = await request(app).get('/health');
    expect(res.status).to.equal(200);
    expect(res.body).to.have.property('status', 'ok');
    expect(res.body).to.have.property('db', 'connected');
  });
});
