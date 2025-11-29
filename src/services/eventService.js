import { supabase } from '../utils/supabase.js';
import { parseRandomValue } from '../utils/helpers.js';
import { readFileSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Load events
const eventsData = JSON.parse(
  readFileSync(join(__dirname, '../data/events.json'), 'utf-8')
);

/**
 * Trigger a random event for a company
 */
export async function triggerRandomEvent(companyId) {
  // Filter events by chance and select one
  const possibleEvents = Object.entries(eventsData)
    .filter(([_, event]) => Math.random() < (event.chance || 0.05))
    .map(([key, event]) => ({ key, ...event }));
  
  if (possibleEvents.length === 0) return null;
  
  const selectedEvent = possibleEvents[Math.floor(Math.random() * possibleEvents.length)];
  
  // Get company and stats
  const { data: company } = await supabase
    .from('companies')
    .select('*')
    .eq('id', companyId)
    .single();
  
  if (!company) return null;
  
  const { data: stats } = await supabase
    .from('company_stats')
    .select('*')
    .eq('company_id', companyId)
    .single();
  
  if (!stats) return null;
  
  // Apply effects
  const effects = selectedEvent.effects || {};
  const updates = {};
  const statsUpdates = {};
  
  for (const [key, value] of Object.entries(effects)) {
    const parsedValue = parseRandomValue(value);
    
    switch (key) {
      case 'balance':
      case 'cash':
        updates.cash = (company.cash || 0) + parsedValue;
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
    }
  }
  
  // Apply updates
  if (Object.keys(updates).length > 0) {
    await supabase
      .from('companies')
      .update(updates)
      .eq('id', companyId);
  }
  
  if (Object.keys(statsUpdates).length > 0) {
    await supabase
      .from('company_stats')
      .update(statsUpdates)
      .eq('company_id', companyId);
  }
  
  // Log event
  await supabase
    .from('game_events')
    .insert({
      company_id: companyId,
      type: 'random_event',
      payload: {
        name: selectedEvent.name,
        description: selectedEvent.description,
        effects: effects
      }
    });
  
  return selectedEvent;
}

/**
 * Create an event log
 */
export async function createEvent(companyId, type, description, payload = {}) {
  await supabase
    .from('game_events')
    .insert({
      company_id: companyId,
      type: type,
      payload: {
        description: description,
        ...payload
      }
    });
}

export const eventService = {
  triggerRandomEvent,
  createEvent
};
