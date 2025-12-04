/**
 * controllers/userController.js
 * -----------------
 * Handles fetching and managing user data directly from the MySQL database.
 * This version uses the columns confirmed in your table structure (id, name, email, role, faculty, created_at).
 */

const pool = require('../config/database');
const bcrypt = require('bcryptjs'); 

// --- Database Column List ---
// Used for SELECT statements to ensure no sensitive data (like 'password') is returned.
const USER_FIELDS = 'id, name, email, role, faculty, created_at';

/* -----------------------------
    GET ALL USERS (GET /api/users)
------------------------------*/
const getAllUsers = async (req, res) => {
  try {
    // Select all public user fields (USER_FIELDS defined above)
    const [users] = await pool.execute(
      `SELECT ${USER_FIELDS} FROM users`
    );

    res.status(200).json({
      status: 'success',
      count: users.length,
      users: users
    });
  } catch (err) {
    console.error('Error fetching all users:', err);
    res.status(500).json({ status: 'error', message: 'Server error retrieving users' });
  }
};

/* -----------------------------
    GET USER BY ID (GET /api/users/:id)
------------------------------*/
const getUserById = async (req, res) => {
  try {
    const userId = req.params.id;

    const [users] = await pool.execute(
      `SELECT ${USER_FIELDS} FROM users WHERE id = ?`,
      [userId]
    );

    if (users.length === 0) {
      return res.status(404).json({ status: 'error', message: 'User not found' });
    }

    res.status(200).json({ status: 'success', user: users[0] });
  } catch (err) {
    console.error(`Error fetching user ${req.params.id}:`, err);
    res.status(500).json({ status: 'error', message: 'Server error retrieving user' });
  }
};

/* -----------------------------
    GET LOGGED-IN USER PROFILE (GET /api/users/profile)
    (NEW FUNCTIONALITY)
------------------------------*/
const getProfile = async (req, res) => {
  try {
    // The 'authMiddleware' attaches the user's ID to the request object after JWT verification.
    const userId = req.user.id; 

    // Query the database to get the logged-in user's profile
    const [users] = await pool.execute(
      `SELECT ${USER_FIELDS} FROM users WHERE id = ?`,
      [userId]
    );

    if (users.length === 0) {
      // This case means a valid token was used but the user no longer exists (rare)
      return res.status(404).json({ status: 'error', message: 'User not found' });
    }

    res.status(200).json({
      status: 'success',
      user: users[0] // Send the profile data
    });
  } catch (err) {
    console.error('Error fetching user profile:', err);
    res.status(500).json({ status: 'error', message: 'Server error retrieving profile' });
  }
};


/* -----------------------------
    CREATE A NEW USER (POST /api/users)
    (Note: This should typically be restricted to 'admin' users)
------------------------------*/
const createUser = async (req, res) => {
  try {
    const { name, email, password, role, faculty } = req.body;
    
    // IMPORTANT: Check for existing email before proceeding
    const [existing] = await pool.execute('SELECT id FROM users WHERE email = ?', [email]);
    if (existing.length > 0) {
      return res.status(400).json({ status: 'error', message: 'Email already exists' });
    }

    // IMPORTANT: Hash password before saving
    const hashedPassword = await bcrypt.hash(password, 10);

    const [result] = await pool.execute(
      'INSERT INTO users (name, email, password, role, faculty) VALUES (?, ?, ?, ?, ?)',
      [name, email, hashedPassword, role || 'student', faculty || null]
    );

    // Fetch the newly created user (excluding password)
    const [newUser] = await pool.execute(
      `SELECT ${USER_FIELDS} FROM users WHERE id = ?`,
      [result.insertId]
    );

    res.status(201).json({
      status: 'success',
      message: 'User created successfully',
      user: newUser[0]
    });

  } catch (err) {
    console.error('Error creating user:', err);
    res.status(500).json({ status: 'error', message: 'Server error creating user' });
  }
};

/* -----------------------------
    UPDATE A USER BY ID (PUT /api/users/:id)
------------------------------*/
const updateUser = async (req, res) => {
  try {
    const userId = req.params.id;
    const { name, email, role, faculty } = req.body;

    // Build dynamic update query
    let updateFields = [];
    let values = [];

    if (name) { updateFields.push('name = ?'); values.push(name); }
    if (email) { updateFields.push('email = ?'); values.push(email); }
    if (role) { updateFields.push('role = ?'); values.push(role); }
    if (faculty) { updateFields.push('faculty = ?'); values.push(faculty); }

    if (updateFields.length === 0) {
      return res.status(400).json({ status: 'error', message: 'No fields provided for update.' });
    }

    values.push(userId);
    const sql = `UPDATE users SET ${updateFields.join(', ')} WHERE id = ?`;

    const [result] = await pool.execute(sql, values);

    if (result.affectedRows === 0) {
      return res.status(404).json({ status: 'error', message: 'User not found or nothing to update' });
    }

    // Fetch the updated user to return
    const [updatedUser] = await pool.execute(
      `SELECT ${USER_FIELDS} FROM users WHERE id = ?`,
      [userId]
    );

    res.json({ 
      status: 'success', 
      message: 'User updated successfully', 
      user: updatedUser[0] 
    });

  } catch (err) {
    console.error(`Error updating user ${req.params.id}:`, err);
    res.status(500).json({ status: 'error', message: 'Server error updating user' });
  }
};

/* -----------------------------
    DELETE A USER BY ID (DELETE /api/users/:id)
------------------------------*/
const deleteUser = async (req, res) => {
  try {
    const userId = req.params.id;

    const [result] = await pool.execute('DELETE FROM users WHERE id = ?', [userId]);

    if (result.affectedRows === 0) {
      return res.status(404).json({ status: 'error', message: 'User not found' });
    }

    res.status(200).json({ status: 'success', message: 'User deleted successfully', userId });
  } catch (err) {
    console.error(`Error deleting user ${req.params.id}:`, err);
    res.status(500).json({ status: 'error', message: 'Server error deleting user' });
  }
};

/* -----------------------------
    EXPORT CONTROLLER FUNCTIONS
------------------------------*/
module.exports = {
  getAllUsers,
  getUserById,
  getProfile, // <-- NEWLY ADDED FUNCTION
  createUser,
  updateUser,
  deleteUser,
};