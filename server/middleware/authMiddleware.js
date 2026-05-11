const { verifyAccessToken } = require('../utils/jwtUtils');

/**
 * Middleware to verify JWT access token from Authorization header.
 * Attaches decoded user info to req.user
 */
function verifyJWT(req, res, next) {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({
      success: false,
      message: 'Access token required',
      errors: ['No authorization header provided']
    });
  }

  const token = authHeader.split(' ')[1];

  try {
    const decoded = verifyAccessToken(token);
    req.user = decoded;
    next();
  } catch (err) {
    if (err.name === 'TokenExpiredError') {
      return res.status(401).json({
        success: false,
        message: 'Access token expired',
        errors: ['Token has expired, please refresh']
      });
    }
    return res.status(401).json({
      success: false,
      message: 'Invalid access token',
      errors: ['Token verification failed']
    });
  }
}

/**
 * Optional auth — attaches user if token present, doesn't block if missing
 */
function optionalAuth(req, res, next) {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    const token = authHeader.split(' ')[1];
    try {
      req.user = verifyAccessToken(token);
    } catch (e) {
      // ignore invalid token for optional auth
    }
  }
  next();
}

module.exports = { verifyJWT, optionalAuth };
