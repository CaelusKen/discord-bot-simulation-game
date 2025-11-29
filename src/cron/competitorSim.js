import cron from 'node-cron';
import { companyService } from '../services/companyService.js';
import { supabase } from '../utils/supabase.js';
import { GAME_CONSTANTS } from '../config/constants.js';

/**
 * Competitor simulation job - simulates competitor growth and events
 * Runs every 6 hours
 */
export function startCompetitorSimJob() {
  // Run every 6 hours
  cron.schedule('0 */6 * * *', async () => {
    console.log('[Cron] Running competitor simulation job...');

    try {
      const companies = await companyService.getAllCompanies();

      for (const company of companies) {
        try {
          await simulateCompetitorActions(company);
        } catch (error) {
          console.error(`[Cron] Error simulating competitors for company ${company.id}:`, error);
        }
      }

      console.log('[Cron] Competitor simulation job completed');
    } catch (error) {
      console.error('[Cron] Error in competitor simulation job:', error);
    }
  });

  console.log('[Cron] Competitor simulation job started (runs every 6 hours)');
}

/**
 * Simulate competitor actions for a company
 */
async function simulateCompetitorActions(company) {
  // Get competitors for this company
  const { data: competitors } = await supabase
    .from('competitors')
    .select('*')
    .eq('company_id', company.id);

  if (!competitors || competitors.length === 0) {
    // Initialize competitors if needed
    await initializeCompetitors(company);
    return;
  }

  // Simulate competitor growth
  for (const competitor of competitors) {
    const growthRate = 0.01 + (competitor.aggressiveness || 0.5) * 0.02;
    const newUsers = Math.floor(competitor.users * (1 + growthRate));
    
    await supabase
      .from('competitors')
      .update({ users: newUsers })
      .eq('id', competitor.id);

    // Random competitor events
    if (Math.random() < 0.1) { // 10% chance
      await triggerCompetitorEvent(company, competitor);
    }
  }
}

/**
 * Initialize competitors for a company
 */
async function initializeCompetitors(company) {
  const count = GAME_CONSTANTS.COMPETITOR_MIN_COUNT + 
                Math.floor(Math.random() * (GAME_CONSTANTS.COMPETITOR_MAX_COUNT - GAME_CONSTANTS.COMPETITOR_MIN_COUNT + 1));
  
  const competitorNames = [
    'TechRival', 'StartupX', 'InnovateCo', 'NextGen', 'FutureTech',
    'DigitalEdge', 'CloudFirst', 'SmartStart', 'FastTrack', 'ScaleUp'
  ];

  for (let i = 0; i < count; i++) {
    const name = competitorNames[Math.floor(Math.random() * competitorNames.length)] + ` ${i + 1}`;
    const aggressiveness = GAME_CONSTANTS.COMPETITOR_AGGRESSIVENESS_RANGE[0] + 
                          Math.random() * (GAME_CONSTANTS.COMPETITOR_AGGRESSIVENESS_RANGE[1] - GAME_CONSTANTS.COMPETITOR_AGGRESSIVENESS_RANGE[0]);

    await supabase
      .from('competitors')
      .insert({
        company_id: company.id,
        name: name,
        users: Math.floor(Math.random() * 1000),
        quality: 1 + Math.floor(Math.random() * 5),
        hype: 1 + Math.floor(Math.random() * 5),
        aggressiveness: aggressiveness
      });
  }
}

/**
 * Trigger a competitor event
 */
async function triggerCompetitorEvent(company, competitor) {
  const events = [
    {
      type: 'price_war',
      description: `${competitor.name} started a price war!`,
      effects: { revenue_per_user: -0.05 }
    },
    {
      type: 'feature_steal',
      description: `${competitor.name} copied one of your features!`,
      effects: { users: -50, hype: -1 }
    },
    {
      type: 'poaching',
      description: `${competitor.name} is trying to poach your employees!`,
      effects: { hype: -1 }
    }
  ];

  const event = events[Math.floor(Math.random() * events.length)];

  await supabase
    .from('game_events')
    .insert({
      company_id: company.id,
      type: 'competitor_event',
      payload: {
        competitor_name: competitor.name,
        description: event.description,
        effects: event.effects
      }
    });

  // Apply effects
  if (event.effects.revenue_per_user) {
    const stats = await companyService.getCompanyStats(company.id);
    if (stats) {
      await companyService.updateCompanyStats(company.id, {
        revenue_per_user: Math.max(0, stats.revenue_per_user + event.effects.revenue_per_user)
      });
    }
  }

  if (event.effects.users || event.effects.hype) {
    const stats = await companyService.getCompanyStats(company.id);
    if (stats) {
      const updates = {};
      if (event.effects.users) {
        updates.users = Math.max(0, stats.users + event.effects.users);
      }
      if (event.effects.hype) {
        updates.hype = Math.max(1, stats.hype + event.effects.hype);
      }
      await companyService.updateCompanyStats(company.id, updates);
    }
  }
}
