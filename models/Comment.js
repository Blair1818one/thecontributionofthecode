/**
 * Comment Model
 * -------------
 * Handles CRUD operations for project comments.
 */

const pool = require('../config/database');

class Comment {
  // Create a new comment
  static async create({ project_id, user_id, comment_text }) {
    const [result] = await pool.execute(
      'INSERT INTO comments (project_id, user_id, comment_text) VALUES (?, ?, ?)',
      [project_id, user_id, comment_text]
    );
    return result.insertId;
  }

  // Get all comments for a project
  static async findByProjectId(projectId) {
    const [rows] = await pool.execute(
      `SELECT c.*, u.name AS user_name, u.role AS user_role
       FROM comments c
       JOIN users u ON c.user_id = u.id
       WHERE c.project_id = ?
       ORDER BY c.created_at ASC`,
      [projectId]
    );
    return rows;
  }
}

module.exports = Comment;
