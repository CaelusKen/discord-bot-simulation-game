import { supabase } from '../utils/supabase.js';
import { categoryService } from '../services/categoryService.js';
import { companyService } from '../services/companyService.js';
import { GAME_CONSTANTS } from '../config/constants.js';
import { parseRandomValue } from '../utils/helpers.js';

/**
 * Event Engine - Handles random events, category events, and story arcs
 */

/**
 * Trigger daily events for a company
 */
export async function triggerDailyEvents(company, stats, category) {
  // Base event chance
  const baseChance = GAME_CONSTANTS.EVENT_BASE_CHANCE;
  
  // Category volatility modifier
  const volatilityModifier = category?.volatility || 0.5;
  const eventChance = baseChance * (1 + volatilityModifier);
  
  // Roll for event
  if (Math.random() < eventChance) {
    await triggerRandomEvent(company, stats, category);
  }
  
  // Check for category-specific events
  if (category) {
    await triggerCategoryEvent(company, stats, category);
  }
  
  // Check for story arcs
  await checkStoryArcs(company, stats);
}

/**
 * Trigger a random general event
 */
async function triggerRandomEvent(company, stats, category) {
  // Load events from JSON file
  const events = await import('../data/events.json', { assert: { type: 'json' } });
  const eventData = events.default || events;
  
  // Filter events by chance and select one
  const possibleEvents = Object.entries(eventData)
    .filter(([_, event]) => Math.random() < (event.chance || 0.05))
    .map(([key, event]) => ({ key, ...event }));
  
  if (possibleEvents.length === 0) return;
  
  const selectedEvent = possibleEvents[Math.floor(Math.random() * possibleEvents.length)];
  
  // Apply effects
  const effects = selectedEvent.effects || {};
  await applyEventEffects(company.id, effects, stats);
  
  // Log event
  await supabase
    .from('game_events')
    .insert({
      company_id: company.id,
      type: 'random_event',
      payload: {
        name: selectedEvent.name,
        description: selectedEvent.description,
        effects: effects
      }
    });
}

/**
 * Trigger a category-specific event
 */
async function triggerCategoryEvent(company, stats, category) {
  // Get random category event
  const categoryEvent = await categoryService.getRandomCategoryEvent(category.id);
  
  if (!categoryEvent) return;
  
  // Check seasonal patterns if applicable
  const now = new Date();
  const month = now.getMonth() + 1; // 1-12
  const seasonalPattern = categoryEvent.seasonal_pattern || {};
  
  // Apply seasonal modifier if exists
  let seasonalModifier = 1.0;
  if (seasonalPattern[month]) {
    seasonalModifier = seasonalPattern[month];
  }
  
  // Roll with seasonal modifier
  const adjustedRarity = categoryEvent.rarity * seasonalModifier;
  if (Math.random() > adjustedRarity) return;
  
  // Apply event effects
  const cashChange = categoryEvent.cash_change || 0;
  const creditScoreChange = categoryEvent.credit_score_change || 0;
  
  if (cashChange !== 0) {
    const currentCash = company.cash || 0;
    await companyService.updateCompany(company.id, {
      cash: currentCash + cashChange
    });
  }
  
  if (creditScoreChange !== 0) {
    const currentCredit = company.credit_score || 1.0;
    await companyService.updateCompany(company.id, {
      credit_score: Math.max(0, Math.min(2.0, currentCredit + creditScoreChange))
    });
  }
  
  // Log event
  await supabase
    .from('game_events')
    .insert({
      company_id: company.id,
      type: 'category_event',
      payload: {
        category_id: category.id,
        category_name: category.name,
        description: categoryEvent.description,
        cash_change: cashChange,
        credit_score_change: creditScoreChange,
        type: categoryEvent.type
      }
    });
}

/**
 * Check and trigger story arcs
 */
