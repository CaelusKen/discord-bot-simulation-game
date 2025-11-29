import { Client, GatewayIntentBits, Collection, REST, Routes, EmbedBuilder } from 'discord.js';
import { readdirSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import dotenv from 'dotenv';
import { startLoanRepaymentJob } from './src/cron/loanRepaymentJob.js';
import { startDailyEventJob } from './src/cron/dailyEventJob.js';
import { startCompetitorSimJob } from './src/cron/competitorSim.js';
import { startPendingActionProcessor, setDiscordClient } from './src/cron/pendingActionProcessor.js';
import { companyService } from './src/services/companyService.js';
import { loanEngine } from './src/core/loanEngine.js';
import { companyEngine } from './src/core/companyEngine.js';
import { categoryService } from './src/services/categoryService.js';
import { getAvailableActionsForCompany } from './src/services/actionService.js';
import { createErrorEmbed, formatCurrency } from './src/utils/helpers.js';
import { createStatusEmbed, createActionButtons, createLoanListEmbed, createLoanButtons, createLoanApprovedEmbed, EMOJIS, COLORS } from './src/utils/discordUI.js';
import { GAME_CONSTANTS } from './src/config/constants.js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent
  ]
});

// Command collection
client.commands = new Collection();

// Load commands
const commandsPath = join(__dirname, 'src', 'commands');
const commandFiles = readdirSync(commandsPath).filter(file => file.endsWith('.js'));

for (const file of commandFiles) {
  const filePath = join(commandsPath, file);
  const command = await import(`file://${filePath.replace(/\\/g, '/')}`);
  
  if ('data' in command && 'execute' in command) {
    client.commands.set(command.data.name, command);
    console.log(`[Commands] Loaded command: ${command.data.name}`);
  } else {
    console.warn(`[Commands] Warning: Command at ${filePath} is missing required "data" or "execute" property.`);
  }
}

// Register slash commands
async function registerCommands() {
  const commands = [];
  
  for (const command of client.commands.values()) {
    commands.push(command.data.toJSON());
  }

  const rest = new REST().setToken(process.env.DISCORD_BOT_TOKEN);

  try {
    console.log('[Commands] Started refreshing application (/) commands.');

    // Register commands globally (or use Routes.applicationGuildCommands for guild-specific)
    const data = await rest.put(
      Routes.applicationCommands(process.env.DISCORD_CLIENT_ID),
      { body: commands }
    );

    console.log(`[Commands] Successfully reloaded ${data.length} application (/) commands.`);
  } catch (error) {
    console.error('[Commands] Error registering commands:', error);
  }
}

// Handle interactions
client.on('interactionCreate', async interaction => {
  if (interaction.isChatInputCommand()) {
    const command = client.commands.get(interaction.commandName);

    if (!command) {
      console.error(`[Commands] No command matching ${interaction.commandName} was found.`);
      return;
    }

    try {
      await command.execute(interaction);
    } catch (error) {
      console.error(`[Commands] Error executing ${interaction.commandName}:`, error);
      
      const errorMessage = { content: 'There was an error while executing this command!', ephemeral: true };
      
      if (interaction.replied || interaction.deferred) {
        await interaction.followUp(errorMessage);
      } else {
        await interaction.reply(errorMessage);
      }
    }
  } else if (interaction.isButton()) {
    // Handle button interactions
    try {
      await handleButtonInteraction(interaction);
    } catch (error) {
      console.error(`[Buttons] Error handling button ${interaction.customId}:`, error);
      console.error('Error stack:', error.stack);
      
      try {
        if (interaction.deferred || interaction.replied) {
          const embed = createErrorEmbed(`Error: ${error.message}`);
          await interaction.editReply({ embeds: [embed] });
        } else {
          await interaction.reply({ 
            content: 'There was an error processing this button!', 
            ephemeral: true 
          });
        }
      } catch (replyError) {
        console.error('Error sending error message:', replyError);
      }
    }
  } else if (interaction.isAutocomplete()) {
    const command = client.commands.get(interaction.commandName);

    if (!command || !command.autocomplete) {
      return;
    }

    try {
      await command.autocomplete(interaction);
    } catch (error) {
      console.error(`[Commands] Error handling autocomplete for ${interaction.commandName}:`, error);
    }
  }
});

