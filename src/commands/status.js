import { SlashCommandBuilder } from 'discord.js';
import { companyService } from '../services/companyService.js';
import { loanEngine } from '../core/loanEngine.js';
import { categoryService } from '../services/categoryService.js';
import { createErrorEmbed } from '../utils/helpers.js';
import { createStatusEmbed, createActionButtons } from '../utils/discordUI.js';

export const data = new SlashCommandBuilder()
  .setName('status')
  .setDescription('View your startup status');

export async function execute(interaction) {
  await interaction.deferReply();

  const discordId = interaction.user.id;

  try {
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
    console.error('Error in status command:', error);
    const embed = createErrorEmbed(`Failed to fetch status: ${error.message}`);
    await interaction.editReply({ embeds: [embed] });
  }
}
