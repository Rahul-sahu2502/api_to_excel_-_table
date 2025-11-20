# 🏗️ Project Architecture - MVC Pattern

## Overview

The project has been restructured to follow a proper **MVC (Model-View-Controller)** architecture with clean separation of concerns.

## 📁 New Project Structure

```
api_to_excel_script/
├── app.js                      # Express application setup
├── package.json                # Dependencies
│
├── bin/
│   └── www                     # Server startup script
│
├── config/                     # 📝 Configuration Layer
│   └── database.js            # MySQL connection pool
│
├── routes/                     # 🚦 Route Layer (URL Mapping Only)
│   └── api.js                 # Route definitions (NO business logic)
│
├── controllers/                # 🎮 Controller Layer (Request Handling)
│   ├── apiController.js       # API to Excel conversion logic
│   └── projectController.js   # Project management logic
│
├── services/                   # 🔧 Service Layer (Business Logic)
│   ├── apiService.js          # External API calls
│   ├── projectService.js      # Database operations
│   └── excelService.js        # Excel file generation
│
├── utils/                      # 🛠️ Utility Layer (Helper Functions)
│   └── excel.js               # Excel file utilities
│
├── views/                      # 🎨 View Layer (HTML)
│   └── index.html             # Main UI
│
└── public/                     # 🌐 Static Assets
    ├── stylesheets/
    │   └── style.css
    └── javascripts/
        └── main.js
```

## 🏛️ Architecture Layers

### 1. **Routes Layer** (`routes/`)

**Purpose**: Define URL endpoints and map them to controllers  
**Responsibility**: ONLY route definitions, NO business logic

**Example**: `routes/api.js`

```javascript
const apiController = require("../controllers/apiController");

// Clean route definition
router.post("/fetch-api", apiController.fetchAndConvertToExcel);
router.get("/projects", projectController.getAllProjects);
router.get("/projects/:id", projectController.getProjectById);
```

✅ **What it SHOULD contain**:

- Route definitions (`router.get`, `router.post`)
- Controller imports
- Route documentation comments

❌ **What it SHOULD NOT contain**:

- Database queries
- API calls
- Business logic
- Data validation
- Error handling (except basic routing errors)

---

### 2. **Controllers Layer** (`controllers/`)

**Purpose**: Handle HTTP requests and responses  
**Responsibility**: Request validation, call services, format responses

**Files**:

- `apiController.js` - Handles API to Excel conversion requests
- `projectController.js` - Handles project-related requests

**Example**: `controllers/apiController.js`

```javascript
async fetchAndConvertToExcel(req, res) {
    try {
        // 1. Extract and validate request data
        const { API_URL, LGDStateCode, ... } = req.body;

        // 2. Call service layer
        const apiResult = await apiService.fetchApiData(...);
        const excelResult = excelService.generateExcelFile(...);

        // 3. Format and send response
        res.json({ status: true, ... });
    } catch (err) {
        res.status(500).json({ status: false, error: err.message });
    }
}
```

✅ **What it SHOULD contain**:

- Request data extraction (`req.body`, `req.params`)
- Input validation
- Service layer calls
- Response formatting
- HTTP status codes
- Error handling for HTTP responses

❌ **What it SHOULD NOT contain**:

- Direct database queries
- Direct API calls
- Complex business logic
- File system operations

---

### 3. **Services Layer** (`services/`)

**Purpose**: Implement business logic and data operations  
**Responsibility**: Core functionality, reusable business logic

**Files**:

- `apiService.js` - External API interactions
- `projectService.js` - Database operations for projects
- `excelService.js` - Excel file generation logic

**Example**: `services/apiService.js`

```javascript
async fetchApiData(apiUrl, stateCode, apiKey, clientId, bodyData) {
    // Build URL
    const finalUrl = `${apiUrl}/pt/${stateCode}/srv/v1/children_3y_6y`;

    // Make API call
    const response = await fetch(finalUrl, { ... });

    // Return data
    return { success: true, data: jsonResponse, url: finalUrl };
}
```

