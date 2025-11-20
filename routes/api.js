const express = require("express");
const router = express.Router();

// Import Controllers
const apiController = require("../controllers/apiController");
const projectController = require("../controllers/projectController");
const tableController = require("../controllers/tableController");

/**
 * @route   POST /api/fetch-api
 * @desc    Fetch data from external API and convert to Excel
 * @access  Public
 */
router.post("/fetch-api", apiController.fetchAndConvertToExcel);

/**
 * @route   POST /api/fetch-to-table
 * @desc    Fetch data from external API and convert to database table
 * @access  Public
 */
router.post("/fetch-to-table", tableController.fetchAndConvertToTable);

/**
 * @route   GET /api/projects
 * @desc    Get all projects from database
 * @access  Public
 */
router.get("/projects", projectController.getAllProjects);

/**
 * @route   GET /api/projects/:id
 * @desc    Get project by ID
 * @access  Public
 */
router.get("/projects/:id", projectController.getProjectById);

module.exports = router;
