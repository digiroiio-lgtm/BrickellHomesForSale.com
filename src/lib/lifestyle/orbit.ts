// Miami Lifestyle Orbit: configuration for the animated module under a home profile's headline.
// Pure configuration (no data). Which cards appear is decided in src/lib/lifestyle/data.ts (profileOrbit) from the
// measured Lifestyle & Proximity scores, so every card shown is backed by data; nothing here is a claim.
import type { AreaKey } from '../market-segments';
import type { MarketExample } from '../market-examples';

export type OrbitEntry = {
  id: string;        // orbit card id
  card: string;      // measured lifestyle card id (category, wellness card or theme sub-card)
  label: string;     // shown on the card
  short: string;     // shown on narrow screens
  icon: string;      // LineIcon name
  tags: string[];    // need/tag slugs this card answers (personalisation; link to a published tag page)
};

export const orbitEntries: OrbitEntry[] = [
  { id: 'healthy-living', card: 'healthy-living', label: 'Healthy living nearby', short: 'Healthy living', icon: 'leaf', tags: ['healthy-living'] },
  { id: 'fitness', card: 'fitness', label: 'Fitness & wellness', short: 'Fitness', icon: 'fitness', tags: ['sports-active-life', 'healthy-living'] },
  { id: 'transit', card: 'transit', label: 'Transit close', short: 'Transit', icon: 'transit', tags: ['everyday-essentials', 'close-to-work', 'walkable-financial-core'] },
  { id: 'waterfront', card: 'waterfront', label: 'Waterfront lifestyle', short: 'Waterfront', icon: 'waves', tags: ['yachting-and-waterfront', 'waterfront-bay-views'] },
  { id: 'beaches', card: 'beaches', label: 'Beaches a short drive', short: 'Beaches', icon: 'palm', tags: ['beach-life', 'yachting-and-waterfront', 'oceanfront'] },
  { id: 'dining', card: 'dining', label: 'Restaurants & dining', short: 'Dining', icon: 'dining', tags: ['dining-and-coffee'] },
  { id: 'nightlife', card: 'nightlife', label: 'Bars & nightlife', short: 'Nightlife', icon: 'glass', tags: ['nightlife-nearby'] },
  { id: 'arts', card: 'arts', label: 'Arts & culture', short: 'Culture', icon: 'camera', tags: ['arts-and-culture', 'arts-design-districts'] },
  { id: 'coffee', card: 'coffee', label: 'Coffee & cafés', short: 'Coffee', icon: 'coffee', tags: ['dining-and-coffee'] },
  { id: 'coworking', card: 'coworking', label: 'Coworking spaces', short: 'Coworking', icon: 'briefcase', tags: ['work-and-coworking', 'close-to-work'] },
  { id: 'business', card: 'business', label: 'Business district', short: 'Business', icon: 'towers', tags: ['work-and-coworking', 'close-to-work', 'walkable-financial-core'] },
  { id: 'parks', card: 'parks', label: 'Parks & outdoors', short: 'Parks', icon: 'tree', tags: ['parks-and-outdoors', 'leafy-low-rise'] },
  { id: 'padel', card: 'padel', label: 'Padel & tennis', short: 'Courts', icon: 'racket', tags: ['sports-active-life'] },
  { id: 'marinas', card: 'marinas', label: 'Marinas', short: 'Marinas', icon: 'waves', tags: ['yachting-and-waterfront'] },
  { id: 'shopping', card: 'shopping', label: 'Shopping & boutiques', short: 'Shopping', icon: 'bag', tags: ['shopping-and-style'] },
  { id: 'pilates-yoga', card: 'pilates-yoga', label: 'Pilates & yoga', short: 'Pilates', icon: 'sparkle', tags: ['healthy-living', 'sports-active-life'] },
  { id: 'organic-grocery', card: 'organic-grocery', label: 'Organic & healthy markets', short: 'Organic', icon: 'basket', tags: ['healthy-living'] },
  { id: 'supplements', card: 'supplements', label: 'Supplement & vitamin stores', short: 'Vitamins', icon: 'pill', tags: ['healthy-living'] },
  { id: 'recovery-spa', card: 'recovery-spa', label: 'Recovery & spa', short: 'Spa', icon: 'sparkle', tags: ['healthy-living'] },
  { id: 'galleries', card: 'galleries', label: 'Galleries', short: 'Galleries', icon: 'palette', tags: ['arts-and-culture', 'arts-design-districts'] },
  { id: 'pets', card: 'pets', label: 'Pet-friendly places', short: 'Pets', icon: 'paw', tags: ['pet-friendly-living'] },
  { id: 'groceries', card: 'groceries', label: 'Groceries on foot', short: 'Groceries', icon: 'basket', tags: ['everyday-essentials'] },
  { id: 'schools', card: 'schools', label: 'Schools nearby', short: 'Schools', icon: 'school', tags: ['family-life', 'family-friendly'] }
];

