document.addEventListener('DOMContentLoaded', function () {
    const convertBtn = document.getElementById('convertBtn');
    const convertToTableBtn = document.getElementById('convertToTableBtn');
    const logArea = document.getElementById('logArea');

    // Form fields
    const apiUrlInput = document.getElementById('apiUrl');
    const stateCodeInput = document.getElementById('stateCode');
    const apiKeyInput = document.getElementById('apiKey');
    const clientIdInput = document.getElementById('clientId');
    const endpointTypeInput = document.getElementById('endpointType');
    const projectIdInput = document.getElementById('projectId');
    const dateInput = document.getElementById('dateInput');

    // Multi-select elements
    const multiSelectHeader = document.getElementById('multiSelectHeader');
    const multiSelectDropdown = document.getElementById('multiSelectDropdown');
    const selectedProjectsText = document.getElementById('selectedProjectsText');
    const selectAllCheckbox = document.getElementById('selectAllProjects');
    const projectCheckboxList = document.getElementById('projectCheckboxList');

    let allProjects = [];
    let selectedProjects = [];

    // Toggle dropdown
    multiSelectHeader.addEventListener('click', function () {
        const isOpen = multiSelectDropdown.style.display === 'block';
        multiSelectDropdown.style.display = isOpen ? 'none' : 'block';
        multiSelectHeader.classList.toggle('active', !isOpen);
    });

    // Close dropdown when clicking outside
    document.addEventListener('click', function (e) {
        if (!e.target.closest('.multi-select-wrapper')) {
            multiSelectDropdown.style.display = 'none';
            multiSelectHeader.classList.remove('active');
        }
    });

    // Update selected projects text
    function updateSelectedText() {
        if (selectedProjects.length === 0) {
            selectedProjectsText.textContent = '-- Select Project(s) --';
        } else if (selectedProjects.length === allProjects.length) {
            selectedProjectsText.textContent = `All Projects Selected (${selectedProjects.length})`;
        } else if (selectedProjects.length === 1) {
            selectedProjectsText.textContent = `Project ID: ${selectedProjects[0]}`;
        } else {
            selectedProjectsText.textContent = `${selectedProjects.length} Projects Selected`;
        }
    }

    // Handle individual checkbox change
    function handleCheckboxChange() {
        selectedProjects = Array.from(projectCheckboxList.querySelectorAll('input[type="checkbox"]:checked'))
            .map(cb => parseInt(cb.value));

        selectAllCheckbox.checked = selectedProjects.length === allProjects.length;
        updateSelectedText();

        // Clear manual input when using checkboxes
        if (selectedProjects.length > 0) {
            projectIdInput.value = '';
        }
    }

    // Handle select all checkbox
    selectAllCheckbox.addEventListener('change', function () {
        const checkboxes = projectCheckboxList.querySelectorAll('input[type="checkbox"]');
        checkboxes.forEach(cb => {
            cb.checked = this.checked;
        });
        handleCheckboxChange();
    });

    // Fetch projects from database
    async function loadProjects() {
        try {
            const response = await fetch('/api/projects');
            const result = await response.json();

            if (result.status && result.data) {
                allProjects = result.data;
                projectCheckboxList.innerHTML = '';

                result.data.forEach(project => {
                    const div = document.createElement('div');
                    div.className = 'project-checkbox-item';

                    const label = document.createElement('label');
                    const checkbox = document.createElement('input');
                    checkbox.type = 'checkbox';
                    checkbox.value = project.project_id;
                    checkbox.addEventListener('change', handleCheckboxChange);

                    label.appendChild(checkbox);
                    label.appendChild(document.createTextNode(`Project ID: ${project.project_id}`));
                    div.appendChild(label);
                    projectCheckboxList.appendChild(div);
                });

                selectedProjectsText.textContent = '-- Select Project(s) --';
                addLog('✅ Projects loaded from database', 'success');
            } else {
                selectedProjectsText.textContent = '-- No projects found --';
                addLog('⚠️ No projects found in database', 'warning');
            }
        } catch (err) {
            selectedProjectsText.textContent = '-- Error loading projects --';
            addLog(`⚠️ Could not load projects: ${err.message}`, 'warning');
            console.error('Error loading projects:', err);
        }
    }

    // Load projects on page load
    loadProjects();

    // Clear checkboxes when manual input is used
    projectIdInput.addEventListener('input', function () {
        if (this.value.trim()) {
            selectedProjects = [];
            const checkboxes = projectCheckboxList.querySelectorAll('input[type="checkbox"]');
            checkboxes.forEach(cb => cb.checked = false);
            selectAllCheckbox.checked = false;
            updateSelectedText();
        }
    });

    // Add log message
    function addLog(message, type = 'info') {
        const logItem = document.createElement('div');
        logItem.className = `log-item log-${type}`;

        const timestamp = new Date().toLocaleTimeString();
        logItem.innerHTML = `<strong>[${timestamp}]</strong> ${message}`;

        logArea.appendChild(logItem);
        logArea.scrollTop = logArea.scrollHeight;
    }

    // Clear logs
    function clearLogs() {
        logArea.innerHTML = '';
    }

    // Convert to Excel
    convertBtn.addEventListener('click', async function () {
        clearLogs();
        addLog('Starting API request...', 'info');

        // Get form values
        const apiUrl = apiUrlInput.value.trim();
        const stateCode = stateCodeInput.value.trim();
        const apiKey = apiKeyInput.value.trim();
        const clientId = clientIdInput.value.trim();
        const endpointType = endpointTypeInput.value.trim();
        const selectedDate = dateInput.value.trim();

        // Parse the date input (format: YYYY-MM-DD)
        let date, month, year;
        if (selectedDate) {
            const dateParts = selectedDate.split('-');
            year = parseInt(dateParts[0]);
            month = parseInt(dateParts[1]);
            date = parseInt(dateParts[2]);
        }

        // Get project IDs (either from checkboxes or manual input)
        let projectIds = [];
        const manualInput = projectIdInput.value.trim();

        if (manualInput) {
            // Parse comma-separated manual input
            projectIds = manualInput.split(',')
                .map(id => id.trim())
                .filter(id => id)
                .map(id => parseInt(id));
        } else if (selectedProjects.length > 0) {
            // Use selected checkboxes
            projectIds = [...selectedProjects];
        }

        // Validate inputs
        if (!apiUrl) {
            addLog('❌ Error: API URL is required', 'error');
            return;
        }
        if (!stateCode) {
            addLog('❌ Error: LGD State Code is required', 'error');
            return;
        }
        if (!apiKey) {
            addLog('❌ Error: API Key is required', 'error');
            return;
        }
        if (!clientId) {
            addLog('❌ Error: Client ID is required', 'error');
            return;
        }
        if (projectIds.length === 0) {
            addLog('❌ Error: At least one Project ID is required (select or enter manually)', 'error');
            return;
        }
        if (!selectedDate) {
            addLog('❌ Error: Date is required', 'error');
            return;
        }

        // Get endpoint label for display
        const endpointLabels = {
            'children_3y_6y': '/srv/v1/children_3y_6y',
            'children_0m_6m': '/srv/v1/children_0m_6m',
            'children_6m_3y': '/srv/v1/children_6m_3y',
            'pregnant_women': '/srv/v1/pregnant_women',
            'lactating_mother': '/srv/v1/lactating_mother',
            'adolescent_girl': '/srv/v1/adolescent_girl'
        };
        const endpointPath = endpointLabels[endpointType] || '/srv/v1/children_3y_6y';

        addLog(`✓ Found ${projectIds.length} project(s) to process`, 'success');
        addLog(`📋 Project IDs: ${projectIds.join(', ')}`, 'info');
        addLog(`📅 Date: ${date}/${month}/${year}`, 'info');
        addLog(`🔗 Endpoint: ${endpointPath}`, 'info');

        // Disable button during request
        convertBtn.disabled = true;
        convertBtn.textContent = 'Processing...';

        let successCount = 0;
        let errorCount = 0;

        try {
            addLog(`🌐 API URL: ${apiUrl}/pt/${stateCode}${endpointPath}`, 'info');
            addLog(`📤 Processing ${projectIds.length} API request(s)...`, 'info');
            addLog('─────────────────────────────────────', 'info');

            // Process each project ID
            for (let i = 0; i < projectIds.length; i++) {
                const projectId = projectIds[i];

                addLog(`\n🔄 [${i + 1}/${projectIds.length}] Processing Project ID: ${projectId}`, 'info');

                // Build body data for this project
                const bodyData = {
                    project_id: projectId,
                    date: parseInt(date),
                    month: parseInt(month),
                    year: parseInt(year)
                };

                try {
                    const response = await fetch('/api/fetch-api', {
                        method: 'POST',
                        headers: {
                            'Content-Type': 'application/json'
                        },
                        body: JSON.stringify({
                            API_URL: apiUrl,
                            LGDStateCode: stateCode,
                            X_APISETU_APIKEY: apiKey,
                            X_APISETU_CLIENTID: clientId,
                            bodyData: bodyData,
                            endpointType: endpointType
                        })
                    });

                    const result = await response.json();

                    if (response.ok && result.status) {
                        successCount++;
                        addLog(`✅ [${i + 1}/${projectIds.length}] Success! Excel file generated`, 'success');
                        addLog(`   📊 File: ${result.file}`, 'success');
                        addLog(`   � Records: ${result.records}`, 'info');
                    } else {
                        errorCount++;
                        addLog(`❌ [${i + 1}/${projectIds.length}] Error: ${result.error || 'Unknown error'}`, 'error');
                    }

                } catch (err) {
                    errorCount++;
                    addLog(`❌ [${i + 1}/${projectIds.length}] Network Error: ${err.message}`, 'error');
                }

                // Add a small delay between requests to avoid overwhelming the API
                if (i < projectIds.length - 1) {
                    await new Promise(resolve => setTimeout(resolve, 500));
                }
            }

            // Final summary
            addLog('─────────────────────────────────────', 'info');
            addLog(`\n📊 SUMMARY:`, 'info');
            addLog(`   ✅ Successful: ${successCount}`, successCount > 0 ? 'success' : 'info');
            addLog(`   ❌ Failed: ${errorCount}`, errorCount > 0 ? 'error' : 'info');
            addLog(`   📁 Total Processed: ${projectIds.length}`, 'info');

            if (successCount > 0) {
                addLog('\n✓ Check the output/ folder for your Excel files', 'success');
            }

        } catch (err) {
            addLog(`❌ Fatal Error: ${err.message}`, 'error');
            console.error('Error:', err);
        } finally {
            // Re-enable button
            convertBtn.disabled = false;
            convertBtn.textContent = 'Convert to Excel';
        }
    });

    // Convert to Table
    convertToTableBtn.addEventListener('click', async function () {
        clearLogs();
        addLog('Starting API to Table conversion...', 'info');

        // Get form values (same as Excel conversion)
        const apiUrl = apiUrlInput.value.trim();
        const stateCode = stateCodeInput.value.trim();
        const apiKey = apiKeyInput.value.trim();
        const clientId = clientIdInput.value.trim();
        const selectedDate = dateInput.value.trim();
        const endpointType = endpointTypeInput.value.trim();

        let date, month, year;
        if (selectedDate) {
            const dateParts = selectedDate.split('-');
            year = parseInt(dateParts[0]);
            month = parseInt(dateParts[1]);
            date = parseInt(dateParts[2]);
        }

        let projectIds = [];
        const manualInput = projectIdInput.value.trim();

        if (manualInput) {
            projectIds = manualInput.split(',')
                .map(id => id.trim())
                .filter(id => id)
                .map(id => parseInt(id));
        } else if (selectedProjects.length > 0) {
            projectIds = [...selectedProjects];
        }

        // Validate inputs
        if (!apiUrl || !stateCode || !apiKey || !clientId || projectIds.length === 0 || !selectedDate) {
            addLog('❌ Error: All fields are required', 'error');
            return;
        }

        addLog(`✓ Found ${projectIds.length} project(s) to process`, 'success');
        addLog(`📊 Data will be inserted into database table: ${endpointType}`, 'info');
        addLog('─────────────────────────────────────', 'info');

        convertToTableBtn.disabled = true;
        convertToTableBtn.textContent = 'Processing...';

        let successCount = 0;
        let errorCount = 0;

        try {
            for (let i = 0; i < projectIds.length; i++) {
                const projectId = projectIds[i];
                addLog(`\n🔄 [${i + 1}/${projectIds.length}] Processing Project ID: ${projectId}`, 'info');

                const bodyData = {
                    project_id: projectId,
                    date: parseInt(date),
                    month: parseInt(month),
                    year: parseInt(year)
                };

                try {
                    const response = await fetch('/api/fetch-to-table', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({
                            API_URL: apiUrl,
                            LGDStateCode: stateCode,
                            X_APISETU_APIKEY: apiKey,
                            X_APISETU_CLIENTID: clientId,
                            bodyData: bodyData,
                            endpointType: endpointType
                        })
                    });

                    const result = await response.json();

                    if (response.ok && result.status) {
                        successCount++;
                        addLog(`✅ [${i + 1}/${projectIds.length}] Success!`, 'success');
                        addLog(`   📊 Table: ${result.tableName}`, 'success');
                        addLog(`   ✓ Inserted: ${result.successCount}/${result.totalRows} rows`, 'info');
                        if (result.errorCount > 0) {
                            addLog(`   ⚠️ Errors: ${result.errorCount} rows`, 'warning');
                        }
                    } else {
                        errorCount++;
                        addLog(`❌ [${i + 1}/${projectIds.length}] Error: ${result.error}`, 'error');
                    }

                } catch (err) {
                    errorCount++;
                    addLog(`❌ [${i + 1}/${projectIds.length}] Network Error: ${err.message}`, 'error');
                }

                if (i < projectIds.length - 1) {
                    await new Promise(resolve => setTimeout(resolve, 500));
                }
            }

            addLog('─────────────────────────────────────', 'info');
            addLog(`\n📊 SUMMARY:`, 'info');
            addLog(`   ✅ Successful: ${successCount}`, successCount > 0 ? 'success' : 'info');
            addLog(`   ❌ Failed: ${errorCount}`, errorCount > 0 ? 'error' : 'info');
            addLog(`   📁 Total Processed: ${projectIds.length}`, 'info');

        } catch (err) {
            addLog(`❌ Fatal Error: ${err.message}`, 'error');
        } finally {
            convertToTableBtn.disabled = false;
            convertToTableBtn.textContent = 'Convert to Table';
        }
    });
});
