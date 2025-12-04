/**
 * Authentication & Authorization Middleware
 * -----------------------------------------
 * Handles JWT verification and role-based access control.
 */

const jwt = require('jsonwebtoken');
const pool = require('../config/database');

/* -----------------------------
   AUTHENTICATE USER MIDDLEWARE
------------------------------*/
const authMiddleware = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ message: 'Authorization token missing' });
    }

    const token = authHeader.split(' ')[1];

    let decoded;
    try {
      decoded = jwt.verify(token, process.env.JWT_SECRET);
    } catch (err) {
      return res.status(401).json({ message: 'Invalid or expired token' });
    }

    // Fetch user from DB
    const [[user]] = await pool.query(
      'SELECT id, name, email, role FROM users WHERE id = ?',
      [decoded.id]
    );

    if (!user) {
      return res.status(401).json({ message: 'User not found' });
    }

    req.user = user;
    next();
  } catch (err) {
    console.error('Error in authMiddleware:', err);
    res.status(500).json({ message: 'Server error' });
  }
};

/* -----------------------------
       ADMIN CHECK MIDDLEWARE
------------------------------*/
const adminMiddleware = (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({ message: 'Unauthorized: User missing' });
  }

  if (req.user.role !== 'admin') {
    return res.status(403).json({ message: 'Admin access required' });
  }

  next();
};

module.exports = {
  authMiddleware,
  adminMiddleware,
};
