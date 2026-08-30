/**
 * src/app.js
 * Configura Express (middlewares + rutas). No levanta el servidor ni
 * conecta la base de datos: eso es responsabilidad de server.js.
 */

const express = require('express');
const cors = require('cors');
const swaggerUi = require('swagger-ui-express');
const routes = require('./routes');
const errorHandler = require('./middlewares/errorHandler');
const healthController = require('./controllers/health.controller');
const openapiSpec = require('./docs/openapi');

const app = express();

app.use(cors());
app.use(express.json());

app.get('/health', healthController.check);

// Swagger UI en /api/docs, y la especificación cruda en /api/docs.json
app.get('/api/docs.json', (req, res) => res.status(200).json(openapiSpec));
app.use('/api/docs', swaggerUi.serve, swaggerUi.setup(openapiSpec));

app.use('/api', routes);

app.use((req, res) => {
  res.status(404).json({ error: 'Recurso no encontrado', errorCode: 'NOT_FOUND' });
});

app.use(errorHandler);

module.exports = app;
