# Contributing to Startup Simulation Bot

Thank you for your interest in contributing to the Startup Simulation Discord Bot! This document provides guidelines and instructions for contributing.

## 🤝 Code of Conduct

- Be respectful and inclusive
- Welcome newcomers and help them get started
- Focus on constructive feedback
- Respect different viewpoints and experiences

## 🚀 Getting Started

1. **Fork the repository**
   ```bash
   git clone https://github.com/yourusername/startup-simulation-bot.git
   cd startup-simulation-bot
   ```

2. **Create a branch**
   ```bash
   git checkout -b feature/your-feature-name
   ```

3. **Install dependencies**
   ```bash
   npm install
   ```

4. **Set up your environment**
   - Copy `.env.example` to `.env`
   - Fill in your test bot credentials

## 📝 Development Guidelines

### Code Style

- Use ES6+ JavaScript features
- Follow existing code patterns
- Use meaningful variable and function names
- Add comments for complex logic
- Keep functions focused and small

### File Structure

- Commands go in `src/commands/`
- Core game logic in `src/core/`
- Services in `src/services/`
- Utilities in `src/utils/`
- Data files in `src/data/`

### Adding New Features

1. **New Commands**
   - Create file in `src/commands/`
   - Export `data` (SlashCommandBuilder) and `execute` function
   - Follow existing command patterns

2. **New Actions**
   - Add to `src/data/actions.json`
   - Follow existing action structure
   - Include cost, cooldown, risk, and effects

3. **Database Changes**
   - Create migration file in `supabase/migrations/`
   - Name it with next number: `012_your_migration_name.sql`
   - Test migration on local Supabase instance

### Testing

- Test commands in a Discord server
- Verify database operations
- Check error handling
- Test edge cases

## 🔄 Pull Request Process

1. **Update your branch**
   ```bash
   git pull origin main
   ```

2. **Commit your changes**
   ```bash
   git commit -m "Add: Description of your changes"
   ```
   
   Use conventional commit messages:
   - `Add:` for new features
   - `Fix:` for bug fixes
   - `Update:` for updates to existing features
   - `Refactor:` for code refactoring
   - `Docs:` for documentation changes

3. **Push to your fork**
   ```bash
   git push origin feature/your-feature-name
   ```

4. **Create Pull Request**
   - Provide a clear title and description
   - Reference any related issues
   - Include screenshots if UI changes
   - Wait for review and feedback

## 🐛 Reporting Bugs

When reporting bugs, please include:

1. **Description**: Clear description of the bug
2. **Steps to Reproduce**: How to trigger the bug
3. **Expected Behavior**: What should happen
4. **Actual Behavior**: What actually happens
5. **Environment**: Node.js version, OS, etc.
6. **Screenshots**: If applicable

## 💡 Feature Requests

When suggesting features:

1. **Clear Description**: What the feature should do
2. **Use Case**: Why it would be useful
3. **Implementation Ideas**: How it might work (optional)

## 📚 Documentation

- Update README.md if adding major features
- Add JSDoc comments for new functions
- Update command list if adding commands
- Document any breaking changes

## ✅ Checklist

Before submitting a PR:

- [ ] Code follows existing style
- [ ] All tests pass (if applicable)
- [ ] Documentation updated
- [ ] No console.logs left in code
- [ ] Error handling implemented
- [ ] Commits are meaningful

## 🎯 Areas for Contribution

- New actions and events
- UI/UX improvements
- Performance optimizations
- Documentation improvements
- Bug fixes
- New features
- Testing

## 📞 Questions?

Feel free to:
- Open an issue for questions
- Ask in discussions
- Contact maintainers

Thank you for contributing! 🎉

