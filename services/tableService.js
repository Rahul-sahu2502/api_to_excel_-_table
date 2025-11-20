const db = require("../config/database");

/**
 * Service for handling database table operations from API data
 */
class TableService {
    /**
     * Extract table name from API URL (last segment)
     * @param {string} apiUrl - Full API URL
     * @returns {string} Table name
     */
    extractTableName(apiUrl) {
        try {
            const url = new URL(apiUrl);
            const segments = url.pathname.split('/').filter(seg => seg);
            const lastSegment = segments[segments.length - 1];

            // Sanitize table name (remove special characters, max 64 chars)
            const tableName = lastSegment
                .replace(/[^a-zA-Z0-9_]/g, '_')
                .toLowerCase()
                .substring(0, 64);

            return tableName || 'api_data';
        } catch (error) {
            console.error("Error extracting table name:", error.message);
            return 'api_data';
        }
    }

    /**
     * Check if table exists
     * @param {string} tableName - Table name
     * @returns {Promise<boolean>}
     */
    async tableExists(tableName) {
        try {
            const [rows] = await db.query(
                `SELECT COUNT(*) as count 
                 FROM information_schema.tables 
                 WHERE table_schema = DATABASE() 
                 AND table_name = ?`,
                [tableName]
            );
            return rows[0].count > 0;
        } catch (error) {
            console.error("Error checking table existence:", error.message);
            return false;
        }
    }

    /**
     * Analyze data structure and generate column definitions
     * @param {Array} data - Array of data objects
     * @returns {Object} Column definitions
     */
    analyzeDataStructure(data) {
        if (!Array.isArray(data) || data.length === 0) {
            throw new Error("Data must be a non-empty array");
        }

        const columns = {};
        const sample = data[0];

        // Add primary key
        columns['id'] = {
            type: 'INT',
            attributes: 'AUTO_INCREMENT PRIMARY KEY'
        };

        // Analyze each field in the sample data
        for (const [key, value] of Object.entries(sample)) {
            const sanitizedKey = key.replace(/[^a-zA-Z0-9_]/g, '_').toLowerCase();

            if (value === null || value === undefined) {
                columns[sanitizedKey] = { type: 'VARCHAR(255)', attributes: 'NULL' };
            } else if (typeof value === 'number') {
                columns[sanitizedKey] = Number.isInteger(value)
                    ? { type: 'INT', attributes: 'NULL' }
                    : { type: 'DECIMAL(10,2)', attributes: 'NULL' };
            } else if (typeof value === 'boolean') {
                columns[sanitizedKey] = { type: 'BOOLEAN', attributes: 'NULL' };
            } else if (typeof value === 'string') {
                columns[sanitizedKey] = value.length > 255
                    ? { type: 'TEXT', attributes: 'NULL' }
                    : { type: 'VARCHAR(255)', attributes: 'NULL' };
            } else if (value instanceof Date) {
                columns[sanitizedKey] = { type: 'DATETIME', attributes: 'NULL' };
            } else {
                columns[sanitizedKey] = { type: 'TEXT', attributes: 'NULL' };
            }
        }

        // Add metadata columns
        columns['created_at'] = { type: 'TIMESTAMP', attributes: 'DEFAULT CURRENT_TIMESTAMP' };
        columns['updated_at'] = { type: 'TIMESTAMP', attributes: 'DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP' };

        return columns;
    }

    /**
     * Create table from data structure
     * @param {string} tableName - Table name
     * @param {Object} columns - Column definitions
     * @returns {Promise<void>}
     */
    async createTable(tableName, columns) {
        try {
            const columnDefinitions = Object.entries(columns)
                .map(([name, def]) => `\`${name}\` ${def.type} ${def.attributes}`)
                .join(', ');

            const createTableQuery = `
                CREATE TABLE IF NOT EXISTS \`${tableName}\` (
                    ${columnDefinitions}
                ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
            `;

            await db.query(createTableQuery);
            console.log(`✅ Table '${tableName}' created/verified successfully`);
        } catch (error) {
            console.error(`❌ Error creating table '${tableName}':`, error.message);
            throw error;
        }
    }

    /**
     * Insert data into table
     * @param {string} tableName - Table name
     * @param {Array} data - Array of data objects
     * @returns {Promise<Object>} Insert result
     */
    async insertData(tableName, data) {
        if (!Array.isArray(data) || data.length === 0) {
            throw new Error("Data must be a non-empty array");
        }

        try {
            // Get column names (excluding auto-generated columns)
            const columns = Object.keys(data[0])
                .map(key => key.replace(/[^a-zA-Z0-9_]/g, '_').toLowerCase());

            // Prepare insert query
            const placeholders = columns.map(() => '?').join(', ');
            const insertQuery = `
                INSERT INTO \`${tableName}\` 
                (${columns.map(col => `\`${col}\``).join(', ')})
                VALUES (${placeholders})
            `;

            // Insert each row
            let successCount = 0;
            let errorCount = 0;

            for (const row of data) {
                try {
                    const values = columns.map(col => {
                        const originalKey = Object.keys(row).find(
                            key => key.replace(/[^a-zA-Z0-9_]/g, '_').toLowerCase() === col
                        );
                        return row[originalKey];
                    });

                    await db.query(insertQuery, values);
                    successCount++;
                } catch (error) {
                    console.error(`Error inserting row:`, error.message);
                    errorCount++;
                }
            }

            return {
                totalRows: data.length,
                successCount,
                errorCount,
                tableName
            };
        } catch (error) {
            console.error(`❌ Error inserting data into '${tableName}':`, error.message);
            throw error;
        }
    }

    /**
     * Main method to convert API data to table
     * @param {string} apiUrl - API URL (or endpoint type)
     * @param {Object|Array} apiData - API response data
     * @param {string} endpointType - Optional endpoint type to use as table name
     * @returns {Promise<Object>} Result summary
     */
    async convertToTable(apiUrl, apiData, endpointType = null) {
        try {
            // Use endpointType as table name if provided, otherwise extract from URL
            const tableName = endpointType || this.extractTableName(apiUrl);
            console.log(`📊 Target table: ${tableName}`);

            // Convert data to array if needed
            let dataArray = apiData;
            if (!Array.isArray(apiData)) {
                if (apiData.data && Array.isArray(apiData.data)) {
                    dataArray = apiData.data;
                } else if (typeof apiData === 'object') {
                    const arrayProps = Object.keys(apiData).filter(key => Array.isArray(apiData[key]));
                    if (arrayProps.length > 0) {
                        dataArray = apiData[arrayProps[0]];
                    } else {
                        dataArray = [apiData];
                    }
                } else {
                    dataArray = [{ value: apiData }];
                }
            }

            if (dataArray.length === 0) {
                throw new Error("No data to insert");
            }

            // Check if table exists
            const exists = await this.tableExists(tableName);

            if (!exists) {
                console.log(`📝 Creating new table: ${tableName}`);
                // Analyze data structure
                const columns = this.analyzeDataStructure(dataArray);
                // Create table
                await this.createTable(tableName, columns);
            } else {
                console.log(`✓ Table '${tableName}' already exists, inserting data...`);
            }

            // Insert data
            const result = await this.insertData(tableName, dataArray);

            return {
                success: true,
                tableName: result.tableName,
                totalRows: result.totalRows,
                successCount: result.successCount,
                errorCount: result.errorCount,
                message: exists
                    ? `Data inserted into existing table '${tableName}'`
                    : `Table '${tableName}' created and data inserted`
            };

        } catch (error) {
            console.error("❌ Table Service Error:", error.message);
            throw error;
        }
    }
}

module.exports = new TableService();