/**
 * Discord UI Utility Module
 * Provides rich embeds, buttons, colors, and formatting for all Discord messages
 */

import { EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } from 'discord.js';
import { formatCurrency } from './helpers.js';

// ============================================================================
// EMOJIS
// ============================================================================

export const EMOJIS = {
  // Stats
  CASH: '💰',
  USERS: '👥',
  QUALITY: '⭐',
  HYPE: '🔥',
  BURN_RATE: '💸',
  REVENUE: '💵',
  NET: '📈',
  LOAN: '💳',
  CREDIT: '📊',
  DAY: '📅',
  
  // Actions
  ACTION: '⚡',
  DEVELOP: '🔧',
  MARKETING: '📢',
  HIRE: '👔',
  UPGRADE: '⬆️',
  PARTNERSHIP: '🤝',
  RESEARCH: '🔬',
  LAUNCH: '🚀',
  SUPPORT: '🎧',
  BUG: '🐛',
  MAINTAIN: '🔨',
  REFACTOR: '♻️',
  
  // Status
  SUCCESS: '✅',
  FAILURE: '❌',
  WARNING: '⚠️',
  INFO: 'ℹ️',
  SCHEDULED: '⏰',
  COMPLETED: '✨',
  
  // Categories
  TECH: '💻',
  ECOMMERCE: '🛒',
  FNB: '🍔',
  AGENCY: '🎨',
  MANUFACTURING: '🏭',
  EDUCATION: '📚',
  HEALTH: '💪',
  ENTERTAINMENT: '🎬',
  REAL_ESTATE: '🏠',
  LOGISTICS: '🚚',
  AGRICULTURE: '🌾',
  FASHION: '👗',
  GAMING: '🎮',
  GREEN: '🌱',
  CRYPTO: '₿',
  ART: '🎨',
  CHILDCARE: '👶',
  WELLNESS: '🧘',
  AUTOMOTIVE: '🚗',
  INFLUENCER: '📸',
  
  // Misc
  CATEGORY: '📂',
  METRICS: '📊',
  LOANS: '📋',
  EVENTS: '📰',
  GOAL: '🎯',
  TIME: '⏱️',
  RISK: '🎲',
  COOLDOWN: '⏳'
};

// ============================================================================
// CATEGORY COLORS
// ============================================================================

export const CATEGORY_COLORS = {
  'Software / Tech Startup': 0x5865F2,      // Blurple
  'E-commerce': 0xFF6B6B,                    // Red
  'Food & Beverage': 0xFFA500,              // Orange
  'Creative Agency': 0x9B59B6,               // Purple
  'Manufacturing / Hardware': 0x34495E,     // Dark Gray
  'Online Education / EdTech': 0x3498DB,   // Blue
  'Health & Fitness': 0xE74C3C,             // Red
  'Entertainment / Media': 0xE91E63,        // Pink
  'Real Estate': 0x2ECC71,                  // Green
  'Logistics & Delivery': 0xF39C12,          // Orange
  'Agriculture / Farming': 0x27AE60,        // Green
  'Fashion / Apparel': 0xE84393,            // Pink
  'Mobile Gaming / App Studio': 0x9B59B6,   // Purple
  'Green / Renewable Energy': 0x2ECC71,    // Green
  'Crypto / Fintech': 0xF1C40F,             // Yellow
  'Art & Crafts Business': 0xE67E22,        // Orange
  'Childcare / Parenting Startup': 0x3498DB, // Blue
  'Wellness & Spa': 0x1ABC9C,               // Teal
  'Automotive Customization / Repair': 0x95A5A6, // Gray
  'Personal Brand / Influencer': 0xE91E63   // Pink
};

// Default colors
export const COLORS = {
  SUCCESS: 0x57F287,    // Green
  ERROR: 0xED4245,      // Red
  WARNING: 0xFEE75C,    // Yellow
  INFO: 0x5865F2,       // Blurple
  SCHEDULED: 0x5865F2,  // Blurple
  FAILURE: 0xFFA500     // Orange
};

