/**
 * Category events data for all 20 categories
 * Import this file in populateCategoryData.js
 */

export const allCategoryEvents = [
  // Software / Tech Startup (5 events)
  { categoryName: 'Software / Tech Startup', type: 'good', rarity: 0.15, cashChange: 500, creditScoreChange: 0.05, description: 'Major client signed a contract worth $500!' },
  { categoryName: 'Software / Tech Startup', type: 'good', rarity: 0.1, cashChange: 1000, creditScoreChange: 0.1, description: 'Received seed funding from angel investor!' },
  { categoryName: 'Software / Tech Startup', type: 'neutral', rarity: 0.3, cashChange: 0, creditScoreChange: 0, description: 'Regular day at the office, nothing special happened.' },
  { categoryName: 'Software / Tech Startup', type: 'bad', rarity: 0.2, cashChange: -300, creditScoreChange: -0.05, description: 'Server downtime cost you customers and money.' },
  { categoryName: 'Software / Tech Startup', type: 'bad', rarity: 0.15, cashChange: -500, creditScoreChange: -0.1, description: 'Key employee left, affecting productivity.' },
  
  // E-commerce (5 events)
  { categoryName: 'E-commerce', type: 'good', rarity: 0.12, cashChange: 800, creditScoreChange: 0.05, description: 'Viral product launch! Sales are booming!' },
  { categoryName: 'E-commerce', type: 'good', rarity: 0.1, cashChange: 1200, creditScoreChange: 0.1, description: 'Featured on major shopping platform!' },
  { categoryName: 'E-commerce', type: 'neutral', rarity: 0.35, cashChange: 0, creditScoreChange: 0, description: 'Steady sales today.' },
  { categoryName: 'E-commerce', type: 'bad', rarity: 0.25, cashChange: -400, creditScoreChange: -0.05, description: 'Shipping issues caused refunds.' },
  { categoryName: 'E-commerce', type: 'bad', rarity: 0.18, cashChange: -600, creditScoreChange: -0.1, description: 'Competitor launched similar product at lower price.' },
  
  // Food & Beverage (5 events)
  { categoryName: 'Food & Beverage', type: 'good', rarity: 0.15, cashChange: 400, creditScoreChange: 0.05, description: 'Great review on food blog increased customers!' },
  { categoryName: 'Food & Beverage', type: 'good', rarity: 0.1, cashChange: 700, creditScoreChange: 0.1, description: 'Featured in local magazine, huge boost!' },
  { categoryName: 'Food & Beverage', type: 'neutral', rarity: 0.3, cashChange: 0, creditScoreChange: 0, description: 'Normal business day.' },
  { categoryName: 'Food & Beverage', type: 'bad', rarity: 0.25, cashChange: -500, creditScoreChange: -0.05, description: 'Food spoilage due to equipment failure.' },
  { categoryName: 'Food & Beverage', type: 'bad', rarity: 0.2, cashChange: -700, creditScoreChange: -0.1, description: 'Health inspection found issues, temporary closure.' },
  
  // Creative Agency (5 events)
  { categoryName: 'Creative Agency', type: 'good', rarity: 0.12, cashChange: 600, creditScoreChange: 0.05, description: 'Won a major design award!' },
  { categoryName: 'Creative Agency', type: 'good', rarity: 0.1, cashChange: 900, creditScoreChange: 0.1, description: 'Landed a high-profile client project!' },
  { categoryName: 'Creative Agency', type: 'neutral', rarity: 0.35, cashChange: 0, creditScoreChange: 0, description: 'Working on projects as usual.' },
  { categoryName: 'Creative Agency', type: 'bad', rarity: 0.25, cashChange: -350, creditScoreChange: -0.05, description: 'Client rejected work, needs revisions.' },
  { categoryName: 'Creative Agency', type: 'bad', rarity: 0.18, cashChange: -550, creditScoreChange: -0.1, description: 'Missed deadline, lost client.' },
  
  // Manufacturing / Hardware (5 events)
  { categoryName: 'Manufacturing / Hardware', type: 'good', rarity: 0.1, cashChange: 800, creditScoreChange: 0.05, description: 'Efficient production run saved costs!' },
  { categoryName: 'Manufacturing / Hardware', type: 'good', rarity: 0.08, cashChange: 1500, creditScoreChange: 0.1, description: 'Bulk order from major retailer!' },
  { categoryName: 'Manufacturing / Hardware', type: 'neutral', rarity: 0.35, cashChange: 0, creditScoreChange: 0, description: 'Production running smoothly.' },
  { categoryName: 'Manufacturing / Hardware', type: 'bad', rarity: 0.3, cashChange: -600, creditScoreChange: -0.05, description: 'Equipment breakdown delayed production.' },
  { categoryName: 'Manufacturing / Hardware', type: 'bad', rarity: 0.17, cashChange: -1000, creditScoreChange: -0.1, description: 'Defective batch, quality recall.' },
  
  // Online Education / EdTech (5 events)
  { categoryName: 'Online Education / EdTech', type: 'good', rarity: 0.12, cashChange: 450, creditScoreChange: 0.05, description: 'Partnership with major school district!' },
  { categoryName: 'Online Education / EdTech', type: 'good', rarity: 0.1, cashChange: 750, creditScoreChange: 0.1, description: 'Back-to-school enrollment surge!' },
  { categoryName: 'Online Education / EdTech', type: 'neutral', rarity: 0.35, cashChange: 0, creditScoreChange: 0, description: 'Steady course enrollments.' },
  { categoryName: 'Online Education / EdTech', type: 'bad', rarity: 0.25, cashChange: -350, creditScoreChange: -0.05, description: 'Platform maintenance caused downtime.' },
  { categoryName: 'Online Education / EdTech', type: 'bad', rarity: 0.18, cashChange: -500, creditScoreChange: -0.1, description: 'Competitor offered free courses.' },
  
  // Health & Fitness (5 events)
  { categoryName: 'Health & Fitness', type: 'good', rarity: 0.12, cashChange: 600, creditScoreChange: 0.05, description: 'New Year resolution rush increased memberships!' },
  { categoryName: 'Health & Fitness', type: 'good', rarity: 0.1, cashChange: 850, creditScoreChange: 0.1, description: 'Featured in fitness magazine!' },
  { categoryName: 'Health & Fitness', type: 'neutral', rarity: 0.35, cashChange: 0, creditScoreChange: 0, description: 'Regular workout sessions today.' },
  { categoryName: 'Health & Fitness', type: 'bad', rarity: 0.25, cashChange: -400, creditScoreChange: -0.05, description: 'Equipment maintenance needed.' },
  { categoryName: 'Health & Fitness', type: 'bad', rarity: 0.18, cashChange: -600, creditScoreChange: -0.1, description: 'Trainer injured, classes cancelled.' },
  
  // Entertainment / Media (5 events)
  { categoryName: 'Entertainment / Media', type: 'good', rarity: 0.1, cashChange: 1000, creditScoreChange: 0.05, description: 'Content went viral on social media!' },
  { categoryName: 'Entertainment / Media', type: 'good', rarity: 0.08, cashChange: 2000, creditScoreChange: 0.15, description: 'Streaming platform license deal!' },
  { categoryName: 'Entertainment / Media', type: 'neutral', rarity: 0.35, cashChange: 0, creditScoreChange: 0, description: 'Regular content production.' },
  { categoryName: 'Entertainment / Media', type: 'bad', rarity: 0.3, cashChange: -500, creditScoreChange: -0.05, description: 'Copyright claim dispute.' },
  { categoryName: 'Entertainment / Media', type: 'bad', rarity: 0.17, cashChange: -800, creditScoreChange: -0.1, description: 'Negative press coverage.' },
  
  // Real Estate (5 events)
  { categoryName: 'Real Estate', type: 'good', rarity: 0.1, cashChange: 1500, creditScoreChange: 0.05, description: 'Closed a major property deal!' },
  { categoryName: 'Real Estate', type: 'good', rarity: 0.08, cashChange: 2500, creditScoreChange: 0.1, description: 'Exclusive listing in prime location!' },
  { categoryName: 'Real Estate', type: 'neutral', rarity: 0.35, cashChange: 0, creditScoreChange: 0, description: 'Property showings scheduled.' },
  { categoryName: 'Real Estate', type: 'bad', rarity: 0.3, cashChange: -600, creditScoreChange: -0.05, description: 'Deal fell through at closing.' },
  { categoryName: 'Real Estate', type: 'bad', rarity: 0.17, cashChange: -1000, creditScoreChange: -0.1, description: 'Market downturn affected sales.' },
  
  // Logistics & Delivery (5 events)
  { categoryName: 'Logistics & Delivery', type: 'good', rarity: 0.12, cashChange: 700, creditScoreChange: 0.05, description: 'Major shipping contract signed!' },
  { categoryName: 'Logistics & Delivery', type: 'good', rarity: 0.1, cashChange: 1100, creditScoreChange: 0.1, description: 'Peak season volume surge!' },
  { categoryName: 'Logistics & Delivery', type: 'neutral', rarity: 0.35, cashChange: 0, creditScoreChange: 0, description: 'Regular deliveries completed.' },
  { categoryName: 'Logistics & Delivery', type: 'bad', rarity: 0.25, cashChange: -500, creditScoreChange: -0.05, description: 'Delivery delays due to weather.' },
  { categoryName: 'Logistics & Delivery', type: 'bad', rarity: 0.18, cashChange: -700, creditScoreChange: -0.1, description: 'Vehicle breakdown affected operations.' },
  
  // Agriculture / Farming (5 events)
  { categoryName: 'Agriculture / Farming', type: 'good', rarity: 0.12, cashChange: 550, creditScoreChange: 0.05, description: 'Bumper crop harvest season!' },
  { categoryName: 'Agriculture / Farming', type: 'good', rarity: 0.1, cashChange: 900, creditScoreChange: 0.1, description: 'Organic certification premium prices!' },
  { categoryName: 'Agriculture / Farming', type: 'neutral', rarity: 0.35, cashChange: 0, creditScoreChange: 0, description: 'Normal farming operations.' },
  { categoryName: 'Agriculture / Farming', type: 'bad', rarity: 0.28, cashChange: -600, creditScoreChange: -0.05, description: 'Drought affected crop yield.' },
  { categoryName: 'Agriculture / Farming', type: 'bad', rarity: 0.15, cashChange: -800, creditScoreChange: -0.1, description: 'Pest infestation damaged crops.' },
  
  // Fashion / Apparel (5 events)
  { categoryName: 'Fashion / Apparel', type: 'good', rarity: 0.12, cashChange: 650, creditScoreChange: 0.05, description: 'Fashion week feature boosted sales!' },
  { categoryName: 'Fashion / Apparel', type: 'good', rarity: 0.1, cashChange: 950, creditScoreChange: 0.1, description: 'Celebrity endorsement deal!' },
  { categoryName: 'Fashion / Apparel', type: 'neutral', rarity: 0.35, cashChange: 0, creditScoreChange: 0, description: 'Regular retail sales.' },
  { categoryName: 'Fashion / Apparel', type: 'bad', rarity: 0.28, cashChange: -450, creditScoreChange: -0.05, description: 'Trend change, slow-moving inventory.' },
  { categoryName: 'Fashion / Apparel', type: 'bad', rarity: 0.15, cashChange: -650, creditScoreChange: -0.1, description: 'Quality issue, product recall.' },
  
  // Mobile Gaming / App Studio (5 events)
  { categoryName: 'Mobile Gaming / App Studio', type: 'good', rarity: 0.1, cashChange: 1200, creditScoreChange: 0.05, description: 'Game reached top charts!' },
  { categoryName: 'Mobile Gaming / App Studio', type: 'good', rarity: 0.08, cashChange: 2500, creditScoreChange: 0.15, description: 'Featured by app store!' },
  { categoryName: 'Mobile Gaming / App Studio', type: 'neutral', rarity: 0.35, cashChange: 0, creditScoreChange: 0, description: 'Regular gameplay metrics.' },
  { categoryName: 'Mobile Gaming / App Studio', type: 'bad', rarity: 0.3, cashChange: -600, creditScoreChange: -0.05, description: 'Bug update caused negative reviews.' },
  { categoryName: 'Mobile Gaming / App Studio', type: 'bad', rarity: 0.17, cashChange: -900, creditScoreChange: -0.1, description: 'Competitor launched similar game.' },
  
  // Green / Renewable Energy (5 events)
  { categoryName: 'Green / Renewable Energy', type: 'good', rarity: 0.1, cashChange: 800, creditScoreChange: 0.05, description: 'Government subsidy approved!' },
  { categoryName: 'Green / Renewable Energy', type: 'good', rarity: 0.08, cashChange: 1400, creditScoreChange: 0.1, description: 'Major utility contract signed!' },
  { categoryName: 'Green / Renewable Energy', type: 'neutral', rarity: 0.35, cashChange: 0, creditScoreChange: 0, description: 'Steady energy production.' },
  { categoryName: 'Green / Renewable Energy', type: 'bad', rarity: 0.3, cashChange: -500, creditScoreChange: -0.05, description: 'Equipment maintenance downtime.' },
  { categoryName: 'Green / Renewable Energy', type: 'bad', rarity: 0.17, cashChange: -700, creditScoreChange: -0.1, description: 'Regulatory delay on project.' },
  
  // Crypto / Fintech (5 events)
  { categoryName: 'Crypto / Fintech', type: 'good', rarity: 0.1, cashChange: 1500, creditScoreChange: 0.05, description: 'Cryptocurrency price surge!' },
  { categoryName: 'Crypto / Fintech', type: 'good', rarity: 0.08, cashChange: 3000, creditScoreChange: 0.15, description: 'Major exchange listing!' },
  { categoryName: 'Crypto / Fintech', type: 'neutral', rarity: 0.35, cashChange: 0, creditScoreChange: 0, description: 'Market conditions stable.' },
  { categoryName: 'Crypto / Fintech', type: 'bad', rarity: 0.3, cashChange: -800, creditScoreChange: -0.05, description: 'Market volatility caused losses.' },
  { categoryName: 'Crypto / Fintech', type: 'bad', rarity: 0.17, cashChange: -1200, creditScoreChange: -0.15, description: 'Regulatory crackdown concerns.' },
  
  // Art & Crafts Business (5 events)
  { categoryName: 'Art & Crafts Business', type: 'good', rarity: 0.12, cashChange: 500, creditScoreChange: 0.05, description: 'Holiday season sales boost!' },
  { categoryName: 'Art & Crafts Business', type: 'good', rarity: 0.1, cashChange: 750, creditScoreChange: 0.1, description: 'Featured on popular craft blog!' },
  { categoryName: 'Art & Crafts Business', type: 'neutral', rarity: 0.35, cashChange: 0, creditScoreChange: 0, description: 'Regular craft sales.' },
  { categoryName: 'Art & Crafts Business', type: 'bad', rarity: 0.28, cashChange: -350, creditScoreChange: -0.05, description: 'Material costs increased.' },
  { categoryName: 'Art & Crafts Business', type: 'bad', rarity: 0.15, cashChange: -500, creditScoreChange: -0.1, description: 'Supply chain delay on materials.' },
  
  // Childcare / Parenting Startup (5 events)
  { categoryName: 'Childcare / Parenting Startup', type: 'good', rarity: 0.12, cashChange: 700, creditScoreChange: 0.05, description: 'Parent testimonials increased enrollment!' },
  { categoryName: 'Childcare / Parenting Startup', type: 'good', rarity: 0.1, cashChange: 1000, creditScoreChange: 0.1, description: 'Partnership with school district!' },
  { categoryName: 'Childcare / Parenting Startup', type: 'neutral', rarity: 0.35, cashChange: 0, creditScoreChange: 0, description: 'Regular childcare operations.' },
  { categoryName: 'Childcare / Parenting Startup', type: 'bad', rarity: 0.25, cashChange: -500, creditScoreChange: -0.05, description: 'Staff shortage affected capacity.' },
  { categoryName: 'Childcare / Parenting Startup', type: 'bad', rarity: 0.18, cashChange: -700, creditScoreChange: -0.1, description: 'Licensing inspection issues.' },
  
  // Wellness & Spa (5 events)
  { categoryName: 'Wellness & Spa', type: 'good', rarity: 0.12, cashChange: 650, creditScoreChange: 0.05, description: 'Spa featured in luxury travel guide!' },
  { categoryName: 'Wellness & Spa', type: 'good', rarity: 0.1, cashChange: 900, creditScoreChange: 0.1, description: 'Celebrity visit boosted bookings!' },
  { categoryName: 'Wellness & Spa', type: 'neutral', rarity: 0.35, cashChange: 0, creditScoreChange: 0, description: 'Regular spa appointments.' },
  { categoryName: 'Wellness & Spa', type: 'bad', rarity: 0.25, cashChange: -400, creditScoreChange: -0.05, description: 'Equipment maintenance needed.' },
  { categoryName: 'Wellness & Spa', type: 'bad', rarity: 0.18, cashChange: -600, creditScoreChange: -0.1, description: 'Therapist shortage, reduced bookings.' },
  
  // Automotive Customization / Repair (5 events)
  { categoryName: 'Automotive Customization / Repair', type: 'good', rarity: 0.12, cashChange: 600, creditScoreChange: 0.05, description: 'Featured in car enthusiast magazine!' },
  { categoryName: 'Automotive Customization / Repair', type: 'good', rarity: 0.1, cashChange: 850, creditScoreChange: 0.1, description: 'Major customization project completed!' },
  { categoryName: 'Automotive Customization / Repair', type: 'neutral', rarity: 0.35, cashChange: 0, creditScoreChange: 0, description: 'Regular repair work.' },
  { categoryName: 'Automotive Customization / Repair', type: 'bad', rarity: 0.28, cashChange: -500, creditScoreChange: -0.05, description: 'Part delivery delay.' },
  { categoryName: 'Automotive Customization / Repair', type: 'bad', rarity: 0.15, cashChange: -700, creditScoreChange: -0.1, description: 'Warranty claim on previous work.' },
  
  // Personal Brand / Influencer (5 events)
  { categoryName: 'Personal Brand / Influencer', type: 'good', rarity: 0.08, cashChange: 2000, creditScoreChange: 0.05, description: 'Post went viral with millions of views!' },
  { categoryName: 'Personal Brand / Influencer', type: 'good', rarity: 0.06, cashChange: 5000, creditScoreChange: 0.15, description: 'Major brand partnership deal!' },
  { categoryName: 'Personal Brand / Influencer', type: 'neutral', rarity: 0.4, cashChange: 0, creditScoreChange: 0, description: 'Regular content posted.' },
  { categoryName: 'Personal Brand / Influencer', type: 'bad', rarity: 0.3, cashChange: -800, creditScoreChange: -0.1, description: 'Controversy affected engagement.' },
  { categoryName: 'Personal Brand / Influencer', type: 'bad', rarity: 0.16, cashChange: -1500, creditScoreChange: -0.15, description: 'Platform algorithm change reduced reach.' },
];

