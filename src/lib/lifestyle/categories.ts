// Lifestyle & Proximity category registry.
// `priority` is the product implementation priority from the brief. It orders work and the "more factors"
// list; it is never shown to visitors and is not a score. Scores come only from src/lib/lifestyle/score.ts.
// Bucket indexes into the per-zone count arrays in src/data/proximity.json:
//   0 = 5-min walk, 1 = 10-min walk, 2 = 15-min walk, 3 = 5-min drive, 4 = 10-min drive, 5 = 15-min drive, 6 = 20-min drive.

export type Feed = { cat: string; subs?: string[] };
export type Destination = 'mia' | 'fll' | 'financialCore';
export type CategoryKind = 'density' | 'walkability' | 'destination';

export type LifestyleCategory = {
  id: string;
  label: string;
  priority: number;
  icon: string;
  description: string; // one line, no numbers
  noun: string; // plural, used in "N {noun} within …"
  kind: CategoryKind;
  feeds: Feed[];
  window: number; // bucket the density score is measured in
  target: number; // count at `window` that earns the full density share
  destinations?: Destination[];
  note?: string;
};

export const BUCKET_LABELS = ['5-min walk', '10-min walk', '15-min walk', '5-min drive', '10-min drive', '15-min drive', '20-min drive'] as const;
export const isWalkBucket = (b: number) => b <= 2;

