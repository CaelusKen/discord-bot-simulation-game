import { SlashCommandBuilder, EmbedBuilder } from 'discord.js';
import { companyService } from '../services/companyService.js';
import { companyEngine } from '../core/companyEngine.js';
import { supabase } from '../utils/supabase.js';
import { GAME_CONSTANTS } from '../config/constants.js';
import { createErrorEmbed, createSuccessEmbed, formatCurrency } from '../utils/helpers.js';

export const data = new SlashCommandBuilder()
  .setName('investor')
  .setDescription('Manage investor offers')
  .addSubcommand(subcommand =>
    subcommand
      .setName('view')
      .setDescription('View active investor offers')
  )
  .addSubcommand(subcommand =>
    subcommand
      .setName('accept')
      .setDescription('Accept an investor offer')
      .addStringOption(option =>
        option
          .setName('offer_id')
          .setDescription('The ID of the offer to accept')
          .setRequired(true)
          .setAutocomplete(true)
      )
  )
  .addSubcommand(subcommand =>
    subcommand
      .setName('decline')
      .setDescription('Decline an investor offer')
      .addStringOption(option =>
        option
          .setName('offer_id')
          .setDescription('The ID of the offer to decline')
          .setRequired(true)
          .setAutocomplete(true)
      )
  );

export async function autocomplete(interaction) {
  const discordId = interaction.user.id;
  
  try {
    const company = await companyService.getCompanyByDiscordId(discordId);
    if (!company) {
      return await interaction.respond([]);
    }

    const { data: offers } = await supabase
      .from('investor_offers')
      .select('*')
      .eq('player_id', company.id) // Temporary: using company.id
      .eq('accepted', false)
      .gt('expires_at', new Date().toISOString());
    
    const choices = (offers || []).map(offer => ({
      name: `$${offer.offer_amount.toLocaleString()} for ${(offer.equity_percent * 100).toFixed(1)}% - ${offer.id.substring(0, 8)}...`,
      value: offer.id
    }));

    await interaction.respond(choices.slice(0, 25));
  } catch (error) {
    console.error('Error in investor autocomplete:', error);
    await interaction.respond([]);
  }
}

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

    if (subcommand === 'view') {
      const { data: offers, error } = await supabase
        .from('investor_offers')
        .select('*')
        .eq('player_id', company.id) // Temporary: using company.id
        .eq('accepted', false)
        .gt('expires_at', new Date().toISOString())
        .order('created_at', { ascending: false });

      if (error) {
        throw new Error(`Failed to fetch offers: ${error.message}`);
      }

      if (!offers || offers.length === 0) {
        const embed = new EmbedBuilder()
          .setColor(0x5865F2)
          .setTitle('💰 Investor Offers')
          .setDescription('No active investor offers. Check back later!')
          .setTimestamp();

        return await interaction.editReply({ embeds: [embed] });
      }

      const fields = offers.map(offer => {
        const expiresAt = new Date(offer.expires_at);
        const isExpiringSoon = expiresAt.getTime() - Date.now() < 7 * 24 * 60 * 60 * 1000; // 7 days

        return {
          name: `💰 Offer #${offer.id.substring(0, 8)}`,
          value: [
            `**Amount**: ${formatCurrency(offer.offer_amount)}`,
            `**Equity**: ${(offer.equity_percent * 100).toFixed(1)}%`,
            `**Valuation**: ${formatCurrency(offer.valuation)}`,
            `**Expires**: ${expiresAt.toLocaleDateString()}${isExpiringSoon ? ' ⚠️' : ''}`
          ].join('\n'),
          inline: true
        };
      });

      const embed = new EmbedBuilder()
        .setColor(0x5865F2)
        .setTitle(`💰 ${company.name} - Investor Offers`)
        .setDescription(`Active Offers: ${offers.length}`)
        .addFields(fields)
        .setTimestamp();

      await interaction.editReply({ embeds: [embed] });
    } else if (subcommand === 'accept') {
      const offerId = interaction.options.getString('offer_id');

      const { data: offer, error: fetchError } = await supabase
        .from('investor_offers')
        .select('*')
        .eq('id', offerId)
        .eq('player_id', company.id)
        .eq('accepted', false)
        .single();

      if (fetchError || !offer) {
        throw new Error('Offer not found or already accepted');
      }

      if (new Date(offer.expires_at) < new Date()) {
        throw new Error('Offer has expired');
      }

      // Accept offer
      await supabase
        .from('investor_offers')
        .update({ accepted: true })
        .eq('id', offerId);

      // Add cash
      await companyService.updateCompany(company.id, {
        cash: company.cash + offer.offer_amount
      });

      // Increase burn rate due to investor expectations
      const stats = await companyService.getCompanyStats(company.id);
      if (stats) {
        await companyService.updateCompanyStats(company.id, {
          burn_rate: stats.burn_rate + Math.floor(offer.offer_amount * 0.1) // 10% of offer as increased burn
        });
      }

      // Log event
      await supabase
        .from('game_events')
        .insert({
          company_id: company.id,
          type: 'investor_accepted',
          payload: {
            offer_amount: offer.offer_amount,
            equity_percent: offer.equity_percent,
            valuation: offer.valuation
          }
        });

      const embed = new EmbedBuilder()
        .setColor(0x57F287)
        .setTitle('✅ Offer Accepted!')
        .setDescription(`You accepted an investor offer`)
        .addFields(
          {
            name: '💰 Funding Received',
            value: formatCurrency(offer.offer_amount),
            inline: true
          },
          {
            name: '📊 Equity Given',
            value: `${(offer.equity_percent * 100).toFixed(1)}%`,
            inline: true
          },
          {
            name: '⚠️ Scale-up Pressure',
            value: 'Your burn rate has increased due to investor expectations',
            inline: false
          }
        )
        .setTimestamp();

      await interaction.editReply({ embeds: [embed] });
    } else if (subcommand === 'decline') {
      const offerId = interaction.options.getString('offer_id');

      const { data: offer, error: fetchError } = await supabase
        .from('investor_offers')
        .select('*')
        .eq('id', offerId)
        .eq('player_id', company.id)
        .eq('accepted', false)
        .single();

      if (fetchError || !offer) {
        throw new Error('Offer not found or already processed');
      }

      // Delete offer
      await supabase
        .from('investor_offers')
        .delete()
        .eq('id', offerId);

      const embed = createSuccessEmbed(
        'Offer Declined',
        'You declined the investor offer. They may return with a better offer later.'
      );

      await interaction.editReply({ embeds: [embed] });
    }
  } catch (error) {
    console.error('Error in investor command:', error);
    const embed = createErrorEmbed(error.message);
    await interaction.editReply({ embeds: [embed] });
  }
}
