import { SlashCommandBuilder, EmbedBuilder } from 'discord.js';
import { companyService } from '../services/companyService.js';
import { createErrorEmbed } from '../utils/helpers.js';
import { supabase } from '../utils/supabase.js';

export const data = new SlashCommandBuilder()
  .setName('events')
  .setDescription('View recent game events');

export async function execute(interaction) {
  await interaction.deferReply();

  try {
    const company = await companyService.getCompanyByDiscordId(interaction.user.id);

    if (!company) {
      const embed = createErrorEmbed('You don\'t have a startup yet. Use `/start` to create one!');
      return await interaction.editReply({ embeds: [embed] });
    }

    // Get recent events
    const { data: events, error } = await supabase
      .from('game_events')
      .select('*')
      .eq('company_id', company.id)
      .order('created_at', { ascending: false })
      .limit(10);

    if (error) {
      throw new Error(`Failed to fetch events: ${error.message}`);
    }

    if (!events || events.length === 0) {
      const embed = new EmbedBuilder()
        .setColor(0x5865F2)
        .setTitle('📰 Recent Events')
        .setDescription('No events yet. Events will appear here as your startup grows!')
        .setTimestamp();

      return await interaction.editReply({ embeds: [embed] });
    }

    const eventList = events.map((event, index) => {
      const date = new Date(event.created_at);
      const description = event.payload?.description || event.payload?.name || event.type;
      return `**${index + 1}.** ${description}\n   *${date.toLocaleDateString()}*`;
    }).join('\n\n');

    const embed = new EmbedBuilder()
      .setColor(0x5865F2)
      .setTitle('📰 Recent Events')
      .setDescription(eventList.length > 4000 ? eventList.substring(0, 3997) + '...' : eventList)
      .setTimestamp();

    await interaction.editReply({ embeds: [embed] });
  } catch (error) {
    console.error('Error in events command:', error);
    const embed = createErrorEmbed(`Failed to fetch events: ${error.message}`);
    await interaction.editReply({ embeds: [embed] });
  }
}

