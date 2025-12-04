/**
 * Auth Routes
 * -----------
 * Handles registration, login, refresh token & logout requests
 */

const express = require('express');
const router = express.Router();

const authController = require('../controllers/authController');
const { validate, registerSchema, loginSchema } = require('../middleware/validation');

// Register
router.post('/register', validate(registerSchema), authController.register);

// Login
router.post('/login', validate(loginSchema), authController.login);

// Refresh Token
router.post('/refresh-token', authController.refreshToken);

// Logout
router.post('/logout', authController.logout);

module.exports = router;
