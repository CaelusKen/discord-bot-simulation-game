import cron from 'node-cron';
import { dayTick } from '../core/dayTick.js';
import { GAME_CONSTANTS } from '../config/constants.js';

/**
 * Daily event job - runs at midnight UTC
 * Processes daily tick for all companies
 */
export function startDailyEventJob() {
  // Run every day at midnight UTC
  const schedule = `${GAME_CONSTANTS.DAILY_TICK_MINUTE} ${GAME_CONSTANTS.DAILY_TICK_HOUR} * * *`;
  
  cron.schedule(schedule, async () => {
    console.log('[Cron] Running daily event job...');

    try {
      await dayTick.processDailyTick();
      console.log('[Cron] Daily event job completed');
    } catch (error) {
      console.error('[Cron] Error in daily event job:', error);
    }
  });

  console.log(`[Cron] Daily event job started (runs daily at ${GAME_CONSTANTS.DAILY_TICK_HOUR}:${GAME_CONSTANTS.DAILY_TICK_MINUTE} UTC)`);
}
