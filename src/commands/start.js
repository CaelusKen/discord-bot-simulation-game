import { SlashCommandBuilder } from 'discord.js';
import { companyService } from '../services/companyService.js';
import { categoryService } from '../services/categoryService.js';
import { createErrorEmbed } from '../utils/helpers.js';
import { createCompanyCreatedEmbed, createActionButtons } from '../utils/discordUI.js';

export const data = new SlashCommandBuilder()
  .setName('start')
  .setDescription('Start your startup simulation journey')
  .addStringOption(option =>
    option.setName('company_name')
      .setDescription('Your company name')
      .setRequired(true)
      .setMaxLength(50)
  )
  .addStringOption(option =>
    option.setName('category')
      .setDescription('Startup category')
      .setRequired(false)
      .setAutocomplete(true)
  );

export async function autocomplete(interaction) {
  const focused = interaction.options.getFocused();
  const categories = await categoryService.getAllCategories();
  
  const filtered = categories
    .filter(cat => cat.name.toLowerCase().includes(focused.toLowerCase()))
    .slice(0, 25);
  
  await interaction.respond(
    filtered.map(cat => ({ name: cat.name, value: cat.name }))
  );
}

export async function execute(interaction) {
  await interaction.deferReply();

  const discordId = interaction.user.id;
  const companyName = interaction.options.getString('company_name');
  const categoryName = interaction.options.getString('category');

  try {
    // Check if company already exists
    const existingCompany = await companyService.getCompanyByDiscordId(discordId);
    
    if (existingCompany) {
      const embed = createErrorEmbed(
        `You already have a startup! Your company is called **${existingCompany.name}**.`
      );
      return await interaction.editReply({ embeds: [embed] });
    }

    // Get or create user
    let user = await companyService.getUserByDiscordId(discordId);
    if (!user) {
      user = await companyService.createUser(discordId, interaction.user.username);
    }

    // Get category if specified
    let category = null;
    let categoryId = null;
    if (categoryName) {
      category = await categoryService.getCategoryByName(categoryName);
      if (category) {
        categoryId = category.id;
      }
    }

    // Create company
    const company = await companyService.createCompany(user.id, companyName, categoryId);
    const stats = await companyService.getCompanyStats(company.id);

    const embed = createCompanyCreatedEmbed(company, stats, category);
    const buttons = createActionButtons();

    await interaction.editReply({ 
      embeds: [embed],
      components: [buttons]
    });
  } catch (error) {
    console.error('Error in start command:', error);
    const embed = createErrorEmbed(`Failed to create startup: ${error.message}`);
    await interaction.editReply({ embeds: [embed] });
  }
}