// ============================================================================
// CATEGORY EMOJI MAPPING
// ============================================================================

export function getCategoryEmoji(categoryName) {
  const mapping = {
    'Software / Tech Startup': EMOJIS.TECH,
    'E-commerce': EMOJIS.ECOMMERCE,
    'Food & Beverage': EMOJIS.FNB,
    'Creative Agency': EMOJIS.AGENCY,
    'Manufacturing / Hardware': EMOJIS.MANUFACTURING,
    'Online Education / EdTech': EMOJIS.EDUCATION,
    'Health & Fitness': EMOJIS.HEALTH,
    'Entertainment / Media': EMOJIS.ENTERTAINMENT,
    'Real Estate': EMOJIS.REAL_ESTATE,
    'Logistics & Delivery': EMOJIS.LOGISTICS,
    'Agriculture / Farming': EMOJIS.AGRICULTURE,
    'Fashion / Apparel': EMOJIS.FASHION,
    'Mobile Gaming / App Studio': EMOJIS.GAMING,
    'Green / Renewable Energy': EMOJIS.GREEN,
    'Crypto / Fintech': EMOJIS.CRYPTO,
    'Art & Crafts Business': EMOJIS.ART,
    'Childcare / Parenting Startup': EMOJIS.CHILDCARE,
    'Wellness & Spa': EMOJIS.WELLNESS,
    'Automotive Customization / Repair': EMOJIS.AUTOMOTIVE,
    'Personal Brand / Influencer': EMOJIS.INFLUENCER
  };
  return mapping[categoryName] || EMOJIS.CATEGORY;
}

// ============================================================================
// PROGRESS BARS
// ============================================================================

/**
 * Create a text-based progress bar
 * @param {number} current - Current value
 * @param {number} max - Maximum value
 * @param {number} length - Bar length (default 10)
 * @returns {string} Progress bar string
 */
export function createProgressBar(current, max, length = 10) {
  const percentage = Math.min(100, Math.max(0, (current / max) * 100));
  const filled = Math.round((percentage / 100) * length);
  const empty = length - filled;
  
  const filledBar = '█'.repeat(filled);
  const emptyBar = '░'.repeat(empty);
  
  return `\`${filledBar}${emptyBar}\` ${percentage.toFixed(0)}%`;
}

/**
 * Create a stat progress bar with emoji
 * @param {string} emoji - Emoji for the stat
 * @param {number} current - Current value
 * @param {number} max - Maximum value (optional, auto-calculates if not provided)
 * @returns {string} Formatted progress bar
 */
export function createStatBar(emoji, current, max = null) {
  // Auto-calculate max based on current value for visual purposes
  if (!max) {
    max = Math.max(100, Math.ceil(current * 1.5));
  }
  return `${emoji} ${createProgressBar(current, max, 8)}`;
}

// ============================================================================
// BUTTON COMPONENTS
// ============================================================================

/**
 * Create action buttons row
 */
export function createActionButtons() {
  return new ActionRowBuilder()
    .addComponents(
      new ButtonBuilder()
        .setCustomId('action_use')
        .setLabel('Take Action')
        .setStyle(ButtonStyle.Primary)
        .setEmoji(EMOJIS.ACTION),
      new ButtonBuilder()
        .setCustomId('view_status')
        .setLabel('View Status')
        .setStyle(ButtonStyle.Secondary)
        .setEmoji(EMOJIS.METRICS),
      new ButtonBuilder()
        .setCustomId('view_loans')
        .setLabel('Loans')
        .setStyle(ButtonStyle.Secondary)
        .setEmoji(EMOJIS.LOAN)
    );
}

/**
 * Create loan management buttons
 */
