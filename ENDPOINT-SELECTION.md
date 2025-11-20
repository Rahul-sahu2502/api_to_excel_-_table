# 🎯 Multiple API Endpoints Feature

## Overview. sd

The application now supports **multiple API endpoints** allowing you to choose different data types for children based on age groups.

## 📋 Available Endpoints

### 1. **Children 3 Years to 6 Years** (Default)

- **Value**: `children_3y_6y`
- **Path**: `/srv/v1/children_3y_6y`
- **Description**: Data for children aged 3 to 6 years
- **Excel Filename**: `children_3y_6y_{StateCode}_{Date}_{Month}_{Year}_{ProjectID}.xlsx`

### 2. **Children 0 to 6 Months**

- **Value**: `children_0m_6m`
- **Path**: `/srv/v1/children_0m_6m`
- **Description**: Data for children aged 0 to 6 months
- **Excel Filename**: `children_0_6m_{StateCode}_{Date}_{Month}_{Year}_{ProjectID}.xlsx`

### 3. **Children 6 Months to 3 Years**

- **Value**: `children_6m_3y`
- **Path**: `/srv/v1/children_6m_3y`
- **Description**: Data for children aged 6 months to 3 years
- **Excel Filename**: `children_6m_3y_{StateCode}_{Date}_{Month}_{Year}_{ProjectID}.xlsx`

## 🎨 UI Changes

### New Dropdown Added

```html
<div class="form-group">
  <label for="endpointType">Select API Endpoint:</label>
  <select id="endpointType">
    <option value="children_3y_6y" selected>Children 3 Years to 6 Years</option>
    <option value="children_0m_6m">Children 0 to 6 Months</option>
    <option value="children_6m_3y">Children 6 Months to 3 Years</option>
  </select>
</div>
```

### Form Layout

```
┌─────────────────────────────────────────┐
│ API URL: [https://apisetu.gov.in/]     │
│ LGD State Code: [22]                    │
│ X-APISETU-APIKEY: [your-key]          │
│ X-APISETU-CLIENTID: [your-client-id]  │
│                                         │
│ Select API Endpoint:                    │
│ [▼ Children 3 Years to 6 Years]        │ ← NEW!
│                                         │
│ Select Project(s): [▼]                  │
│ Select Date: [📅]                       │
│                                         │
│ [Convert to Excel]                      │
└─────────────────────────────────────────┘
```

## 🔄 How It Works

### Request Flow

```
User Selects Endpoint
    ↓
Frontend (main.js)
    ↓ endpointType: "children_0m_6m"
Controller (apiController.js)
    ↓ Pass endpointType to service
Service (apiService.js)
    ↓ Build URL: ${apiUrl}/pt/${stateCode}/srv/v1/children_0m_6m
API Call
    ↓
Excel Service (excelService.js)
    ↓ Filename: children_0_6m_{StateCode}_{Date}_{Month}_{Year}_{ProjectID}.xlsx
Response
```

## 📝 Technical Implementation

### 1. Service Layer (`services/apiService.js`)

**Added Endpoint Configuration**:

```javascript
getAvailableEndpoints() {
    return {
        'children_3y_6y': {
            path: '/srv/v1/children_3y_6y',
            label: 'Children 3 Years to 6 Years',
            description: 'Data for children aged 3 to 6 years'
        },
        'children_0m_6m': {
            path: '/srv/v1/children_0m_6m',
            label: 'Children 0 to 6 Months',
            description: 'Data for children aged 0 to 6 months'
        },
        'children_6m_3y': {
            path: '/srv/v1/children_6m_3y',
            label: 'Children 6 Months to 3 Years',
            description: 'Data for children aged 6 months to 3 years'
        }
    };
}
```

**Updated fetchApiData Method**:

```javascript
async fetchApiData(apiUrl, stateCode, apiKey, clientId, bodyData, endpointType = 'children_3y_6y') {
    // Get endpoint configuration
    const endpoints = this.getAvailableEndpoints();
    const endpoint = endpoints[endpointType];

    // Build final URL
    const finalUrl = `${apiUrl}/pt/${stateCode}${endpoint.path}`;

    // ... rest of the code
}
```