/**
 * Handle button interactions
 */
async function handleButtonInteraction(interaction) {
  const { customId } = interaction;

  switch (customId) {
    case 'view_status':
      await handleStatusButton(interaction);
      break;

    case 'action_use':
      await handleActionListButton(interaction);
      break;

    case 'view_loans':
    case 'loan_list':
      await handleLoanListButton(interaction);
      break;

    case 'loan_request':
      await handleLoanRequestButton(interaction);
      break;

    default:
      await interaction.reply({ 
        content: 'Unknown button action. Please use slash commands instead.',
        ephemeral: true
      });
  }
}

/**
 * Handle status button click
 */
async function handleStatusButton(interaction) {
  // Defer immediately to prevent timeout
  if (!interaction.deferred && !interaction.replied) {
    await interaction.deferUpdate();
  }

  try {
    const discordId = interaction.user.id;
    const company = await companyService.getCompanyByDiscordId(discordId);

    if (!company) {
      const embed = createErrorEmbed('You don\'t have a startup yet. Use `/start` to create one!');
      return await interaction.editReply({ embeds: [embed] });
    }

    // Get company stats
    const stats = await companyService.getCompanyStats(company.id);
    if (!stats) {
      throw new Error('Company stats not found');
    }

    // Get active loans
    const loans = await loanEngine.getCompanyLoans(company.id, false);

    // Get category info
    let category = null;
    if (company.category_id) {
      category = await categoryService.getCategoryById(company.category_id);
    }

    const embed = createStatusEmbed(company, stats, category, loans);
    const buttons = createActionButtons();

    await interaction.editReply({ 
      embeds: [embed],
      components: [buttons]
    });
  } catch (error) {
    console.error('Error in status button:', error);
    const embed = createErrorEmbed(`Failed to fetch status: ${error.message}`);
    await interaction.editReply({ embeds: [embed] });
  }
}

/**
 * Handle action list button click
 */
async function handleActionListButton(interaction) {
  // Defer immediately to prevent timeout
  if (!interaction.deferred && !interaction.replied) {
    await interaction.deferUpdate();
  }

  try {
    // Get available actions for this company (filtered by category)
    const availableActions = await getAvailableActionsForCompany(interaction.user.id);
    
    if (availableActions.length === 0) {
      const embed = new EmbedBuilder()
        .setColor(COLORS.INFO)
        .setTitle(`${EMOJIS.ACTION} Available Actions`)
        .setDescription('No actions available. Use `/start` to create your startup first!')
        .setTimestamp();
      const buttons = createActionButtons();
      return await interaction.editReply({ embeds: [embed], components: [buttons] });
    }

    // Split into multiple embeds if too many actions
    const actionsList = availableActions.map(({ key, action }) => {
      const cost = action.base_cost || action.cost || 0;
      const cooldown = action.cooldown || 1;
      const risk = action.risk ? `${(action.risk * 100).toFixed(0)}%` : '0%';
      return `${EMOJIS.ACTION} **${action.name}** (\`${key}\`)\n${action.description}\n${EMOJIS.CASH} Cost: ${formatCurrency(cost)} | ${EMOJIS.COOLDOWN} Cooldown: ${cooldown} day(s) | ${EMOJIS.RISK} Risk: ${risk}`;
    }).join('\n\n');

    const embed = new EmbedBuilder()
      .setColor(COLORS.INFO)
      .setTitle(`${EMOJIS.ACTION} Available Actions (${availableActions.length})`)
      .setDescription(actionsList.length > 4000 
        ? actionsList.substring(0, 3997) + '...' 
        : actionsList)
      .setFooter({ text: 'Use /action use [action_name] to perform an action' })
      .setTimestamp();

    const buttons = createActionButtons();
    await interaction.editReply({ embeds: [embed], components: [buttons] });
  } catch (error) {
    console.error('Error in action list button:', error);
    const embed = createErrorEmbed(`Failed to list actions: ${error.message}`);
    const buttons = createActionButtons();
    await interaction.editReply({ embeds: [embed], components: [buttons] });
  }
}

