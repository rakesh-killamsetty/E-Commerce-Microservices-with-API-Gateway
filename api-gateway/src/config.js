module.exports = {
  port: process.env.GATEWAY_PORT || 5000,
  authServiceUrl: process.env.AUTH_SERVICE_URL || 'http://localhost:5001',
  productServiceUrl: process.env.PRODUCT_SERVICE_URL || 'http://localhost:5002',
  jwtSecret: process.env.JWT_SECRET || 'default-secret-change-me',
};