async function checkStoryArcs(company, stats) {
  // Load story arcs
  const storyArcs = await import('../data/storyArcs.json', { assert: { type: 'json' } });
  const arcsData = storyArcs.default || storyArcs;
  
  // Check each arc's triggers
  for (const [arcKey, arc] of Object.entries(arcsData)) {
    const shouldTrigger = await checkStoryArcTriggers(arc, company, stats);
    
    if (shouldTrigger) {
      // Check if arc is already active
      const { data: activeArc } = await supabase
        .from('game_events')
        .select('*')
        .eq('company_id', company.id)
        .eq('type', 'story_arc')
        .eq('payload->>arc_key', arcKey)
        .eq('payload->>completed', 'false')
        .single();
      
      if (!activeArc) {
        await startStoryArc(company, arcKey, arc);
      }
    }
  }
}

/**
 * Check if story arc triggers are met
 */
async function checkStoryArcTriggers(arc, company, stats) {
  for (const trigger of arc.triggers || []) {
    let triggered = false;
    
    switch (trigger) {
      case 'low_revenue_30_days':
        // Check if revenue has been low for 30 days
        const { data: recentStates } = await supabase
          .from('daily_state')
          .select('net_change')
          .eq('company_id', company.id)
          .order('day', { ascending: false })
          .limit(30);
        
        if (recentStates && recentStates.length >= 30) {
          const avgRevenue = recentStates.reduce((sum, state) => sum + (state.net_change || 0), 0) / 30;
          triggered = avgRevenue < 100;
        }
        break;
        
      case 'high_hype_50':
        triggered = (stats.hype || 0) >= 50;
        break;
        
      case 'competitor_aggressive':
        // Check if any competitor has high aggressiveness
        const { data: competitors } = await supabase
          .from('competitors')
          .select('aggressiveness')
          .eq('player_id', company.id); // Note: This needs to be updated for Phase 3
        
        if (competitors && competitors.length > 0) {
          triggered = competitors.some(c => (c.aggressiveness || 0) > 0.7);
        }
        break;
        
      case 'investor_interest':
        // Check if investor offer exists
        const { data: offers } = await supabase
          .from('investor_offers')
          .select('*')
          .eq('player_id', company.id) // Note: This needs to be updated for Phase 3
          .eq('accepted', false)
          .gt('expires_at', new Date().toISOString());
        
        triggered = offers && offers.length > 0;
        break;
    }
    
    if (triggered) return true;
  }
  
  return false;
}

/**
 * Start a story arc
 */
async function startStoryArc(company, arcKey, arc) {
  // Log arc start
  await supabase
    .from('game_events')
    .insert({
      company_id: company.id,
      type: 'story_arc',
      payload: {
        arc_key: arcKey,
        arc_name: arc.name,
        current_event_index: 0,
        completed: false,
        events: arc.events
      }
    });
}

/**
 * Apply event effects to company
 */
async function applyEventEffects(companyId, effects, stats) {
  const updates = {};
  const statsUpdates = {};
  
  for (const [key, value] of Object.entries(effects)) {
    const parsedValue = parseRandomValue(value);
    
    switch (key) {
      case 'balance':
      case 'cash':
        updates.cash = (updates.cash || 0) + parsedValue;
        break;
      case 'users':
        statsUpdates.users = Math.max(0, (stats.users || 0) + parsedValue);
        break;
      case 'quality':
      case 'product_quality':
        statsUpdates.product_quality = Math.max(1, (stats.product_quality || 1) + parsedValue);
        break;
      case 'hype':
        statsUpdates.hype = Math.max(1, (stats.hype || 1) + parsedValue);
        break;
      case 'revenue_per_user':
        statsUpdates.revenue_per_user = Math.max(0, (stats.revenue_per_user || 0.02) + parsedValue);
        break;
      case 'retention_rate':
        statsUpdates.retention_rate = Math.max(0, Math.min(1, (stats.retention_rate || 0.1) + parsedValue));
        break;
      case 'churn_rate':
        statsUpdates.churn_rate = Math.max(0, Math.min(1, (stats.churn_rate || 0.05) + parsedValue));
        break;
      case 'virality_factor':
        statsUpdates.virality_factor = Math.max(0, (stats.virality_factor || 0.02) + parsedValue);
        break;
    }
  }
  
  if (Object.keys(updates).length > 0) {
    await companyService.updateCompany(companyId, updates);
  }
  
  if (Object.keys(statsUpdates).length > 0) {
    await companyService.updateCompanyStats(companyId, statsUpdates);
  }
}

export const eventEngine = {
  triggerDailyEvents,
  applyEventEffects
};

