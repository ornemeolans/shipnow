/**
 * src/docs/openapi.js
 *
 * Especificación OpenAPI de ShipNow, escrita como objeto JS (sin
 * swagger-jsdoc) para mantenerla simple, verificable y siempre
 * sincronizada con las rutas reales de src/routes/.
 */

const openapiSpec = {
  openapi: '3.0.3',
  info: {
    title: 'ShipNow API',
    version: '2.0.0',
    description:
      'API backend de ShipNow: gestión de usuarios y envíos con tracking, ' +
      'carga de documentos/comprobantes, mocks, logging y health check.',
  },
  servers: [{ url: '/api', description: 'Base de la API' }],
  components: {
    securitySchemes: {
      bearerAuth: { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' },
    },
    schemas: {
      Error: {
        type: 'object',
        properties: {
          error: { type: 'string', example: 'Envío no encontrado' },
          errorCode: { type: 'string', example: 'NOT_FOUND' },
        },
      },
      SuccessMessage: {
        type: 'object',
        properties: { message: { type: 'string' } },
      },
      Usuario: {
        type: 'object',
        properties: {
          _id: { type: 'string' },
          name: { type: 'string', example: 'Ornella Meolans' },
          email: { type: 'string', example: 'orne@shipnow.com' },
          role: { type: 'string', enum: ['ADMIN', 'USER'] },
          status: { type: 'string', enum: ['ACTIVE', 'SUSPENDED', 'DELETED'] },
          createdAt: { type: 'string', format: 'date-time' },
        },
      },
      UsuarioInput: {
        type: 'object',
        required: ['name', 'email', 'password'],
        properties: {
          name: { type: 'string' },
          email: { type: 'string' },
          password: { type: 'string', format: 'password' },
        },
      },
      Envio: {
        type: 'object',
        properties: {
          _id: { type: 'string' },
          trackingCode: { type: 'string', example: 'SN-LX92KP-AB12CD' },
          origin: { type: 'string', example: 'Córdoba, AR' },
          destination: { type: 'string', example: 'Buenos Aires, AR' },
          owner: { type: 'string', description: 'ID del usuario dueño del envío' },
          status: {
            type: 'string',
            enum: ['PENDING', 'IN_TRANSIT', 'DELIVERED', 'CANCELLED'],
          },
          history: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                status: { type: 'string' },
                note: { type: 'string' },
                at: { type: 'string', format: 'date-time' },
              },
            },
          },
          proofOfDeliveryDocumentId: { type: 'string', nullable: true },
        },
      },
      EnvioInput: {
        type: 'object',
        required: ['origin', 'destination', 'owner'],
        properties: {
          origin: { type: 'string' },
          destination: { type: 'string' },
          owner: { type: 'string', description: 'ID de usuario existente' },
        },
      },
      TrackingUpdateInput: {
        type: 'object',
        required: ['status'],
        properties: {
          status: {
            type: 'string',
            enum: ['PENDING', 'IN_TRANSIT', 'DELIVERED', 'CANCELLED'],
          },
          note: { type: 'string' },
        },
      },
      Documento: {
        type: 'object',
        properties: {
          _id: { type: 'string' },
          ownerType: { type: 'string', enum: ['USER', 'SHIPMENT'] },
          ownerId: { type: 'string' },
          type: { type: 'string', enum: ['ID_DOCUMENT', 'PROOF_OF_DELIVERY', 'OTHER'] },
          originalName: { type: 'string' },
          mimetype: { type: 'string' },
          size: { type: 'integer' },
        },
      },
    },
    responses: {
      NotFound: {
        description: 'Recurso no encontrado',
        content: { 'application/json': { schema: { $ref: '#/components/schemas/Error' } } },
      },
      BadRequest: {
        description: 'Datos inválidos',
        content: { 'application/json': { schema: { $ref: '#/components/schemas/Error' } } },
      },
      Unauthorized: {
        description: 'No autenticado',
        content: { 'application/json': { schema: { $ref: '#/components/schemas/Error' } } },
      },
      Forbidden: {
        description: 'Sin permisos suficientes',
        content: { 'application/json': { schema: { $ref: '#/components/schemas/Error' } } },
      },
    },
  },
  paths: {
    '/health': {
      get: {
        summary: 'Health check',
        tags: ['Health'],
        responses: {
          200: {
            description: 'La API está operativa',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    status: { type: 'string', example: 'ok' },
                    uptimeSeconds: { type: 'integer' },
                    db: { type: 'string', example: 'connected' },
                  },
                },
              },
            },
          },
        },
      },
    },
    '/auth/login': {
      post: {
        summary: 'Login de usuario, devuelve un JWT',
        tags: ['Auth'],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['email', 'password'],
                properties: { email: { type: 'string' }, password: { type: 'string' } },
              },
            },
          },
        },
        responses: {
          200: { description: 'Login exitoso, incluye token JWT' },
          401: { $ref: '#/components/responses/Unauthorized' },
        },
      },
    },
    '/users': {
      get: {
        summary: 'Lista usuarios',
        tags: ['Usuarios'],
        parameters: [
          { name: 'page', in: 'query', schema: { type: 'integer', default: 1 } },
          { name: 'limit', in: 'query', schema: { type: 'integer', default: 20 } },
        ],
        responses: {
          200: {
            description: 'Lista paginada de usuarios',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    items: { type: 'array', items: { $ref: '#/components/schemas/Usuario' } },
                    total: { type: 'integer' },
                  },
                },
              },
            },
          },
        },
      },
      post: {
        summary: 'Registra un usuario',
        tags: ['Usuarios'],
        requestBody: {
          required: true,
          content: { 'application/json': { schema: { $ref: '#/components/schemas/UsuarioInput' } } },
        },
        responses: {
          201: {
            description: 'Usuario creado',
            content: { 'application/json': { schema: { $ref: '#/components/schemas/Usuario' } } },
          },
          409: { description: 'Email ya registrado', content: { 'application/json': { schema: { $ref: '#/components/schemas/Error' } } } },
        },
      },
    },
    '/users/{id}': {
      get: {
        summary: 'Obtiene un usuario por ID',
        tags: ['Usuarios'],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        responses: {
          200: { description: 'Usuario encontrado', content: { 'application/json': { schema: { $ref: '#/components/schemas/Usuario' } } } },
          404: { $ref: '#/components/responses/NotFound' },
        },
      },
      patch: {
        summary: 'Actualiza un usuario (requiere auth; cambiar rol requiere ADMIN)',
        tags: ['Usuarios'],
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        responses: {
          200: { description: 'Usuario actualizado' },
          403: { $ref: '#/components/responses/Forbidden' },
          404: { $ref: '#/components/responses/NotFound' },
        },
      },
      delete: {
        summary: 'Baja lógica de un usuario',
        tags: ['Usuarios'],
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        responses: { 204: { description: 'Eliminado' }, 404: { $ref: '#/components/responses/NotFound' } },
      },
    },
    '/users/{id}/documents': {
      post: {
        summary: 'Sube un documento asociado al usuario (ej. documento de identidad)',
        tags: ['Usuarios', 'Uploads'],
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        requestBody: {
          required: true,
          content: {
            'multipart/form-data': {
              schema: {
                type: 'object',
                properties: { file: { type: 'string', format: 'binary' } },
              },
            },
          },
        },
        responses: {
          201: { description: 'Documento guardado', content: { 'application/json': { schema: { $ref: '#/components/schemas/Documento' } } } },
          400: { $ref: '#/components/responses/BadRequest' },
        },
      },
    },
    '/shipments': {
      get: {
        summary: 'Lista envíos (filtrable por status)',
        tags: ['Envíos'],
        parameters: [
          { name: 'page', in: 'query', schema: { type: 'integer', default: 1 } },
          { name: 'limit', in: 'query', schema: { type: 'integer', default: 20 } },
          { name: 'status', in: 'query', schema: { type: 'string' } },
        ],
        responses: { 200: { description: 'Lista paginada de envíos' } },
      },
      post: {
        summary: 'Crea un envío',
        tags: ['Envíos'],
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: { 'application/json': { schema: { $ref: '#/components/schemas/EnvioInput' } } },
        },
        responses: {
          201: { description: 'Envío creado', content: { 'application/json': { schema: { $ref: '#/components/schemas/Envio' } } } },
          400: { $ref: '#/components/responses/BadRequest' },
        },
      },
    },
    '/shipments/{id}': {
      get: {
        summary: 'Obtiene un envío por ID',
        tags: ['Envíos'],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        responses: {
          200: { description: 'Envío encontrado', content: { 'application/json': { schema: { $ref: '#/components/schemas/Envio' } } } },
          404: { $ref: '#/components/responses/NotFound' },
        },
      },
      patch: {
        summary: 'Actualiza datos generales del envío (no el status)',
        tags: ['Envíos'],
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        responses: { 200: { description: 'Envío actualizado' }, 404: { $ref: '#/components/responses/NotFound' } },
      },
      delete: {
        summary: 'Elimina un envío',
        tags: ['Envíos'],
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        responses: { 204: { description: 'Eliminado' }, 404: { $ref: '#/components/responses/NotFound' } },
      },
    },
    '/shipments/{id}/tracking': {
      patch: {
        summary: 'Actualiza el estado de tracking del envío (valida transición)',
        tags: ['Envíos'],
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        requestBody: {
          required: true,
          content: { 'application/json': { schema: { $ref: '#/components/schemas/TrackingUpdateInput' } } },
        },
        responses: {
          200: { description: 'Tracking actualizado', content: { 'application/json': { schema: { $ref: '#/components/schemas/Envio' } } } },
          409: { description: 'Transición de estado inválida', content: { 'application/json': { schema: { $ref: '#/components/schemas/Error' } } } },
        },
      },
    },
    '/shipments/{id}/proof': {
      post: {
        summary: 'Sube el comprobante de entrega y lo asocia al envío',
        tags: ['Envíos', 'Uploads'],
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        requestBody: {
          required: true,
          content: {
            'multipart/form-data': {
              schema: { type: 'object', properties: { file: { type: 'string', format: 'binary' } } },
            },
          },
        },
        responses: {
          201: { description: 'Comprobante asociado al envío' },
          409: { description: 'El envío no está en un estado válido para adjuntar comprobante' },
        },
      },
    },
    '/mocks/users': {
      post: {
        summary: 'Genera usuarios simulados (solo ADMIN)',
        tags: ['Mocks'],
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'count', in: 'query', schema: { type: 'integer', minimum: 1, maximum: 100 } }],
        responses: {
          201: { description: 'Usuarios mock creados' },
          400: { description: 'Cantidad inválida', content: { 'application/json': { schema: { $ref: '#/components/schemas/Error' } } } },
          403: { $ref: '#/components/responses/Forbidden' },
        },
      },
    },
    '/mocks/shipments': {
      post: {
        summary: 'Genera envíos simulados (solo ADMIN)',
        tags: ['Mocks'],
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'count', in: 'query', schema: { type: 'integer', minimum: 1, maximum: 100 } }],
        responses: {
          201: { description: 'Envíos mock creados' },
          400: { description: 'Cantidad inválida', content: { 'application/json': { schema: { $ref: '#/components/schemas/Error' } } } },
          403: { $ref: '#/components/responses/Forbidden' },
        },
      },
    },
    '/logs/recent': {
      get: {
        summary: 'Últimas N líneas del log combinado (solo ADMIN)',
        tags: ['Logger'],
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'lines', in: 'query', schema: { type: 'integer', default: 50 } }],
        responses: {
          200: { description: 'Entradas de log recientes' },
          403: { $ref: '#/components/responses/Forbidden' },
        },
      },
    },
  },
};

module.exports = openapiSpec;
