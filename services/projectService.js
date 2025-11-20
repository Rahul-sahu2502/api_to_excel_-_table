const db = require("../config/database");

/**
 * Service for handling project-related database operations
 */
class ProjectService {
    /**
     * Get all projects from database
     * @returns {Promise<Array>} List of projects
     */
    async getAllProjects() {
        try {
            // Raw SQL query - Update table name according to your database
            const query = 'SELECT project_id FROM master_projects';
            const [rows] = await db.query(query);

            console.log(`✅ Fetched ${rows.length} project_id from database`);

            return rows;
        } catch (error) {
            console.error("❌ Database Error in getAllProjects:", error.message);
            throw new Error("Failed to fetch projects from database");
        }
    }

    /**
     * Get project by ID
     * @param {number} projectId - Project ID
     * @returns {Promise<object>} Project data
     */
    async getProjectById(projectId) {
        try {
            // Raw SQL query with parameter
            const query = 'SELECT * FROM master_projects WHERE project_id = ?';
            const [rows] = await db.query(query, [projectId]);

            if (rows.length === 0) {
                return null;
            }

            console.log(`✅ Found project: ${rows[0].name || rows[0].project_name || projectId}`);

            return rows[0];
        } catch (error) {
            console.error("❌ Database Error in getProjectById:", error.message);
            throw new Error("Failed to fetch project");
        }
    }

    /**
     * Check if project exists
     * @param {number} projectId - Project ID
     * @returns {Promise<boolean>} True if project exists
     */
    async projectExists(projectId) {
        try {
            const project = await this.getProjectById(projectId);
            return project !== null;
        } catch (error) {
            return false;
        }
    }
}

module.exports = new ProjectService();