export function createLoanButtons() {
  return new ActionRowBuilder()
    .addComponents(
      new ButtonBuilder()
        .setCustomId('loan_request')
        .setLabel('Request Loan')
        .setStyle(ButtonStyle.Success)
        .setEmoji(EMOJIS.LOAN),
      new ButtonBuilder()
        .setCustomId('loan_list')
        .setLabel('View Loans')
        .setStyle(ButtonStyle.Secondary)
        .setEmoji(EMOJIS.LOANS)
    );
}

// ============================================================================
// EMBED BUILDERS
// ============================================================================

/**
 * Get color for category
 */
export function getCategoryColor(categoryName) {
  return CATEGORY_COLORS[categoryName] || COLORS.INFO;
}

/**
 * Create company status embed
 */
export function createStatusEmbed(company, stats, category = null, loans = []) {
  const color = category ? getCategoryColor(category.name) : COLORS.INFO;
  const categoryEmoji = category ? getCategoryEmoji(category.name) : '';
  
  const netDaily = stats.revenue - stats.burn_rate;
  const isPositive = netDaily >= 0;
  
  const embed = new EmbedBuilder()
    .setColor(color)
    .setTitle(`${categoryEmoji} ${company.name} - Company Status`)
    .setDescription(
      `${EMOJIS.DAY} **Day ${stats.day}**\n` +
      (category ? `${EMOJIS.CATEGORY} **${category.name}**\n` : '') +
      `\n**Company Overview**`
    )
    .addFields(
      {
        name: `${EMOJIS.CASH} Cash`,
        value: `**${formatCurrency(company.cash)}**`,
        inline: true
      },
      {
        name: `${EMOJIS.USERS} Users`,
        value: `**${stats.users.toLocaleString()}**`,
        inline: true
      },
      {
        name: `${EMOJIS.QUALITY} Quality`,
        value: `**${stats.product_quality.toFixed(1)}**\n${createStatBar(EMOJIS.QUALITY, stats.product_quality, 10)}`,
        inline: true
      },
      {
        name: `${EMOJIS.HYPE} Hype`,
        value: `**${stats.hype.toFixed(1)}**\n${createStatBar(EMOJIS.HYPE, stats.hype, 10)}`,
        inline: true
      },
      {
        name: `${EMOJIS.REVENUE} Daily Revenue`,
        value: `**${formatCurrency(stats.revenue)}**`,
        inline: true
      },
      {
        name: `${EMOJIS.BURN_RATE} Daily Burn`,
        value: `**${formatCurrency(stats.burn_rate)}**`,
        inline: true
      },
      {
        name: `${EMOJIS.NET} Net Daily`,
        value: isPositive 
          ? `**+${formatCurrency(netDaily)}** ${EMOJIS.SUCCESS}`
          : `**${formatCurrency(netDaily)}** ${EMOJIS.WARNING}`,
        inline: true
      },
      {
        name: `${EMOJIS.CREDIT} Credit Score`,
        value: `**${company.credit_score.toFixed(2)}**\n${createProgressBar(company.credit_score, 2.0, 8)}`,
        inline: true
      },
      {
        name: `${EMOJIS.LOAN} Loan Credits`,
        value: `**${company.loan_credit}** available`,
        inline: true
      }
    )
    .setTimestamp();

  // Add metrics field
  embed.addFields({
    name: `${EMOJIS.METRICS} Advanced Metrics`,
    value: 
      `**Retention:** ${(stats.retention_rate * 100).toFixed(1)}%\n` +
      `**Churn:** ${(stats.churn_rate * 100).toFixed(1)}%\n` +
      `**Virality:** ${(stats.virality_factor * 100).toFixed(2)}%\n` +
      `**Revenue/User:** ${formatCurrency(stats.revenue_per_user)}`,
    inline: false
  });

  // Add loans if any
  if (loans.length > 0) {
    const loansText = loans.map(loan => {
      const dueDate = new Date(loan.due_date);
      const isOverdue = dueDate < new Date();
      const totalOwed = Math.floor(loan.amount * (1 + loan.interest_rate));
      return `${EMOJIS.LOAN} **$${totalOwed.toLocaleString()}** (Due: <t:${Math.floor(dueDate.getTime() / 1000)}:R>${isOverdue ? ' ⚠️ OVERDUE' : ''})`;
    }).join('\n');
    
    embed.addFields({
      name: `${EMOJIS.LOANS} Active Loans (${loans.length})`,
      value: loansText.length > 1024 ? loansText.substring(0, 1021) + '...' : loansText,
      inline: false
    });
  }

  return embed;
}

