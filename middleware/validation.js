/**
 * Request Validation Middleware
 * -----------------------------
 * Uses Joi schema validation for requests.
 */

const Joi = require('joi');

// Middleware function to validate request body against a schema
const validate = (schema) => (req, res, next) => {
  const { error } = schema.validate(req.body, { abortEarly: false });
  if (error) {
    return res.status(400).json({ 
      status: 'error',
      message: error.details.map(d => d.message).join(', ') 
    });
  }
  next();
};

// --- CORE SCHEMAS ---

// Register Schema (Updated to include role and faculty)
const registerSchema = Joi.object({
  name: Joi.string().min(3).max(50).required(),
  email: Joi.string().email().required(),
  password: Joi.string().min(6).required(),
  // Added fields to match your user table columns:
  role: Joi.string().valid('student', 'supervisor', 'admin').default('student').optional(),
  faculty: Joi.string().allow(null, '').optional(),
});

// User Update Schema (New Schema for PUT /api/users/:id)
const updateUserSchema = Joi.object({
  // All fields are optional because you may only update one field
  name: Joi.string().min(3).max(50).optional(),
  email: Joi.string().email().optional(),
  role: Joi.string().valid('student', 'supervisor', 'admin').optional(),
  faculty: Joi.string().allow(null, '').optional(),
  // Do NOT include password here for security (use a separate password change endpoint)
}).min(1).messages({ // Ensure at least one field is provided for the update
    'object.min': 'Must provide at least one field to update (name, email, role, or faculty).'
});

// Login Schema
const loginSchema = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string().required(),
});

// --- PROJECT/COMMENT SCHEMAS ---

// Project Schema (No change)
const projectSchema = Joi.object({
  title: Joi.string().required(),
  description: Joi.string().required(),
  category: Joi.string().required(),
  technologies_used: Joi.array().items(Joi.string()).required(),
  github_link: Joi.string().uri().optional(),
  team_members: Joi.array().items(
    Joi.object({
      name: Joi.string().required(),
      email: Joi.string().email().required(),
    })
  ).optional(),
});

// Project Update Schema (No change)
const projectUpdateSchema = Joi.object({
  title: Joi.string().required(),
  description: Joi.string().required(),
  category: Joi.string().required(),
  technologies_used: Joi.array().items(Joi.string()).required(),
  github_link: Joi.string().uri().optional(),
  team_members: Joi.array().items(
    Joi.object({
      name: Joi.string().required(),
      email: Joi.string().email().required(),
    })
  ).optional(),
});

// Comment Schema (No change)
const commentSchema = Joi.object({
  comment_text: Joi.string().required(),
});

// --- EXPORT SCHEMAS ---
module.exports = {
  validate,
  registerSchema,
  loginSchema,
  projectSchema,
  projectUpdateSchema,
  commentSchema,
  // 🔑 Added for user management
  updateUserSchema,
};