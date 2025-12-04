/**
 * Team Members Model
 * ------------------
 * Handles operations related to project team members.
 */

const pool = require('../config/database');

class TeamMember {
  // Add team members for a project
  static async add(projectId, members) {
    if (!members || !Array.isArray(members)) return;
    for (const member of members) {
      await pool.execute(
        'INSERT INTO project_team_members (project_id, student_name, student_email) VALUES (?, ?, ?)',
        [projectId, member.name, member.email]
      );
    }
  }

  // Get team members by project
  static async findByProjectId(projectId) {
    const [members] = await pool.execute(
      'SELECT student_name, student_email FROM project_team_members WHERE project_id=?',
      [projectId]
    );
    return members;
  }

  // Delete team members for a project
  static async deleteByProjectId(projectId) {
    await pool.execute('DELETE FROM project_team_members WHERE project_id=?', [projectId]);
  }
}

module.exports = TeamMember;
