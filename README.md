# Kutos - Decentralised HR Slack Bot

Kutos monitors your Slack workspace and uses AI to detect bullying, toxicity, and passive-aggression. When it catches someone being mean, it publicly scolds them with dramatic HR flair.

## Setup

### 1. Create a Slack App

1. Go to [api.slack.com/apps](https://api.slack.com/apps) and click **Create New App** → **From scratch**
2. Name it `Kutos` and select your workspace

### 2. Enable Socket Mode

1. Go to **Settings → Socket Mode** and toggle it **on**
2. Create an app-level token with `connections:write` scope — save this as `SLACK_APP_TOKEN`

### 3. Set Bot Permissions

Go to **Features → OAuth & Permissions** and add these **Bot Token Scopes**:
- `chat:write`
- `channels:history`
- `groups:history`
- `im:history`
- `mpim:history`
- `users:read`
- `commands`

### 4. Subscribe to Events

Go to **Features → Event Subscriptions** and enable events. Add these **Bot Events**:
- `message.channels`
- `message.groups`

### 5. Create Slash Command

Go to **Features → Slash Commands** and create:
- Command: `/kutos-status`
- Description: `Check if Kutos HR is watching`

### 6. Install to Workspace

Go to **Settings → Install App** and click **Install to Workspace**. Save the **Bot User OAuth Token** as `SLACK_BOT_TOKEN`.

Get the **Signing Secret** from **Settings → Basic Information** and save as `SLACK_SIGNING_SECRET`.

### 7. Configure Environment

```bash
cp .env.example .env
```

Fill in your `.env`:
```
SLACK_BOT_TOKEN=xoxb-...
SLACK_APP_TOKEN=xapp-...
SLACK_SIGNING_SECRET=...
ANTHROPIC_API_KEY=sk-ant-...
```

### 8. Run

```bash
npm start
```

Then invite Kutos to any channel: `/invite @Kutos`

## How It Works

1. Kutos listens to every message in channels it's added to
2. Each message is sent to Claude AI for toxicity analysis
3. If bullying is detected, Kutos generates a severity-appropriate scold
4. The scold is posted as a thread reply under the offending message

**Severity levels:**
- **Mild** — Gentle nudge to be nicer
- **Moderate** — Public call-out with explanation
- **Severe** — Full HR scolding with maximum disappointment