✅ **What it SHOULD contain**:

- Business logic
- Database queries
- External API calls
- Data transformation
- Calculations
- Reusable functions

❌ **What it SHOULD NOT contain**:

- HTTP request/response handling
- Direct access to `req` or `res` objects
- Route definitions

---

### 4. **Config Layer** (`config/`)

**Purpose**: Application configuration  
**Responsibility**: Database connections, environment variables

**Files**:

- `database.js` - MySQL connection pool configuration

---

### 5. **Utils Layer** (`utils/`)

**Purpose**: Generic helper functions  
**Responsibility**: Reusable utilities (not business-specific)

**Files**:

- `excel.js` - Excel file manipulation utilities

---

## 🔄 Request Flow

```
User Request
    ↓
[Route] routes/api.js
    ↓ (maps URL to controller)
[Controller] controllers/apiController.js
    ↓ (validates input, calls services)
[Service] services/apiService.js + services/excelService.js
    ↓ (business logic, API calls, file generation)
[Utils] utils/excel.js
    ↓ (helper functions)
[Response] Back through Controller → Route → User
```

### Example: Fetch API and Convert to Excel

```
POST /api/fetch-api
    ↓
1. routes/api.js
   → router.post("/fetch-api", apiController.fetchAndConvertToExcel)
    ↓
2. controllers/apiController.js
   → fetchAndConvertToExcel(req, res)
   → Extract: API_URL, LGDStateCode, bodyData
   → Validate: Check required fields
    ↓
3. services/apiService.js
   → fetchApiData(apiUrl, stateCode, ...)
   → Make external API call
   → Return JSON response
    ↓
4. services/excelService.js
   → generateExcelFile(jsonData, stateCode, bodyData)
   → Call utils/excel.js
   → Save file
    ↓
5. controllers/apiController.js
   → Format response
   → res.json({ status: true, file: "..." })
    ↓
Response to User
```

---

## 📝 API Endpoints

### POST `/api/fetch-api`

**Controller**: `apiController.fetchAndConvertToExcel`  
**Services Used**:

- `apiService.fetchApiData()`
- `excelService.generateExcelFile()`
- `apiService.calculateRecordCount()`

**Flow**:

1. Validate request body
2. Fetch data from external API
3. Generate Excel file
4. Calculate record count
5. Return success response

---

### GET `/api/projects`

**Controller**: `projectController.getAllProjects`  
**Services Used**:

- `projectService.getAllProjects()`

**Flow**:

1. Call service to fetch all projects
2. Return project list with count

---

### GET `/api/projects/:id`

**Controller**: `projectController.getProjectById`  
**Services Used**:

- `projectService.getProjectById()`

**Flow**:

1. Extract project ID from URL params
2. Call service to fetch project
3. Return project data or 404

---

## 🎯 Benefits of This Architecture

### 1. **Separation of Concerns**

- Each layer has a single, clear responsibility
- Changes in one layer don't affect others

### 2. **Reusability**

- Services can be reused by multiple controllers
- Utils can be used across the application

### 3. **Testability**

- Easy to write unit tests for services
- Controllers can be tested with mocked services
- Isolated logic makes debugging easier

### 4. **Maintainability**

- Clear structure makes code easy to find
- New developers can understand the flow quickly
- Changes are localized to specific layers

### 5. **Scalability**

- Easy to add new routes/controllers/services
- Business logic separated from HTTP handling
- Can switch frameworks with minimal changes

---

## 📚 File Descriptions

### Routes (`routes/api.js`)

**27 lines** - ONLY route definitions

```javascript
router.post("/fetch-api", apiController.fetchAndConvertToExcel);
router.get("/projects", projectController.getAllProjects);
router.get("/projects/:id", projectController.getProjectById);
```

### Controllers

#### `controllers/apiController.js`

**67 lines** - Handles API to Excel conversion

- `fetchAndConvertToExcel()` - Main handler for POST /api/fetch-api

#### `controllers/projectController.js`

**62 lines** - Handles project requests

