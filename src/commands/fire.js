import { SlashCommandBuilder, EmbedBuilder } from 'discord.js';
import { companyService } from '../services/companyService.js';
import { supabase } from '../utils/supabase.js';
import { createErrorEmbed, formatCurrency } from '../utils/helpers.js';

export const data = new SlashCommandBuilder()
  .setName('fire')
  .setDescription('Fire an employee')
  .addStringOption(option =>
    option
      .setName('employee_id')
      .setDescription('The ID of the employee to fire')
      .setRequired(true)
      .setAutocomplete(true)
  );

export async function autocomplete(interaction) {
  const discordId = interaction.user.id;
  
  try {
    const company = await companyService.getCompanyByDiscordId(discordId);
    if (!company) {
      return await interaction.respond([]);
    }

    const { data: employees } = await supabase
      .from('employees')
      .select('*')
      .eq('player_id', company.id); // Temporary: using company.id
    
    if (!employees) {
      return await interaction.respond([]);
    }
    
    const choices = employees.map(emp => ({
      name: `${emp.role} (Level ${emp.level}, ${formatCurrency(emp.salary)}/mo) - ${emp.id.substring(0, 8)}...`,
      value: emp.id
    }));

    await interaction.respond(choices.slice(0, 25));
  } catch (error) {
    console.error('Error in fire autocomplete:', error);
    await interaction.respond([]);
  }
}

export async function execute(interaction) {
  await interaction.deferReply();

  const discordId = interaction.user.id;
  const employeeId = interaction.options.getString('employee_id');

  try {
    const company = await companyService.getCompanyByDiscordId(discordId);

    if (!company) {
      const embed = createErrorEmbed('You don\'t have a startup yet. Use `/start` to create one!');
      return await interaction.editReply({ embeds: [embed] });
    }

    // Get employee
    const { data: employee, error: fetchError } = await supabase
      .from('employees')
      .select('*')
      .eq('id', employeeId)
      .eq('player_id', company.id) // Ensure employee belongs to this company
      .single();

    if (fetchError || !employee) {
      throw new Error('Employee not found or does not belong to your company');
    }

    // Delete employee
    const { error: deleteError } = await supabase
      .from('employees')
      .delete()
      .eq('id', employeeId);

    if (deleteError) {
      throw new Error(`Failed to fire employee: ${deleteError.message}`);
    }

    // Update burn rate in stats
    const stats = await companyService.getCompanyStats(company.id);
    if (stats) {
      await companyService.updateCompanyStats(company.id, {
        burn_rate: Math.max(0, stats.burn_rate - employee.salary)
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
      .setTitle('✅ Employee Fired')
      .setDescription(`Fired ${roleNames[employee.role] || employee.role} (Level ${employee.level})`)
      .addFields(
        {
          name: '💵 Salary Saved',
          value: formatCurrency(employee.salary) + '/month',
          inline: true
        },
        {
          name: '📉 Burn Rate',
          value: `Reduced by ${formatCurrency(employee.salary)}`,
          inline: true
        }
      )
      .setTimestamp();

    await interaction.editReply({ embeds: [embed] });
  } catch (error) {
    console.error('Error in fire command:', error);
    const embed = createErrorEmbed(error.message);
    await interaction.editReply({ embeds: [embed] });
  }
}
