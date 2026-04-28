const fs = require('fs');
const path = require('path');
const os = require('os');
const axios = require('axios');

const CREDENTIALS_PATH = path.join(os.homedir(), '.insighta', 'credentials.json');
const API_BASE_URL = process.env.INSIGHTA_API_URL || 'https://insighta-backend-production-89e8.up.railway.app';

const getCredentials = () => {
    try {
        if (fs.existsSync(CREDENTIALS_PATH)) {
            const data = fs.readFileSync(CREDENTIALS_PATH, 'utf8');
            return JSON.parse(data);
        }
    } catch (error) {
        // Ignore
    }
    return null;
};

const saveCredentials = (credentials) => {
    const dir = path.dirname(CREDENTIALS_PATH);
    if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
    }
    fs.writeFileSync(CREDENTIALS_PATH, JSON.stringify(credentials, null, 2));
};

const clearCredentials = () => {
    if (fs.existsSync(CREDENTIALS_PATH)) {
        fs.unlinkSync(CREDENTIALS_PATH);
    }
};

const getAuthenticatedClient = async () => {
    const credentials = getCredentials();
    if (!credentials) {
        throw new Error('Not logged in. Run: insighta login');
    }

    // Check if access token is expired
    const now = Date.now();
    if (now > credentials.expires_at) {
        // Try to refresh
        try {
            const response = await axios.post(`${API_BASE_URL}/auth/refresh`, {
                refresh_token: credentials.refresh_token
            });

            const newCredentials = {
                access_token: response.data.access_token,
                refresh_token: response.data.refresh_token,
                expires_at: now + (3 * 60 * 1000) // 3 minutes
            };

            saveCredentials(newCredentials);
            return newCredentials.access_token;
        } catch (error) {
            clearCredentials();
            throw new Error('Session expired. Please login again: insighta login');
        }
    }

    return credentials.access_token;
};

module.exports = {
    getCredentials,
    saveCredentials,
    clearCredentials,
    getAuthenticatedClient,
    API_BASE_URL,
    CREDENTIALS_PATH
};