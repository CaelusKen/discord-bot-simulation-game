import { SlashCommandBuilder, EmbedBuilder } from 'discord.js';
import { companyService } from '../services/companyService.js';
import { readFileSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import { supabase } from '../utils/supabase.js';
import { createErrorEmbed, formatCurrency } from '../utils/helpers.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Load tech tree
const techTreeData = JSON.parse(
  readFileSync(join(__dirname, '../data/techTree.json'), 'utf-8')
);

export const data = new SlashCommandBuilder()
  .setName('feature')
  .setDescription('Manage product features')
  .addSubcommand(subcommand =>
    subcommand
      .setName('list')
      .setDescription('List all features')
  )
  .addSubcommand(subcommand =>
    subcommand
      .setName('unlock')
      .setDescription('Unlock a feature')
      .addStringOption(option =>
        option
          .setName('key')
          .setDescription('Feature key to unlock')
          .setRequired(true)
          .setAutocomplete(true)
      )
  );

export async function autocomplete(interaction) {
  const discordId = interaction.user.id;
  const subcommand = interaction.options.getSubcommand();

  if (subcommand === 'unlock') {
    try {
      const company = await companyService.getCompanyByDiscordId(discordId);
      if (!company) {
        return await interaction.respond([]);
      }

      // Get unlocked features
      const { data: unlocked } = await supabase
        .from('unlocked_features')
        .select('feature_key')
        .eq('player_id', company.id); // Temporary: using company.id

      const unlockedKeys = new Set((unlocked || []).map(f => f.feature_key));

      // Get available features (not unlocked and prerequisites met)
      const available = Object.entries(techTreeData)
        .filter(([key, feature]) => {
          if (unlockedKeys.has(key)) return false;
          if (!feature.requires || feature.requires.length === 0) return true;
          return feature.requires.every(req => unlockedKeys.has(req));
        })
        .map(([key, feature]) => ({ key, ...feature }));

      const choices = available.map(f => ({
        name: `${f.name} - ${formatCurrency(f.cost)}`,
        value: f.key
      }));

      await interaction.respond(choices.slice(0, 25));
    } catch (error) {
      console.error('Error in feature autocomplete:', error);
      await interaction.respond([]);
    }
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

    // Get unlocked features
    const { data: unlocked } = await supabase
      .from('unlocked_features')
      .select('feature_key')
      .eq('player_id', company.id); // Temporary: using company.id

    const unlockedKeys = new Set((unlocked || []).map(f => f.feature_key));

    if (subcommand === 'list') {
      // Get all features with status
      const allFeatures = Object.entries(techTreeData).map(([key, feature]) => ({
        key,
        ...feature,
        unlocked: unlockedKeys.has(key)
      }));

      const unlockedFeatures = allFeatures.filter(f => f.unlocked);
      const availableFeatures = allFeatures.filter(f => 
        !f.unlocked && 
        (!f.requires || f.requires.length === 0 || f.requires.every(req => unlockedKeys.has(req)))
      );

      const embed = new EmbedBuilder()
        .setColor(0x5865F2)
        .setTitle(`🗺️ ${company.name} - Tech Tree`)
        .setDescription('Product features and roadmap');

      if (unlockedFeatures.length > 0) {
        const unlockedList = unlockedFeatures.map(f => 
          `✅ **${f.name}** - ${f.description}`
        ).join('\n');

        embed.addFields({
          name: `✅ Unlocked (${unlockedFeatures.length})`,
          value: unlockedList.length > 1024 ? unlockedList.substring(0, 1021) + '...' : unlockedList,
          inline: false
        });
      }

      if (availableFeatures.length > 0) {
        const availableList = availableFeatures.map(f => 
          `🔓 **${f.name}** - ${formatCurrency(f.cost)} - ${f.description}`
        ).join('\n');

        embed.addFields({
          name: `🔓 Available (${availableFeatures.length})`,
          value: availableList.length > 1024 ? availableList.substring(0, 1021) + '...' : availableList,
          inline: false
        });
      }

      if (unlockedFeatures.length === 0 && availableFeatures.length === 0) {
        embed.setDescription('No features available yet. Unlock Core App first!');
      }

      embed.setTimestamp();
      await interaction.editReply({ embeds: [embed] });
    } else if (subcommand === 'unlock') {
      const featureKey = interaction.options.getString('key');
      const feature = techTreeData[featureKey];

      if (!feature) {
        throw new Error(`Feature not found: ${featureKey}`);
      }

      if (unlockedKeys.has(featureKey)) {
        throw new Error('Feature is already unlocked');
      }

      // Check prerequisites
      if (feature.requires && feature.requires.length > 0) {
        const missingPrereqs = feature.requires.filter(req => !unlockedKeys.has(req));
        if (missingPrereqs.length > 0) {
          throw new Error(`Missing prerequisites: ${missingPrereqs.join(', ')}`);
        }
      }

      // Check if company has enough cash
      if (company.cash < feature.cost) {
        throw new Error(`Insufficient cash. Feature costs ${formatCurrency(feature.cost)}`);
      }

      // Unlock feature
      const { error } = await supabase
        .from('unlocked_features')
        .insert({
          player_id: company.id, // Temporary: using company.id
          feature_key: featureKey
        });

      if (error) {
        throw new Error(`Failed to unlock feature: ${error.message}`);
      }

      // Deduct cost
      await companyService.updateCompany(company.id, {
        cash: company.cash - feature.cost
      });

      // Apply effects to stats
      if (feature.effects) {
        const stats = await companyService.getCompanyStats(company.id);
        if (stats) {
          const updates = {};
          if (feature.effects.quality) {
            updates.product_quality = stats.product_quality + feature.effects.quality;
          }
          if (feature.effects.retention_rate) {
            updates.retention_rate = stats.retention_rate + feature.effects.retention_rate;
          }
          if (feature.effects.virality_factor) {
            updates.virality_factor = stats.virality_factor + feature.effects.virality_factor;
          }
          if (feature.effects.revenue_per_user) {
            updates.revenue_per_user = stats.revenue_per_user + feature.effects.revenue_per_user;
          }
          if (feature.effects.users) {
            const userGain = typeof feature.effects.users === 'string' 
              ? parseInt(feature.effects.users.replace('random:', '').split('-')[0]) 
              : feature.effects.users;
            updates.users = stats.users + userGain;
          }
          if (feature.effects.hype) {
            updates.hype = stats.hype + feature.effects.hype;
          }

          if (Object.keys(updates).length > 0) {
            await companyService.updateCompanyStats(company.id, updates);
          }
        }
      }

      const effectsList = [];
      if (feature.effects) {
        for (const [key, value] of Object.entries(feature.effects)) {
          effectsList.push(`**${key}**: ${value}`);
        }
      }

      const embed = new EmbedBuilder()
        .setColor(0x57F287)
        .setTitle('✅ Feature Unlocked!')
        .setDescription(`**${feature.name}**`)
        .addFields(
          {
            name: '💰 Cost',
            value: formatCurrency(feature.cost),
            inline: true
          },
          {
            name: '📝 Description',
            value: feature.description,
            inline: false
          }
        );

      if (effectsList.length > 0) {
        embed.addFields({
          name: '✨ Effects',
          value: effectsList.join('\n'),
          inline: false
        });
      }

      embed.setTimestamp();
      await interaction.editReply({ embeds: [embed] });
    }
  } catch (error) {
    console.error('Error in feature command:', error);
    const embed = createErrorEmbed(error.message);
    await interaction.editReply({ embeds: [embed] });
  }
}
