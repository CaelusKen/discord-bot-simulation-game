/**
 * Game Constants and Configuration
 */

export const GAME_CONSTANTS = {
  // Starting values
  STARTING_CASH: 5000,
  STARTING_LOAN_CREDITS: 3,
  STARTING_CREDIT_SCORE: 1.0,
  
  // Daily tick settings
  DAILY_TICK_HOUR: 0, // Midnight UTC
  DAILY_TICK_MINUTE: 0,
  
  // Action cooldowns
  ACTION_COOLDOWN_HOURS: 24,
  
  // Loan settings
  LOAN_BASE_INTEREST_RATE: 0.15, // 15%
  LOAN_DEFAULT_TERM_DAYS: 30,
  LOAN_PENALTY_MULTIPLIER: 1.5,
  LOAN_BANKRUPTCY_THRESHOLD: -10000, // Cash threshold for bankruptcy
  
  // Investor settings
  INVESTOR_CHECK_INTERVAL_DAYS: 20,
  INVESTOR_CHECK_VARIANCE_DAYS: 20, // Random variance: 20-40 days
  INVESTOR_OFFER_EXPIRY_DAYS: 7,
  INVESTOR_MIN_VALUATION_MULTIPLIER: 5,
  INVESTOR_MAX_VALUATION_MULTIPLIER: 20,
  
  // Competitor settings
  COMPETITOR_MIN_COUNT: 1,
  COMPETITOR_MAX_COUNT: 3,
  COMPETITOR_AGGRESSIVENESS_RANGE: [0.3, 0.8],
  
  // Employee settings
  EMPLOYEE_BASE_SALARY: {
    developer: 2000,
    marketer: 1500,
    designer: 1800,
    finance: 2200,
    ai_researcher: 3000
  },
  EMPLOYEE_LEVEL_UP_COST: 5000,
  EMPLOYEE_MAX_LEVEL: 10,
  
  // Department settings
  DEPARTMENT_UPGRADE_COST_BASE: 5000,
  DEPARTMENT_UPGRADE_COST_MULTIPLIER: 1.5,
  DEPARTMENT_MAX_LEVEL: 10,
  
  // Metrics
  DEFAULT_RETENTION_RATE: 0.1,
  DEFAULT_CHURN_RATE: 0.05,
  DEFAULT_VIRALITY_FACTOR: 0.02,
  DEFAULT_REVENUE_PER_USER: 0.02,
  
  // Growth curve settings
  GROWTH_CURVE_VARIANCE: 0.2,
  
  // Event settings
  EVENT_BASE_CHANCE: 0.1, // 10% base chance per day
  EVENT_SEASONAL_MODIFIER: 0.2, // 20% seasonal variance
  
  // Story arc settings
  STORY_ARC_CHECK_INTERVAL_DAYS: 5,
  
  // Bankruptcy
  BANKRUPTCY_CASH_THRESHOLD: -10000,
  BANKRUPTCY_LOAN_OVERDUE_DAYS: 7
};

export const CATEGORY_NAMES = [
  'Software / Tech Startup',
  'E-commerce',
  'Food & Beverage',
  'Creative Agency',
  'Manufacturing / Hardware',
  'Online Education / EdTech',
  'Health & Fitness',
  'Entertainment / Media',
  'Real Estate',
  'Logistics & Delivery',
  'Agriculture / Farming',
  'Fashion / Apparel',
  'Mobile Gaming / App Studio',
  'Green / Renewable Energy',
  'Crypto / Fintech',
  'Art & Crafts Business',
  'Childcare / Parenting Startup',
  'Wellness & Spa',
  'Automotive Customization / Repair',
  'Personal Brand / Influencer'
];

export const EMPLOYEE_ROLES = [
  'developer',
  'marketer',
  'designer',
  'finance',
  'ai_researcher'
];

export const DEPARTMENT_TYPES = [
  'engineering',
  'marketing',
  'ai',
  'operations'
];

export const EVENT_TYPES = {
  GOOD: 'good',
  NEUTRAL: 'neutral',
  BAD: 'bad'
};

export const RISK_PROFILES = {
  LOW: 'low',
  MEDIUM: 'medium',
  HIGH: 'high'
};

