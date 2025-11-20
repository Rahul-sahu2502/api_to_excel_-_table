# 📊 Database Table Naming Feature

## Overview

Database tables are automatically created and named based on the **selected API endpoint** from the dropdown. This ensures that data from different endpoints is stored in separate, clearly-named tables.

## 🗂️ Table Naming Logic

### Before (Old Behavior)

❌ Table names were extracted from URL's last segment  
❌ All endpoints created tables with similar names  
❌ Difficult to identify which table contains which data

### After (New Behavior)

✅ Table names match the selected endpoint type  
✅ Clear separation of data by age group  
✅ Easy to query specific data types

## 📋 Available Tables

### 1. **children_3y_6y** Table

- **Source Endpoint**: Children 3 Years to 6 Years
- **API Path**: `/srv/v1/children_3y_6y`
- **Table Name**: `children_3y_6y`
- **Description**: Contains data for children aged 3 to 6 years

### 2. **children_0m_6m** Table

- **Source Endpoint**: Children 0 to 6 Months
- **API Path**: `/srv/v1/children_0m_6m`
- **Table Name**: `children_0m_6m`
- **Description**: Contains data for children aged 0 to 6 months

### 3. **children_6m_3y** Table

- **Source Endpoint**: Children 6 Months to 3 Years
- **API Path**: `/srv/v1/children_6m_3y`
- **Table Name**: `children_6m_3y`
- **Description**: Contains data for children aged 6 months to 3 years

### 4. **pregnant_women** Table

- **Source Endpoint**: Pregnant Women
- **API Path**: `/srv/v1/pregnant_women`
- **Table Name**: `pregnant_women`
- **Description**: Contains data for pregnant women

### 5. **lactating_mother** Table

- **Source Endpoint**: Lactating Mother
- **API Path**: `/srv/v1/lactating_mother`
- **Table Name**: `lactating_mother`
- **Description**: Contains data for lactating mothers

### 6. **adolescent_girl** Table

- **Source Endpoint**: Adolescent Girl
- **API Path**: `/srv/v1/adolescent_girl`
- **Table Name**: `adolescent_girl`
- **Description**: Contains data for adolescent girls

## 🔄 How It Works

```
User Interface
    ↓
Select Endpoint: "Children 0 to 6 Months"
    ↓
Frontend (main.js)
    ↓ endpointType: "children_0m_6m"
Controller (tableController.js)
    ↓ Pass endpointType to service
Service (apiService.js)
    ↓ Fetch data from API
Table Service (tableService.js)
    ↓ Use endpointType as table name
Database
    ↓
Table Created/Updated: "children_0m_6m"
```

## 📝 Technical Implementation

### 1. Table Service (`services/tableService.js`)

**Updated Method Signature**:

```javascript
async convertToTable(apiUrl, apiData, endpointType = null) {
    // Use endpointType as table name if provided
    const tableName = endpointType || this.extractTableName(apiUrl);
    console.log(`📊 Target table: ${tableName}`);

    // ... rest of the code
}
```

### 2. Table Controller (`controllers/tableController.js`)

**Accept and Pass Endpoint Type**:

```javascript
const {
  API_URL,
  LGDStateCode,
  X_APISETU_APIKEY,
  X_APISETU_CLIENTID,
  bodyData,
  endpointType, // NEW: Get endpoint type from request
} = req.body;

// Default to children_3y_6y if not provided
const selectedEndpoint = endpointType || "children_3y_6y";

// Fetch data with selected endpoint
const apiResult = await apiService.fetchApiData(
  API_URL,
  LGDStateCode,
  X_APISETU_APIKEY,
  X_APISETU_CLIENTID,
  bodyData,
  selectedEndpoint
);

// Convert to table with endpoint as table name
const tableResult = await tableService.convertToTable(
  apiResult.url,
  apiResult.data,
  selectedEndpoint // Pass endpoint type
);
```

### 3. Frontend (`public/javascripts/main.js`)

**Get Endpoint Type from Dropdown**:

```javascript
const endpointType = endpointTypeInput.value.trim();

// Show in logs
addLog(`📊 Data will be inserted into database table: ${endpointType}`, "info");

// Send in request
body: JSON.stringify({
  API_URL: apiUrl,
  LGDStateCode: stateCode,
  X_APISETU_APIKEY: apiKey,
  X_APISETU_CLIENTID: clientId,
  bodyData: bodyData,
  endpointType: endpointType, // Include endpoint type
});
```

## 🎯 Usage Examples

### Example 1: Insert Data for Different Age Groups

**Scenario**: Insert data for Project 4620 across all age groups

**Steps**:

1. Select Endpoint: "Children 3 Years to 6 Years"
2. Select Project: 4620
3. Select Date: November 19, 2025
4. Click "Convert to Table"
   → Data inserted into table: `children_3y_6y`

5. Change Endpoint: "Children 0 to 6 Months"
6. Click "Convert to Table"
   → Data inserted into table: `children_0m_6m`

7. Change Endpoint: "Children 6 Months to 3 Years"
8. Click "Convert to Table"
   → Data inserted into table: `children_6m_3y`

**Result**: Same project's data in 3 different tables

---

### Example 2: Multiple Projects, One Endpoint

**Scenario**: Insert data for 5 projects into one table

**Steps**:

1. Select Endpoint: "Children 0 to 6 Months"
2. Select Projects: 4620, 4621, 4622, 4623, 4624
3. Select Date: November 19, 2025
4. Click "Convert to Table"

**Result**: All 5 projects' data inserted into table: `children_0m_6m`

---

### Example 3: Query Data by Age Group

**SQL Query Examples**:

