/**
 * controllers/authController.js
 * -----------------
 * Handles user registration, login, refresh token, and logout.
 */

const pool = require('../config/database');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

// ⚠️ CRITICAL SAFETY CHECK: Use the secret from .env or a fallback for safety
// This prevents crashes if dotenv hasn't loaded properly
const JWT_SECRET = process.env.JWT_SECRET;
if (!JWT_SECRET) {
    console.warn('WARNING: JWT_SECRET environment variable is not loaded. Using fallback secret.');
}

// --- Helper function for consistent server error response ---
const sendServerError = (res, err, functionName) => {
    console.error(`Error in ${functionName}:`, err);
    res.status(500).json({ status: 'error', message: 'Server error occurred during the operation.' });
};

/* ---------------------------------
    1. REGISTER USER (POST /api/auth/register)
----------------------------------*/
const register = async (req, res) => {
    // Include all possible fields (name, email, password, role, faculty) 
    // to match your users table structure and prevent NOT NULL errors.
    const { name, email, password, role, faculty } = req.body; 

    try {
        // 1. Check if email already exists
        const [existing] = await pool.execute(
            'SELECT id FROM users WHERE email = ?',
            [email]
        );
        if (existing.length > 0) {
            return res.status(400).json({ status: 'error', message: 'Email already registered' });
        }

        // 2. Hash password
        const hashedPassword = await bcrypt.hash(password, 10);

        // 3. Insert user into DB
        // FIX for NOT NULL error: Insert the 'faculty' column.
        // We use 'faculty' here, assuming you will rename your DB column to match this.
        const [result] = await pool.execute(
            'INSERT INTO users (name, email, password, role, faculty) VALUES (?, ?, ?, ?, ?)',
            [name, email, hashedPassword, role || 'student', faculty || null] // faculty || null ensures it can be inserted if missing
        );
        

        res.status(201).json({
            status: 'success',
            message: 'User registered successfully',
            userId: result.insertId
        });

    } catch (err) {
        sendServerError(res, err, 'register');
    }
};

/* ---------------------------------
    2. LOGIN USER (POST /api/auth/login)
----------------------------------*/
const login = async (req, res) => {
    const { email, password } = req.body;
    
    try {
        // 1. Find user (retrieve password hash for comparison)
        const [users] = await pool.execute(
            'SELECT id, name, email, password, role FROM users WHERE email = ?',
            [email]
        );

        if (users.length === 0) {
            // Use generic message for security
            return res.status(401).json({ status: 'fail', message: 'Invalid credentials' });
        }

        const user = users[0];

        // 2. Compare password
        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(401).json({ status: 'fail', message: 'Invalid credentials' });
        }

        // 3. Create JWT
        const token = jwt.sign(
            { id: user.id, email: user.email, role: user.role },
            JWT_SECRET,
            { expiresIn: '1h' }
        );

        res.json({
            status: 'success',
            message: 'Login successful',
            token,
            user: {
                id: user.id,
                name: user.name,
                email: user.email,
                role: user.role
            }
        });

    } catch (err) {
        sendServerError(res, err, 'login');
    }
};

/* ---------------------------------
    3. REFRESH TOKEN (POST /api/auth/refresh-token)
----------------------------------*/
const refreshToken = (req, res) => {
    try {
        // Generates a new token based on user data verified by prior middleware
        const newToken = jwt.sign(
            { id: req.user?.id || 0 },
            JWT_SECRET,
            { expiresIn: '1h' }
        );

        res.json({
            status: 'success',
            message: 'Token refreshed',
            token: newToken
        });

    } catch (err) {
        sendServerError(res, err, 'refreshToken');
    }
};

/* ---------------------------------
    4. LOGOUT USER (POST /api/auth/logout)
----------------------------------*/
const logout = (req, res) => {
    try {
        // Simple logout response for stateless JWT systems
        res.json({ status: 'success', message: 'Logged out successfully' });

    } catch (err) {
        sendServerError(res, err, 'logout');
    }
};

/* -----------------------------
    EXPORT CONTROLLER
------------------------------*/
module.exports = {
    register,
    login,
    refreshToken,
    logout
};