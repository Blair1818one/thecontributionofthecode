const express = require('express');
const router = express.Router();

// 1. Import Controller
const userController = require('../controllers/userController'); 

// 2. Import Security Middleware (AUTHENTICATION AND AUTHORIZATION)
// FIX: Import each middleware from its dedicated file, since they are separate exports.
const authMiddleware = require('../middleware/authmiddleware');   // Imports the single function
const adminMiddleware = require('../middleware/adminMiddleware'); // Imports the single function

// 3. Import Validation Middleware and Schemas
// This path and destructuring should now be correct:
const { 
  validate, 
  registerSchema, 
  updateUserSchema 
} = require('../middleware/validation'); 


// ---------------------------------------------
// --- AUTHENTICATED/USER-SPECIFIC ROUTES ---
// ---------------------------------------------

// GET /api/users/profile
// NEW ROUTE: Fetch the logged-in user's profile. REQUIRES: valid token (authMiddleware).
router.get('/profile', 
    authMiddleware, 
    userController.getProfile
);


// ---------------------------------------------
// --- SECURED USER MANAGEMENT ROUTES ---
// ---------------------------------------------

// GET /api/users
// Fetches all users. REQUIRES: A valid token AND the user must be an 'admin'.
router.get('/', 
    authMiddleware, 
    adminMiddleware, 
    userController.getAllUsers
);

// GET /api/users/:id
// Fetches a single user. REQUIRES: A valid token.
router.get('/:id', 
    authMiddleware, 
    userController.getUserById
);

// POST /api/users (Admin can create a new user)
// REQUIRES: Admin access AND validation.
router.post('/', 
    authMiddleware, 
    adminMiddleware, 
    validate(registerSchema), 
    userController.createUser
);

// PUT /api/users/:id (Update endpoint)
// REQUIRES: A valid token AND validation.
router.put('/:id', 
    authMiddleware, 
    validate(updateUserSchema), 
    userController.updateUser
);

// DELETE /api/users/:id
// REQUIRES: Admin access.
router.delete('/:id', 
    authMiddleware, 
    adminMiddleware, 
    userController.deleteUser
);


module.exports = router;