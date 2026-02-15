/**
 * Product service expects user info from API Gateway in headers.
 * Gateway sets X-User-Id, X-User-Email, X-User-Role after JWT validation.
 * This middleware only checks presence of X-User-Id (request was already validated by gateway).
 */
const requireAuth = (req, res, next) => {
  const userId = req.headers['x-user-id'];
  const role = req.headers['x-user-role'];
  if (!userId) {
    return res.status(401).json({
      success: false,
      message: 'Unauthorized. Valid token required.',
    });
  }
  req.userId = userId;
  req.userRole = role || 'USER';
  next();
};

const requireAdmin = (req, res, next) => {
  if (req.userRole !== 'ADMIN') {
    return res.status(403).json({
      success: false,
      message: 'Forbidden. Admin role required.',
    });
  }
  next();
};

module.exports = { requireAuth, requireAdmin };
