import cron from 'node-cron';
import { loanEngine } from '../core/loanEngine.js';
import { companyService } from '../services/companyService.js';

/**
 * Loan repayment job - checks for overdue loans every hour
 */
export function startLoanRepaymentJob() {
  // Run every hour
  cron.schedule('0 * * * *', async () => {
    console.log('[Cron] Running loan repayment job...');

    try {
      const companies = await companyService.getAllCompanies();

      for (const company of companies) {
        try {
          await loanEngine.checkLoanRepayments(company.id);
        } catch (error) {
          console.error(`[Cron] Error checking loans for company ${company.id}:`, error);
        }
      }

      console.log('[Cron] Loan repayment job completed');
    } catch (error) {
      console.error('[Cron] Error in loan repayment job:', error);
    }
  });

  console.log('[Cron] Loan repayment job started (runs every hour)');
}
