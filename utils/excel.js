const XLSX = require("xlsx");
const path = require("path");
const fs = require("fs");

exports.saveExcel = function (jsonData, fileName) {
    // Create output directory if it doesn't exist
    const outputDir = path.join(__dirname, "..", "output");
    if (!fs.existsSync(outputDir)) {
        fs.mkdirSync(outputDir, { recursive: true });
    }

    // Full path for the Excel file
    const filePath = path.join(outputDir, fileName);

    // Convert JSON to array format if needed
    let dataArray = jsonData;

    if (!Array.isArray(jsonData)) {
        // If it's an object with a data property that's an array, use that
        if (jsonData.data && Array.isArray(jsonData.data)) {
            dataArray = jsonData.data;
        }
        // If it's an object with nested arrays, try to extract them
        else if (typeof jsonData === 'object') {
            // Check if any property contains an array
            const arrayProps = Object.keys(jsonData).filter(key => Array.isArray(jsonData[key]));

            if (arrayProps.length > 0) {
                // Use the first array found
                dataArray = jsonData[arrayProps[0]];
            } else {
                // Convert single object to array
                dataArray = [jsonData];
            }
        } else {
            // Convert any other type to array
            dataArray = [{ value: jsonData }];
        }
    }

    // Ensure we have data to write
    if (!dataArray || dataArray.length === 0) {
        dataArray = [{ message: "No data available" }];
    }

    // Convert JSON to Excel
    const ws = XLSX.utils.json_to_sheet(dataArray);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Sheet1");
    XLSX.writeFile(wb, filePath);

    return filePath;
};
