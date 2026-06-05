# Fumble Bot

A Discord bot with message templates, welcome/leave messages, sticky messages, and per-server bot profiles.

## Setup

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment

Copy `.env.example` to `.env` and fill in your values:

```
DISCORD_TOKEN=        # Your bot token from Discord Developer Portal
DISCORD_CLIENT_ID=    # Your bot's Application ID
SUPABASE_URL=         # Your Supabase project URL
SUPABASE_SERVICE_KEY= # Your Supabase service_role key (NOT anon key)
```

### 3. Set up Supabase database

Run the SQL schema from `supabase-schema.sql` in your Supabase SQL editor.

### 4. Register slash commands

```bash
node deploy-commands.js
```

### 5. Start the bot

```bash
npm start
```

For development with auto-reload:
```bash
npm run dev
```

## Features

- **Message Templates** — Simple or embed messages with buttons
- **Sticky Messages** — Keeps a message pinned at the bottom of a channel
- **Welcome Messages** — Greet new members with templates
- **Leave Messages** — Farewell messages when members leave
- **Bot Profile** — Per-server nickname customization
- **Shortcodes** — Dynamic variables: `{user}`, `{username}`, `{guild}`, `{guildid}`, `{membercount}`, etc.

## Slash Commands

- `/ping` — Check bot latency
- `/send <template> [channel]` — Send a message template to a channel