/**
 * Handle loan list button click
 */
async function handleLoanListButton(interaction) {
  // Defer immediately to prevent timeout
  if (!interaction.deferred && !interaction.replied) {
    await interaction.deferUpdate();
  }

  try {
    const company = await companyService.getCompanyByDiscordId(interaction.user.id);

    if (!company) {
      const embed = createErrorEmbed('You don\'t have a startup yet. Use `/start` to create one!');
      const buttons = createLoanButtons();
      return await interaction.editReply({ embeds: [embed], components: [buttons] });
    }

    const loans = await loanEngine.getCompanyLoans(company.id, false);

    const embed = createLoanListEmbed(loans, company);
    const buttons = createLoanButtons();

    await interaction.editReply({ 
      embeds: [embed],
      components: [buttons]
    });
  } catch (error) {
    console.error('Error in loan list button:', error);
    const embed = createErrorEmbed(`Failed to list loans: ${error.message}`);
    const buttons = createLoanButtons();
    await interaction.editReply({ embeds: [embed], components: [buttons] });
  }
}

/**
 * Handle loan request button click
 */
async function handleLoanRequestButton(interaction) {
  // Defer immediately to prevent timeout
  if (!interaction.deferred && !interaction.replied) {
    await interaction.deferUpdate();
  }

  try {
    const company = await companyService.getCompanyByDiscordId(interaction.user.id);
    
    if (!company) {
      const embed = createErrorEmbed('You don\'t have a startup yet. Use `/start` to create one!');
      const buttons = createLoanButtons();
      return await interaction.editReply({ embeds: [embed], components: [buttons] });
    }

    // Check loan credits
    if (company.loan_credit <= 0) {
      const embed = createErrorEmbed('You have no loan credits remaining. Repay existing loans to gain credits.');
      const buttons = createLoanButtons();
      return await interaction.editReply({ embeds: [embed], components: [buttons] });
    }

    // Get category for loan calculation
    let category = null;
    if (company.category_id) {
      category = await categoryService.getCategoryById(company.category_id);
    }

    // Calculate loan amount and interest
    const amount = await companyEngine.calculateLoanAmount(company, category);
    const interestRate = await companyEngine.calculateLoanInterestRate(company, category);
    const termDays = GAME_CONSTANTS.LOAN_DEFAULT_TERM_DAYS;

    // Create loan
    const loan = await loanEngine.createLoan(company.id, amount, interestRate, termDays);

    // Add loan amount to cash
    await companyService.updateCompany(company.id, {
      cash: company.cash + amount,
      loan_credit: company.loan_credit - 1
    });

    const embed = createLoanApprovedEmbed(loan, amount, interestRate, company);
    const buttons = createLoanButtons();

    await interaction.editReply({ 
      embeds: [embed],
      components: [buttons]
    });
  } catch (error) {
    console.error('Error in loan request button:', error);
    const embed = createErrorEmbed(error.message);
    const buttons = createLoanButtons();
    await interaction.editReply({ embeds: [embed], components: [buttons] });
  }
}

// Bot ready event
client.once('ready', () => {
  console.log(`[Bot] Ready! Logged in as ${client.user.tag}`);
  console.log(`[Bot] Serving ${client.guilds.cache.size} guild(s)`);
  
  // Register commands
  registerCommands();
  
  // Set Discord client for pending action processor
  setDiscordClient(client);
  
  // Start cron jobs
  startLoanRepaymentJob();
  startDailyEventJob();
  startCompetitorSimJob();
  startPendingActionProcessor();
});

// Error handling
client.on('error', error => {
  console.error('[Bot] Discord client error:', error);
});

process.on('unhandledRejection', error => {
  console.error('[Bot] Unhandled promise rejection:', error);
});

// Login
if (!process.env.DISCORD_BOT_TOKEN) {
  console.error('[Bot] Missing DISCORD_BOT_TOKEN in environment variables.');
  process.exit(1);
}

client.login(process.env.DISCORD_BOT_TOKEN);

