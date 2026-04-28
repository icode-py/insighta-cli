#!/usr/bin/env node

const { program } = require('commander');
const { loginCommand } = require('../src/commands/login');
const { logoutCommand } = require('../src/commands/logout');
const { whoamiCommand } = require('../src/commands/whoami');
const profilesCommand = require('../src/commands/profiles');

program
    .name('insighta')
    .description('Insighta Labs+ CLI Tool')
    .version('1.0.0');

program
    .command('login')
    .description('Authenticate with GitHub')
    .action(loginCommand);

program
    .command('logout')
    .description('Logout and clear credentials')
    .action(logoutCommand);

program
    .command('whoami')
    .description('Show current user info')
    .action(whoamiCommand);

// Profiles list
program
    .command('profiles:list')
    .description('List profiles with filters')
    .option('--gender <gender>', 'Filter by gender')
    .option('--country <country>', 'Filter by country code')
    .option('--age-group <group>', 'Filter by age group')
    .option('--min-age <age>', 'Minimum age')
    .option('--max-age <age>', 'Maximum age')
    .option('--sort-by <field>', 'Sort by field')
    .option('--order <order>', 'Sort order (asc/desc)')
    .option('--page <page>', 'Page number')
    .option('--limit <limit>', 'Results per page')
    .action(profilesCommand.list);

// Profiles get
program
    .command('profiles:get <id>')
    .description('Get profile by ID')
    .action(profilesCommand.get);

// Profiles search
program
    .command('profiles:search <query>')
    .description('Natural language search')
    .action(profilesCommand.search);

// Profiles create
program
    .command('profiles:create')
    .description('Create a new profile (admin only)')
    .requiredOption('--name <name>', 'Profile name')
    .action(profilesCommand.create);

// Profiles export
program
    .command('profiles:export')
    .description('Export profiles to CSV')
    .option('--format <format>', 'Export format (csv)', 'csv')
    .option('--gender <gender>', 'Filter by gender')
    .option('--country <country>', 'Filter by country')
    .action(profilesCommand.export);

program.parse(process.argv);