/**
 * Create action scheduled embed
 */
export function createActionScheduledEmbed(action, result, companyName) {
  const scheduledTime = new Date(result.scheduledExecution);
  const timeUntil = formatTimeUntil(scheduledTime);
  
  const embed = new EmbedBuilder()
    .setColor(COLORS.SCHEDULED)
    .setTitle(`${EMOJIS.SCHEDULED} Action Scheduled: ${action.name}`)
    .setDescription(
      `${action.description}\n\n` +
      `${EMOJIS.SCHEDULED} **Action Scheduled!** Effects will be applied in **${timeUntil}** (5 hours from now).\n` +
      `You will receive a DM when the action completes.\n\n` +
      (result.failed ? `${EMOJIS.WARNING} **Note:** This action partially failed. Effects will be reduced due to risk.\n\n` : '') +
      (result.categoryModifierKey ? `${EMOJIS.INFO} *Category bonus applied: ${result.categoryModifierKey.replace('_', ' ')}*\n\n` : '') +
      (result.actionsRemaining !== undefined ? `${EMOJIS.TIME} *Actions remaining today: ${result.actionsRemaining}/3*` : '')
    )
    .addFields(
      {
        name: `${EMOJIS.CASH} Cost`,
        value: `**${formatCurrency(result.cost)}**`,
        inline: true
      },
      {
        name: `${EMOJIS.RISK} Risk`,
        value: `**${(result.risk * 100).toFixed(0)}%**`,
        inline: true
      },
      {
        name: `${EMOJIS.TIME} Execution Time`,
        value: `<t:${Math.floor(scheduledTime.getTime() / 1000)}:R>`,
        inline: false
      }
    )
    .setFooter({ text: 'You will be notified when the action completes' })
    .setTimestamp();

  return embed;
}

/**
 * Create action completed embed (for DMs)
 */
export function createActionCompletedEmbed(pendingAction, actualEffects, companyName) {
  const color = pendingAction.failed ? COLORS.FAILURE : COLORS.SUCCESS;
  const titleEmoji = pendingAction.failed ? EMOJIS.WARNING : EMOJIS.COMPLETED;
  
  const effectsText = [];
  if (actualEffects.userGain !== undefined && actualEffects.userGain !== 0) {
    const sign = actualEffects.userGain >= 0 ? '+' : '';
    effectsText.push(`${EMOJIS.USERS} **Users:** ${sign}${actualEffects.userGain.toLocaleString()}`);
  }
  if (actualEffects.qualityBoost !== undefined && actualEffects.qualityBoost !== 0) {
    effectsText.push(`${EMOJIS.QUALITY} **Quality:** +${actualEffects.qualityBoost.toFixed(1)}`);
  }
  if (actualEffects.hypeBoost !== undefined && actualEffects.hypeBoost !== 0) {
    effectsText.push(`${EMOJIS.HYPE} **Hype:** +${actualEffects.hypeBoost.toFixed(1)}`);
  }
  if (actualEffects.burnRateIncrease !== undefined && actualEffects.burnRateIncrease > 0) {
    effectsText.push(`${EMOJIS.BURN_RATE} **Burn Rate:** +${actualEffects.burnRateIncrease}/day`);
  }
  if (actualEffects.bugFix) {
    effectsText.push(`${EMOJIS.BUG} **Bug Fixed:** Critical bug resolved!`);
  }

  const embed = new EmbedBuilder()
    .setColor(color)
    .setTitle(`${titleEmoji} Action Completed: ${pendingAction.action_name}`)
    .setDescription(`Your action for **${companyName}** has been executed!`)
    .addFields(
      {
        name: `${EMOJIS.SUCCESS} Effects Applied`,
        value: effectsText.length > 0 ? effectsText.join('\n') : 'No effects',
        inline: false
      }
    )
    .setTimestamp();

  if (pendingAction.failed) {
    embed.addFields({
      name: `${EMOJIS.WARNING} Note`,
      value: 'This action partially failed. Effects were reduced due to risk.',
      inline: false
    });
  }

  return embed;
}

