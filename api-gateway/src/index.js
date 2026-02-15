const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../../.env') });
const express = require('express');
const cors = require('cors');
const config = require('./config');
const {
  authProxy,
  productProxyPublic,
  productProxyProtected,
} = require('./proxyMiddleware');
const { swaggerUi, getSpecsForHost } = require('./swagger');

const app = express();
const PORT = config.port;

app.use(cors({
  origin: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'Accept'],
  credentials: true,
}));
app.use((req, res, next) => {
  if (req.path.startsWith('/auth') || req.path.startsWith('/products')) {
    return next();
  }
  express.json()(req, res, next);
});

app.get('/api-docs/spec', (req, res) => {
  const protocol = req.get('x-forwarded-proto') || req.protocol || 'http';
  const host = req.get('host') || `localhost:${config.port}`;
  res.json(getSpecsForHost(protocol, host));
});

app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(null, {
  swaggerOptions: {
    url: '/api-docs/spec',
    persistAuthorization: true,
    tryItOutEnabled: true,
  },
}));

app.use((req, res, next) => {
  if (req.method === 'OPTIONS') {
    res.set('Access-Control-Allow-Origin', req.get('Origin') || '*');
    res.set('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, PATCH, OPTIONS');
    res.set('Access-Control-Allow-Headers', 'Content-Type, Authorization, Accept');
    res.set('Access-Control-Max-Age', '86400');
    return res.sendStatus(204);
  }
  next();
});

app.get('/', (req, res) => {
  const prefersHtml = req.accepts('html') === 'html' || (req.get('accept') || '').includes('text/html');
  if (prefersHtml) {
    res.type('html').send(`
<!DOCTYPE html>
<html>
<head><meta charset="utf-8"><title>E-commerce API Gateway</title></head>
<body style="font-family:sans-serif;max-width:640px;margin:2rem auto;padding:1rem;">
  <h1>E-commerce API Gateway</h1>
  <p>API is running. Use Swagger to test all endpoints.</p>
  <p><strong><a href="/api-docs">Open API Docs (Swagger) →</a></strong></p>
  <h2>Routes</h2>
  <p><strong>Auth:</strong> POST /auth/register, POST /auth/login, GET /auth/validate-token</p>
  <p><strong>Products:</strong> GET /products, GET /products/:id, POST /products, PUT /products/:id, DELETE /products/:id</p>
</body>
</html>`);
    return;
  }
  res.json({
    success: true,
    message: 'E-commerce API Gateway',
    docs: 'http://localhost:5000/api-docs',
    routes: {
      auth: {
        register: 'POST /auth/register',
        login: 'POST /auth/login',
        validateToken: 'GET /auth/validate-token (Bearer token required)',
      },
      products: {
        list: 'GET /products',
        getById: 'GET /products/:id',
        create: 'POST /products (auth required)',
        update: 'PUT /products/:id (auth required)',
        delete: 'DELETE /products/:id (ADMIN only)',
      },
    },
  });
});

app.use('/auth', authProxy);

app.use('/products', (req, res, next) => {
  if (req.method === 'GET') {
    return productProxyPublic(req, res, next);
  }
  productProxyProtected[0](req, res, (err) => {
    if (err) return next(err);
    if (req.user) {
      req.headers['x-user-id'] = String(req.user.id);
      req.headers['x-user-email'] = req.user.email || '';
      req.headers['x-user-role'] = req.user.role || 'USER';
    }
    productProxyProtected[1](req, res, next);
  });
});

app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'Route not found',
  });
});

app.use((err, req, res, next) => {
  console.error('[Gateway]', err);
  res.status(err.status || 500).json({
    success: false,
    message: err.message || 'Internal server error',
  });
});

app.listen(PORT, () => {
  console.log(`[API Gateway] Running on port ${PORT}`);
});
