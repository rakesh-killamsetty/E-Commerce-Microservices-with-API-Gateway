const { createProxyMiddleware } = require('http-proxy-middleware');
const config = require('./config');
const { verifyToken } = require('./middleware/authMiddleware');

const PROXY_TIMEOUT_MS = 60000;

function addCorsHeaders(proxyRes) {
  proxyRes.headers['access-control-allow-origin'] = proxyRes.headers['access-control-allow-origin'] || '*';
  proxyRes.headers['access-control-allow-methods'] = proxyRes.headers['access-control-allow-methods'] || 'GET, POST, PUT, DELETE, PATCH, OPTIONS';
  proxyRes.headers['access-control-allow-headers'] = proxyRes.headers['access-control-allow-headers'] || 'Content-Type, Authorization, Accept';
}

const authProxy = createProxyMiddleware({
  target: config.authServiceUrl,
  changeOrigin: true,
  pathRewrite: { '^/auth': '/auth' },
  proxyTimeout: PROXY_TIMEOUT_MS,
  timeout: PROXY_TIMEOUT_MS,
  on: {
    proxyReq: (proxyReq, req) => {
      if (req.headers.authorization) {
        proxyReq.setHeader('Authorization', req.headers.authorization);
      }
    },
    proxyRes: addCorsHeaders,
    error: (err, req, res) => {
      console.error('[Gateway] Auth proxy error:', err.message);
      if (!res.headersSent) {
        res.setHeader('Content-Type', 'application/json');
        res.setHeader('Access-Control-Allow-Origin', '*');
        res.status(502).json({
          success: false,
          message: 'Auth service unavailable. Is it running on port 5001?',
        });
      }
    },
  },
});

/**
 * Product proxy - GET is public; POST/PUT/DELETE require JWT.
 * We attach auth middleware only for non-GET product routes.
 */
const productProxyPublic = createProxyMiddleware({
  target: config.productServiceUrl,
  changeOrigin: true,
  pathRewrite: { '^/products': '/products' },
  proxyTimeout: PROXY_TIMEOUT_MS,
  timeout: PROXY_TIMEOUT_MS,
  on: {
    proxyRes: addCorsHeaders,
    error: (err, req, res) => {
      console.error('[Gateway] Product proxy error:', err.message);
      if (!res.headersSent) {
        res.setHeader('Content-Type', 'application/json');
        res.setHeader('Access-Control-Allow-Origin', '*');
        res.status(502).json({
          success: false,
          message: 'Product service unavailable. Is it running on port 5002?',
        });
      }
    },
  },
});

const productProxyProtected = [
  verifyToken,
  (req, res, next) => {
    const proxy = createProxyMiddleware({
      target: config.productServiceUrl,
      changeOrigin: true,
      pathRewrite: { '^/products': '/products' },
      proxyTimeout: PROXY_TIMEOUT_MS,
      timeout: PROXY_TIMEOUT_MS,
      on: {
        proxyReq: (proxyReq, req) => {
          if (req.user) {
            proxyReq.setHeader('X-User-Id', String(req.user.id));
            proxyReq.setHeader('X-User-Email', req.user.email || '');
            proxyReq.setHeader('X-User-Role', req.user.role || 'USER');
          }
          const auth = req.headers.authorization || req.headers.Authorization;
          if (auth) {
            proxyReq.setHeader('Authorization', auth);
          }
        },
        proxyRes: addCorsHeaders,
        error: (err, req, res) => {
          console.error('[Gateway] Product proxy error:', err.message);
          if (!res.headersSent) {
            res.setHeader('Content-Type', 'application/json');
            res.setHeader('Access-Control-Allow-Origin', '*');
            res.status(502).json({
              success: false,
              message: 'Product service unavailable. Is it running on port 5002?',
            });
          }
        },
      },
    });
    proxy(req, res, next);
  },
];

module.exports = {
  authProxy,
  productProxyPublic,
  productProxyProtected,
};
