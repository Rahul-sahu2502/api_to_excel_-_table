const apiService = require("../services/apiService");
const excelService = require("../services/excelService");

/**
 * Controller for handling API to Excel conversion
 */
class ApiController {
    /**
     * Fetch data from external API and convert to Excel
     * @param {object} req - Express request object
     * @param {object} res - Express response object
     */
    async fetchAndConvertToExcel(req, res) {
        try {
            const {
                API_URL,              // Base API URL (e.g., https://api.example.com)
                LGDStateCode,         // State code for URL
                X_APISETU_APIKEY,     // API Key for header
                X_APISETU_CLIENTID,   // Client ID for header
                bodyData,             // Body JSON: { project_id, date, month, year }
                endpointType          // Endpoint type (children_3y_6y, children_0m_6m, children_6m_3y)
            } = req.body;

            // Validate required fields
            if (!API_URL || !LGDStateCode || !X_APISETU_APIKEY || !X_APISETU_CLIENTID || !bodyData) {
                return res.status(400).json({
                    status: false,
                    error: "Missing required fields: API_URL, LGDStateCode, X_APISETU_APIKEY, X_APISETU_CLIENTID, or bodyData"
                });
            }

            // Default to children_3y_6y if not provided
            const selectedEndpoint = endpointType || 'children_3y_6y';

            // Fetch data from external API
            const apiResult = await apiService.fetchApiData(
                API_URL,
                LGDStateCode,
                X_APISETU_APIKEY,
                X_APISETU_CLIENTID,
                bodyData,
                selectedEndpoint
            );

            // Generate Excel file
            const excelResult = excelService.generateExcelFile(
                apiResult.data,
                LGDStateCode,
                bodyData,
                selectedEndpoint
            );

            // Calculate record count
            const recordCount = apiService.calculateRecordCount(apiResult.data);

            // Send success response
            res.json({
                status: true,
                message: "Excel generated successfully",
                file: excelResult.fileName,
                filePath: excelResult.filePath,
                api_hit: apiResult.url,
                records: recordCount
            });

        } catch (err) {
            console.error("❌ Controller Error:", err);
            res.status(500).json({
                status: false,
                error: err.message || err.toString()
            });
        }
    }
}

module.exports = new ApiController();
