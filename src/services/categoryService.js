import { supabase } from '../utils/supabase.js';

/**
 * Category Service - Handles startup category operations
 */

/**
 * Get all categories
 */
export async function getAllCategories() {
  const { data, error } = await supabase
    .from('startup_categories')
    .select('*')
    .order('name');
  
  if (error) {
    throw new Error(`Failed to fetch categories: ${error.message}`);
  }
  
  return data || [];
}

/**
 * Get category by ID
 */
export async function getCategoryById(categoryId) {
  const { data, error } = await supabase
    .from('startup_categories')
    .select('*')
    .eq('id', categoryId)
    .single();
  
  if (error && error.code !== 'PGRST116') {
    throw new Error(`Failed to fetch category: ${error.message}`);
  }
  
  return data;
}

/**
 * Get category by name
 */
export async function getCategoryByName(name) {
  const { data, error } = await supabase
    .from('startup_categories')
    .select('*')
    .eq('name', name)
    .single();
  
  if (error && error.code !== 'PGRST116') {
    throw new Error(`Failed to fetch category: ${error.message}`);
  }
  
  return data;
}

/**
 * Get growth curve for a specific day
 */
export async function getGrowthCurveForDay(categoryId, day) {
  const { data, error } = await supabase
    .from('category_growth_curves')
    .select('*')
    .eq('category_id', categoryId)
    .eq('day', day)
    .single();
  
  if (error && error.code !== 'PGRST116') {
    // If no exact match, get closest day
    const { data: closest } = await supabase
      .from('category_growth_curves')
      .select('*')
      .eq('category_id', categoryId)
      .lte('day', day)
      .order('day', { ascending: false })
      .limit(1)
      .single();
    
    return closest;
  }
  
  return data;
}

/**
 * Get category events
 */
export async function getCategoryEvents(categoryId, type = null) {
  let query = supabase
    .from('category_events')
    .select('*')
    .eq('category_id', categoryId);
  
  if (type) {
    query = query.eq('type', type);
  }
  
  const { data, error } = await query;
  
  if (error) {
    throw new Error(`Failed to fetch category events: ${error.message}`);
  }
  
  return data || [];
}

/**
 * Get random category event based on rarity
 */
export async function getRandomCategoryEvent(categoryId, type = null) {
  const events = await getCategoryEvents(categoryId, type);
  
  if (events.length === 0) return null;
  
  // Weight by rarity (higher rarity = lower chance, so we invert)
  const weightedEvents = [];
  for (const event of events) {
    const weight = 1 / (event.rarity || 0.1);
    for (let i = 0; i < Math.ceil(weight * 10); i++) {
      weightedEvents.push(event);
    }
  }
  
  if (weightedEvents.length === 0) return null;
  
  return weightedEvents[Math.floor(Math.random() * weightedEvents.length)];
}

export const categoryService = {
  getAllCategories,
  getCategoryById,
  getCategoryByName,
  getGrowthCurveForDay,
  getCategoryEvents,
  getRandomCategoryEvent
};

