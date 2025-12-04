// middleware/adminMiddleware.js

/**
 * Admin Middleware
 * ----------------
 * Checks if the logged-in user is an admin.
 * If yes, continues to the next middleware/route.
 * If not, returns 403 Forbidden.
 */

const adminMiddleware = (req, res, next) => {
  // Make sure req.user exists (from authMiddleware)
  if (!req.user) {
    return res.status(401).json({ message: 'Unauthorized: No user found' });
  }

  // Check if the user has admin role
  if (req.user.role && req.user.role === 'admin') {
    return next();
  }

  return res.status(403).json({ message: 'Forbidden: Admins only' });
};

module.exports = adminMiddleware;