export const lifestyleCategories: LifestyleCategory[] = [
  { id: 'dining', label: 'Dining', priority: 98, icon: 'dining', kind: 'density', window: 1, target: 60,
    description: 'Restaurants and casual eateries close to home.', noun: 'restaurants and eateries',
    feeds: [{ cat: 'dining', subs: ['restaurant', 'fast-food'] }] },
  { id: 'walkability', label: 'Walkability', priority: 98, icon: 'steps', kind: 'walkability', window: 1, target: 150,
    description: 'How many daily essentials are reachable on foot.', noun: 'shops, groceries and places to eat',
    feeds: [{ cat: 'dining' }, { cat: 'groceries' }, { cat: 'retail' }] },
  { id: 'coffee', label: 'Coffee & Cafés', priority: 97, icon: 'coffee', kind: 'density', window: 1, target: 15,
    description: 'Cafés and bakeries for a morning routine or a laptop hour.', noun: 'cafés and bakeries',
    feeds: [{ cat: 'dining', subs: ['cafe', 'bakery'] }] },
  { id: 'transit', label: 'Transit', priority: 97, icon: 'transit', kind: 'density', window: 1, target: 25,
    description: 'Metrorail, Metromover, rail, bus and bike-share access.', noun: 'transit stops and stations',
    feeds: [{ cat: 'transit' }] },
  { id: 'schools', label: 'Schools', priority: 96, icon: 'school', kind: 'density', window: 2, target: 15,
    description: 'Public, charter and private schools nearby.', noun: 'schools',
    feeds: [{ cat: 'schools', subs: ['public-school', 'charter-school', 'private-school'] }],
    note: 'Nearby schools, not the attendance boundary for an address. Check the boundary with Miami-Dade County Public Schools.' },
  { id: 'fitness', label: 'Fitness & Wellness', priority: 96, icon: 'fitness', kind: 'density', window: 2, target: 12,
    description: 'Gyms, studios, public pools and sports centres.', noun: 'gyms, studios and pools',
    feeds: [{ cat: 'fitness' }] },
  { id: 'nightlife', label: 'Nightlife', priority: 95, icon: 'glass', kind: 'density', window: 2, target: 25,
    description: 'Bars, lounges, clubs and live-music venues.', noun: 'bars, clubs and music venues',
    feeds: [{ cat: 'nightlife' }] },
  { id: 'shopping', label: 'Shopping', priority: 94, icon: 'bag', kind: 'density', window: 2, target: 40,
    description: 'Shopping centres, boutiques and home stores.', noun: 'shops',
    feeds: [{ cat: 'retail' }] },
  { id: 'groceries', label: 'Groceries', priority: 94, icon: 'basket', kind: 'density', window: 1, target: 10,
    description: 'Supermarkets, grocers and speciality food shops.', noun: 'grocery stores',
    feeds: [{ cat: 'groceries' }] },
  { id: 'waterfront', label: 'Waterfront', priority: 93, icon: 'waves', kind: 'density', window: 2, target: 6,
    description: 'Beaches, marinas, piers and boat ramps.', noun: 'beaches, marinas and piers',
    feeds: [{ cat: 'waterfront' }] },
  { id: 'parks', label: 'Parks & Green Space', priority: 93, icon: 'tree', kind: 'density', window: 1, target: 8,
    description: 'Parks, playgrounds, gardens and nature areas.', noun: 'parks and green spaces',
    feeds: [{ cat: 'parks' }] },
  { id: 'healthy-living', label: 'Healthy Living', priority: 92, icon: 'leaf', kind: 'density', window: 2, target: 12,
    description: 'Supplement and vitamin stores, organic markets, juice bars, plant-based eateries and spas.', noun: 'healthy-living places',
    feeds: [{ cat: 'wellness' }] },
  { id: 'business', label: 'Business District Access', priority: 92, icon: 'towers', kind: 'destination', window: 0, target: 0,
    description: 'Time to the Brickell financial core.', noun: 'minutes',
    feeds: [], destinations: ['financialCore'] },
  { id: 'healthcare', label: 'Healthcare', priority: 91, icon: 'health', kind: 'density', window: 3, target: 15,
    description: 'Hospitals, urgent care, doctors, dentists and pharmacies.', noun: 'healthcare places',
    feeds: [{ cat: 'health' }] },
  { id: 'childcare', label: 'Childcare', priority: 90, icon: 'family', kind: 'density', window: 2, target: 6,
    description: 'Daycare and preschool options nearby.', noun: 'childcare and preschool places',
    feeds: [{ cat: 'schools', subs: ['childcare'] }] },
  { id: 'padel', label: 'Padel & Tennis', priority: 89, icon: 'racket', kind: 'density', window: 2, target: 10,
    description: 'Tennis, padel and pickleball courts.', noun: 'courts and court venues',
    feeds: [{ cat: 'racket' }] },
  { id: 'pets', label: 'Pet-Friendly', priority: 88, icon: 'paw', kind: 'density', window: 2, target: 6,
    description: 'Dog parks, veterinarians and pet shops.', noun: 'dog parks, vets and pet shops',
    feeds: [{ cat: 'pets' }] },
  { id: 'airport', label: 'Airport Access', priority: 87, icon: 'plane', kind: 'destination', window: 0, target: 0,
    description: 'Drive time to Miami (MIA) and Fort Lauderdale (FLL) airports.', noun: 'minutes',
    feeds: [], destinations: ['mia', 'fll'] },
  { id: 'arts', label: 'Arts & Culture', priority: 86, icon: 'palette', kind: 'density', window: 2, target: 15,
    description: 'Museums, galleries, theatres and cinemas.', noun: 'museums, galleries and venues',
    feeds: [{ cat: 'arts' }] },
  { id: 'coworking', label: 'Coworking', priority: 85, icon: 'briefcase', kind: 'density', window: 2, target: 5,
    description: 'Shared workspaces for remote and hybrid work.', noun: 'coworking spaces',
    feeds: [{ cat: 'coworking' }] },
  { id: 'hotels', label: 'Hotels', priority: 84, icon: 'bell', kind: 'density', window: 2, target: 30,
    description: 'Hotels for visiting family, friends and colleagues.', noun: 'hotels',
    feeds: [{ cat: 'hotels', subs: ['hotel'] }] }
];