// Editorial ordering per neighbourhood (which measured cards to put first). Order only: a card still needs a
// measured score above the profile threshold to appear. Areas not listed fall back to the default order.
const DEFAULT_ORDER = ['healthy-living', 'fitness', 'transit', 'waterfront', 'beaches', 'dining', 'nightlife', 'arts', 'coffee', 'coworking', 'parks', 'shopping'];
export const areaOrbitOrder: Partial<Record<AreaKey, string[]>> = {
  core: ['coworking', 'transit', 'coffee', 'fitness', 'nightlife', 'dining', 'business', 'healthy-living'],
  river: ['waterfront', 'dining', 'transit', 'healthy-living', 'fitness', 'nightlife', 'coffee', 'arts'],
  bay: ['waterfront', 'parks', 'fitness', 'healthy-living', 'dining', 'transit', 'coffee'],
  key: ['waterfront', 'parks', 'healthy-living', 'fitness', 'dining', 'marinas'],
  grove: ['marinas', 'organic-grocery', 'waterfront', 'parks', 'dining', 'shopping', 'healthy-living'],
  beach: ['beaches', 'waterfront', 'nightlife', 'healthy-living', 'fitness', 'dining', 'arts'],
  wynwood: ['arts', 'galleries', 'coffee', 'nightlife', 'coworking', 'dining'],
  midtown: ['arts', 'shopping', 'dining', 'coffee', 'fitness', 'nightlife'],
  gables: ['parks', 'dining', 'shopping', 'healthy-living', 'fitness', 'arts'],
  downtown: ['transit', 'arts', 'waterfront', 'business', 'dining', 'nightlife']
};
export const orbitOrder = (area: AreaKey) => [...(areaOrbitOrder[area] ?? []), ...DEFAULT_ORDER, ...orbitEntries.map(e => e.id)].filter((id, i, a) => a.indexOf(id) === i);

export const ORBIT_MIN = 3;
export const ORBIT_MAX = 8;

// Central illustration: an original SVG concept chosen from the profile's type, floor band and wording.
export type Illustration = 'high-rise' | 'waterfront-condo' | 'mid-rise' | 'penthouse' | 'single-family' | 'townhouse' | 'villa' | 'boutique';
export const illustrationLabels: Record<Illustration, string> = {
  'high-rise': 'a modern high-rise residential tower',
  'waterfront-condo': 'a residential tower beside the water',
  'mid-rise': 'a contemporary mid-rise residential building',
  penthouse: 'a residential tower with emphasised upper floors',
  'single-family': 'a contemporary Miami-style detached home',
  townhouse: 'a row of modern townhouses',
  villa: 'a tropical villa with a pool',
  boutique: 'a boutique low-rise residential building'
};
const WATER = /\b(water|bay|river|ocean|beach|marina|waterfront|canal)\b/i;
export function illustrationFor(x: Pick<MarketExample, 'type' | 'floorBand' | 'priceMin' | 'headline' | 'fitsWho'>): Illustration {
  if (x.type === 'penthouse') return 'penthouse';
  if (x.type === 'townhouse') return 'townhouse';
  if (x.type === 'single-family') return x.priceMin >= 3_000_000 ? 'villa' : 'single-family';
  if (x.floorBand === 'low' || x.floorBand === 'ground') return 'boutique';
  if (x.floorBand === 'mid') return 'mid-rise';
  return WATER.test(`${x.headline} ${x.fitsWho}`) ? 'waterfront-condo' : 'high-rise';
}
