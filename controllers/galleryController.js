const pool = require('../config/database'); // your DB connection

/**
 * Get all approved projects
 * Route: GET /
 */
exports.getGallery = async (req, res) => {
  try {
    const [projects] = await pool.query('SELECT * FROM projects WHERE status = "approved"');
    res.status(200).json(projects);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

/**
 * Get featured projects
 * Route: GET /featured
 */
exports.getFeaturedProjects = async (req, res) => {
  try {
    const [projects] = await pool.query('SELECT * FROM projects WHERE featured = 1');
    res.status(200).json(projects);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

/**
 * Get projects by faculty
 * Route: GET /faculty/:faculty
 */
exports.getProjectsByFaculty = async (req, res) => {
  try {
    const { faculty } = req.params;
    const [projects] = await pool.query('SELECT * FROM projects WHERE faculty = ?', [faculty]);
    res.status(200).json(projects);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

/**
 * Get projects by technology
 * Route: GET /technology/:technology
 */
exports.getProjectsByTechnology = async (req, res) => {
  try {
    const { technology } = req.params;
    const [projects] = await pool.query(
      'SELECT * FROM projects WHERE JSON_CONTAINS(technologies_used, ?)',
      [JSON.stringify(technology)]
    );
    res.status(200).json(projects);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

/**
 * Get project details by ID
 * Route: GET /:id
 */
exports.getProjectDetails = async (req, res) => {
  try {
    const { id } = req.params;
    const [project] = await pool.query('SELECT * FROM projects WHERE id = ?', [id]);
    if (!project.length) return res.status(404).json({ message: 'Project not found' });
    res.status(200).json(project[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
