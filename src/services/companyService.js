import { supabase } from '../utils/supabase.js';
import { GAME_CONSTANTS } from '../config/constants.js';

/**
 * Company Service - Handles company operations
 * Works with Phase 3 structure (users, companies tables)
 */

/**
 * Get or create user by Discord ID
 */
export async function getUserByDiscordId(discordId) {
  const { data, error } = await supabase
    .from('users')
    .select('*')
    .eq('discord_id', discordId)
    .single();
  
  if (error && error.code !== 'PGRST116') {
    throw new Error(`Failed to fetch user: ${error.message}`);
  }
  
  return data;
}

/**
 * Create user
 */
export async function createUser(discordId, username) {
  const { data, error } = await supabase
    .from('users')
    .insert({
      discord_id: discordId,
      username: username
    })
    .select()
    .single();
  
  if (error) {
    throw new Error(`Failed to create user: ${error.message}`);
  }
  
  return data;
}

/**
 * Get company by user Discord ID
 */
export async function getCompanyByDiscordId(discordId) {
  const user = await getUserByDiscordId(discordId);
  if (!user) return null;
  
  const { data, error } = await supabase
    .from('companies')
    .select('*')
    .eq('user_id', user.id)
    .single();
  
  if (error && error.code !== 'PGRST116') {
    throw new Error(`Failed to fetch company: ${error.message}`);
  }
  
  return data;
}

/**
 * Create company
 */
export async function createCompany(userId, companyName, categoryId = null) {
  const { data, error } = await supabase
    .from('companies')
    .insert({
      user_id: userId,
      name: companyName,
      category_id: categoryId,
      cash: GAME_CONSTANTS.STARTING_CASH,
      loan_credit: GAME_CONSTANTS.STARTING_LOAN_CREDITS,
      credit_score: GAME_CONSTANTS.STARTING_CREDIT_SCORE
    })
    .select()
    .single();
  
  if (error) {
    throw new Error(`Failed to create company: ${error.message}`);
  }
  
  // Initialize company stats
  await initializeCompanyStats(data.id, categoryId);
  
  return data;
}

/**
 * Initialize company stats
 */
async function initializeCompanyStats(companyId, categoryId = null) {
  let baseUsers = 0;
  let baseRevenue = 0;
  let baseBurn = 500;
  
  if (categoryId) {
    const { data: category } = await supabase
      .from('startup_categories')
      .select('base_users, base_revenue, base_burn')
      .eq('id', categoryId)
      .single();
    
    if (category) {
      baseUsers = category.base_users || 0;
      baseRevenue = category.base_revenue || 0;
      baseBurn = category.base_burn || 500;
    }
  }
  
  const { error } = await supabase
    .from('company_stats')
    .insert({
      company_id: companyId,
      day: 0,
      users: baseUsers,
      revenue: baseRevenue,
      burn_rate: baseBurn,
      product_quality: 1,
      hype: 1,
      retention_rate: GAME_CONSTANTS.DEFAULT_RETENTION_RATE,
      churn_rate: GAME_CONSTANTS.DEFAULT_CHURN_RATE,
      virality_factor: GAME_CONSTANTS.DEFAULT_VIRALITY_FACTOR,
      revenue_per_user: GAME_CONSTANTS.DEFAULT_REVENUE_PER_USER
    });
  
  if (error) {
    throw new Error(`Failed to initialize company stats: ${error.message}`);
  }
}

/**
 * Get company stats
 */
export async function getCompanyStats(companyId) {
  const { data, error } = await supabase
    .from('company_stats')
    .select('*')
    .eq('company_id', companyId)
    .single();
  
  if (error && error.code !== 'PGRST116') {
    throw new Error(`Failed to fetch company stats: ${error.message}`);
  }
  
  return data;
}

/**
 * Update company stats
 */
export async function updateCompanyStats(companyId, updates) {
  const { data, error } = await supabase
    .from('company_stats')
    .update(updates)
    .eq('company_id', companyId)
    .select()
    .single();
  
  if (error) {
    throw new Error(`Failed to update company stats: ${error.message}`);
  }
  
  return data;
}

/**
 * Update company
 */
export async function updateCompany(companyId, updates) {
  const { data, error } = await supabase
    .from('companies')
    .update(updates)
    .eq('id', companyId)
    .select()
    .single();
  
  if (error) {
    throw new Error(`Failed to update company: ${error.message}`);
  }
  
  return data;
}

/**
 * Get all companies (for cron jobs)
 */
export async function getAllCompanies() {
  const { data, error } = await supabase
    .from('companies')
    .select('*');
  
  if (error) {
    throw new Error(`Failed to fetch companies: ${error.message}`);
  }
  
  return data || [];
}

/**
 * Get company with stats
 */
export async function getCompanyWithStats(companyId) {
  const { data: company, error: companyError } = await supabase
    .from('companies')
    .select('*')
    .eq('id', companyId)
    .single();
  
  if (companyError) {
    throw new Error(`Failed to fetch company: ${companyError.message}`);
  }
  
  const stats = await getCompanyStats(companyId);
  
  return {
    ...company,
    stats
  };
}

export const companyService = {
  getUserByDiscordId,
  createUser,
  getCompanyByDiscordId,
  createCompany,
  getCompanyStats,
  updateCompanyStats,
  updateCompany,
  getAllCompanies,
  getCompanyWithStats
};

