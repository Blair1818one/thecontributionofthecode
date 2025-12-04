/**
 * User Model
 * ----------
 * Handles user retrieval, creation, update, and deletion.
 */

const pool = require('../config/database');

class User {
  // ------------------------------
  // READ METHODS
  // ------------------------------

  /**
   * Find a user by email
   * @param {string} email
   * @returns {Promise<Object|null>}
   */
  static async findByEmail(email) {
    const [users] = await pool.execute(
      'SELECT * FROM users WHERE email=?',
      [email]
    );
    return users[0] || null;
  }

  /**
   * Find a user by ID
   * @param {number} id
   * @returns {Promise<Object|null>}
   */
  static async findById(id) {
    const [users] = await pool.execute(
      'SELECT * FROM users WHERE id=?',
      [id]
    );
    return users[0] || null;
  }

  /**
   * Get all users
   * @returns {Promise<Array>}
   */
  static async findAll() {
    const [users] = await pool.execute(
      // FIX HERE: Changed 'faculty' to 'department'
      'SELECT id, name, email, role, department FROM users' 
    );
    return users;
  }

  // ------------------------------
  // CREATE METHOD
  // ------------------------------

  /**
   * Create a new user
   * @param {Object} userData - { name, email, password, role, department } // CONSISTENCY FIX
   * @returns {Promise<number>} Inserted user ID
   */
  static async create(userData) {
    const { name, email, password, role, department } = userData; // CONSISTENCY FIX
    const [result] = await pool.execute(
      // CONSISTENCY FIX: Changed 'faculty' to 'department' in the INSERT query
      'INSERT INTO users (name, email, password, role, department) VALUES (?, ?, ?, ?, ?)', 
      [name, email, password, role, department] // CONSISTENCY FIX
    );
    return result.insertId;
  }

  // ------------------------------
  // UPDATE METHOD
  // ------------------------------

  /**
   * Update a user by ID
   * @param {number} id
   * @param {Object} updateData - { name, email, role }
   * @returns {Promise<boolean>}
   */
  static async update(id, updateData) {
    const { name, email, role } = updateData;
    await pool.execute(
      'UPDATE users SET name=?, email=?, role=? WHERE id=?',
      [name, email, role, id]
    );
    return true;
  }

  // ------------------------------
  // DELETE METHOD
  // ------------------------------

  /**
   * Delete a user by ID
   * @param {number} id
   * @returns {Promise<boolean>}
   */
  static async delete(id) {
    await pool.execute('DELETE FROM users WHERE id=?', [id]);
    return true;
  }
}

module.exports = User;