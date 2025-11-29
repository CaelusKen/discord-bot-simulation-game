/**
 * Category Mapper - Maps database category names to action modifier keys
 */

/**
 * Maps category name from database to action modifier key used in actions.json
 * @param {string} categoryName - Category name from database
 * @returns {string} Action modifier key (e.g., 'tech', 'fnb', 'crypto')
 */
export function getCategoryModifierKey(categoryName) {
  if (!categoryName) return null;

  const mapping = {
    'Software / Tech Startup': 'tech',
    'E-commerce': 'ecommerce',
    'Food & Beverage': 'fnb',
    'Creative Agency': 'agency',
    'Manufacturing / Hardware': 'hardware',
    'Online Education / EdTech': 'education',
    'Health & Fitness': 'health',
    'Entertainment / Media': 'entertainment',
    'Real Estate': 'real_estate',
    'Logistics & Delivery': 'logistics',
    'Agriculture / Farming': 'agriculture',
    'Fashion / Apparel': 'fashion',
    'Mobile Gaming / App Studio': 'mobile_gaming',
    'Green / Renewable Energy': 'green_energy',
    'Crypto / Fintech': 'crypto',
    'Art & Crafts Business': 'art_crafts',
    'Childcare / Parenting Startup': 'childcare',
    'Wellness & Spa': 'wellness',
    'Automotive Customization / Repair': 'automotive',
    'Personal Brand / Influencer': 'influencer'
  };

  return mapping[categoryName] || null;
}

/**
 * Checks if an action is unique to a specific category
 * @param {string} actionKey - Action key (e.g., 'unique_fnb_action')
 * @returns {string|null} Category modifier key if unique, null otherwise
 */
export function getUniqueActionCategory(actionKey) {
  const uniqueActions = {
    'unique_fnb_action': 'fnb',
    'unique_real_estate_action': 'real_estate',
    'unique_crypto_action': 'crypto',
    'unique_education_action': 'education'
  };

  return uniqueActions[actionKey] || null;
}

