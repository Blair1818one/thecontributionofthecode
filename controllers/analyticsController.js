const pool = require('../config/database');

/* -------------------------
   Public analytics
------------------------- */

/* Get public summary: total approved projects, projects by status */
const getPublicSummary = async (req, res) => {
  try {
    const [[{ totalProjects }]] = await pool.query(
      "SELECT COUNT(*) AS totalProjects FROM projects WHERE status = 'approved'"
    );

    const [projectsByStatus] = await pool.query(
      `SELECT status, COUNT(*) AS count
       FROM projects
       GROUP BY status`
    );

    res.json({
      totalProjects,
      projectsByStatus,
    });
  } catch (err) {
    console.error('Error in getPublicSummary:', err);
    res.status(500).json({ error: 'Server error while fetching public summary' });
  }
};

/* Get top 10 trending technologies in approved projects (public) */
const getPublicTrendingTechnologies = async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT technologies_used
       FROM projects
       WHERE status = 'approved'`
    );

    const techCount = {};

    rows.forEach(row => {
      if (row.technologies_used) {
        const techs = JSON.parse(row.technologies_used);
        techs.forEach(t => {
          const tech = t.toLowerCase();
          techCount[tech] = (techCount[tech] || 0) + 1;
        });
      }
    });

    const trending = Object.entries(techCount)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 10)
      .map(([technology, count]) => ({ technology, count }));

    res.json(trending);
  } catch (err) {
    console.error('Error in getPublicTrendingTechnologies:', err);
    res.status(500).json({ error: 'Server error while fetching trending technologies' });
  }
};

/* -------------------------
   Protected analytics (requires login)
------------------------- */

/* Get overall summary: total projects, total users, projects by status */
const getSummary = async (req, res) => {
  try {
    const [[{ totalProjects }]] = await pool.query('SELECT COUNT(*) AS totalProjects FROM projects');
    const [[{ totalUsers }]] = await pool.query('SELECT COUNT(*) AS totalUsers FROM users');

    const [projectsByStatus] = await pool.query(
      `SELECT status, COUNT(*) AS count
       FROM projects
       GROUP BY status`
    );

    res.json({
      totalProjects,
      totalUsers,
      projectsByStatus,
    });
  } catch (err) {
    console.error('Error in getSummary:', err);
    res.status(500).json({ error: 'Server error while fetching summary' });
  }
};

/* Get approved projects grouped by faculty */
const getProjectsByFaculty = async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT faculty, COUNT(*) AS projectCount
       FROM projects
       WHERE status = 'approved'
       GROUP BY faculty`
    );
    res.json(rows);
  } catch (err) {
    console.error('Error in getProjectsByFaculty:', err);
    res.status(500).json({ error: 'Server error while fetching projects by faculty' });
  }
};

/* Get top 10 trending technologies in approved projects */
const getTrendingTechnologies = async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT technologies_used
       FROM projects
       WHERE status = 'approved'`
    );

    const techCount = {};

    rows.forEach(row => {
      if (row.technologies_used) {
        const techs = JSON.parse(row.technologies_used);
        techs.forEach(t => {
          const tech = t.toLowerCase();
          techCount[tech] = (techCount[tech] || 0) + 1;
        });
      }
    });

    const trending = Object.entries(techCount)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 10)
      .map(([technology, count]) => ({ technology, count }));

    res.json(trending);
  } catch (err) {
    console.error('Error in getTrendingTechnologies:', err);
    res.status(500).json({ error: 'Server error while fetching trending technologies' });
  }
};

/* -------------------------
   Admin-only analytics
------------------------- */

/* Get user activity (example admin metric) */
const getUserActivity = async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT id, name, email, created_at
       FROM users`
    );
    res.json(rows);
  } catch (err) {
    console.error('Error in getUserActivity:', err);
    res.status(500).json({ error: 'Server error while fetching user activity' });
  }
};

/* Get project growth over time (example admin metric) */
const getProjectGrowth = async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT DATE(created_at) AS date, COUNT(*) AS projectsAdded
       FROM projects
       GROUP BY DATE(created_at)`
    );
    res.json(rows);
  } catch (err) {
    console.error('Error in getProjectGrowth:', err);
    res.status(500).json({ error: 'Server error while fetching project growth' });
  }
};

module.exports = {
  getPublicSummary,
  getPublicTrendingTechnologies,
  getSummary,
  getProjectsByFaculty,
  getTrendingTechnologies,
  getUserActivity,
  getProjectGrowth,
};
