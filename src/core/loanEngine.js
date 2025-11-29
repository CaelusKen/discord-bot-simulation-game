import { supabase } from '../utils/supabase.js';
import { companyService } from '../services/companyService.js';
import { GAME_CONSTANTS } from '../config/constants.js';

/**
 * Loan Engine - Handles loan operations, repayments, and bankruptcy
 */

/**
 * Check and process loan repayments
 */
export async function checkLoanRepayments(companyId) {
  const now = new Date();
  
  // Get all unpaid loans
  const { data: loans, error } = await supabase
    .from('loans')
    .select('*')
    .eq('company_id', companyId)
    .eq('repaid', false)
    .lte('due_date', now.toISOString());
  
  if (error) {
    throw new Error(`Failed to fetch loans: ${error.message}`);
  }
  
  if (!loans || loans.length === 0) return;
  
  const company = await companyService.getCompanyWithStats(companyId);
  if (!company) return;
  
  for (const loan of loans) {
    const daysOverdue = Math.floor((now - new Date(loan.due_date)) / (1000 * 60 * 60 * 24));
    
    if (daysOverdue > 0) {
      await handleOverdueLoan(company, loan, daysOverdue);
    }
  }
}

/**
 * Handle overdue loan
 */
async function handleOverdueLoan(company, loan, daysOverdue) {
  // Calculate penalty
  const penaltyMultiplier = GAME_CONSTANTS.LOAN_PENALTY_MULTIPLIER;
  const totalOwed = Math.floor(loan.amount * (1 + loan.interest_rate) * penaltyMultiplier);
  
  // Try to deduct from cash
  if (company.cash >= totalOwed) {
    // Can pay
    await companyService.updateCompany(company.id, {
      cash: company.cash - totalOwed
    });
    
    await supabase
      .from('loans')
      .update({ repaid: true })
      .eq('id', loan.id);
    
    // Log event
    await supabase
      .from('game_events')
      .insert({
        company_id: company.id,
        type: 'loan_repaid_late',
        payload: {
          loan_id: loan.id,
          amount: totalOwed,
          days_overdue: daysOverdue
        }
      });
  } else {
    // Cannot pay - apply penalties
    const creditPenalty = 0.1 * daysOverdue;
    const newCreditScore = Math.max(0, (company.credit_score || 1.0) - creditPenalty);
    
    await companyService.updateCompany(company.id, {
      credit_score: newCreditScore,
      cash: company.cash - Math.min(company.cash, totalOwed) // Deduct what we can
    });
    
    // Check for bankruptcy
    if (daysOverdue >= GAME_CONSTANTS.BANKRUPTCY_LOAN_OVERDUE_DAYS) {
      await handleBankruptcy(company, loan);
    } else {
      // Log overdue event
      await supabase
        .from('game_events')
        .insert({
          company_id: company.id,
          type: 'loan_overdue',
          payload: {
            loan_id: loan.id,
            days_overdue: daysOverdue,
            credit_penalty: creditPenalty
          }
        });
    }
  }
}

/**
 * Handle bankruptcy
 */
async function handleBankruptcy(company, loan) {
  console.log(`[LoanEngine] Company ${company.name} (${company.id}) bankrupt due to loan ${loan.id}`);
  
  await supabase
    .from('game_events')
    .insert({
      company_id: company.id,
      type: 'bankruptcy',
      payload: {
        reason: 'loan_overdue',
        loan_id: loan.id,
        message: 'Your company has gone bankrupt due to unpaid loans.'
      }
    });
  
  // Mark loan as defaulted
  await supabase
    .from('loans')
    .update({ repaid: true }) // Mark as "repaid" (defaulted)
    .eq('id', loan.id);
}

/**
 * Create a new loan
 */
export async function createLoan(companyId, amount, interestRate, termDays) {
  const dueDate = new Date();
  dueDate.setDate(dueDate.getDate() + termDays);
  
  const { data, error } = await supabase
    .from('loans')
    .insert({
      company_id: companyId,
      amount: amount,
      interest_rate: interestRate,
      due_date: dueDate.toISOString(),
      repaid: false
    })
    .select()
    .single();
  
  if (error) {
    throw new Error(`Failed to create loan: ${error.message}`);
  }
  
  return data;
}

/**
 * Repay a loan
 */
export async function repayLoan(companyId, loanId) {
  const { data: loan, error: loanError } = await supabase
    .from('loans')
    .select('*')
    .eq('id', loanId)
    .eq('company_id', companyId)
    .single();
  
  if (loanError) {
    throw new Error(`Failed to fetch loan: ${loanError.message}`);
  }
  
  if (loan.repaid) {
    throw new Error('Loan has already been repaid');
  }
  
  const company = await companyService.getCompanyWithStats(companyId);
  if (!company) {
    throw new Error('Company not found');
  }
  
  const totalOwed = Math.floor(loan.amount * (1 + loan.interest_rate));
  
  if (company.cash < totalOwed) {
    throw new Error(`Insufficient funds. Need ${totalOwed}, have ${company.cash}`);
  }
  
  // Deduct cash
  await companyService.updateCompany(companyId, {
    cash: company.cash - totalOwed
  });
  
  // Mark loan as repaid
  await supabase
    .from('loans')
    .update({ repaid: true })
    .eq('id', loanId);
  
  // Log event
  await supabase
    .from('game_events')
    .insert({
      company_id: companyId,
      type: 'loan_repaid',
      payload: {
        loan_id: loanId,
        amount: totalOwed
      }
    });
  
  return { success: true, amount: totalOwed };
}

/**
 * Get company loans
 */
export async function getCompanyLoans(companyId, includeRepaid = false) {
  let query = supabase
    .from('loans')
    .select('*')
    .eq('company_id', companyId)
    .order('created_at', { ascending: false });
  
  if (!includeRepaid) {
    query = query.eq('repaid', false);
  }
  
  const { data, error } = await query;
  
  if (error) {
    throw new Error(`Failed to fetch loans: ${error.message}`);
  }
  
  return data || [];
}

export const loanEngine = {
  checkLoanRepayments,
  createLoan,
  repayLoan,
  getCompanyLoans
};

