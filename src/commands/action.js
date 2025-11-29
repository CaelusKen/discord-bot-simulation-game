import { SlashCommandBuilder, EmbedBuilder } from 'discord.js';
import { performAction, getAllActions, getAvailableActionsForCompany } from '../services/actionService.js';
import { companyService } from '../services/companyService.js';
import { createErrorEmbed, formatCurrency } from '../utils/helpers.js';
import { createActionScheduledEmbed, createActionButtons, EMOJIS, COLORS } from '../utils/discordUI.js';

export const data = new SlashCommandBuilder()
  .setName('action')
  .setDescription('Perform an action')
  .addSubcommand(subcommand =>
    subcommand
      .setName('use')
      .setDescription('Perform a specific action')
      .addStringOption(option =>
        option.setName('action_name')
          .setDescription('The action to perform')
          .setRequired(true)
          .setAutocomplete(true)
      )
  )
  .addSubcommand(subcommand =>
    subcommand
      .setName('list')
      .setDescription('List all available actions')
  );

export async function execute(interaction) {
  if (interaction.options.getSubcommand() === 'use') {
    await interaction.deferReply();
    
    const actionName = interaction.options.getString('action_name');

    try {
      const result = await performAction(interaction.user.id, actionName);
      const company = await companyService.getCompanyByDiscordId(interaction.user.id);

      const embed = createActionScheduledEmbed(result.action, result, company?.name || 'Your startup');
      const buttons = createActionButtons();

      await interaction.editReply({ 
        embeds: [embed],
        components: [buttons]
      });
    } catch (error) {
      console.error('Error in action command:', error);
      const embed = createErrorEmbed(error.message);
      await interaction.editReply({ embeds: [embed] });
    }
  } else if (interaction.options.getSubcommand() === 'list') {
    await interaction.deferReply();

    try {
      // Get available actions for this company (filtered by category)
      const availableActions = await getAvailableActionsForCompany(interaction.user.id);
      
      if (availableActions.length === 0) {
        const embed = new EmbedBuilder()
          .setColor(COLORS.INFO)
          .setTitle(`${EMOJIS.ACTION} Available Actions`)
          .setDescription('No actions available. Use `/start` to create your startup first!')
          .setTimestamp();
        return await interaction.editReply({ embeds: [embed] });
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

      await interaction.editReply({ embeds: [embed] });
    } catch (error) {
      console.error('Error in action list command:', error);
      const embed = createErrorEmbed(`Failed to list actions: ${error.message}`);
      await interaction.editReply({ embeds: [embed] });
    }
  }
}

export async function autocomplete(interaction) {
  const focusedOption = interaction.options.getFocused(true);
  
  if (focusedOption.name === 'action_name') {
    try {
      // Get available actions for this company (filtered by category)
      const availableActions = await getAvailableActionsForCompany(interaction.user.id);
      
      const choices = availableActions.map(({ key, action }) => {
        const cost = action.base_cost || action.cost || 0;
        return {
          name: `${action.name} (${formatCurrency(cost)})`,
          value: key
        };
      });

      const filtered = choices.filter(choice =>
        choice.name.toLowerCase().includes(focusedOption.value.toLowerCase())
      ).slice(0, 25);

      await interaction.respond(filtered);
    } catch (error) {
      // If company doesn't exist, show all actions
      const actions = getAllActions();
      const choices = Object.entries(actions).map(([key, action]) => {
        const cost = action.base_cost || action.cost || 0;
        return {
          name: `${action.name} (${formatCurrency(cost)})`,
          value: key
        };
      });

      const filtered = choices.filter(choice =>
        choice.name.toLowerCase().includes(focusedOption.value.toLowerCase())
      ).slice(0, 25);

      await interaction.respond(filtered);
    }
  }
}

