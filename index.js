/**
 * UCU Innovators Hub Backend Server - EXPRESS 5 CLEAN VERSION
 */

const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const errorHandler = require('./middleware/errorHandler');

// Load environment variables
dotenv.config();

// 🔑 ROUTE IMPORTS:
const authRouter = require('./routes/auth');
const userRouter = require('./routes/userRoutes'); // <-- ADDED: Import User Routes

const app = express();
const PORT = process.env.PORT || 5001;

// --- Middleware ---

// Trim incoming URLs to prevent newline or whitespace issues
app.use((req, res, next) => {
    if (req.url) req.url = req.url.trim();
    next();
});

// CORS
app.use(cors({
    origin: process.env.CORS_ORIGIN
        ? process.env.CORS_ORIGIN.split(',')
        : ['http://localhost:3000', 'http://localhost:5173'],
    credentials: true
}));

// Body parsers
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Logging middleware
app.use((req, res, next) => {
    console.log(`${new Date().toISOString()} - ${req.method} ${req.url}`);
    next();
});

// --- API Routes Mounting ---
// 🛑 MANDATORY FIX: Changed '/auth' to '/api/auth' to match the Postman request URL.
app.use('/api/auth', authRouter); 
app.use('/api/users', userRouter); 

// Health check
app.get('/health', (req, res) => {
    res.status(200).json({
        status: 'success',
        message: 'UCU Innovators Hub API Server is running',
        timestamp: new Date().toISOString()
    });
});

// Root endpoint
app.get('/', (req, res) => {
    res.json({
        message: 'Welcome to UCU Innovators Hub API',
        version: '1.0.0',
        status: 'operational'
    });
});

// TEMPORARY: Test API endpoint
app.get('/api/test', (req, res) => {
    res.json({ message: 'API is working!' });
});

// 404 handler - catch all unmatched routes
app.use((req, res) => {
    res.status(404).json({
        status: 'error',
        message: `Route ${req.method} ${req.originalUrl} not found`,
        timestamp: new Date().toISOString()
    });
});

// Global error handler
app.use(errorHandler);

// Start server
app.listen(PORT, () => {
    console.log(`
🚀 UCU Innovators Hub Server Started!
📍 Port: ${PORT}
🌍 Environment: ${process.env.NODE_ENV || 'development'}
    `);
});

module.exports = app;