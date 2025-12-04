/**
 * Authentication & Authorization Middleware
 * -----------------------------------------
 * Handles JWT verification and role-based access control.
 */

const jwt = require('jsonwebtoken');
const pool = require('../config/database');

// Authenticate JWT Token
const authMiddleware = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ message: 'Authorization token missing' });
    }

    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Fetch user from DB to ensure token is valid
    const [[user]] = await pool.query('SELECT id, name, email, role FROM users WHERE id = ?', [decoded.id]);
    if (!user) return res.status(401).json({ message: 'Invalid token or user not found' });

    req.user = user; // Attach user info to request
    next();
  } catch (err) {
    console.error('Error in authMiddleware:', err);
    res.status(401).json({ message: 'Unauthorized' });
  }
};

// Admin-only middleware
const adminMiddleware = (req, res, next) => {
  if (!req.user || req.user.role !== 'admin') {
    return res.status(403).json({ message: 'Admin access required' });
  }
  next();
};

module.exports = {
  authMiddleware,
  adminMiddleware,
};
