import { SlashCommandBuilder, EmbedBuilder } from 'discord.js';
import { companyService } from '../services/companyService.js';
import { eventService } from '../services/eventService.js';
import { createErrorEmbed, createSuccessEmbed } from '../utils/helpers.js';
import { supabase } from '../utils/supabase.js';

export const data = new SlashCommandBuilder()
  .setName('goal')
  .setDescription('Manage your long-term goal')
  .addSubcommand(subcommand =>
    subcommand
      .setName('set')
      .setDescription('Set a long-term goal')
      .addStringOption(option =>
        option.setName('goal')
          .setDescription('Your goal description')
          .setRequired(true)
          .setMaxLength(500)
      )
  )
  .addSubcommand(subcommand =>
    subcommand
      .setName('status')
      .setDescription('Check your goal status')
  );

export async function execute(interaction) {
  const subcommand = interaction.options.getSubcommand();

  if (subcommand === 'set') {
    await interaction.deferReply();

    const goalText = interaction.options.getString('goal');

    try {
      const company = await companyService.getCompanyByDiscordId(interaction.user.id);

      if (!company) {
        const embed = createErrorEmbed('You don\'t have a startup yet. Use `/start` to create one!');
        return await interaction.editReply({ embeds: [embed] });
      }

      // Store goal in game_events or a separate goals table
      // For now, we'll store it in a JSONB field or create a goals table
      // Using game_events as a simple solution
      await supabase
        .from('game_events')
        .insert({
          company_id: company.id,
          type: 'goal_set',
          payload: {
            goal: goalText,
            set_at: new Date().toISOString()
          }
        });

      const embed = createSuccessEmbed(
        'Goal Set!',
        `Your goal has been set:\n\n**${goalText}**\n\nWe'll celebrate when you achieve it! 🎉`
      );

      await interaction.editReply({ embeds: [embed] });
    } catch (error) {
      console.error('Error in goal set command:', error);
      const embed = createErrorEmbed(`Failed to set goal: ${error.message}`);
      await interaction.editReply({ embeds: [embed] });
    }
  } else if (subcommand === 'status') {
    await interaction.deferReply();

    try {
      const company = await companyService.getCompanyByDiscordId(interaction.user.id);

      if (!company) {
        const embed = createErrorEmbed('You don\'t have a startup yet. Use `/start` to create one!');
        return await interaction.editReply({ embeds: [embed] });
      }

      // Get most recent goal
      const { data: goalEvent } = await supabase
        .from('game_events')
        .select('*')
        .eq('company_id', company.id)
        .eq('type', 'goal_set')
        .order('created_at', { ascending: false })
        .limit(1)
        .single();

      if (!goalEvent || !goalEvent.payload?.goal) {
        const embed = new EmbedBuilder()
          .setColor(0x5865F2)
          .setTitle('🎯 Goal Status')
          .setDescription('You haven\'t set a goal yet. Use `/goal set` to set one!')
          .setTimestamp();

        return await interaction.editReply({ embeds: [embed] });
      }

      const embed = new EmbedBuilder()
        .setColor(0x5865F2)
        .setTitle('🎯 Goal Status')
        .setDescription(`**Your Goal:**\n${goalEvent.payload.goal}\n\n*Work towards your goal with actions and loans!*`)
        .setTimestamp();

      await interaction.editReply({ embeds: [embed] });
    } catch (error) {
      console.error('Error in goal status command:', error);
      const embed = createErrorEmbed(`Failed to fetch goal: ${error.message}`);
      await interaction.editReply({ embeds: [embed] });
    }
  }
}
