const http = require('http');
const uuidv7 = require('uuidv7');
const crypto = require('crypto');
const open = require('open');
const axios = require('axios');
const chalk = require('chalk');
const ora = require('ora');
const { saveCredentials, API_BASE_URL } = require('../auth/auth');

const loginCommand = async () => {
    const spinner = ora('Starting authentication...').start();

    try {
        // Generate PKCE values
        const state = uuidv7.uuidv7();
        const codeVerifier = crypto.randomBytes(32).toString('hex');
        const codeChallenge = codeVerifier; // Simplified for now

        const stateData = Buffer.from(JSON.stringify({
            redirect_type: 'cli',
            code_verifier: codeVerifier
        })).toString('base64');

        // Create temporary callback server
        const server = http.createServer();
        const PORT = 8765;

        spinner.text = 'Opening GitHub for authentication...';

        const authUrl = `${API_BASE_URL}/auth/github?` +
            `state=${encodeURIComponent(stateData)}`;

        // Open browser
        await open(authUrl);

        // Wait for callback
        const result = await new Promise((resolve, reject) => {
            server.listen(PORT, () => {
                console.log(chalk.gray(`\nCallback server listening on port ${PORT}`));
            });

            server.on('request', (req, res) => {
                const url = new URL(req.url, `http://localhost:${PORT}`);

                if (url.pathname === '/callback') {
                    const accessToken = url.searchParams.get('access_token');
                    const refreshToken = url.searchParams.get('refresh_token');

                    if (accessToken && refreshToken) {
                        // Save credentials
                        saveCredentials({
                            access_token: accessToken,
                            refresh_token: refreshToken,
                            expires_at: Date.now() + (3 * 60 * 1000)
                        });

                        res.writeHead(200, { 'Content-Type': 'text/html' });
                        res.end('<h1>Login successful!</h1><p>You can close this window.</p>');

                        resolve({ accessToken, refreshToken });
                    } else {
                        res.writeHead(400, { 'Content-Type': 'text/html' });
                        res.end('<h1>Login failed</h1>');
                        reject(new Error('No tokens received'));
                    }
                }
            });
        });

        spinner.succeed('Authentication successful!');

        // Get user info
        const userResponse = await axios.get(`${API_BASE_URL}/auth/whoami`, {
            headers: { Authorization: `Bearer ${result.accessToken}` }
        });

        console.log(chalk.green(`\n✅ Logged in as @${userResponse.data.data.username}`));
        console.log(chalk.gray(`   Role: ${userResponse.data.data.role}`));
        console.log(chalk.gray(`   Credentials saved to ~/.insighta/credentials.json`));

        server.close();
    } catch (error) {
        spinner.fail('Authentication failed');
        console.error(chalk.red(error.message));
        process.exit(1);
    }
};

module.exports = { loginCommand };