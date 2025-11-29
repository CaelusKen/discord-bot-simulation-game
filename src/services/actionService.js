import { readFileSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import { parseRandomValue } from '../utils/helpers.js';
import { companyService } from './companyService.js';
import { categoryService } from './categoryService.js';
import { supabase } from '../utils/supabase.js';
import { getCategoryModifierKey, getUniqueActionCategory } from '../utils/categoryMapper.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Load actions
const actionsData = JSON.parse(
  readFileSync(join(__dirname, '../data/actions.json'), 'utf-8')
);

/**
 * Get all available actions
 */
export function getAllActions() {
  return actionsData;
}

/**
 * Get a specific action by name (key or display name)
 */
export function getAction(actionName) {
  // First, try exact key match
  if (actionsData[actionName]) {
    return actionsData[actionName];
  }

  // Try case-insensitive key match
  const lowerActionName = actionName.toLowerCase();
  for (const [key, action] of Object.entries(actionsData)) {
    if (key.toLowerCase() === lowerActionName) {
      return action;
    }
  }

  // Try matching by display name (case-insensitive)
  for (const [key, action] of Object.entries(actionsData)) {
    if (action.name.toLowerCase() === actionName.toLowerCase()) {
      return action;
    }
  }

  // Try partial match on display name
  const cleanActionName = actionName.replace(/\s*\(.*?\)\s*$/, '').trim();
  for (const [key, action] of Object.entries(actionsData)) {
    if (action.name.toLowerCase() === cleanActionName.toLowerCase()) {
      return action;
    }
  }

  // Try finding by key that matches the start of the input
  for (const [key, action] of Object.entries(actionsData)) {
    if (key.toLowerCase().includes(lowerActionName) || 
        action.name.toLowerCase().includes(lowerActionName)) {
      return action;
    }
  }

  return null;
}

/**
 * Get action key from action object or name
 */
function getActionKey(actionNameOrKey) {
  // If it's already a key
  if (actionsData[actionNameOrKey]) {
    return actionNameOrKey;
  }

  // Find by name
  for (const [key, action] of Object.entries(actionsData)) {
    if (action.name === actionNameOrKey || key === actionNameOrKey) {
      return key;
    }
  }

  return null;
}

/**
 * Check daily action limit (max 3 actions per 5-hour day)
 * Checks actions in the last 5 hours
 */
async function checkDailyActionLimit(userId, companyId) {
  const fiveHoursAgo = new Date(Date.now() - 5 * 60 * 60 * 1000).toISOString();

  // Count actions in the last 5 hours
  const { data: recentActions, error } = await supabase
    .from('player_actions')
    .select('id')
    .eq('player_id', userId)
    .eq('company_id', companyId)
    .gte('timestamp', fiveHoursAgo);

  if (error) {
    console.error(`Failed to check daily action limit: ${error.message}`);
    return { canPerform: true, actionsRemaining: 3, currentCount: 0 };
  }

  const currentCount = recentActions?.length || 0;
  const maxActions = 3;

  if (currentCount >= maxActions) {
    // Calculate when the next action can be performed
    const { data: oldestAction } = await supabase
      .from('player_actions')
      .select('timestamp')
      .eq('player_id', userId)
      .eq('company_id', companyId)
      .gte('timestamp', fiveHoursAgo)
      .order('timestamp', { ascending: true })
      .limit(1)
      .single();

    let nextActionTime = null;
    if (oldestAction) {
      const oldestTimestamp = new Date(oldestAction.timestamp);
      nextActionTime = new Date(oldestTimestamp.getTime() + 5 * 60 * 60 * 1000);
    }

    return { 
      canPerform: false, 
      actionsRemaining: 0, 
      currentCount,
      nextActionTime,
      message: `You've reached the daily action limit of ${maxActions} actions. ` +
               (nextActionTime ? `You can perform your next action in ${formatTimeUntil(nextActionTime)}.` : 
                'You can perform more actions after the 5-hour day resets.')
    };
  }

  return { 
    canPerform: true, 
    actionsRemaining: maxActions - currentCount, 
    currentCount 
  };
}

/**
 * Format time until a date
 */
function formatTimeUntil(targetDate) {
  const now = new Date();
  const diff = targetDate - now;
  const hours = Math.floor(diff / (1000 * 60 * 60));
  const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
  
  if (hours > 0) {
    return `${hours} hour${hours !== 1 ? 's' : ''} and ${minutes} minute${minutes !== 1 ? 's' : ''}`;
  }
  return `${minutes} minute${minutes !== 1 ? 's' : ''}`;
}

/**
 * Check if action is on cooldown for a company
 */
async function checkActionCooldown(companyId, actionKey, cooldownDays) {
  const { data: company } = await supabase
    .from('companies')
    .select('action_cooldowns')
    .eq('id', companyId)
    .single();

  if (!company || !company.action_cooldowns) {
    return { onCooldown: false, daysRemaining: 0 };
  }

  const cooldowns = company.action_cooldowns || {};
  const lastUsed = cooldowns[actionKey];

  if (!lastUsed) {
    return { onCooldown: false, daysRemaining: 0 };
  }

  const lastUsedDate = new Date(lastUsed);
  const now = new Date();
  const daysSince = (now - lastUsedDate) / (1000 * 60 * 60 * 24);

  if (daysSince >= cooldownDays) {
    return { onCooldown: false, daysRemaining: 0 };
  }

  const daysRemaining = Math.ceil(cooldownDays - daysSince);
  return { onCooldown: true, daysRemaining };
}

/**
 * Update action cooldown for a company
 */
async function updateActionCooldown(companyId, actionKey) {
  const { data: company } = await supabase
    .from('companies')
    .select('action_cooldowns')
    .eq('id', companyId)
    .single();

  const cooldowns = company?.action_cooldowns || {};
  cooldowns[actionKey] = new Date().toISOString();

  const { error } = await supabase
    .from('companies')
    .update({ action_cooldowns: cooldowns })
    .eq('id', companyId);

  if (error) {
    console.error(`Failed to update action cooldown: ${error.message}`);
  }
}

/**
 * Apply category modifiers to action effects
 */
function applyCategoryModifiers(baseEffects, categoryModifierKey, categoryModifiers) {
  if (!categoryModifierKey || !categoryModifiers || !categoryModifiers[categoryModifierKey]) {
    return { ...baseEffects };
  }

  const modifiers = categoryModifiers[categoryModifierKey];
  const modifiedEffects = { ...baseEffects };

  // Apply each modifier
  for (const [key, value] of Object.entries(modifiers)) {
    if (key === 'qualityBoost' || key === 'hypeBoost') {
      // Multiplicative modifiers
      modifiedEffects[key] = (modifiedEffects[key] || 0) * value;
    } else if (key === 'userGain' || key === 'burnRateIncrease') {
      // Replace with category-specific value
      modifiedEffects[key] = value;
    } else {
      // Other effects (like bugFix)
      modifiedEffects[key] = value;
    }
  }

  return modifiedEffects;
}

/**
 * Calculate final effects with category modifiers
 */
function calculateEffects(action, categoryModifierKey) {
  const baseEffects = action.effects || {};
  const categoryModifiers = action.category_modifiers || {};

  return applyCategoryModifiers(baseEffects, categoryModifierKey, categoryModifiers);
}

/**
 * Check if action fails based on risk
 */
function checkActionFailure(risk) {
  if (!risk || risk <= 0) {
    return { failed: false };
  }

  const roll = Math.random();
  if (roll < risk) {
    return { failed: true, roll };
  }

  return { failed: false, roll };
}

/**
 * Apply failure effects (partial success or negative effects)
 */
function applyFailureEffects(effects, risk) {
  // On failure, reduce all positive effects by 50-70%
  const failureMultiplier = 0.3 + Math.random() * 0.2; // 0.3 to 0.5

  const failureEffects = {};

  if (effects.qualityBoost) {
    failureEffects.qualityBoost = Math.max(0, Math.floor(effects.qualityBoost * failureMultiplier));
  }

  if (effects.hypeBoost) {
    failureEffects.hypeBoost = Math.max(0, Math.floor(effects.hypeBoost * failureMultiplier));
  }

  if (effects.userGain) {
    if (typeof effects.userGain === 'string' && effects.userGain.startsWith('random:')) {
      // Reduce random range
      const range = effects.userGain.replace('random:', '').split('-');
      const min = Math.floor(parseInt(range[0], 10) * failureMultiplier);
      const max = Math.floor(parseInt(range[1], 10) * failureMultiplier);
      failureEffects.userGain = `random:${min}-${max}`;
    } else {
      failureEffects.userGain = Math.floor((effects.userGain || 0) * failureMultiplier);
    }
  }

  // Burn rate increase still applies (costs still incurred)
  if (effects.burnRateIncrease) {
    failureEffects.burnRateIncrease = effects.burnRateIncrease;
  }

  // Bug fix might not work on failure
  if (effects.bugFix) {
    failureEffects.bugFix = false;
  }

  return failureEffects;
}

/**
 * Apply action effects to company stats
 */
async function applyActionEffects(companyId, effects, stats, failed = false) {
  const updates = {};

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

  // Bug fix is a special effect (doesn't directly modify stats, but might trigger events)
  // We'll log it in the event payload

  if (Object.keys(updates).length > 0) {
    await companyService.updateCompanyStats(companyId, updates);
  }

  return updates;
}

/**
 * Perform an action (schedules for delayed execution after 5 hours)
 */
export async function performAction(discordId, actionName) {
  // Get user
  const user = await companyService.getUserByDiscordId(discordId);
  if (!user) {
    throw new Error('User not found. Use /start to create your startup.');
  }

  // Get company
  const company = await companyService.getCompanyByDiscordId(discordId);
  if (!company) {
    throw new Error('Company not found. Use /start to create your startup.');
  }

  // Get action definition
  const action = getAction(actionName);
  if (!action) {
    const availableActions = Object.entries(actionsData)
      .map(([key, act]) => `\`${key}\` - ${act.name}`)
      .join('\n');
    throw new Error(
      `Unknown action: "${actionName}"\n\n` +
      `Available actions:\n${availableActions}\n\n` +
      `Use the autocomplete menu or type the action key (e.g., \`develop_feature\`)`
    );
  }

  // Get action key
  const actionKey = getActionKey(actionName) || Object.keys(actionsData).find(
    key => actionsData[key] === action
  );

  if (!actionKey) {
    throw new Error('Could not determine action key');
  }

  // Check if action is category-specific and validate
  const requiredCategory = getUniqueActionCategory(actionKey);
  if (requiredCategory) {
    // Get company category
    let category = null;
    if (company.category_id) {
      category = await categoryService.getCategoryById(company.category_id);
    }

    if (!category) {
      throw new Error(`This action is only available for specific startup categories.`);
    }

    const categoryModifierKey = getCategoryModifierKey(category.name);
    if (categoryModifierKey !== requiredCategory) {
      throw new Error(
        `This action is only available for ${requiredCategory.replace('_', ' ')} startups. ` +
        `Your startup category is: ${category.name}`
      );
    }
  }

  // Check daily action limit (max 3 per 5-hour day)
  const dailyLimitCheck = await checkDailyActionLimit(user.id, company.id);
  if (!dailyLimitCheck.canPerform) {
    throw new Error(dailyLimitCheck.message || 
      `You've reached the daily action limit of 3 actions. You can perform more actions after the 5-hour day resets.`);
  }

  // Check cooldown (per-action cooldown still applies)
  const cooldownDays = action.cooldown || 1;
  const cooldownCheck = await checkActionCooldown(company.id, actionKey, cooldownDays);
  if (cooldownCheck.onCooldown) {
    throw new Error(
      `Action "${action.name}" is on cooldown. ` +
      `You can use it again in ${cooldownCheck.daysRemaining} day(s).`
    );
  }

  // Check if company has enough cash
  const cost = action.base_cost || action.cost || 0;
  if (company.cash < cost) {
    throw new Error(`Insufficient cash. This action costs $${cost.toLocaleString()}.`);
  }

  // Get category for modifiers
  let category = null;
  let categoryModifierKey = null;
  if (company.category_id) {
    category = await categoryService.getCategoryById(company.category_id);
    if (category) {
      categoryModifierKey = getCategoryModifierKey(category.name);
    }
  }

  // Calculate effects with category modifiers (for scheduling)
  const calculatedEffects = calculateEffects(action, categoryModifierKey);

  // Check for failure (determine now, but apply later)
  const risk = action.risk || 0;
  const failureCheck = checkActionFailure(risk);
  const failed = failureCheck.failed;

  // Apply failure effects if failed (for scheduling)
  const finalEffects = failed 
    ? applyFailureEffects(calculatedEffects, risk)
    : calculatedEffects;

  // Deduct cost immediately
  await companyService.updateCompany(company.id, {
    cash: company.cash - cost,
    last_action_at: new Date().toISOString()
  });

  // Log action to player_actions table
  const { error: actionLogError } = await supabase
    .from('player_actions')
    .insert({
      player_id: user.id,
      company_id: company.id,
      action_id: actionKey,
      action_name: action.name,
      cost: cost,
      timestamp: new Date().toISOString()
    });

  if (actionLogError) {
    console.error(`Failed to log action: ${actionLogError.message}`);
  }

  // Schedule action for execution in 5 hours
  const scheduledExecution = new Date(Date.now() + 5 * 60 * 60 * 1000);

  const { data: pendingAction, error: pendingError } = await supabase
    .from('pending_action_results')
    .insert({
      player_id: user.id,
      company_id: company.id,
      action_id: actionKey,
      action_name: action.name,
      scheduled_execution: scheduledExecution.toISOString(),
      effects: finalEffects,
      risk: risk,
      failed: failed,
      category_modifier: categoryModifierKey
    })
    .select()
    .single();

  if (pendingError) {
    console.error(`Failed to schedule action: ${pendingError.message}`);
    throw new Error('Failed to schedule action execution. Please try again.');
  }

  // Update action cooldown
  await updateActionCooldown(company.id, actionKey);

  // Get updated daily action count for response
  const updatedDailyLimit = await checkDailyActionLimit(user.id, company.id);

  return {
    action,
    actionKey,
    cost,
    risk,
    failed,
    effects: finalEffects,
    scheduledExecution: scheduledExecution.toISOString(),
    actionsRemaining: updatedDailyLimit.actionsRemaining,
    categoryModifierKey
  };
}

/**
 * Get available actions for a company (filtered by category)
 */
export async function getAvailableActionsForCompany(discordId) {
  const company = await companyService.getCompanyByDiscordId(discordId);
  if (!company) {
    return [];
  }

  let category = null;
  let categoryModifierKey = null;
  if (company.category_id) {
    category = await categoryService.getCategoryById(company.category_id);
    if (category) {
      categoryModifierKey = getCategoryModifierKey(category.name);
    }
  }

  const availableActions = [];

  for (const [key, action] of Object.entries(actionsData)) {
    // Check if it's a unique action
    const requiredCategory = getUniqueActionCategory(key);
    if (requiredCategory) {
      // Only include if company matches the required category
      if (categoryModifierKey === requiredCategory) {
        availableActions.push({ key, action });
      }
    } else {
      // Regular action, available to all
      availableActions.push({ key, action });
    }
  }

  return availableActions;
}
