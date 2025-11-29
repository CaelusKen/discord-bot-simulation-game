import { SlashCommandBuilder } from 'discord.js';
import { loanEngine } from '../core/loanEngine.js';
import { companyEngine } from '../core/companyEngine.js';
import { companyService } from '../services/companyService.js';
import { categoryService } from '../services/categoryService.js';
import { createErrorEmbed } from '../utils/helpers.js';
import { createLoanApprovedEmbed, createLoanListEmbed, createLoanRepaidEmbed, createLoanButtons, EMOJIS, COLORS } from '../utils/discordUI.js';
import { GAME_CONSTANTS } from '../config/constants.js';

export const data = new SlashCommandBuilder()
  .setName('loan')
  .setDescription('Manage your loans')
  .addSubcommand(subcommand =>
    subcommand
      .setName('request')
      .setDescription('Request a new loan')
  )
  .addSubcommand(subcommand =>
    subcommand
      .setName('list')
      .setDescription('List all your active loans')
  )
  .addSubcommand(subcommand =>
    subcommand
      .setName('repay')
      .setDescription('Repay a loan early')
      .addStringOption(option =>
        option.setName('loan_id')
          .setDescription('The loan ID to repay')
          .setRequired(true)
      )
  );

export async function execute(interaction) {
  const subcommand = interaction.options.getSubcommand();

  if (subcommand === 'request') {
    await interaction.deferReply();

    try {
      const company = await companyService.getCompanyByDiscordId(interaction.user.id);
      
      if (!company) {
        const embed = createErrorEmbed('You don\'t have a startup yet. Use `/start` to create one!');
        return await interaction.editReply({ embeds: [embed] });
      }

      // Check loan credits
      if (company.loan_credit <= 0) {
        throw new Error('You have no loan credits remaining. Repay existing loans to gain credits.');
      }

      // Get category for loan calculation
      let category = null;
      if (company.category_id) {
        category = await categoryService.getCategoryById(company.category_id);
      }

      // Calculate loan amount and interest
      const amount = await companyEngine.calculateLoanAmount(company, category);
      const interestRate = await companyEngine.calculateLoanInterestRate(company, category);
      const termDays = GAME_CONSTANTS.LOAN_DEFAULT_TERM_DAYS;

      // Create loan
      const loan = await loanEngine.createLoan(company.id, amount, interestRate, termDays);

      // Add loan amount to cash
      await companyService.updateCompany(company.id, {
        cash: company.cash + amount,
        loan_credit: company.loan_credit - 1
      });

      const embed = createLoanApprovedEmbed(loan, amount, interestRate, company);
      const buttons = createLoanButtons();

      await interaction.editReply({ 
        embeds: [embed],
        components: [buttons]
      });
    } catch (error) {
      console.error('Error in loan request command:', error);
      const embed = createErrorEmbed(error.message);
      await interaction.editReply({ embeds: [embed] });
    }
  } else if (subcommand === 'list') {
    await interaction.deferReply();

    try {
      const company = await companyService.getCompanyByDiscordId(interaction.user.id);

      if (!company) {
        const embed = createErrorEmbed('You don\'t have a startup yet. Use `/start` to create one!');
        return await interaction.editReply({ embeds: [embed] });
      }

      const loans = await loanEngine.getCompanyLoans(company.id, false);

      const embed = createLoanListEmbed(loans, company);
      const buttons = createLoanButtons();

      await interaction.editReply({ 
        embeds: [embed],
        components: [buttons]
      });
    } catch (error) {
      console.error('Error in loan list command:', error);
      const embed = createErrorEmbed(`Failed to list loans: ${error.message}`);
      await interaction.editReply({ embeds: [embed] });
    }
  } else if (subcommand === 'repay') {
    await interaction.deferReply();

    try {
      const loanId = interaction.options.getString('loan_id');
      const company = await companyService.getCompanyByDiscordId(interaction.user.id);
      
      if (!company) {
        throw new Error('You don\'t have a startup yet. Use `/start` to create one!');
      }

      const result = await loanEngine.repayLoan(company.id, loanId);

      // Improve credit score and restore loan credit
      const newCreditScore = Math.min(2.0, company.credit_score + 0.05);
      const newLoanCredit = company.loan_credit + 1;

      await companyService.updateCompany(company.id, {
        credit_score: newCreditScore,
        loan_credit: newLoanCredit
      });

      const embed = createLoanRepaidEmbed(result.amount, newLoanCredit, newCreditScore);
      const buttons = createLoanButtons();

      await interaction.editReply({ 
        embeds: [embed],
        components: [buttons]
      });
    } catch (error) {
      console.error('Error in loan repay command:', error);
      const embed = createErrorEmbed(error.message);
      await interaction.editReply({ embeds: [embed] });
    }
  }
}
