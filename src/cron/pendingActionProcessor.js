import cron from 'node-cron';
import { supabase } from '../utils/supabase.js';
import { companyService } from '../services/companyService.js';
import { parseRandomValue } from '../utils/helpers.js';
import { Client, GatewayIntentBits } from 'discord.js';
import { createActionCompletedEmbed } from '../utils/discordUI.js';

let discordClient = null;

/**
 * Set Discord client for sending messages
 */
export function setDiscordClient(client) {
  discordClient = client;
}

/**
 * Process pending action results that are ready for execution
 */
async function processPendingActions() {
  const now = new Date().toISOString();

  // Get all pending actions ready for execution
  const { data: pendingActions, error } = await supabase
    .from('pending_action_results')
    .select('*')
    .eq('processed', false)
    .lte('scheduled_execution', now);

  if (error) {
    console.error(`[PendingActions] Error fetching pending actions: ${error.message}`);
    return;
  }

  if (!pendingActions || pendingActions.length === 0) {
    return;
  }

  console.log(`[PendingActions] Processing ${pendingActions.length} pending action(s)...`);

  for (const pendingAction of pendingActions) {
    try {
      await executePendingAction(pendingAction);
    } catch (error) {
      console.error(`[PendingActions] Error processing action ${pendingAction.id}:`, error);
      // Mark as processed even on error to prevent retry loops
      await supabase
        .from('pending_action_results')
        .update({ processed: true })
        .eq('id', pendingAction.id);
    }
  }
}

/**
 * Execute a pending action and apply its effects
 */
async function executePendingAction(pendingAction) {
  // Get company stats
  const stats = await companyService.getCompanyStats(pendingAction.company_id);
  if (!stats) {
    throw new Error('Company stats not found');
  }

  const effects = pendingAction.effects || {};
  const updates = {};

  // Apply effects
  if (effects.qualityBoost !== undefined) {
    const qualityBoost = typeof effects.qualityBoost === 'number' 
      ? effects.qualityBoost 
      : parseFloat(effects.qualityBoost) || 0;
    updates.product_quality = Math.max(1, Math.floor(stats.product_quality + qualityBoost));
  }

  if (effects.hypeBoost !== undefined) {
    const hypeBoost = typeof effects.hypeBoost === 'number' 
      ? effects.hypeBoost 
      : parseFloat(effects.hypeBoost) || 0;
    updates.hype = Math.max(1, Math.floor(stats.hype + hypeBoost));
  }

  if (effects.userGain !== undefined) {
    const userGain = parseRandomValue(effects.userGain);
    updates.users = Math.max(0, stats.users + userGain);
  }

  if (effects.burnRateIncrease !== undefined) {
    updates.burn_rate = Math.max(0, stats.burn_rate + effects.burnRateIncrease);
  }

  // Store old stats for calculating deltas
  const oldStats = { ...stats };

  // Apply stat updates
  if (Object.keys(updates).length > 0) {
    await companyService.updateCompanyStats(pendingAction.company_id, updates);
  }

  // Calculate actual applied values (deltas)
  const actualEffects = {
    userGain: updates.users !== undefined ? updates.users - oldStats.users : undefined,
    qualityBoost: updates.product_quality !== undefined ? updates.product_quality - oldStats.product_quality : undefined,
    hypeBoost: updates.hype !== undefined ? updates.hype - oldStats.hype : undefined,
    burnRateIncrease: updates.burn_rate !== undefined ? updates.burn_rate - oldStats.burn_rate : undefined,
    bugFix: effects.bugFix || false
  };

  // Mark as processed
  await supabase
    .from('pending_action_results')
    .update({ processed: true })
    .eq('id', pendingAction.id);

  // Get user Discord ID to send message
  const { data: user } = await supabase
    .from('users')
    .select('discord_id')
    .eq('id', pendingAction.player_id)
    .single();

  // Get company name
  const { data: company } = await supabase
    .from('companies')
    .select('name')
    .eq('id', pendingAction.company_id)
    .single();

  // Send Discord notification
  if (discordClient && user) {
    await sendActionResultMessage(
      user.discord_id,
      pendingAction,
      actualEffects,
      company?.name || 'Your startup'
    );
  }

  // Log to game_events
  await supabase
    .from('game_events')
    .insert({
      company_id: pendingAction.company_id,
      type: 'action_completed',
      payload: {
        action: pendingAction.action_id,
        action_name: pendingAction.action_name,
        failed: pendingAction.failed,
        effects: actualEffects,
        category_modifier: pendingAction.category_modifier
      }
    });

  console.log(`[PendingActions] Completed action ${pendingAction.action_id} for company ${pendingAction.company_id}`);
}

/**
 * Send Discord message with action results
 */
async function sendActionResultMessage(discordId, pendingAction, actualEffects, companyName) {
  if (!discordClient) return;

  try {
    const user = await discordClient.users.fetch(discordId);
    if (!user) return;

    const embed = createActionCompletedEmbed(pendingAction, actualEffects, companyName);
    await user.send({ embeds: [embed] });
  } catch (error) {
    console.error(`[PendingActions] Failed to send Discord message: ${error.message}`);
  }
}

/**
 * Start the pending action processor cron job
 * Runs every 5 minutes to check for pending actions ready for execution
 */
export function startPendingActionProcessor() {
  // Run every 5 minutes
  cron.schedule('*/5 * * * *', async () => {
    console.log('[Cron] Running pending action processor...');
    try {
      await processPendingActions();
      console.log('[Cron] Pending action processor completed');
    } catch (error) {
      console.error('[Cron] Error in pending action processor:', error);
    }
  });

  console.log('[Cron] Pending action processor started (runs every 5 minutes)');
}

