// controllers/projectController.js
const pool = require('../config/database'); // your database connection

/**
 * Get all projects (Public)
 */
exports.getAllProjects = async (req, res) => {
  try {
    const [projects] = await pool.query('SELECT * FROM projects');
    res.status(200).json(projects);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

/**
 * Get project by ID (Public)
 */
exports.getProjectById = async (req, res) => {
  try {
    const { id } = req.params;
    const [project] = await pool.query('SELECT * FROM projects WHERE id = ?', [id]);

    if (!project.length) {
      return res.status(404).json({ message: 'Project not found' });
    }

    res.status(200).json(project[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

/**
 * Create a new project (Protected)
 */
exports.createProject = async (req, res) => {
  try {
    const { title, description, category, technologies_used, github_link } = req.body;
    const student_id = req.user.id; // authMiddleware attaches req.user

    const [result] = await pool.query(
      `INSERT INTO projects (title, description, category, technologies_used, github_link, student_id)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [title, description, category, JSON.stringify(technologies_used), github_link, student_id]
    );

    res.status(201).json({ message: 'Project created successfully', projectId: result.insertId });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

/**
 * Get logged-in user's projects (Protected)
 */
exports.getMyProjects = async (req, res) => {
  try {
    const student_id = req.user.id;
    const [projects] = await pool.query('SELECT * FROM projects WHERE student_id = ?', [student_id]);
    res.status(200).json(projects);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

/**
 * Update a project (Protected)
 */
exports.updateProject = async (req, res) => {
  try {
    const { id } = req.params;
    const { title, description, category, technologies_used, github_link } = req.body;

    await pool.query(
      `UPDATE projects
       SET title = ?, description = ?, category = ?, technologies_used = ?, github_link = ?
       WHERE id = ?`,
      [title, description, category, JSON.stringify(technologies_used), github_link, id]
    );

    res.status(200).json({ message: 'Project updated successfully' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

/**
 * Delete a project (Admin-only)
 */
exports.deleteProject = async (req, res) => {
  try {
    const { id } = req.params;
    await pool.query('DELETE FROM projects WHERE id = ?', [id]);
    res.status(200).json({ message: 'Project deleted successfully' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

/**
 * Update project status (Admin-only)
 */
exports.updateProjectStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body; // e.g., 'approved', 'rejected', 'pending'

    await pool.query('UPDATE projects SET status = ? WHERE id = ?', [status, id]);

    res.status(200).json({ message: 'Project status updated successfully' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
