const chalk = require('chalk');
const axios = require('axios');
const { getAuthenticatedClient, API_BASE_URL } = require('../auth/auth');

const whoamiCommand = async () => {
    try {
        const token = await getAuthenticatedClient();
        const response = await axios.get(`${API_BASE_URL}/auth/whoami`, {
            headers: { Authorization: `Bearer ${token}` }
        });

        const user = response.data.data;
        console.log(chalk.bold('\n👤 User Info'));
        console.log(chalk.gray('─'.repeat(30)));
        console.log(`Username:  ${chalk.cyan(user.username)}`);
        console.log(`Role:      ${chalk.yellow(user.role)}`);
        console.log(`Last Login: ${chalk.gray(new Date(user.last_login_at).toLocaleString())}`);
    } catch (error) {
        console.error(chalk.red('Error:'), error.response?.data?.message || error.message);
        process.exit(1);
    }
};

module.exports = { whoamiCommand };