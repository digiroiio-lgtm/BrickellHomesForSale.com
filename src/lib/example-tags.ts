// Tags for masked market examples. Every tag is derived from banded, non-identifying facts
// (area, home type, price band, bedrooms, purpose) or set explicitly for a market fact that many
// buildings share. A tag must never point to a single building: no brand names, no building-specific
// amenities, no claims that need documents (rental rules, financing, inspections) until a licensed
// professional has verified them.
import type { AreaKey } from './masked-listings';
import type { MarketExample } from './market-examples';

export const tagGroups = { product: 'Home type', lifestyle: 'Lifestyle', buyer: 'Buyer goal' } as const;
type Group = keyof typeof tagGroups;

export const tagDefs = {
  'pre-construction': { group: 'product', label: 'Pre-construction', blurb: 'Bought from plans with a staged deposit; delivery is years away.' },
  'new-construction': { group: 'product', label: 'New construction', blurb: 'A recently delivered or upcoming tower with current building codes.' },
  branded: { group: 'product', label: 'Branded residence', blurb: 'Hotel- or lifestyle-brand service and design standards.' },
  penthouse: { group: 'product', label: 'Penthouse', blurb: 'Top-level or penthouse-designated residence.' },
  house: { group: 'product', label: 'Single-family home', blurb: 'A house with its own lot instead of a condo association.' },
  'walkable-urban': { group: 'lifestyle', label: 'Walkable urban life', blurb: 'Daily errands, dining and offices within walking distance.' },
  'beach-life': { group: 'lifestyle', label: 'Beach lifestyle', blurb: 'In a beach community on the barrier islands.' },
  'waterfront-area': { group: 'lifestyle', label: 'Waterfront neighborhood', blurb: 'In a neighborhood on the bay, river or ocean; views vary by home.' },
  'village-feel': { group: 'lifestyle', label: 'Leafy, low-rise setting', blurb: 'Tree-lined streets and a quieter residential pace.' },
  'arts-design': { group: 'lifestyle', label: 'Arts & design districts', blurb: 'Close to Wynwood, Midtown or the Design District.' },
  'entry-price': { group: 'buyer', label: 'Entry price (under $500K)', blurb: 'The most accessible budgets in this set.' },
  'family-size': { group: 'buyer', label: 'Family-size (3+ bedrooms)', blurb: 'Room for children, guests or a home office.' },
  investor: { group: 'buyer', label: 'Investor fit', blurb: 'Fits a rental or investment brief; lease rules must be confirmed.' },
  'second-home': { group: 'buyer', label: 'Second-home fit', blurb: 'Suits part-year or lock-and-leave ownership.' },
  'international-favorite': { group: 'buyer', label: 'Popular with international buyers', blurb: 'Segment where global buyers are most active (new and branded condos).' },
  luxury: { group: 'buyer', label: '$1M+ luxury', blurb: 'Luxury price band of $1 million and above.' },
  'ultra-prime': { group: 'buyer', label: 'Ultra-prime ($5M+)', blurb: 'The top tier of the Miami market.' }
} satisfies Record<string, { group: Group; label: string; blurb: string }>;
export type TagKey = keyof typeof tagDefs;

const brickell: AreaKey[] = ['brickell-core', 'brickell-avenue', 'brickell-key', 'brickell-bay-drive', 'south-brickell', 'north-brickell'];
const walkable: AreaKey[] = [...brickell, 'edgewater', 'coconut-grove', 'miami-beach'];
const waterfront: AreaKey[] = ['brickell-key', 'brickell-bay-drive', 'brickell-avenue', 'edgewater', 'coconut-grove', 'miami-beach', 'sunny-isles', 'upper-east-side'];
const village: AreaKey[] = ['coconut-grove', 'coral-gables', 'the-roads'];
const arts: AreaKey[] = ['wynwood-buena-vista', 'upper-east-side', 'edgewater'];

export const isBrickell = (a: AreaKey) => brickell.includes(a);

export function tagsFor(x: MarketExample): TagKey[] {
  const t = new Set<TagKey>(x.tags ?? []);
  if (t.has('pre-construction') || x.type === 'new-construction') t.add('new-construction');
  if (x.type === 'branded-residence') t.add('branded');
  if (x.type === 'penthouse' || x.floorBand === 'penthouse') t.add('penthouse');
  if (x.type === 'single-family') t.add('house');
  if (walkable.includes(x.area) && x.type !== 'single-family') t.add('walkable-urban');
  if (x.area === 'miami-beach' || x.area === 'sunny-isles') t.add('beach-life');
  if (waterfront.includes(x.area)) t.add('waterfront-area');
  if (village.includes(x.area)) t.add('village-feel');
  if (arts.includes(x.area)) t.add('arts-design');
  if (x.priceMax <= 500_000) t.add('entry-price');
  if (x.beds >= 3) t.add('family-size');
  if (x.bestFor.includes('investment')) t.add('investor');
  if (x.bestFor.includes('second-home')) t.add('second-home');
  if (t.has('new-construction') || t.has('branded')) t.add('international-favorite');
  if (x.priceMin >= 1_000_000) t.add('luxury');
  if (x.priceMin >= 5_000_000) t.add('ultra-prime');
  const order = Object.keys(tagDefs) as TagKey[];
  return order.filter(k => t.has(k));
}
