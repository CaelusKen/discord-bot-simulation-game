import { companyService } from './companyService.js';
import { formatDuration } from '../utils/helpers.js';
import { GAME_CONSTANTS } from '../config/constants.js';
import { supabase } from '../utils/supabase.js';

/**
 * Cooldown Service - Handles action cooldowns
 * For Phase 3, we'll store last_action_at in companies table
 */

/**
 * Check if company can perform an action (once per day)
 */
export async function canPerformAction(company) {
  // Check if companies table has last_action_at field
  // If not, we'll add it via migration or use a separate table
  const lastActionAt = company.last_action_at;
  
  if (!lastActionAt) {
    return { canPerform: true, message: null };
  }

  const lastAction = new Date(lastActionAt);
  const now = new Date();
  const hoursSinceLastAction = (now - lastAction) / (1000 * 60 * 60);

  if (hoursSinceLastAction >= GAME_CONSTANTS.ACTION_COOLDOWN_HOURS) {
    return { canPerform: true, message: null };
  }

  const hoursRemaining = GAME_CONSTANTS.ACTION_COOLDOWN_HOURS - hoursSinceLastAction;
  const msRemaining = hoursRemaining * 60 * 60 * 1000;
  const timeRemaining = formatDuration(msRemaining);

  return {
    canPerform: false,
    message: `You can perform your next action in ${timeRemaining}.`
  };
}

/**
 * Update last action timestamp
 */
export async function updateLastAction(companyId) {
  await companyService.updateCompany(companyId, {
    last_action_at: new Date().toISOString()
  });
}

/**
 * Check if a day has passed (for daily cycles)
 */
export function isNewDay(lastCheck) {
  if (!lastCheck) {
    return true;
  }

  const lastCheckDate = new Date(lastCheck);
  const now = new Date();
  
  return lastCheckDate.getDate() !== now.getDate() ||
         lastCheckDate.getMonth() !== now.getMonth() ||
         lastCheckDate.getFullYear() !== now.getFullYear();
}

export const cooldownService = {
  canPerformAction,
  updateLastAction,
  isNewDay
};
