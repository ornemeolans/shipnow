const request = require('supertest');
const { expect } = require('chai');
const app = require('../src/app');
const { createUserAndLogin } = require('./helpers');

async function createUser() {
  const res = await request(app)
    .post('/api/users')
    .send({ name: 'DocOwner', email: `doc.${Date.now()}@shipnow.com`, password: '123456' });
  return res.body._id;
}

describe('Carga de archivos (Multer)', () => {
  it('debería rechazar sin archivo con 400 (FileRequiredError)', async () => {
    const userId = await createUser();
    const { token } = await createUserAndLogin();

    const res = await request(app)
      .post(`/api/users/${userId}/documents`)
      .set('Authorization', `Bearer ${token}`);
    // Multer sin .attach() no adjunta req.file -> el Service lanza FileRequiredError
    expect(res.status).to.equal(400);
  });

  it('debería rechazar un tipo de archivo no permitido con 400', async () => {
    const userId = await createUser();
    const { token } = await createUserAndLogin();

    const res = await request(app)
      .post(`/api/users/${userId}/documents`)
      .set('Authorization', `Bearer ${token}`)
      .attach('file', Buffer.from('contenido de prueba'), {
        filename: 'archivo.txt',
        contentType: 'text/plain',
      });

    expect(res.status).to.equal(400);
    expect(res.body.errorCode).to.equal('INVALID_FILE_TYPE');
  });

  it('debería aceptar un archivo válido y guardar sus metadatos', async () => {
    const userId = await createUser();
    const { token } = await createUserAndLogin();

    const res = await request(app)
      .post(`/api/users/${userId}/documents`)
      .set('Authorization', `Bearer ${token}`)
      .attach('file', Buffer.from('%PDF-1.4 contenido simulado'), {
        filename: 'documento.pdf',
        contentType: 'application/pdf',
      });

    expect(res.status).to.equal(201);
    expect(res.body).to.have.property('mimetype', 'application/pdf');
    expect(res.body).to.have.property('originalName', 'documento.pdf');
  });
});
