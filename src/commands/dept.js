import { SlashCommandBuilder, EmbedBuilder } from 'discord.js';
import { companyService } from '../services/companyService.js';
import { supabase } from '../utils/supabase.js';
import { GAME_CONSTANTS } from '../config/constants.js';
import { createErrorEmbed, formatCurrency } from '../utils/helpers.js';

export const data = new SlashCommandBuilder()
  .setName('dept')
  .setDescription('Manage departments')
  .addSubcommand(subcommand =>
    subcommand
      .setName('list')
      .setDescription('List all departments')
  )
  .addSubcommand(subcommand =>
    subcommand
      .setName('upgrade')
      .setDescription('Upgrade a department')
      .addStringOption(option =>
        option
          .setName('type')
          .setDescription('Department type to upgrade')
          .setRequired(true)
          .addChoices(
            { name: 'Engineering', value: 'engineering' },
            { name: 'Marketing', value: 'marketing' },
            { name: 'AI', value: 'ai' },
            { name: 'Operations', value: 'operations' }
          )
      )
  );

export async function execute(interaction) {
  await interaction.deferReply();

  const discordId = interaction.user.id;
  const subcommand = interaction.options.getSubcommand();

  try {
    const company = await companyService.getCompanyByDiscordId(discordId);

    if (!company) {
      const embed = createErrorEmbed('You don\'t have a startup yet. Use `/start` to create one!');
      return await interaction.editReply({ embeds: [embed] });
    }

    if (subcommand === 'list') {
      const { data: departments, error } = await supabase
        .from('departments')
        .select('*')
        .eq('player_id', company.id) // Temporary: using company.id
        .order('created_at', { ascending: false });

      if (error) {
        throw new Error(`Failed to fetch departments: ${error.message}`);
      }

      const deptList = departments || [];

      if (deptList.length === 0) {
        const embed = new EmbedBuilder()
          .setColor(0x5865F2)
          .setTitle('🏢 Departments')
          .setDescription('You have no departments yet. Use `/dept upgrade` to create your first department!')
          .setTimestamp();

        return await interaction.editReply({ embeds: [embed] });
      }

      const deptNames = {
        engineering: '🔧 Engineering',
        marketing: '📢 Marketing',
        ai: '🤖 AI',
        operations: '⚙️ Operations'
      };

      const deptDescriptions = {
        engineering: '+Quality gains, -Development costs',
        marketing: '+User growth, +Conversion',
        ai: 'Unlocks AI tech tree, Innovation events',
        operations: 'Reduce burn, Improve reliability'
      };

      const fields = deptList.map(dept => ({
        name: `${deptNames[dept.type] || dept.type} - Level ${dept.level}`,
        value: deptDescriptions[dept.type] || 'Department effects',
        inline: true
      }));

      const embed = new EmbedBuilder()
        .setColor(0x5865F2)
        .setTitle(`🏢 ${company.name} - Departments`)
        .setDescription(`Total Departments: ${deptList.length}`)
        .addFields(fields)
        .setTimestamp();

      await interaction.editReply({ embeds: [embed] });
    } else if (subcommand === 'upgrade') {
      const type = interaction.options.getString('type');

      if (!GAME_CONSTANTS.DEPARTMENT_TYPES.includes(type)) {
        throw new Error(`Invalid department type: ${type}`);
      }

      // Get or create department
      const { data: existingDept } = await supabase
        .from('departments')
        .select('*')
        .eq('player_id', company.id)
        .eq('type', type)
        .single();

      const currentLevel = existingDept?.level || 0;
      const newLevel = currentLevel + 1;

      // Calculate cost
      const baseCost = GAME_CONSTANTS.DEPARTMENT_UPGRADE_COST_BASE;
      const cost = Math.floor(baseCost * Math.pow(GAME_CONSTANTS.DEPARTMENT_UPGRADE_COST_MULTIPLIER, currentLevel));

      // Check if company has enough cash
      if (company.cash < cost) {
        throw new Error(`Insufficient cash. Upgrade cost: ${formatCurrency(cost)}`);
      }

      // Check max level
      if (newLevel > GAME_CONSTANTS.DEPARTMENT_MAX_LEVEL) {
        throw new Error(`Department is already at max level (${GAME_CONSTANTS.DEPARTMENT_MAX_LEVEL})`);
      }

      // Upsert department
      const { data: department, error } = await supabase
        .from('departments')
        .upsert({
          player_id: company.id, // Temporary: using company.id
          type,
          level: newLevel
        }, {
          onConflict: 'player_id,type'
        })
        .select()
        .single();

      if (error) {
        throw new Error(`Failed to upgrade department: ${error.message}`);
      }

      // Deduct cost
      await companyService.updateCompany(company.id, {
        cash: company.cash - cost
      });

      const deptNames = {
        engineering: 'Engineering',
        marketing: 'Marketing',
        ai: 'AI',
        operations: 'Operations'
      };

      const nextCost = Math.floor(baseCost * Math.pow(GAME_CONSTANTS.DEPARTMENT_UPGRADE_COST_MULTIPLIER, newLevel));

      const embed = new EmbedBuilder()
        .setColor(0x57F287)
        .setTitle('✅ Department Upgraded!')
        .setDescription(`${deptNames[type]} is now Level ${department.level}`)
        .addFields(
          {
            name: '📊 Current Level',
            value: department.level.toString(),
            inline: true
          },
          {
            name: '💰 Cost Paid',
            value: formatCurrency(cost),
            inline: true
          },
          {
            name: '💰 Next Upgrade Cost',
            value: formatCurrency(nextCost),
            inline: true
          }
        )
        .setTimestamp();

      await interaction.editReply({ embeds: [embed] });
    }
  } catch (error) {
    console.error('Error in dept command:', error);
    const embed = createErrorEmbed(error.message);
    await interaction.editReply({ embeds: [embed] });
  }
}
