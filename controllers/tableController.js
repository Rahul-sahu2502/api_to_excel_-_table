const apiService = require("../services/apiService");
const tableService = require("../services/tableService");

/**
 * Controller for handling API to Table conversion
 */
class TableController {
    /**
     * Fetch data from external API and convert to database table
     * @param {object} req - Express request object
     * @param {object} res - Express response object
     */
    async fetchAndConvertToTable(req, res) {
        try {
            const {
                API_URL,
                LGDStateCode,
                X_APISETU_APIKEY,
                X_APISETU_CLIENTID,
                bodyData,
                endpointType          // Endpoint type (children_3y_6y, children_0m_6m, children_6m_3y)
            } = req.body;

            // Validate required fields
            if (!API_URL || !LGDStateCode || !X_APISETU_APIKEY || !X_APISETU_CLIENTID || !bodyData) {
                return res.status(400).json({
                    status: false,
                    error: "Missing required fields"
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

            // Convert to database table (pass endpointType as table name)
            const tableResult = await tableService.convertToTable(
                apiResult.url,
                apiResult.data,
                selectedEndpoint
            );

            // Send success response
            res.json({
                status: true,
                message: tableResult.message,
                tableName: tableResult.tableName,
                totalRows: tableResult.totalRows,
                successCount: tableResult.successCount,
                errorCount: tableResult.errorCount,
                api_hit: apiResult.url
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

module.exports = new TableController();