// Area-page "Wellness & Healthy Living" group: one card per kind of place, so a buyer sees which wellness
// options are walkable. Same scoring as the categories above (walk windows only). `priority` is the product
// priority from the wellness brief; never shown. A card is hidden unless at least one place is within a
// 15-min walk of a reference point. No health or product claims.
export const wellnessCards: LifestyleCategory[] = [
  { id: 'supplements', label: 'Supplements & Vitamins', priority: 96, icon: 'pill', kind: 'density', window: 2, target: 4,
    description: 'Vitamin, supplement and sports-nutrition stores.', noun: 'supplement and vitamin stores',
    feeds: [{ cat: 'wellness', subs: ['supplements'] }] },
  { id: 'organic-grocery', label: 'Organic & Healthy Grocery', priority: 95, icon: 'basket', kind: 'density', window: 2, target: 4,
    description: 'Health-food stores and organic markets.', noun: 'organic and health-food markets',
    feeds: [{ cat: 'wellness', subs: ['organic-market'] }] },
  { id: 'healthy-cafes', label: 'Healthy Cafés & Juice Bars', priority: 93, icon: 'coffee', kind: 'density', window: 2, target: 8,
    description: 'Juice, smoothie and açaí bars and plant-based eateries.', noun: 'juice bars and plant-based eateries',
    feeds: [{ cat: 'wellness', subs: ['juice-bar', 'plant-based'] }] },
  { id: 'pilates-yoga', label: 'Pilates & Yoga', priority: 92, icon: 'fitness', kind: 'density', window: 2, target: 6,
    description: 'Pilates and yoga studios.', noun: 'Pilates and yoga studios',
    feeds: [{ cat: 'fitness', subs: ['studio'] }] },
  { id: 'recovery-spa', label: 'Recovery & Spa', priority: 88, icon: 'leaf', kind: 'density', window: 2, target: 8,
    description: 'Spas, saunas and massage studios.', noun: 'spas, saunas and massage studios',
    feeds: [{ cat: 'wellness', subs: ['spa-recovery'] }] },
  { id: 'beauty', label: 'Beauty & Self-care', priority: 82, icon: 'bag', kind: 'density', window: 2, target: 15,
    description: 'Beauty, skincare and fragrance shops.', noun: 'beauty and skincare shops',
    feeds: [{ cat: 'retail', subs: ['beauty'] }] }
];

// Area-page featured cards: weighted means of category scores. The first part is the primary category;
// if it has no score the card is hidden.
export type FeaturedCard = { id: string; label: string; icon: string; image: string; description: string; parts: [string, number][] };
export const featuredCards: FeaturedCard[] = [
  { id: 'dining-social', label: 'Dining & Social', icon: 'dining', image: 'dining', description: 'Restaurants, eateries and bars within reach.', parts: [['dining', 0.75], ['nightlife', 0.25]] },
  { id: 'walkability', label: 'Walkability', icon: 'steps', image: 'walkability', description: 'How many daily essentials are reachable on foot.', parts: [['walkability', 1]] },
  { id: 'fitness-wellness', label: 'Fitness & Wellness', icon: 'fitness', image: 'fitness', description: 'Gyms, studios, healthy-living shops and courts.', parts: [['fitness', 0.6], ['healthy-living', 0.25], ['padel', 0.15]] },
  { id: 'waterfront-outdoor', label: 'Waterfront & Outdoor', icon: 'waves', image: 'waterfront', description: 'Beaches, marinas, parks and green space.', parts: [['waterfront', 0.5], ['parks', 0.5]] },
  { id: 'coffee-work', label: 'Coffee & Remote Work', icon: 'coffee', image: 'coffee', description: 'Cafés, bakeries and coworking spaces.', parts: [['coffee', 0.7], ['coworking', 0.3]] },
  { id: 'transit-connectivity', label: 'Transit & Connectivity', icon: 'transit', image: 'transit', description: 'Rail, bus and bike-share, plus airport drive times.', parts: [['transit', 0.7], ['airport', 0.3]] },
  { id: 'shopping-essentials', label: 'Shopping & Essentials', icon: 'bag', image: 'shopping', description: 'Groceries, shops and everyday errands.', parts: [['groceries', 0.5], ['shopping', 0.5]] },
  { id: 'nightlife-entertainment', label: 'Nightlife & Entertainment', icon: 'glass', image: 'nightlife', description: 'Bars, clubs, live music and the arts.', parts: [['nightlife', 0.6], ['arts', 0.4]] }
];

export const categoryById = (id: string) => lifestyleCategories.find(c => c.id === id);
