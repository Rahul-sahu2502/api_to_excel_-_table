const fetch = require("node-fetch");

/**
 * Service for handling external API calls
 */
class ApiService {
    /**
     * Available API endpoints
     */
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
            },
            'pregnant_women': {
                path: '/srv/v1/pregnant_women',
                label: 'Pregnant Women',
                description: 'Data for pregnant women'
            },
            'lactating_mother': {
                path: '/srv/v1/lactating_mother',
                label: 'Lactating Mother',
                description: 'Data for lactating mothers'
            },
            'adolescent_girl': {
                path: '/srv/v1/adolescent_girl',
                label: 'Adolescent Girl',
                description: 'Data for adolescent girls'
            }
        };
    }

    /**
     * Fetch data from external API
     * @param {string} apiUrl - Base API URL
     * @param {string} stateCode - LGD State Code
     * @param {string} apiKey - API Key
     * @param {string} clientId - Client ID
     * @param {object} bodyData - Request body data
     * @param {string} endpointType - Endpoint type (children_3y_6y, children_0m_6m, children_6m_3y)
     * @returns {Promise<object>} API response
     */
    async fetchApiData(apiUrl, stateCode, apiKey, clientId, bodyData, endpointType = 'children_3y_6y') {
        try {
            // Get endpoint configuration
            const endpoints = this.getAvailableEndpoints();
            const endpoint = endpoints[endpointType];

            if (!endpoint) {
                throw new Error(`Invalid endpoint type: ${endpointType}`);
            }

            // Build final URL
            const finalUrl = `${apiUrl}/pt/${stateCode}${endpoint.path}`;

            console.log("API HIT URL:", finalUrl);
            console.log("Endpoint Type:", endpointType);
            console.log("Request Body:", bodyData);

            // Set headers with API credentials
            const headers = {
                "Content-Type": "application/json",
                "X-APISETU-APIKEY": apiKey,
                "X-APISETU-CLIENTID": clientId
            };

            // Send API request using POST
            const response = await fetch(finalUrl, {
                method: "POST",
                headers: headers,
                body: JSON.stringify(bodyData)
            });

            if (!response.ok) {
                throw new Error(`API request failed with status ${response.status}: ${response.statusText}`);
            }

            const jsonResponse = await response.json();

            console.log("API Response Type:", typeof jsonResponse);
            console.log("Is Array:", Array.isArray(jsonResponse));

            // Log the structure of the response
            if (typeof jsonResponse === 'object' && jsonResponse !== null) {
                console.log("Response Keys:", Object.keys(jsonResponse));
            }

            return {
                success: true,
                data: jsonResponse,
                url: finalUrl
            };

        } catch (error) {
            console.error("❌ API Service Error:", error.message);
            throw error;
        }
    }

    /**
     * Calculate record count from API response
     * @param {object|array} response - API response
     * @returns {number|string} Record count
     */
    calculateRecordCount(response) {
        if (Array.isArray(response)) {
            return response.length;
        } else if (response.data && Array.isArray(response.data)) {
            return response.data.length;
        } else if (typeof response === 'object') {
            const arrayProps = Object.keys(response).filter(key => Array.isArray(response[key]));
            if (arrayProps.length > 0) {
                return response[arrayProps[0]].length;
            }
        }
        return "N/A";
    }
}

module.exports = new ApiService();
