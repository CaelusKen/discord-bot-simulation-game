import { supabase } from '../utils/supabase.js';
import { companyEngine } from './companyEngine.js';
import { eventEngine } from './eventEngine.js';
import { loanEngine } from './loanEngine.js';
import { categoryService } from '../services/categoryService.js';
import { companyService } from '../services/companyService.js';
import { GAME_CONSTANTS } from '../config/constants.js';

/**
 * Daily tick system - advances day for all companies
 * Calculates revenue, burn, user growth, churn, virality
 * Applies category growth curves + volatility
 * Triggers events and story arcs
 * Checks loan repayment deadlines
 */
export async function processDailyTick() {
  console.log('[DayTick] Starting daily tick process...');
  
  try {
    // Get all active companies
    const { data: companies, error: companiesError } = await supabase
      .from('companies')
      .select('*');
    
    if (companiesError) {
      throw new Error(`Failed to fetch companies: ${companiesError.message}`);
    }
    
    if (!companies || companies.length === 0) {
      console.log('[DayTick] No companies to process');
      return;
    }
    
    console.log(`[DayTick] Processing ${companies.length} companies...`);
    
    for (const company of companies) {
      try {
        await processCompanyDailyTick(company);
      } catch (error) {
        console.error(`[DayTick] Error processing company ${company.id}:`, error);
        // Continue with other companies even if one fails
      }
    }
    
    console.log('[DayTick] Daily tick process completed');
  } catch (error) {
    console.error('[DayTick] Fatal error in daily tick:', error);
    throw error;
  }
}

/**
 * Process daily tick for a single company
 */
export async function processCompanyDailyTick(company, stats = null, category = null) {
  if (!stats) {
    stats = await companyService.getCompanyStats(company.id);
  }
  
  if (!stats) {
    console.log(`[DayTick] No stats found for company ${company.id}, skipping`);
    return;
  }
  
  if (!category && company.category_id) {
    category = await categoryService.getCategoryById(company.category_id);
  }
  
  const currentDay = stats.day || 0;
  const newDay = currentDay + 1;
  
  // Calculate base growth from category growth curve
  let expectedUsers = stats.users;
  let expectedRevenue = stats.revenue;
  
  if (category) {
    const growthCurve = await categoryService.getGrowthCurveForDay(
      company.category_id,
      newDay
    );
    
    if (growthCurve) {
      // Apply variance
      const variance = growthCurve.variance || GAME_CONSTANTS.GROWTH_CURVE_VARIANCE;
      const userVariance = 1 + (Math.random() * 2 - 1) * variance;
      const revenueVariance = 1 + (Math.random() * 2 - 1) * variance;
      
      expectedUsers = Math.floor(growthCurve.expected_users * userVariance);
      expectedRevenue = Math.floor(growthCurve.expected_revenue * revenueVariance);
    }
  }
  
  // Calculate user growth (virality, churn, retention)
  const viralityGain = Math.floor(stats.users * stats.virality_factor);
  const churnLoss = Math.floor(stats.users * stats.churn_rate);
  const retentionBonus = Math.floor(stats.users * stats.retention_rate * 0.1);
  
  const userChange = viralityGain - churnLoss + retentionBonus;
  const newUsers = Math.max(0, stats.users + userChange);
  
  // Apply category growth curve adjustment
  if (category && expectedUsers > newUsers) {
    const growthAdjustment = Math.floor((expectedUsers - newUsers) * 0.3);
    const adjustedUsers = newUsers + growthAdjustment;
    // Use adjusted users if it's reasonable
    if (adjustedUsers >= stats.users * 0.9) {
      stats.users = adjustedUsers;
    } else {
      stats.users = newUsers;
    }
  } else {
    stats.users = newUsers;
  }
  
  // Calculate revenue
  const baseRevenue = Math.floor(stats.users * stats.revenue_per_user);
  const categoryRevenueBoost = category?.perks?.revenue_boost || 1.0;
  const newRevenue = Math.floor(baseRevenue * categoryRevenueBoost);
  
  // Calculate burn rate (base + employees + departments)
  const baseBurn = category?.base_burn || 500;
  const employeeBurn = await calculateEmployeeBurn(company.id);
  const departmentBurn = await calculateDepartmentBurn(company.id);
  const newBurnRate = baseBurn + employeeBurn + departmentBurn;
  
  // Apply category burn reduction
  const burnReduction = category?.perks?.burn_reduction || 1.0;
  const adjustedBurnRate = Math.floor(newBurnRate * burnReduction);
  
  // Calculate net change
  const netChange = newRevenue - adjustedBurnRate;
  const newCash = company.cash + netChange;
  
  // Update company stats
  await companyService.updateCompanyStats(company.id, {
    day: newDay,
    users: stats.users,
    revenue: newRevenue,
    burn_rate: adjustedBurnRate,
    retention_rate: stats.retention_rate,
    churn_rate: stats.churn_rate,
    virality_factor: stats.virality_factor,
    revenue_per_user: stats.revenue_per_user
  });
  
  // Update company cash
  await companyService.updateCompany(company.id, {
    cash: newCash
  });
  
  // Save daily state
  await supabase
    .from('daily_state')
    .insert({
      company_id: company.id,
      day: newDay,
      net_change: netChange,
      cash: newCash
    });
  
  // Trigger events
  await eventEngine.triggerDailyEvents(company, stats, category);
  
  // Check loan repayment
  await loanEngine.checkLoanRepayments(company.id);
  
  // Check for bankruptcy
  if (newCash < GAME_CONSTANTS.BANKRUPTCY_CASH_THRESHOLD) {
    await handleBankruptcy(company);
  }
  
  console.log(`[DayTick] Processed company ${company.name} - Day ${newDay}, Cash: $${newCash}, Users: ${stats.users}`);
}

/**
 * Calculate total employee burn rate
 */
async function calculateEmployeeBurn(companyId) {
  const { data: employees } = await supabase
    .from('employees')
    .select('salary')
    .eq('company_id', companyId);
  
  if (!employees) return 0;
  
  return employees.reduce((total, emp) => total + (emp.salary || 0), 0);
}

/**
 * Calculate department burn rate
 */
async function calculateDepartmentBurn(companyId) {
  // Departments don't directly add burn, but upgrades cost money
  // This is handled in department upgrades
  return 0;
}

/**
 * Handle company bankruptcy
 */
async function handleBankruptcy(company) {
  console.log(`[DayTick] Company ${company.name} (${company.id}) is bankrupt!`);
  
  // Create bankruptcy event
  await supabase
    .from('game_events')
    .insert({
      company_id: company.id,
      type: 'bankruptcy',
      payload: {
        message: 'Your company has gone bankrupt due to insufficient funds.',
        cash: company.cash
      }
    });
  
  // Optionally: Reset company or mark as inactive
  // For now, we'll just log it
}

export const dayTick = {
  processDailyTick
};

