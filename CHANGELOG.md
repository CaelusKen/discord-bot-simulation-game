# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.0.0] - 2024-01-XX

### Added
- Initial release of Startup Simulation Discord Bot
- Core game mechanics:
  - Company creation and management
  - Action system with cooldowns and scheduled execution
  - Loan system with credit scores
  - Employee hiring and management
  - Department upgrades
  - Feature unlock system (tech tree)
  - Goal setting and tracking
- 20+ startup categories with unique events
- Rich Discord UI with embeds, buttons, and progress bars
- Interactive button system for quick actions
- Daily event system
- Competitor simulation
- Investor system
- Automated cron jobs for:
  - Daily company stats updates
  - Loan repayment processing
  - Event generation
  - Action completion notifications
- Comprehensive command system:
  - `/start` - Create your startup
  - `/status` - View company status
  - `/action` - Perform actions
  - `/loan` - Manage loans
  - `/hire` - Hire employees
  - `/employees` - Manage employees
  - `/dept` - Upgrade departments
  - `/feature` - Unlock features
  - `/goal` - Set and track goals
  - `/investor` - View investor offers
  - `/events` - View recent events
- Database migrations for Supabase
- Category-specific action modifiers
- Risk-based action outcomes
- Bankruptcy system
- Credit score system

### Technical
- Built with Discord.js v14
- Supabase for database
- Node.js ESM modules
- Comprehensive error handling
- Modular architecture

## [Unreleased]

### Planned
- Multiplayer features
- Leaderboards
- Achievement system
- More startup categories
- Advanced analytics
- Mobile app integration
- Seasonal events

---

[1.0.0]: https://github.com/yourusername/startup-simulation-bot/releases/tag/v1.0.0

