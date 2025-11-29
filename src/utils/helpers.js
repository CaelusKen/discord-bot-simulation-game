/**
 * Helper utility functions
 */

import { EmbedBuilder } from 'discord.js';

/**
 * Parse random value string (e.g., "random:50-200") or return number
 * @param {string|number} value - Value to parse
 * @returns {number} Parsed number
 */
export function parseRandomValue(value) {
  if (typeof value === 'string' && value.startsWith('random:')) {
    const range = value.replace('random:', '').split('-');
    const min = parseInt(range[0], 10);
    const max = parseInt(range[1], 10);
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }
  return typeof value === 'number' ? value : parseInt(value, 10) || 0;
}

/**
 * Format duration in milliseconds to human-readable string
 * @param {number} ms - Duration in milliseconds
 * @returns {string} Formatted duration string
 */
export function formatDuration(ms) {
  const seconds = Math.floor(ms / 1000);
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);

  if (days > 0) {
    return `${days} day${days !== 1 ? 's' : ''} ${hours % 24} hour${(hours % 24) !== 1 ? 's' : ''}`;
  }
  if (hours > 0) {
    return `${hours} hour${hours !== 1 ? 's' : ''} ${minutes % 60} minute${(minutes % 60) !== 1 ? 's' : ''}`;
  }
  if (minutes > 0) {
    return `${minutes} minute${minutes !== 1 ? 's' : ''} ${seconds % 60} second${(seconds % 60) !== 1 ? 's' : ''}`;
  }
  return `${seconds} second${seconds !== 1 ? 's' : ''}`;
}

/**
 * Format number as currency
 * @param {number} amount - Amount to format
 * @returns {string} Formatted currency string
 */
export function formatCurrency(amount) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  }).format(amount);
}

/**
 * Create an error embed
 * @param {string} title - Error title
 * @param {string} description - Error description
 * @returns {EmbedBuilder} Discord embed
 */
export function createErrorEmbed(title = '❌ Error', description = 'An error occurred.') {
  return new EmbedBuilder()
    .setColor(0xFF0000)
    .setTitle(title)
    .setDescription(description)
    .setTimestamp();
}

/**
 * Create a success embed
 * @param {string} title - Success title
 * @param {string} description - Success description
 * @returns {EmbedBuilder} Discord embed
 */
export function createSuccessEmbed(title = '✅ Success', description = 'Operation completed successfully.') {
  return new EmbedBuilder()
    .setColor(0x00FF00)
    .setTitle(title)
    .setDescription(description)
    .setTimestamp();
}