/**
 * Create company creation embed
 */
export function createCompanyCreatedEmbed(company, stats, category = null) {
  const color = category ? getCategoryColor(category.name) : COLORS.SUCCESS;
  const categoryEmoji = category ? getCategoryEmoji(category.name) : '';
  
  const embed = new EmbedBuilder()
    .setColor(color)
    .setTitle(`${EMOJIS.SUCCESS} Welcome to Startup Simulation!`)
    .setDescription(
      `**${company.name}** has been founded!\n\n` +
      (category ? `${categoryEmoji} **Category:** ${category.name}\n` : '') +
      `\n**Starting Stats**`
    )
    .addFields(
      {
        name: `${EMOJIS.CASH} Starting Cash`,
        value: formatCurrency(company.cash),
        inline: true
      },
      {
        name: `${EMOJIS.USERS} Users`,
        value: stats.users.toLocaleString(),
        inline: true
      },
      {
        name: `${EMOJIS.QUALITY} Quality`,
        value: stats.product_quality.toString(),
        inline: true
      },
      {
        name: `${EMOJIS.HYPE} Hype`,
        value: stats.hype.toString(),
        inline: true
      },
      {
        name: `${EMOJIS.REVENUE} Revenue`,
        value: formatCurrency(stats.revenue),
        inline: true
      },
      {
        name: `${EMOJIS.BURN_RATE} Burn Rate`,
        value: formatCurrency(stats.burn_rate),
        inline: true
      },
      {
        name: `${EMOJIS.LOAN} Loan Credits`,
        value: company.loan_credit.toString(),
        inline: true
      },
      {
        name: `${EMOJIS.CREDIT} Credit Score`,
        value: company.credit_score.toFixed(2),
        inline: true
      }
    )
    .setFooter({ 
      text: 'Use /status to view your startup | Use /action use to perform actions' 
    })
    .setTimestamp();

  return embed;
}

/**
 * Create loan approved embed
 */
export function createLoanApprovedEmbed(loan, amount, interestRate, company) {
  const dueDate = new Date(loan.due_date);
  const totalOwed = Math.floor(amount * (1 + interestRate));

  const embed = new EmbedBuilder()
    .setColor(COLORS.SUCCESS)
    .setTitle(`${EMOJIS.SUCCESS} Loan Approved!`)
    .setDescription(`Your loan request has been approved.`)
    .addFields(
      {
        name: `${EMOJIS.CASH} Amount Received`,
        value: `**${formatCurrency(amount)}**`,
        inline: true
      },
      {
        name: `${EMOJIS.REVENUE} Total to Repay`,
        value: `**${formatCurrency(totalOwed)}**`,
        inline: true
      },
      {
        name: `${EMOJIS.CREDIT} Interest Rate`,
        value: `**${(interestRate * 100).toFixed(2)}%**`,
        inline: true
      },
      {
        name: `${EMOJIS.DAY} Due Date`,
        value: `<t:${Math.floor(dueDate.getTime() / 1000)}:R>`,
        inline: true
      },
      {
        name: `${EMOJIS.LOAN} Remaining Credits`,
        value: `**${company.loan_credit - 1}** available`,
        inline: true
      },
      {
        name: `${EMOJIS.CREDIT} Credit Score`,
        value: `**${company.credit_score.toFixed(2)}**\n${createProgressBar(company.credit_score, 2.0, 8)}`,
        inline: true
      }
    )
    .setFooter({ text: 'Repay loans on time to improve your credit score!' })
    .setTimestamp();

  return embed;
}

