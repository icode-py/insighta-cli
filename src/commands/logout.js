const chalk = require('chalk');
const { clearCredentials, getAuthenticatedClient, API_BASE_URL } = require('../auth/auth');
const axios = require('axios');

const logoutCommand = async () => {
    try {
        const token = await getAuthenticatedClient();
        await axios.post(`${API_BASE_URL}/auth/logout`, {}, {
            headers: { Authorization: `Bearer ${token}` }
        });
        clearCredentials();
        console.log(chalk.green('✅ Logged out successfully'));
    } catch (error) {
        clearCredentials();
        console.log(chalk.green('✅ Logged out successfully'));
    }
};

module.exports = { logoutCommand };