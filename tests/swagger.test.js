const request = require('supertest');
const { expect } = require('chai');
const app = require('../src/app');

describe('Swagger', () => {
  it('GET /api/docs debería responder 200 con la interfaz HTML', async () => {
    const res = await request(app).get('/api/docs/');
    expect(res.status).to.equal(200);
    expect(res.headers['content-type']).to.match(/html/);
  });

  it('GET /api/docs.json debería responder con la especificación OpenAPI válida', async () => {
    const res = await request(app).get('/api/docs.json');
    expect(res.status).to.equal(200);
    expect(res.body).to.have.property('openapi');
    expect(res.body.paths).to.have.property('/shipments');
    expect(res.body.components.schemas).to.have.property('Envio');
    expect(res.body.components.schemas).to.have.property('Usuario');
    expect(res.body.components.schemas).to.have.property('Error');
  });
});
