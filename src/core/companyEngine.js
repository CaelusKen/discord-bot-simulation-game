/**
 * Company Engine - Core company logic and calculations
 * This file contains helper functions for company operations
 */

import { companyService } from '../services/companyService.js';
import { categoryService } from '../services/categoryService.js';

/**
 * Calculate loan amount based on category and credit score
 */
export async function calculateLoanAmount(company, category) {
  if (!category) {
    // Default base loan
    return 5000;
  }
  
  const baseLoan = category.base_cash * 2; // 2x starting cash
  const creditMultiplier = company.credit_score || 1.0;
  const dependencyMultiplier = category.loan_dependency || 0.5;
  
  return Math.floor(baseLoan * creditMultiplier * (1 + dependencyMultiplier));
}

/**
 * Calculate loan interest rate based on category and credit score
 */
export async function calculateLoanInterestRate(company, category) {
  const baseRate = 0.15; // 15%
  const creditPenalty = (1.0 - (company.credit_score || 1.0)) * 0.1; // Up to 10% penalty
  const riskMultiplier = category?.risk_profile === 'high' ? 1.2 : 
                         category?.risk_profile === 'medium' ? 1.1 : 1.0;
  
  return Math.min(0.5, baseRate + creditPenalty * riskMultiplier); // Cap at 50%
}

/**
 * Calculate investor valuation
 */
export async function calculateInvestorValuation(company, stats) {
  const revenueMultiple = 10; // 10x revenue
  const userMultiple = 50; // $50 per user
  const qualityBonus = (stats.product_quality || 1) * 1000;
  const hypeBonus = (stats.hype || 1) * 500;
  
  const revenueValue = (stats.revenue || 0) * revenueMultiple;
  const userValue = (stats.users || 0) * userMultiple;
  
  return revenueValue + userValue + qualityBonus + hypeBonus;
}

/**
 * Calculate investor equity offer
 */
export async function calculateInvestorEquity(valuation, offerAmount) {
  return (offerAmount / valuation) * 100; // Percentage
}

export const companyEngine = {
  calculateLoanAmount,
  calculateLoanInterestRate,
  calculateInvestorValuation,
  calculateInvestorEquity
};

