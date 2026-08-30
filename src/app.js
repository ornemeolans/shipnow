/**
 * src/app.js
 *
 * Configura la aplicación Express (middlewares globales + rutas).
 * No levanta el servidor ni conecta la base de datos: eso es
 * responsabilidad de server.js. Separar esto facilita testear la app
 * sin necesidad de un puerto real abierto.
 */

const express = require('express');
const cors = require('cors');
const routes = require('./routes');
const errorHandler = require('./middlewares/errorHandler');

const app = express();

app.use(cors());
app.use(express.json());

app.get('/health', (req, res) => {
  res.status(200).json({ status: 'ok' });
});

app.use('/api', routes);

// 404 para rutas no definidas
app.use((req, res) => {
  res.status(404).json({ error: 'Recurso no encontrado' });
});

// Siempre al final: middleware de errores
app.use(errorHandler);

module.exports = app;
