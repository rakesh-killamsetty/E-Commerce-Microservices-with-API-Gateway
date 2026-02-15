const swaggerJsdoc = require('swagger-jsdoc');
const swaggerUi = require('swagger-ui-express');
const config = require('./config');

function getDefinition(serverUrl) {
  return {
    openapi: '3.0.0',
    info: {
      title: 'E-commerce API Gateway',
      version: '1.0.0',
      description: 'Single entry point. All client requests must go through the gateway (port 5000). Auth and Product services are not exposed directly.',
    },
    servers: [{ url: serverUrl, description: 'This server (same origin - no CORS)' }],
    paths: {
      '/auth/register': {
        post: {
          summary: 'Register (via Gateway)',
          description: 'Proxied to Auth Service',
          requestBody: {
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  required: ['name', 'email', 'password'],
                  properties: {
                    name: { type: 'string' },
                    email: { type: 'string', format: 'email' },
                    password: { type: 'string', minLength: 6 },
                    role: { type: 'string', enum: ['USER', 'ADMIN'] },
                  },
                },
              },
            },
          },
          responses: { 201: { description: 'User registered' }, 400: { description: 'Bad request' }, 409: { description: 'Email exists' } },
        },
      },
      '/auth/login': {
        post: {
          summary: 'Login (via Gateway)',
          requestBody: {
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  required: ['email', 'password'],
                  properties: {
                    email: { type: 'string' },
                    password: { type: 'string' },
                  },
                },
              },
            },
          },
          responses: { 200: { description: 'Login successful' }, 401: { description: 'Invalid credentials' } },
        },
      },
      '/auth/validate-token': {
        get: {
          summary: 'Validate JWT (via Gateway)',
          security: [{ bearerAuth: [] }],
          responses: { 200: { description: 'Token valid' }, 401: { description: 'Invalid token' } },
        },
      },
      '/products': {
        get: {
          summary: 'Get all products (public)',
          responses: { 200: { description: 'List of products' } },
        },
        post: {
          summary: 'Create product (auth required)',
          security: [{ bearerAuth: [] }],
          requestBody: {
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  required: ['name', 'price'],
                  properties: {
                    name: { type: 'string' },
                    description: { type: 'string' },
                    price: { type: 'number' },
                  },
                },
              },
            },
          },
          responses: { 201: { description: 'Product created' }, 401: { description: 'Unauthorized' } },
        },
      },
      '/products/{id}': {
        get: {
          summary: 'Get product by ID (public)',
          parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
          responses: { 200: { description: 'Product' }, 404: { description: 'Not found' } },
        },
        put: {
          summary: 'Update product (auth required)',
          security: [{ bearerAuth: [] }],
          parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
          requestBody: {
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    name: { type: 'string' },
                    description: { type: 'string' },
                    price: { type: 'number' },
                  },
                },
              },
            },
          },
          responses: { 200: { description: 'Updated' }, 401: { description: 'Unauthorized' }, 403: { description: 'Forbidden' } },
        },
        delete: {
          summary: 'Delete product (ADMIN or owner)',
          security: [{ bearerAuth: [] }],
          parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
          responses: { 200: { description: 'Deleted' }, 401: { description: 'Unauthorized' }, 403: { description: 'Forbidden' } },
        },
      },
    },
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
        },
      },
    },
  };
}

const options = {
  definition: getDefinition(`http://localhost:${config.port}`),
  apis: [],
};

const specs = swaggerJsdoc(options);

function getSpecsForHost(protocol, host) {
  const serverUrl = `${protocol}://${host}`;
  return swaggerJsdoc({
    definition: getDefinition(serverUrl),
    apis: [],
  });
}

module.exports = { swaggerUi, specs, getSpecsForHost };
