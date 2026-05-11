/**
 * Middleware to restrict routes to admin users only.
 * Must be used after verifyJWT middleware.
 */
function requireAdmin(req, res, next) {
  if (!req.user || req.user.userType !== 'admin') {
    return res.status(403).json({
      success: false,
      message: 'Admin access required',
      errors: ['You do not have permission to access this resource']
    });
  }
  next();
}

module.exports = { requireAdmin };
