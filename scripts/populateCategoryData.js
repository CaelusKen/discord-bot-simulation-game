/**
 * Script to populate category events and growth curves
 * Run with: node scripts/populateCategoryData.js
 */

import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
import { allCategoryEvents } from './categoryEventsData.js';

dotenv.config();

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_KEY
);

// Growth curves (sample - generate for days 1-365)
function generateGrowthCurve(categoryName, baseUsers, baseRevenue) {
  const curves = [];
  
  // Generate curves for key milestone days
  const milestoneDays = [1, 7, 14, 30, 60, 90, 120, 180, 270, 365];
  
  for (const day of milestoneDays) {
    // Exponential growth model
    const growthFactor = Math.pow(1.05, day / 30); // ~5% growth per 30 days
    const users = Math.round(baseUsers * growthFactor);
    const revenue = Math.round(baseRevenue * growthFactor);
    
    curves.push({
      categoryName,
      day,
      expectedUsers: users,
      expectedRevenue: revenue,
      variance: 0.2,
    });
  }
  
  return curves;
}

async function populateData() {
  console.log('Starting category data population...');
  
  // Get all categories
  const { data: categories, error: catError } = await supabase
    .from('startup_categories')
    .select('id, name, base_users, base_revenue');
  
  if (catError || !categories) {
    console.error('Error fetching categories:', catError);
    process.exit(1);
  }
  
  console.log(`Found ${categories.length} categories`);
  
  // Populate events
  console.log('Populating category events...');
  for (const event of allCategoryEvents) {
    const category = categories.find(c => c.name === event.categoryName);
    if (!category) {
      console.warn(`Category not found: ${event.categoryName}`);
      continue;
    }
    
    const { error } = await supabase
      .from('category_events')
      .insert({
        category_id: category.id,
        type: event.type,
        rarity: event.rarity,
        cash_change: event.cashChange,
        credit_score_change: event.creditScoreChange,
        description: event.description,
      });
    
    if (error) {
      console.error(`Error inserting event for ${event.categoryName}:`, error);
    }
  }
  
  console.log(`Inserted ${allCategoryEvents.length} events`);
  
  // Populate growth curves
  console.log('Populating growth curves...');
  for (const category of categories) {
    const curves = generateGrowthCurve(
      category.name,
      category.base_users || 10,
      category.base_revenue || 100
    );
    
    for (const curve of curves) {
      const { error } = await supabase
        .from('category_growth_curves')
        .upsert({
          category_id: category.id,
          day: curve.day,
          expected_users: curve.expectedUsers,
          expected_revenue: curve.expectedRevenue,
          variance: curve.variance,
        }, {
          onConflict: 'category_id,day',
        });
      
      if (error) {
        console.error(`Error inserting growth curve for ${category.name}, day ${curve.day}:`, error);
      }
    }
  }
  
  console.log('Growth curves populated');
  console.log('✅ Category data population complete!');
}

populateData().catch(console.error);

