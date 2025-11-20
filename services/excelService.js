const { saveExcel } = require("../utils/excel");

/**
 * Service for handling Excel file generation
 */
class ExcelService {
    /**
     * Generate Excel file from JSON data
     * @param {object|array} jsonData - JSON data to convert
     * @param {string} stateCode - State code
     * @param {object} bodyData - Request body containing date info
     * @param {string} endpointType - Endpoint type for filename
     * @returns {object} File information
     */
    generateExcelFile(jsonData, stateCode, bodyData, endpointType = 'children_3y_6y') {
        try {
            // Excel file name = {endpointType}_LGDStateCode_date_month_year_projectId
            const fileName = `${endpointType}_${stateCode}_${bodyData.date}_${bodyData.month}_${bodyData.year}_${bodyData.project_id}.xlsx`;

            // Save JSON → Excel
            const filePath = saveExcel(jsonData, fileName);

            console.log(`✅ Excel file created: ${fileName}`);

            return {
                fileName: fileName,
                filePath: filePath
            };

        } catch (error) {
            console.error("❌ Excel Service Error:", error.message);
            throw new Error("Failed to generate Excel file");
        }
    }
}

module.exports = new ExcelService();