### 2. Controller Layer (`controllers/apiController.js`)

**Updated to Accept Endpoint Type**:

```javascript
const {
  API_URL,
  LGDStateCode,
  X_APISETU_APIKEY,
  X_APISETU_CLIENTID,
  bodyData,
  endpointType, // NEW PARAMETER
} = req.body;

// Default to children_3y_6y if not provided
const selectedEndpoint = endpointType || "children_3y_6y";

// Pass to service
const apiResult = await apiService.fetchApiData(
  API_URL,
  LGDStateCode,
  X_APISETU_APIKEY,
  X_APISETU_CLIENTID,
  bodyData,
  selectedEndpoint // PASSED HERE
);
```

### 3. Excel Service (`services/excelService.js`)

**Updated Filename Generation**:

```javascript
generateExcelFile(jsonData, stateCode, bodyData, endpointType = 'children_3y_6y') {
    // Excel file name includes endpoint type
    const fileName = `${endpointType}_${stateCode}_${bodyData.date}_${bodyData.month}_${bodyData.year}_${bodyData.project_id}.xlsx`;

    // ... rest of the code
}
```

### 4. Frontend (`public/javascripts/main.js`)

**Get Endpoint Value**:

```javascript
const endpointType = endpointTypeInput.value.trim();
```

**Send in API Request**:

```javascript
body: JSON.stringify({
  API_URL: apiUrl,
  LGDStateCode: stateCode,
  X_APISETU_APIKEY: apiKey,
  X_APISETU_CLIENTID: clientId,
  bodyData: bodyData,
  endpointType: endpointType, // INCLUDED IN REQUEST
});
```

## 🎯 Usage Examples

### Example 1: Single Project, Multiple Endpoints

**Scenario**: Generate reports for Project 4620 for all three age groups

**Steps**:

1. Select Project ID: 4620
2. Select Date: November 19, 2025
3. Select Endpoint: "Children 3 Years to 6 Years"
4. Click "Convert to Excel" → `children_3y_6y_22_19_11_2025_4620.xlsx`

5. Change Endpoint: "Children 0 to 6 Months"
6. Click "Convert to Excel" → `children_0_6m_22_19_11_2025_4620.xlsx`

7. Change Endpoint: "Children 6 Months to 3 Years"
8. Click "Convert to Excel" → `children_6m_3y_22_19_11_2025_4620.xlsx`

**Result**: 3 Excel files for the same project, different age groups

---

### Example 2: Multiple Projects, One Endpoint

**Scenario**: Generate reports for 5 projects for children aged 0 to 6 months

**Steps**:

1. Select Endpoint: "Children 0 to 6 Months"
2. Select Projects: 4620, 4621, 4622, 4623, 4624
3. Select Date: November 19, 2025
4. Click "Convert to Excel"

**Result**: 5 Excel files

```
children_0_6m_22_19_11_2025_4620.xlsx
children_0_6m_22_19_11_2025_4621.xlsx
children_0_6m_22_19_11_2025_4622.xlsx
children_0_6m_22_19_11_2025_4623.xlsx
children_0_6m_22_19_11_2025_4624.xlsx
```

---

### Example 3: All Projects, One Endpoint

**Scenario**: Generate reports for all projects (220 projects) for children aged 6 months to 3 years

**Steps**:

1. Select Endpoint: "Children 6 Months to 3 Years"
2. Click dropdown → Check "Select All Projects"
3. Select Date: November 19, 2025
4. Click "Convert to Excel"

**Result**: 220 Excel files, all with prefix `children_6m_3y_`

---

## 📊 Log Output Example

