# 🚀 Startup Simulation Discord Bot

A comprehensive Discord bot that simulates running a startup company. Manage your business, make strategic decisions, handle loans, hire employees, and grow your company in this interactive text-based simulation game.

![Discord.js](https://img.shields.io/badge/Discord.js-14.14.1-blue)
![Node.js](https://img.shields.io/badge/Node.js-ESM-green)
![License](https://img.shields.io/badge/License-MIT-yellow)

## ✨ Features

### 🎮 Core Gameplay
- **Startup Management**: Create and manage your own startup company
- **20+ Startup Categories**: Choose from various industries (Tech, E-commerce, Food & Beverage, Crypto, Gaming, and more)
- **Action System**: Perform actions like marketing campaigns, feature development, hiring, and more
- **Scheduled Actions**: Actions execute after a delay, adding strategic depth
- **Action Cooldowns**: Manage cooldowns to optimize your strategy

### 💰 Economy & Finance
- **Cash Management**: Track revenue, expenses, and burn rate
- **Loan System**: Request loans with interest rates based on credit score
- **Credit Score**: Build your credit by repaying loans on time
- **Bankruptcy System**: Face consequences if your cash drops too low

### 👥 Company Management
- **Employee System**: Hire and manage employees (Developers, Marketers, Designers, Finance, AI Researchers)
- **Department Upgrades**: Upgrade Engineering, Marketing, AI, and Operations departments
- **Product Features**: Unlock features through a tech tree system
- **Company Stats**: Track users, product quality, hype, retention, and more

### 📊 Advanced Systems
- **Daily Events**: Random events that can help or hinder your startup
- **Category-Specific Events**: Events tailored to your startup category
- **Competitor Simulation**: Compete against AI-controlled competitors
- **Goal System**: Set and track long-term goals for your company
- **Investor System**: Receive investment offers based on company performance

### 🎨 Rich UI
- **Beautiful Embeds**: Rich Discord embeds with category-based colors
- **Interactive Buttons**: Quick access buttons for common actions
- **Progress Bars**: Visual progress indicators for stats
- **Emojis**: Extensive emoji system for better UX

## 📋 Prerequisites

- Node.js 18+ (ESM support required)
- Discord Bot Token ([Discord Developer Portal](https://discord.com/developers/applications))
- Supabase Account ([Supabase](https://supabase.com))
- Discord Server with bot invited

> 💡 **New to Discord bots?** Check out our [Quick Start Guide](QUICKSTART.md) for a step-by-step setup!

## 🛠️ Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/yourusername/startup-simulation-bot.git
   cd startup-simulation-bot
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   ```bash
   cp .env.example .env
   ```
   
   Edit `.env` and add your credentials:
   ```env
   DISCORD_BOT_TOKEN=your_discord_bot_token
   DISCORD_CLIENT_ID=your_discord_client_id
   SUPABASE_URL=your_supabase_url
   SUPABASE_KEY=your_supabase_anon_key
   ```

4. **Set up the database**
   - Go to your Supabase project SQL Editor
   - Run all migration files in order from `supabase/migrations/`:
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

5. **Start the bot**
   ```bash
   npm start
   ```

   For development with auto-reload:
   ```bash
   npm run dev
   ```

## 📖 Commands

### Getting Started
- `/start [company_name] [category]` - Create your startup company

### Company Management
- `/status` - View your company's current status and metrics
- `/action list` - List all available actions
- `/action use [action_name]` - Perform a specific action

### Finance
- `/loan request` - Request a new loan
- `/loan list` - View all active loans
- `/loan repay [loan_id]` - Repay a loan early

### Employees & Departments
- `/hire [role]` - Hire a new employee
- `/employees list` - List all your employees
- `/fire [employee_id]` - Fire an employee
- `/dept list` - List all departments
- `/dept upgrade [type]` - Upgrade a department

### Features & Goals
- `/feature list` - View tech tree and available features
- `/feature unlock [key]` - Unlock a new feature
- `/goal set [goal]` - Set a long-term goal
- `/goal status` - Check your goal progress

### Other
- `/investor list` - View investor offers
- `/events` - View recent events
- `/nextday` - Advance to the next day (admin/testing)

## 🏗️ Project Structure

```
startup-simulation-bot/
├── index.js                 # Main bot entry point
├── package.json             # Dependencies and scripts
├── .env.example             # Environment variables template
├── src/
│   ├── commands/            # Discord slash commands
│   │   ├── action.js        # Action system commands
│   │   ├── loan.js          # Loan management
│   │   ├── start.js         # Company creation
│   │   ├── status.js        # Company status
│   │   └── ...              # Other commands
│   ├── core/                # Core game logic
│   │   ├── companyEngine.js # Company calculations
│   │   ├── loanEngine.js    # Loan system
│   │   └── eventEngine.js   # Event system
│   ├── services/            # Business logic services
│   │   ├── companyService.js # Company data operations
│   │   ├── actionService.js # Action system
│   │   └── ...              # Other services
│   ├── cron/                # Scheduled jobs
│   │   ├── dailyEventJob.js # Daily event processing
│   │   ├── loanRepaymentJob.js # Loan repayment checks
│   │   └── ...              # Other cron jobs
│   ├── data/                # Game data files
│   │   ├── actions.json     # Action definitions
│   │   ├── events.json      # Event definitions
│   │   └── techTree.json    # Feature tech tree
│   ├── config/              # Configuration
│   │   └── constants.js     # Game constants
│   └── utils/               # Utility functions
│       ├── discordUI.js     # Discord UI helpers
│       └── helpers.js        # General helpers
└── supabase/
    └── migrations/          # Database migrations
```

## 🎯 Game Mechanics

### Starting Your Company
1. Use `/start` to create your company
2. Choose a name and category (20+ options available)
3. Start with $5,000 cash, 3 loan credits, and basic stats

### Performing Actions
- Actions have costs, cooldowns, and risks
- Actions execute after a 5-hour delay
- You receive a DM when actions complete
- Limited to 3 actions per day

### Managing Finances
- Track daily revenue and burn rate
- Request loans when you need cash
- Build credit score by repaying loans on time
- Avoid bankruptcy (cash below -$10,000)

### Growing Your Company
- Hire employees to boost productivity
- Upgrade departments for better bonuses
- Unlock features through the tech tree
- Set and achieve long-term goals

## 🤝 Contributing

Contributions are welcome! Please read [CONTRIBUTING.md](CONTRIBUTING.md) for details on our code of conduct and the process for submitting pull requests.

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- Built with [Discord.js](https://discord.js.org/)
- Database powered by [Supabase](https://supabase.com/)
- Inspired by startup simulation games

## 📞 Support

If you encounter any issues or have questions:
1. Check the [Issues](https://github.com/yourusername/startup-simulation-bot/issues) page
2. Create a new issue with details about your problem
3. Join our Discord server (if available)

## 🗺️ Roadmap

- [ ] Multiplayer features (competitions, leaderboards)
- [ ] More startup categories
- [ ] Advanced analytics dashboard
- [ ] Mobile app integration
- [ ] Achievement system
- [ ] Seasonal events

---

**Made with ❤️ for the Discord community**