/**
 * Create loan list embed
 */
export function createLoanListEmbed(loans, company) {
  if (loans.length === 0) {
    return new EmbedBuilder()
      .setColor(COLORS.INFO)
      .setTitle(`${EMOJIS.LOANS} Active Loans`)
      .setDescription('You have no active loans.')
      .setTimestamp();
  }

  const loansList = loans.map((loan, index) => {
    const dueDate = new Date(loan.due_date);
    const isOverdue = dueDate < new Date();
    const daysUntilDue = Math.ceil((dueDate - new Date()) / (1000 * 60 * 60 * 24));
    const totalOwed = Math.floor(loan.amount * (1 + loan.interest_rate));
    const statusEmoji = isOverdue ? EMOJIS.WARNING : EMOJIS.INFO;
    
    return `${statusEmoji} **Loan #${index + 1}**\n` +
           `${EMOJIS.CASH} Amount: ${formatCurrency(loan.amount)}\n` +
           `${EMOJIS.REVENUE} Total Owed: **${formatCurrency(totalOwed)}**\n` +
           `${EMOJIS.CREDIT} Interest: ${(loan.interest_rate * 100).toFixed(2)}%\n` +
           `${EMOJIS.DAY} Due: <t:${Math.floor(dueDate.getTime() / 1000)}:R>${isOverdue ? ' ⚠️ OVERDUE' : ''}\n` +
           `\`${loan.id.substring(0, 8)}...\``;
  }).join('\n\n');

  const embed = new EmbedBuilder()
    .setColor(COLORS.INFO)
    .setTitle(`${EMOJIS.LOANS} Active Loans (${loans.length})`)
    .setDescription(loansList.length > 4000 ? loansList.substring(0, 3997) + '...' : loansList)
    .addFields({
      name: `${EMOJIS.LOAN} Loan Credits`,
      value: `**${company.loan_credit}** available`,
      inline: true
    })
    .setFooter({ text: 'Use /loan repay [loan_id] to repay a loan early' })
    .setTimestamp();

  return embed;
}

/**
 * Create loan repaid embed
 */
export function createLoanRepaidEmbed(amount, newLoanCredit, newCreditScore) {
  const embed = new EmbedBuilder()
    .setColor(COLORS.SUCCESS)
    .setTitle(`${EMOJIS.SUCCESS} Loan Repaid!`)
    .setDescription(`You successfully repaid your loan!`)
    .addFields(
      {
        name: `${EMOJIS.CASH} Amount Paid`,
        value: `**${formatCurrency(amount)}**`,
        inline: true
      },
      {
        name: `${EMOJIS.LOAN} New Loan Credits`,
        value: `**${newLoanCredit}** available`,
        inline: true
      },
      {
        name: `${EMOJIS.CREDIT} New Credit Score`,
        value: `**${newCreditScore.toFixed(2)}**\n${createProgressBar(newCreditScore, 2.0, 8)}`,
        inline: true
      }
    )
    .setFooter({ text: 'Repaying loans improves your credit score!' })
    .setTimestamp();

  return embed;
}

/**
 * Format time until a date
 */
function formatTimeUntil(targetDate) {
  const now = new Date();
  const diff = targetDate - now;
  const hours = Math.floor(diff / (1000 * 60 * 60));
  const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
  
  if (hours > 0) {
    return `${hours} hour${hours !== 1 ? 's' : ''} and ${minutes} minute${minutes !== 1 ? 's' : ''}`;
  }
  return `${minutes} minute${minutes !== 1 ? 's' : ''}`;
}

