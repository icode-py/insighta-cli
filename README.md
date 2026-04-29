### `insighta-cli/README.md`

```markdown
# Insighta Labs+ CLI

## Installation

npm install -g .
insighta login
Commands
insighta login - Authenticate via GitHub

insighta logout - Clear credentials

insighta whoami - Show user info

insighta profiles:list - List profiles

insighta profiles:get <id> - Get profile

insighta profiles:search "query" - Search profiles

insighta profiles:create --name "Name" - Create profile

insighta profiles:export --format csv - Export profiles

Token Storage
Credentials stored at ~/.insighta/credentials.json
Auto-refreshes tokens when expired

text

### `insighta-web/README.md`

```markdown
# Insighta Labs+ Web Portal

## Live URL
`https://insighta-web-sigma.vercel.app`

## Pages
- Login (GitHub OAuth)
- Dashboard (profile stats)
- Profiles (filterable table)
- Search (natural language)

## Auth
Tokens stored in localStorage after OAuth redirect
