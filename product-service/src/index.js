const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../../.env') });
const express = require('express');
const cors = require('cors');
const { connectDB } = require('./config/db');
const productRoutes = require('./routes/productRoutes');
const { swaggerUi, specs } = require('./swagger');

const app = express();
const PORT = process.env.PRODUCT_PORT || 5002;

app.use(cors());
app.use(express.json());

app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(specs));

app.get('/', (req, res) => {
  const prefersHtml = req.accepts('html') === 'html' || (req.get('accept') || '').includes('text/html');
  if (prefersHtml) {
    res.type('html').send(`
<!DOCTYPE html>
<html>
<head><meta charset="utf-8"><title>Product Service</title></head>
<body style="font-family:sans-serif;max-width:600px;margin:2rem auto;padding:1rem;">
  <h1>Product Service</h1>
  <p>This is the <strong>Product Service</strong> (port 5002). It is for internal use.</p>
  <p><strong>Use the API Gateway:</strong> <a href="http://localhost:5000">http://localhost:5000</a></p>
  <p><a href="http://localhost:5002/api-docs">Swagger docs (this service)</a></p>
  <p>Routes: GET/POST /products, GET/PUT/DELETE /products/:id</p>
</body>
</html>`);
    return;
  }
  res.json({
    success: true,
    message: 'Product Service (internal). Use API Gateway: http://localhost:5000',
    docs: 'http://localhost:5002/api-docs',
    routes: ['GET /products', 'GET /products/:id', 'POST /products', 'PUT /products/:id', 'DELETE /products/:id'],
  });
});

app.use('/products', productRoutes);

app.use((req, res) => {
  res.status(404).json({ success: false, message: 'Route not found' });
});

app.use((err, req, res, next) => {
  console.error(err);
  if (!res.headersSent) {
    res.status(err.status || 500).json({
      success: false,
      message: err.message || 'Internal server error',
    });
  }
});

const start = async () => {
  try {
    await connectDB();
    app.listen(PORT, () => {
      console.log(`[Product Service] Running on port ${PORT}`);
    });
  } catch (err) {
    console.error('[Product Service] Failed to start:', err.message);
    process.exit(1);
  }
};

start();
