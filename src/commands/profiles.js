const chalk = require('chalk');
const ora = require('ora');
const axios = require('axios');
const { getAuthenticatedClient, API_BASE_URL } = require('../auth/auth');

const list = async (options) => {
    const spinner = ora('Fetching profiles...').start();
    try {
        const token = await getAuthenticatedClient();
        spinner.text = `Using token: ${token.substring(0, 20)}...`;

        const response = await axios.get(`${API_BASE_URL}/api/profiles`, {
            headers: {
                Authorization: `Bearer ${token}`,
                'X-API-Version': '1'
            },
            params: {
                limit: options.limit || 5
            }
        });

        spinner.succeed(`Found ${response.data.total} profiles`);
        console.log('Status:', response.status);
        console.log('Response keys:', Object.keys(response.data));

        if (response.data.data.length > 0) {
            console.log(chalk.bold('\n📋 Profiles'));
            console.log(chalk.gray('─'.repeat(80)));
            console.log(
                chalk.gray('ID'.padEnd(38)) +
                chalk.gray('Name'.padEnd(20)) +
                chalk.gray('Gender'.padEnd(10)) +
                chalk.gray('Age')
            );
            console.log(chalk.gray('─'.repeat(80)));

            response.data.data.forEach(p => {
                console.log(
                    chalk.cyan(p.id.substring(0, 36).padEnd(38)) +
                    p.name.padEnd(20) +
                    p.gender.padEnd(10) +
                    p.age
                );
            });

            console.log(chalk.gray(`\nPage ${response.data.page} of ${response.data.total_pages} | Total: ${response.data.total}`));
        }
    } catch (error) {
        spinner.fail('Failed to fetch profiles');
        console.error('Status:', error.response?.status);
        console.error('Response:', JSON.stringify(error.response?.data));
        process.exit(1);
    }
};

const get = async (id) => {
    const spinner = ora('Fetching profile...').start();
    try {
        const token = await getAuthenticatedClient();
        const response = await axios.get(`${API_BASE_URL}/api/profiles/${id}`, {
            headers: {
                Authorization: `Bearer ${token}`,
                'X-API-Version': '1'
            }
        });

        spinner.succeed('Profile found');
        const p = response.data.data;
        console.log(chalk.bold('\n👤 Profile Details'));
        console.log(chalk.gray('─'.repeat(40)));
        console.log(`ID:          ${chalk.cyan(p.id)}`);
        console.log(`Name:        ${chalk.white(p.name)}`);
        console.log(`Gender:      ${p.gender}`);
        console.log(`Age:         ${p.age} (${p.age_group})`);
        console.log(`Country:     ${p.country_name} (${p.country_id})`);
        console.log(`Confidence:  Gender: ${p.gender_probability}, Country: ${p.country_probability}`);
        console.log(`Created:     ${new Date(p.created_at).toLocaleString()}`);
    } catch (error) {
        spinner.fail('Failed to fetch profile');
        console.error(chalk.red(error.response?.data?.message || error.message));
        process.exit(1);
    }
};

const search = async (query) => {
    const spinner = ora('Searching...').start();
    try {
        const token = await getAuthenticatedClient();
        const response = await axios.get(`${API_BASE_URL}/api/profiles/search`, {
            headers: {
                Authorization: `Bearer ${token}`,
                'X-API-Version': '1'
            },
            params: { q: query }
        });

        spinner.succeed(`Found ${response.data.total} results`);

        if (response.data.data.length > 0) {
            console.log(chalk.bold('\n🔍 Search Results'));
            console.log(chalk.gray('─'.repeat(80)));
            response.data.data.forEach(p => {
                console.log(
                    chalk.cyan(p.id.substring(0, 8)) + '  ' +
                    p.name.padEnd(20) +
                    p.gender.padEnd(10) +
                    `${p.age} (${p.age_group})`.padEnd(20) +
                    p.country_id
                );
            });
        }
    } catch (error) {
        spinner.fail('Search failed');
        console.error(chalk.red(error.response?.data?.message || error.message));
        process.exit(1);
    }
};

const create = async (options) => {
    const spinner = ora('Creating profile...').start();
    try {
        const token = await getAuthenticatedClient();
        const response = await axios.post(`${API_BASE_URL}/api/profiles`,
            { name: options.name },
            {
                headers: {
                    Authorization: `Bearer ${token}`,
                    'X-API-Version': '1'
                }
            }
        );

        spinner.succeed('Profile created');
        console.log(chalk.green(`✅ Profile created for ${response.data.data.name}`));
    } catch (error) {
        spinner.fail('Failed to create profile');
        console.error(chalk.red(error.response?.data?.message || error.message));
        process.exit(1);
    }
};

const exportCsv = async (options) => {
    const spinner = ora('Exporting profiles...').start();
    try {
        const token = await getAuthenticatedClient();
        const params = { format: 'csv' };
        if (options.gender) params.gender = options.gender;
        if (options.country) params.country_id = options.country;

        const response = await axios.get(`${API_BASE_URL}/api/profiles/export`, {
            headers: {
                Authorization: `Bearer ${token}`,
                'X-API-Version': '1'
            },
            params,
            responseType: 'text'
        });

        const fs = require('fs');
        const filename = `profiles_${Date.now()}.csv`;
        fs.writeFileSync(filename, response.data);

        spinner.succeed(`Exported to ${filename}`);
        console.log(chalk.green(`✅ CSV saved to ${process.cwd()}/${filename}`));
    } catch (error) {
        spinner.fail('Export failed');
        console.error(chalk.red(error.response?.data?.message || error.message));
        process.exit(1);
    }
};

module.exports = { list, get, search, create, export: exportCsv };