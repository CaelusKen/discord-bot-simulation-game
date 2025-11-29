import { SlashCommandBuilder, EmbedBuilder } from 'discord.js';
import { companyService } from '../services/companyService.js';
import { supabase } from '../utils/supabase.js';
import { GAME_CONSTANTS } from '../config/constants.js';
import { createErrorEmbed, formatCurrency } from '../utils/helpers.js';

export const data = new SlashCommandBuilder()
  .setName('hire')
  .setDescription('Hire a new employee')
  .addStringOption(option =>
    option
      .setName('role')
      .setDescription('The role to hire')
      .setRequired(true)
      .addChoices(
        { name: 'Developer', value: 'developer' },
        { name: 'Marketer', value: 'marketer' },
        { name: 'Designer', value: 'designer' },
        { name: 'Finance', value: 'finance' },
        { name: 'AI Researcher', value: 'ai_researcher' }
      )
  );

export async function execute(interaction) {
  await interaction.deferReply();

  const discordId = interaction.user.id;
  const role = interaction.options.getString('role');

  try {
    const company = await companyService.getCompanyByDiscordId(discordId);

    if (!company) {
      const embed = createErrorEmbed('You don\'t have a startup yet. Use `/start` to create one!');
      return await interaction.editReply({ embeds: [embed] });
    }

    // Validate role
    if (!GAME_CONSTANTS.EMPLOYEE_ROLES.includes(role)) {
      throw new Error(`Invalid role: ${role}`);
    }

    // Generate employee stats
    const baseSalary = GAME_CONSTANTS.EMPLOYEE_BASE_SALARY[role] || 1500;
    const level = 1;
    const salary = Math.floor(baseSalary * (0.8 + Math.random() * 0.4)); // 80-120% variation
    const hireCost = salary * 3; // 3 months salary as hiring cost

    // Check if company has enough cash
    if (company.cash < hireCost) {
      throw new Error(`Insufficient cash. Hiring cost: ${formatCurrency(hireCost)}`);
    }

    // Create employee
    const { data: employee, error } = await supabase
      .from('employees')
      .insert({
        player_id: company.id, // Temporary: using company.id until migration to company_id
        role,
        level,
        salary,
        effect: {}
      })
      .select()
      .single();

    if (error) {
      throw new Error(`Failed to hire employee: ${error.message}`);
    }

    // Deduct hiring cost
    await companyService.updateCompany(company.id, {
      cash: company.cash - hireCost
    });

    // Update burn rate in stats
    const stats = await companyService.getCompanyStats(company.id);
    if (stats) {
      await companyService.updateCompanyStats(company.id, {
        burn_rate: stats.burn_rate + salary
      });
    }

    const roleNames = {
      developer: 'Developer',
      marketer: 'Marketer',
      designer: 'Designer',
      finance: 'Finance Specialist',
      ai_researcher: 'AI Researcher'
    };

    const embed = new EmbedBuilder()
      .setColor(0x57F287)
      .setTitle('✅ Employee Hired!')
      .setDescription(`Successfully hired a ${roleNames[role]}!`)
      .addFields(
        {
          name: '💰 Hiring Cost',
          value: formatCurrency(hireCost),
          inline: true
        },
        {
          name: '💵 Monthly Salary',
          value: formatCurrency(salary),
          inline: true
        },
        {
          name: '📊 Level',
          value: employee.level.toString(),
          inline: true
        }
      )
      .setTimestamp();

    await interaction.editReply({ embeds: [embed] });
  } catch (error) {
    console.error('Error in hire command:', error);
    const embed = createErrorEmbed(error.message);
    await interaction.editReply({ embeds: [embed] });
  }
}
