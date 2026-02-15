const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../../.env') });
const express = require('express');
const cors = require('cors');
const { connectDB } = require('./config/db');
const authRoutes = require('./routes/authRoutes');
const { swaggerUi, specs } = require('./swagger');

const app = express();
const PORT = process.env.AUTH_PORT || 5001;

app.use(cors());
app.use(express.json());

app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(specs));

app.get('/', (req, res) => {
  const prefersHtml = req.accepts('html') === 'html' || (req.get('accept') || '').includes('text/html');
  if (prefersHtml) {
    res.type('html').send(`
<!DOCTYPE html>
<html>
<head><meta charset="utf-8"><title>Auth Service</title></head>
<body style="font-family:sans-serif;max-width:600px;margin:2rem auto;padding:1rem;">
  <h1>Auth Service</h1>
  <p>This is the <strong>Auth Service</strong> (port 5001). It is for internal use.</p>
  <p><strong>Use the API Gateway:</strong> <a href="http://localhost:5000">http://localhost:5000</a></p>
  <p><a href="http://localhost:5001/api-docs">Swagger docs (this service)</a></p>
  <p>Routes: POST /auth/register, POST /auth/login, GET /auth/validate-token</p>
</body>
</html>`);
    return;
  }
  res.json({
    success: true,
    message: 'Auth Service (internal). Use API Gateway: http://localhost:5000',
    docs: 'http://localhost:5001/api-docs',
    routes: ['POST /auth/register', 'POST /auth/login', 'GET /auth/validate-token'],
  });
});

app.use('/auth', authRoutes);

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
      console.log(`[Auth Service] Running on port ${PORT}`);
    });
  } catch (err) {
    console.error('[Auth Service] Failed to start:', err.message);
    process.exit(1);
  }
};

start();