- `getAllProjects()` - Handler for GET /api/projects
- `getProjectById()` - Handler for GET /api/projects/:id

### Services

#### `services/apiService.js`

**85 lines** - External API operations

- `fetchApiData()` - Make external API calls
- `calculateRecordCount()` - Calculate records from response

#### `services/projectService.js`

**66 lines** - Database operations

- `getAllProjects()` - Fetch all projects from DB
- `getProjectById()` - Fetch single project by ID
- `projectExists()` - Check if project exists

#### `services/excelService.js`

**32 lines** - Excel generation

- `generateExcelFile()` - Generate Excel from JSON data

---

## 🔧 How to Add New Features

### Adding a New Route

1. **Create Service** (if needed)

```javascript
// services/myService.js
class MyService {
  async doSomething() {
    // Business logic here
  }
}
module.exports = new MyService();
```

2. **Create Controller**

```javascript
// controllers/myController.js
const myService = require("../services/myService");

class MyController {
  async handleRequest(req, res) {
    try {
      const result = await myService.doSomething();
      res.json({ status: true, data: result });
    } catch (err) {
      res.status(500).json({ status: false, error: err.message });
    }
  }
}
module.exports = new MyController();
```

3. **Add Route**

```javascript
// routes/api.js
const myController = require("../controllers/myController");

router.get("/my-endpoint", myController.handleRequest);
```

---

## 🚀 Migration Summary

### Before (154 lines in routes/api.js)

```javascript
router.post("/fetch-api", async (req, res) => {
  // 90+ lines of business logic
  // Database queries
  // API calls
  // File generation
  // All mixed together
});
```

### After (27 lines in routes/api.js)

```javascript
router.post("/fetch-api", apiController.fetchAndConvertToExcel);
router.get("/projects", projectController.getAllProjects);
router.get("/projects/:id", projectController.getProjectById);
```

**Result**:

- ✅ 83% reduction in route file size
- ✅ Clear separation of concerns
- ✅ Reusable business logic
- ✅ Easy to test and maintain

---

## 📊 Code Organization Comparison

| Layer       | Before                | After                   | Change                 |
| ----------- | --------------------- | ----------------------- | ---------------------- |
| Routes      | 154 lines (all logic) | 27 lines (routing only) | ✅ -82%                |
| Controllers | 0 files               | 2 files (129 lines)     | ✅ New                 |
| Services    | 0 files               | 3 files (183 lines)     | ✅ New                 |
| Total       | 1 file                | 6 files                 | ✅ Better organization |

---

## 🎓 Best Practices

### Routes

- ✅ Keep it simple - only route definitions
- ✅ Use descriptive route paths
- ✅ Add documentation comments
- ❌ Never add business logic here

### Controllers

- ✅ Handle HTTP-specific tasks
- ✅ Validate input
- ✅ Call services for business logic
- ✅ Format responses
- ❌ Don't make direct DB queries

### Services

- ✅ Implement business logic
- ✅ Make reusable functions
- ✅ Handle data operations
- ❌ Don't access req/res objects

### Utils

- ✅ Create generic helper functions
- ✅ Make them pure (no side effects when possible)
- ✅ Keep them simple and focused

---

## 🔍 Quick Reference

**Need to add a new API endpoint?**
→ Create/update: Service → Controller → Route

**Need to change business logic?**
→ Update: Service layer only

**Need to change response format?**
→ Update: Controller layer only

**Need to add a new route?**
→ Update: Routes file only (add controller call)

---

## ✅ Summary

The project now follows industry-standard **MVC architecture** with clear separation:

1. **Routes**: URL mapping only
2. **Controllers**: Request/response handling
3. **Services**: Business logic
4. **Config**: Configuration
5. **Utils**: Helper functions
6. **Views**: HTML templates
7. **Public**: Static assets

This structure makes the codebase:

- 📖 **Readable**: Easy to understand
- 🔧 **Maintainable**: Easy to modify
- 🧪 **Testable**: Easy to test
- 📈 **Scalable**: Easy to extend
