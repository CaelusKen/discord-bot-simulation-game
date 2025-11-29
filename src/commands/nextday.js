import { SlashCommandBuilder, EmbedBuilder } from 'discord.js';
import { companyService } from '../services/companyService.js';
import { categoryService } from '../services/categoryService.js';
import { processCompanyDailyTick } from '../core/dayTick.js';
import { createErrorEmbed, formatCurrency } from '../utils/helpers.js';

export const data = new SlashCommandBuilder()
  .setName('nextday')
  .setDescription('Manually advance to the next day (for testing)');

export async function execute(interaction) {
  await interaction.deferReply();

  const discordId = interaction.user.id;

  try {
    const company = await companyService.getCompanyByDiscordId(discordId);
    
    if (!company) {
      const embed = createErrorEmbed('You don\'t have a startup yet! Use `/start` to create one.');
      return await interaction.editReply({ embeds: [embed] });
    }

    // Get current stats
    const stats = await companyService.getCompanyStats(company.id);
    const currentDay = stats.day || 0;

    // Process daily tick for this company
    // Note: This is a simplified version - the full daily tick processes all companies
    // For manual nextday, we'll process just this company
    
    // Get category if available
    let category = null;
    if (company.category_id) {
      category = await categoryService.getCategoryById(company.category_id);
    }

    // Process this company's daily tick manually
    // We'll call the internal processing logic
    await processCompanyDailyTick(company, stats, category);

    // Get updated stats
    const updatedStats = await companyService.getCompanyStats(company.id);
    const updatedCompany = await companyService.getCompanyWithStats(company.id);

    const embed = new EmbedBuilder()
      .setColor(0x5865F2)
      .setTitle('📅 Day Advanced!')
      .setDescription(
        `**Day ${updatedStats.day}**\n\n` +
        `💰 Cash: ${formatCurrency(updatedCompany.cash)} (${updatedCompany.cash >= company.cash ? '+' : ''}${formatCurrency(updatedCompany.cash - company.cash)})\n` +
        `👥 Users: ${updatedStats.users} (${updatedStats.users >= stats.users ? '+' : ''}${updatedStats.users - stats.users})\n` +
        `💵 Revenue: ${formatCurrency(updatedStats.revenue)}/day\n` +
        `🔥 Burn Rate: ${formatCurrency(updatedStats.burn_rate)}/day\n` +
        `📊 Net Change: ${formatCurrency(updatedStats.revenue - updatedStats.burn_rate)}/day`
      )
      .setTimestamp();

    await interaction.editReply({ embeds: [embed] });
  } catch (error) {
    console.error('Error in nextday command:', error);
    const embed = createErrorEmbed(`Failed to advance day: ${error.message}`);
    await interaction.editReply({ embeds: [embed] });
  }
}
