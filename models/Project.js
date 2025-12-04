/**
 * Project Model
 * -------------
 * Handles CRUD operations for student projects.
 */

const pool = require('../config/database');

class Project {
  // Create a new project
  static async create(projectData) {
    const {
      title, description, category,
      technologies_used, github_link,
      project_document_path, student_id
    } = projectData;

    const [result] = await pool.execute(
      `INSERT INTO projects 
       (title, description, category, technologies_used, github_link, project_document_path, student_id)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [title, description, category, JSON.stringify(technologies_used), github_link, project_document_path, student_id]
    );

    return result.insertId;
  }

  // Get projects by student
  static async findByStudentId(studentId) {
    const [projects] = await pool.execute(
      'SELECT * FROM projects WHERE student_id = ? ORDER BY submitted_at DESC',
      [studentId]
    );
    return projects;
  }

  // Find project by ID
  static async findById(projectId) {
    const [projects] = await pool.execute(
      'SELECT * FROM projects WHERE id = ?',
      [projectId]
    );
    return projects[0];
  }

  // Update project
  static async update(id, updateData) {
    const {
      title, description, category,
      technologies_used, github_link, project_document_path
    } = updateData;

    const params = [title, description, category, JSON.stringify(technologies_used), github_link];
    let query = `UPDATE projects SET title=?, description=?, category=?, technologies_used=?, github_link=?`;

    if (project_document_path) {
      query += ', project_document_path=?';
      params.push(project_document_path);
    }

    query += ' WHERE id=?';
    params.push(id);

    await pool.execute(query, params);
    return true;
  }

  // Get all pending projects
  static async findPending() {
    const [projects] = await pool.execute(
      `SELECT * FROM projects WHERE status='pending' ORDER BY submitted_at ASC`
    );
    return projects;
  }

  // Review project
  static async review(id, status, supervisor_id) {
    await pool.execute(
      'UPDATE projects SET status=?, supervisor_id=? WHERE id=?',
      [status, supervisor_id, id]
    );
    return true;
  }
}

module.exports = Project;