```
✓ Found 3 project(s) to process
📋 Project IDs: 4620, 4621, 4622
📅 Date: 19/11/2025
🔗 Endpoint: /srv/v1/children_0m_6m                    ← NEW LOG
🌐 API URL: https://apisetu.gov.in/pt/22/srv/v1/children_0m_6m
📤 Processing 3 API request(s)...
─────────────────────────────────────

🔄 [1/3] Processing Project ID: 4620
Endpoint Type: children_0m_6m                          ← NEW LOG
✅ [1/3] Success! Excel file generated
   📊 File: children_0_6m_22_19_11_2025_4620.xlsx

🔄 [2/3] Processing Project ID: 4621
Endpoint Type: children_0m_6m
✅ [2/3] Success! Excel file generated
   📊 File: children_0_6m_22_19_11_2025_4621.xlsx

🔄 [3/3] Processing Project ID: 4622
Endpoint Type: children_0m_6m
✅ [3/3] Success! Excel file generated
   📊 File: children_0_6m_22_19_11_2025_4622.xlsx

─────────────────────────────────────

📊 SUMMARY:
   ✅ Successful: 3
   ❌ Failed: 0
```

## 📁 Output Folder Structure

```
output/
├── children_3y_6y_22_19_11_2025_4620.xlsx
├── children_3y_6y_22_19_11_2025_4621.xlsx
├── children_0_6m_22_19_11_2025_4620.xlsx
├── children_0_6m_22_19_11_2025_4621.xlsx
├── children_6m_3y_22_19_11_2025_4620.xlsx
└── children_6m_3y_22_19_11_2025_4621.xlsx
```

Clear organization by:

- **Age Group** (prefix: children_3y_6y, children_0m_6m, children_6m_3y)
- **State Code** (e.g., 22)
- **Date** (e.g., 19_11_2025)
- **Project ID** (e.g., 4620)

## 🔧 Adding New Endpoints

To add a new endpoint in the future:

### 1. Update `services/apiService.js`

```javascript
getAvailableEndpoints() {
    return {
        // ... existing endpoints
        'new_endpoint': {
            path: '/srv/v1/new_endpoint',
            label: 'New Endpoint Label',
            description: 'Description of new endpoint'
        }
    };
}
```

### 2. Update `views/index.html`

```html
<select id="endpointType">
  <!-- ... existing options -->
  <option value="new_endpoint">New Endpoint Label</option>
</select>
```

### 3. Update `public/javascripts/main.js`

```javascript
const endpointLabels = {
  // ... existing labels
  new_endpoint: "/srv/v1/new_endpoint",
};
```

That's it! The architecture handles the rest automatically.

## ✅ Benefits

### 1. **Flexibility**

- Choose the right endpoint for your data needs
- No need to change code for different endpoints

### 2. **Better Organization**

- Excel files clearly labeled by age group
- Easy to identify which file contains what data

### 3. **Scalability**

- Easy to add new endpoints
- Centralized endpoint configuration

### 4. **User-Friendly**

- Simple dropdown selection
- Clear labels and descriptions
- Visual feedback in logs

## 🎓 Best Practices

### For Users:

1. ✅ Select the endpoint BEFORE clicking convert
2. ✅ Use consistent endpoint for related projects
3. ✅ Check filename prefix to verify correct endpoint
4. ✅ Organize files by endpoint type

### For Developers:

1. ✅ All endpoints defined in `apiService.getAvailableEndpoints()`
2. ✅ Endpoint validation in service layer
3. ✅ Default fallback to `children_3y_6y`
4. ✅ Endpoint type included in logs for debugging

## 🔍 Troubleshooting

### Wrong Endpoint Selected

**Symptom**: File has wrong prefix  
**Solution**: Check dropdown selection before clicking convert

### Endpoint Not Working

**Symptom**: API error  
**Solution**: Verify endpoint exists in external API

### Files Overwriting

**Symptom**: Same filename for different endpoints  
**Solution**: This should not happen - filename includes endpoint type

## 📊 Summary

✅ **3 Endpoints Available**: children_3y_6y, children_0m_6m, children_6m_3y  
✅ **Easy Selection**: Simple dropdown in UI  
✅ **Clear Naming**: Filenames include endpoint type  
✅ **Flexible Architecture**: Easy to add more endpoints  
✅ **Full Logging**: Endpoint shown in logs for tracking

The application now supports multiple data types based on children's age groups, making it more versatile and useful for different reporting needs!
