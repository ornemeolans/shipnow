/**
 * src/server.js
 *
 * Punto de entrada real de la aplicación. Importar config primero
 * garantiza que, si falta una variable crítica, el proceso falle acá
 * mismo, antes de intentar conectar a Mongo o abrir el puerto.
 */

const config = require('./config'); // valida el entorno al importarse
const mongoose = require('mongoose');
const app = require('./app');

async function start() {
  try {
    await mongoose.connect(config.mongodbUri);
    console.log('[db] Conectado a MongoDB');

    app.listen(config.port, () => {
      console.log(`[server] ShipNow API corriendo en el puerto ${config.port} (${config.env})`);
    });
  } catch (err) {
    console.error('[server] No se pudo iniciar la aplicación:', err.message);
    process.exit(1);
  }
}

start();
