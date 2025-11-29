import { SlashCommandBuilder, EmbedBuilder } from 'discord.js';
import { companyService } from '../services/companyService.js';
import { supabase } from '../utils/supabase.js';
import { createErrorEmbed, formatCurrency } from '../utils/helpers.js';

export const data = new SlashCommandBuilder()
  .setName('employees')
  .setDescription('View all your employees');

export async function execute(interaction) {
  await interaction.deferReply();

  const discordId = interaction.user.id;

  try {
    const company = await companyService.getCompanyByDiscordId(discordId);

    if (!company) {
      const embed = createErrorEmbed('You don\'t have a startup yet. Use `/start` to create one!');
      return await interaction.editReply({ embeds: [embed] });
    }

    // Get employees (note: employees table still uses player_id, needs migration to company_id)
    const { data: employees, error } = await supabase
      .from('employees')
      .select('*')
      .eq('player_id', company.id) // Temporary: using company.id until migration
      .order('created_at', { ascending: false });

    if (error) {
      throw new Error(`Failed to fetch employees: ${error.message}`);
    }

    const employeeList = employees || [];
    const totalBurn = employeeList.reduce((sum, emp) => sum + (emp.salary || 0), 0);

    if (employeeList.length === 0) {
      const embed = new EmbedBuilder()
        .setColor(0x5865F2)
        .setTitle('👥 Employees')
        .setDescription('You have no employees yet. Use `/hire` to hire your first employee!')
        .setTimestamp();

      return await interaction.editReply({ embeds: [embed] });
    }

    const roleNames = {
      developer: '💻 Developer',
      marketer: '📢 Marketer',
      designer: '🎨 Designer',
      finance: '💰 Finance',
      ai_researcher: '🤖 AI Researcher'
    };

    // Group by role
    const byRole = {};
    for (const emp of employeeList) {
      if (!byRole[emp.role]) {
        byRole[emp.role] = [];
      }
      byRole[emp.role].push(emp);
    }

    const fields = [];
    for (const [role, roleEmployees] of Object.entries(byRole)) {
      const roleList = roleEmployees.map(emp => 
        `Level ${emp.level} - ${formatCurrency(emp.salary)}/mo - ID: \`${emp.id.substring(0, 8)}\``
      ).join('\n');

      fields.push({
        name: `${roleNames[role] || role} (${roleEmployees.length})`,
        value: roleList || 'None',
        inline: true
      });
    }

    const embed = new EmbedBuilder()
      .setColor(0x5865F2)
      .setTitle(`👥 ${company.name} - Employees`)
      .setDescription(`Total Employees: ${employeeList.length}`)
      .addFields(fields)
      .addFields({
        name: '💸 Total Monthly Burn',
        value: formatCurrency(totalBurn),
        inline: false
      })
      .setTimestamp();

    await interaction.editReply({ embeds: [embed] });
  } catch (error) {
    console.error('Error in employees command:', error);
    const embed = createErrorEmbed(`Failed to fetch employees: ${error.message}`);
    await interaction.editReply({ embeds: [embed] });
  }
}
