const jwt = require('jsonwebtoken');
const config = require('../config');

/**
 * Verify JWT and attach user to req.
 * Used for routes that require authentication (e.g. product create/update/delete).
 */
const verifyToken = (req, res, next) => {
  const authHeader = req.headers.authorization;
  const token = authHeader && authHeader.startsWith('Bearer ') ? authHeader.slice(7) : null;

  if (!token) {
    return res.status(401).json({
      success: false,
      message: 'Access denied. No token provided.',
    });
  }

  try {
    const decoded = jwt.verify(token, config.jwtSecret);
    req.user = {
      id: decoded.id != null ? String(decoded.id) : undefined,
      email: decoded.email || '',
      role: decoded.role || 'USER',
    };
    if (!req.user.id) {
      return res.status(401).json({
        success: false,
        message: 'Invalid token payload.',
      });
    }
    next();
  } catch (err) {
    return res.status(401).json({
      success: false,
      message: 'Invalid or expired token.',
    });
  }
};

module.exports = { verifyToken };
