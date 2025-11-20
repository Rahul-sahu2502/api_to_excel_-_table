const projectService = require("../services/projectService");

/**
 * Controller for handling project-related requests
 */
class ProjectController {
    /**
     * Get all projects
     * @param {object} req - Express request object
     * @param {object} res - Express response object
     */
    async getAllProjects(req, res) {
        try {
            const projects = await projectService.getAllProjects();

            res.json({
                status: true,
                data: projects,
                count: projects.length
            });

        } catch (err) {
            console.error("❌ Controller Error:", err.message);
            res.status(500).json({
                status: false,
                error: "Failed to fetch projects from database",
                message: err.message
            });
        }
    }

    /**
     * Get project by ID
     * @param {object} req - Express request object
     * @param {object} res - Express response object
     */
    async getProjectById(req, res) {
        try {
            const projectId = req.params.id;

            const project = await projectService.getProjectById(projectId);

            if (!project) {
                return res.status(404).json({
                    status: false,
                    error: "Project not found"
                });
            }

            res.json({
                status: true,
                data: project
            });

        } catch (err) {
            console.error("❌ Controller Error:", err.message);
            res.status(500).json({
                status: false,
                error: "Failed to fetch project",
                message: err.message
            });
        }
    }
}

module.exports = new ProjectController();
