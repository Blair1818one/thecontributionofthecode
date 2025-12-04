/**
 * Authentication & Authorization Middleware
 * -----------------------------------------
 * Verifies JWT and sets req.user
 */

const jwt = require('jsonwebtoken');
const pool = require('../config/database');

const authMiddleware = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ message: 'Authorization header missing or invalid' });
    }

    const token = authHeader.split(' ')[1];

    let decoded;
    try {
      decoded = jwt.verify(token, process.env.JWT_SECRET);
    } catch (err) {
      return res.status(401).json({ message: 'Invalid or expired token' });
    }

    // Fetch the user from DB (optional, but good to confirm existence)
    const [users] = await pool.execute('SELECT id, name, email, role FROM users WHERE id = ?', [decoded.id]);

    if (users.length === 0) {
      return res.status(401).json({ message: 'User not found' });
    }

    req.user = users[0]; // attach user to request
    next();
  } catch (err) {
    console.error('Error in authMiddleware:', err);
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = authMiddleware;
