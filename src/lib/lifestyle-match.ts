// Illustrative product demonstration content for /brickell-lifestyle-match/.
// The page is noindex and excluded from the sitemap, llms.txt and feed: the sample profile, price band and
// scores are not an active listing or measured neighbourhood ratings.

export const sampleProfile = {
  label: 'MIAMI · BRICKELL · SAMPLE PROPERTY PROFILE',
  title: 'Modern High-Rise Residence',
  price: '$850,000 – $950,000',
  facts: ['2 Beds', '2 Baths', '1,250–1,450 sqft', 'High Floor'],
  features: ['Waterfront Living', 'Private Balcony', 'Swimming Pool', 'Fitness Centre', '24/7 Concierge', 'Covered Parking'],
  note: 'Illustrative property profile, not an active or verified listing.'
};

export const amenityCategories = [
  { title: 'Shopping & Daily Essentials', text: 'Brickell City Centre, Mary Brickell Village, supermarkets and everyday retail.', tags: 'Convenience · Premium shopping' },
  { title: 'Family & Education', text: 'Southside Preparatory Academy, childcare facilities and nearby educational institutions.', tags: 'Education · Family convenience' },
  { title: 'Dining & Social Lifestyle', text: 'International restaurants, specialty coffee shops, rooftop lounges and luxury hospitality.', tags: 'Social life · Entertainment' },
  { title: 'Fitness & Outdoor Living', text: 'Brickell Key waterfront, The Underline, Simpson Park and fitness studios.', tags: 'Wellness · Outdoor activities' },
  { title: 'Business & Connectivity', text: 'Brickell Financial District, Metrorail, Metromover and Downtown Miami connections.', tags: 'Professional lifestyle · Mobility' }
];

export const landmarks = [
  { name: 'Four Seasons', tag: 'Luxury hospitality' },
  { name: 'EAST Miami', tag: 'Lifestyle hospitality' },
  { name: 'Brickell City Centre', tag: 'Premium retail' },
  { name: 'Mary Brickell Village', tag: 'Dining & social life' },
  { name: 'Brickell Key', tag: 'Waterfront lifestyle' },
  { name: 'The Underline', tag: 'Active living' }
];

export type LifestyleProfile = { id: string; label: string; verdict: string; scores: { label: string; value: number }[] };

export const lifestyleProfiles: LifestyleProfile[] = [
  { id: 'business', label: 'Business professional', verdict: 'Excellent Match', scores: [
    { label: 'Business accessibility', value: 99 },
    { label: 'Transport connectivity', value: 97 },
    { label: 'Dining & social life', value: 98 },
    { label: 'Daily convenience', value: 94 }
  ] },
  { id: 'family', label: 'Family with children', verdict: 'Strong Match', scores: [
    { label: 'Schools & childcare', value: 86 },
    { label: 'Parks & outdoor space', value: 84 },
    { label: 'Daily convenience', value: 94 },
    { label: 'Building amenities', value: 90 }
  ] },
  { id: 'luxury', label: 'Luxury & social lifestyle', verdict: 'Excellent Match', scores: [
    { label: 'Luxury hospitality', value: 98 },
    { label: 'Dining & social life', value: 98 },
    { label: 'Premium shopping', value: 96 },
    { label: 'Waterfront lifestyle', value: 93 }
  ] },
  { id: 'fitness', label: 'Fitness & wellness lifestyle', verdict: 'Excellent Match', scores: [
    { label: 'Outdoor activity routes', value: 95 },
    { label: 'Fitness studios', value: 96 },
    { label: 'Waterfront access', value: 93 },
    { label: 'Walkability', value: 95 }
  ] }
];

export const propertyIntelligence: [string, string][] = [
  ['HOA fees', 'Monthly ownership costs'],
  ['Property taxes', 'Annual expenses'],
  ['Flood zone', 'Environmental risk'],
  ['Building insurance', 'Ownership costs'],
  ['Rental restrictions', 'Investment flexibility'],
  ['Special assessments', 'Potential additional expenses'],
  ['Reserves & inspections', 'Building financial and structural condition'],
  ['Parking allocation', 'Daily convenience']
];

export const sampleRequest: [string, string][] = [
  ['Location', 'Brickell, Miami'],
  ['Budget', '$900,000'],
  ['Property type', 'Condominium'],
  ['Bedrooms', '2 Bedrooms'],
  ['Purchase timeline', 'Within 90 days'],
  ['Purpose', 'Primary residence']
];

export const lifestylePriorities = [
  'Walking distance to shopping',
  'Waterfront lifestyle',
  'Fitness facilities',
  'Near financial district',
  'Restaurants & cafés'
];

// Schematic, not-to-scale positions (percent of map box) for the proximity map.
export const mapPoints: { name: string; kind: string; x: number; y: number }[] = [
  { name: 'Brickell City Centre', kind: 'Shopping', x: 44, y: 22 },
  { name: 'Mary Brickell Village', kind: 'Dining', x: 40, y: 40 },
  { name: 'Metromover / Metrorail', kind: 'Transit', x: 28, y: 30 },
  { name: 'Financial District', kind: 'Business', x: 56, y: 34 },
  { name: 'Four Seasons', kind: 'Hospitality', x: 60, y: 58 },
  { name: 'Brickell Key', kind: 'Waterfront', x: 82, y: 22 },
  { name: 'The Underline', kind: 'Active living', x: 22, y: 60 },
  { name: 'Simpson Park', kind: 'Outdoors', x: 36, y: 82 }
];

export const prioritiesPrefix = 'Lifestyle priorities:';
export const prioritiesMessage = (items: string[]) => items.length ? `${prioritiesPrefix} ${items.join(', ')}.` : '';
