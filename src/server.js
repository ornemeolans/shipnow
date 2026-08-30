/**
 * src/server.js
 * Punto de entrada real. Importar config primero garantiza que, si
 * falta una variable crítica, el proceso falle acá antes de conectar
 * a Mongo o abrir el puerto.
 */

const config = require('./config');
const mongoose = require('mongoose');
const app = require('./app');
const logger = require('./logger');

async function start() {
  try {
    await mongoose.connect(config.mongodbUri);
    logger.info('Conectado a MongoDB');

    app.listen(config.port, () => {
      logger.info(`ShipNow API corriendo en el puerto ${config.port} (${config.env})`);
    });
  } catch (err) {
    logger.error('No se pudo iniciar la aplicación', { message: err.message });
    process.exit(1);
  }
}

start();
