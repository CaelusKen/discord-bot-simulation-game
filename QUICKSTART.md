# 🚀 Quick Start Guide

Get your Startup Simulation Bot up and running in minutes!

## ⚡ 5-Minute Setup

### Step 1: Prerequisites
- Node.js 18+ installed
- Discord account and server
- Supabase account (free tier works)

### Step 2: Discord Bot Setup

1. Go to [Discord Developer Portal](https://discord.com/developers/applications)
2. Click "New Application" and name it
3. Go to "Bot" section
4. Click "Add Bot"
5. Copy the **Bot Token** (you'll need this)
6. Go to "OAuth2" → "URL Generator"
7. Select scopes: `bot` and `applications.commands`
8. Select bot permissions: `Send Messages`, `Embed Links`, `Use Slash Commands`
9. Copy the generated URL and open it in your browser
10. Select your server and authorize

### Step 3: Supabase Setup

1. Go to [Supabase](https://supabase.com) and create a free account
2. Create a new project
3. Go to Project Settings → API
4. Copy your **Project URL** and **anon/public key**

### Step 4: Install & Configure

```bash
# Clone the repository
git clone https://github.com/yourusername/startup-simulation-bot.git
cd startup-simulation-bot

# Install dependencies
npm install

# Create environment file
# Copy the example and fill in your credentials
cp .env.example .env
```

Edit `.env`:
```env
DISCORD_BOT_TOKEN=your_bot_token_here
DISCORD_CLIENT_ID=your_client_id_here
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_KEY=your_supabase_key_here
```

### Step 5: Database Setup

1. Open your Supabase project
2. Go to SQL Editor
3. Run each migration file in order:
   - `001_initial_schema.sql`
   - `002_advanced_systems.sql`
   - `003_phase3_core_tables.sql`
   - `004_category_system.sql`
   - `005_populate_categories.sql`
   - `006_populate_category_data.sql`
   - `007_company_stats.sql`
   - `008_add_last_action_at.sql`
   - `009_populate_category_events_curves.sql`
   - `010_action_cooldowns.sql`
   - `010_phase3_migrate_to_company_id.sql`
   - `011_action_system_v2.sql`

**Tip**: You can run them all at once by copying all SQL into one query.

### Step 6: Start the Bot

```bash
npm start
```

You should see:
```
[Bot] Ready! Logged in as YourBot#1234
[Commands] Successfully reloaded X application (/) commands.
```

### Step 7: Test It!

1. Go to your Discord server
2. Type `/start` and follow the prompts
3. Create your startup!
4. Use `/status` to see your company

## 🎮 First Steps in Game

1. **Create Your Startup**: `/start [company_name] [category]`
2. **Check Status**: `/status`
3. **See Actions**: `/action list`
4. **Perform Action**: `/action use [action_name]`
5. **Request Loan**: `/loan request` (if you need cash)

## ❓ Troubleshooting

### Bot doesn't respond
- Check if bot is online in your server
- Verify bot token is correct
- Check console for errors

### Commands not showing
- Wait a few minutes for Discord to sync
- Re-invite bot with `applications.commands` scope
- Check `DISCORD_CLIENT_ID` is correct

### Database errors
- Verify Supabase URL and key
- Check all migrations ran successfully
- Verify database tables exist

### Actions not working
- Check if company exists: `/status`
- Verify action cooldowns aren't active
- Check console logs for errors

## 📚 Next Steps

- Read the full [README.md](README.md) for all features
- Check [CONTRIBUTING.md](CONTRIBUTING.md) to contribute
- Explore all commands with `/help` (if implemented)

## 🆘 Need Help?

- Check [Issues](https://github.com/yourusername/startup-simulation-bot/issues)
- Create a new issue with your problem
- Join our Discord server (if available)

Happy building! 🚀