```sql
-- Get all children aged 3-6 years
SELECT * FROM children_3y_6y;

-- Get all children aged 0-6 months
SELECT * FROM children_0m_6m;

-- Get all children aged 6 months to 3 years
SELECT * FROM children_6m_3y;

-- Count records by age group
SELECT
    'children_3y_6y' AS age_group,
    COUNT(*) AS total_records
FROM children_3y_6y
UNION ALL
SELECT
    'children_0m_6m' AS age_group,
    COUNT(*) AS total_records
FROM children_0m_6m
UNION ALL
SELECT
    'children_6m_3y' AS age_group,
    COUNT(*) AS total_records
FROM children_6m_3y;

-- Compare data across age groups for same project
SELECT
    'children_3y_6y' AS age_group,
    project_id,
    COUNT(*) AS records
FROM children_3y_6y
WHERE project_id = 4620
UNION ALL
SELECT
    'children_0m_6m' AS age_group,
    project_id,
    COUNT(*) AS records
FROM children_0m_6m
WHERE project_id = 4620
UNION ALL
SELECT
    'children_6m_3y' AS age_group,
    project_id,
    COUNT(*) AS records
FROM children_6m_3y
WHERE project_id = 4620;
```

## 📊 Log Output Example

```
Starting API to Table conversion...
✓ Found 2 project(s) to process
📊 Data will be inserted into database table: children_0m_6m
─────────────────────────────────────

🔄 [1/2] Processing Project ID: 4620
📊 Target table: children_0m_6m
✅ [1/2] Success!
   📊 Table: children_0m_6m
   ✓ Inserted: 150/150 rows

🔄 [2/2] Processing Project ID: 4621
📊 Target table: children_0m_6m
✅ [2/2] Success!
   📊 Table: children_0m_6m
   ✓ Inserted: 143/143 rows

─────────────────────────────────────

📊 SUMMARY:
   ✅ Successful: 2
   ❌ Failed: 0
   📁 Total Processed: 2
```

## 🗄️ Database Structure

### Table Schema (Auto-Generated)

Each table is created with columns based on the API response data:

```sql
CREATE TABLE IF NOT EXISTS `children_0m_6m` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    -- Dynamic columns based on API response
    `project_id` INT NULL,
    `child_name` VARCHAR(255) NULL,
    `age_months` INT NULL,
    `weight_kg` DECIMAL(10,2) NULL,
    `height_cm` DECIMAL(10,2) NULL,
    -- ... more columns based on API data
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
```

### Metadata Columns (Always Present)

- `id` - Auto-increment primary key
- `created_at` - Record creation timestamp
- `updated_at` - Last update timestamp

## ✅ Benefits

### 1. **Clear Data Separation**

- Each age group has its own table
- No mixing of different data types
- Easy to manage and query

### 2. **Better Performance**

- Smaller tables with focused data
- Faster queries on specific age groups
- Optimized indexes per table

### 3. **Simplified Queries**

- Direct table access: `SELECT * FROM children_0m_6m`
- No need for complex WHERE clauses to filter age groups
- Easy joins when comparing age groups

### 4. **Scalability**

- Add new endpoints = Add new tables
- No impact on existing tables
- Independent table maintenance

### 5. **Data Integrity**

- Schema matches data structure
- Type-safe columns
- Automatic validation

## 🔧 Adding New Table Types

To add support for a new endpoint/table:

### 1. Update `apiService.js`

```javascript
getAvailableEndpoints() {
    return {
        // ... existing endpoints
        'new_category': {
            path: '/srv/v1/new_category',
            label: 'New Category Label',
            description: 'Description of new category'
        }
    };
}
```

### 2. Update `index.html`

```html
<select id="endpointType">
  <!-- ... existing options -->
  <option value="new_category">New Category Label</option>
</select>
```

**That's it!** The table service will automatically:

- Create a new table named `new_category`
- Analyze the data structure
- Generate appropriate columns
- Insert data

## 🎓 Best Practices

### For Users:

1. ✅ Select the correct endpoint before converting
2. ✅ Use consistent endpoint for related data
3. ✅ Check table name in success message
4. ✅ Don't mix different age groups in same import

### For Database Administrators:

1. ✅ Monitor table sizes
2. ✅ Create indexes on frequently queried columns
3. ✅ Regular backups of all endpoint tables
4. ✅ Archive old data periodically

### For Developers:

1. ✅ Table name always matches endpoint type
2. ✅ Default fallback to 'children_3y_6y'
3. ✅ Validate endpoint type before processing
4. ✅ Log table name for debugging

## 🔍 Troubleshooting

### Wrong Table Used

**Symptom**: Data inserted into wrong table  
**Solution**: Verify dropdown selection before clicking "Convert to Table"

### Table Not Created

**Symptom**: Error "Table does not exist"  
**Solution**: Check database permissions, tableService auto-creates tables

### Duplicate Data

**Symptom**: Same data appearing multiple times  
**Solution**: Table service doesn't check for duplicates, implement unique constraints if needed

### Schema Mismatch

**Symptom**: Column type errors  
**Solution**: Table schema is generated from first data sample, ensure consistent API responses

## 📊 Summary

✅ **6 Endpoint-Specific Tables**: children_3y_6y, children_0m_6m, children_6m_3y, pregnant_women, lactating_mother, adolescent_girl  
✅ **Automatic Table Creation**: No manual table creation needed  
✅ **Dynamic Schema**: Columns generated from API data  
✅ **Clear Naming**: Table names match endpoint types  
✅ **Easy Querying**: Direct table access without complex filters

The application now creates separate database tables for each endpoint type, making data organization and querying much more efficient! 🚀
