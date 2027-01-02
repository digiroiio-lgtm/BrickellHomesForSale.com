// Anonymized market segments: aggregates of at least MIN_UNITS comparable homes.
// A segment never points to a single home: no building name, street, unit number, exact floor,
// exact size, exact price, price-change details, photos, MLS numbers or the name of any agent.
// Unit-level data is NEVER committed (this repository is public). It lives in a gitignored file
// and `node scripts/build-segments.cjs` writes only the aggregates below to segments.json.
import data from './segments.json';

export const MIN_UNITS = 3;
export const MAX_AGE_DAYS = 45;

export const areas = {
  bay: { label: 'Brickell – Bay side', short: 'BAY' },
  core: { label: 'Brickell – Financial core', short: 'CORE' },
  river: { label: 'Brickell – River side', short: 'RIV' },
  west: { label: 'West Brickell', short: 'WST' },
  south: { label: 'South Brickell', short: 'STH' },
  key: { label: 'Brickell Key', short: 'KEY' },
  roads: { label: 'The Roads', short: 'RDS' },
  // Nearby Miami neighbourhoods (matching expands beyond Brickell).
  edgewater: { label: 'Edgewater', short: 'EDG' },
  wynwood: { label: 'Wynwood / Buena Vista', short: 'WYN' },
  midtown: { label: 'Midtown / Design District', short: 'MDT' },
  ues: { label: 'Upper East Side', short: 'UES' },
  grove: { label: 'Coconut Grove', short: 'CGV' },
  gables: { label: 'Coral Gables', short: 'CGB' },
  beach: { label: 'Miami Beach', short: 'MB' },
  sunny: { label: 'Sunny Isles Beach', short: 'SIB' },
  downtown: { label: 'Downtown Miami', short: 'DTN' },
  aventura: { label: 'Aventura', short: 'AVE' },
  keyb: { label: 'Key Biscayne', short: 'KB' },
  sobe: { label: 'South Beach', short: 'SOBE' },
  venetian: { label: 'Venetian Islands', short: 'VEN' },
  fisher: { label: 'Fisher Island', short: 'FI' },
  surfside: { label: 'Surfside', short: 'SUR' },
  balharbour: { label: 'Bal Harbour', short: 'BAL' },
  nmb: { label: 'North Miami Beach', short: 'NMB' },
  shores: { label: 'Miami Shores', short: 'MSH' },
  doral: { label: 'Doral', short: 'DOR' },
  lakes: { label: 'Miami Lakes', short: 'MLK' },
  hallandale: { label: 'Hallandale Beach', short: 'HAL' },
  hollywood: { label: 'Hollywood Beach', short: 'HWB' }
} as const;
export type AreaKey = keyof typeof areas;
export const brickellAreas: AreaKey[] = ['bay', 'core', 'river', 'west', 'south', 'key', 'roads'];
export const isBrickellArea = (a: AreaKey) => brickellAreas.includes(a);

export const floorBands = {
  low: { label: 'Low floor (1–10)', short: 'LOW' },
  mid: { label: 'Mid floor (11–25)', short: 'MID' },
  high: { label: 'High floor (26+)', short: 'HIGH' },
  ground: { label: 'Ground level / house', short: 'GRD' },
  various: { label: 'Several floors offered', short: 'VAR' }
} as const;
export type FloorBand = keyof typeof floorBands;

export type Segment = {
  code: string; // e.g. 'BHK-BAY-2B-LOW-400'
  area: AreaKey;
  beds: number; // 0 = studio
  baths: number;
  floorBand: FloorBand;
  priceMin: number;
  priceMax: number;
  sqftMin: number;
  sqftMax: number;
  count: number; // active comparable homes in the segment (>= MIN_UNITS)
  flexiblePricing: boolean; // at least one option has had a price adjustment (no dates or amounts)
  negotiable?: boolean; // at least one option has been on the market 90+ days (no day counts)
  moveInReady?: boolean; // at least one option is ready to move in
  parking?: boolean; // at least one option includes parking
  petFriendly?: boolean; // at least one option is in a building that allows pets
  flexibleRental?: boolean; // at least one option allows leases of a month or less
  newMonth?: string; // YYYY-MM of the newest option; shown only while that month is current
  hoaMin?: number; // monthly, rounded to $100
  hoaMax?: number;
  features: string[]; // features shared by most homes in the segment
  verifiedOn: string; // YYYY-MM-DD: oldest verification date among the homes counted
};

const segments = data as Segment[];
const ageInDays = (date: string) => (Date.now() - new Date(`${date}T00:00:00Z`).getTime()) / 86_400_000;

export const publishedSegments = (): Segment[] =>
  segments.filter(s => s.count >= MIN_UNITS && ageInDays(s.verifiedOn) <= MAX_AGE_DAYS)
    .sort((a, b) => a.priceMin - b.priceMin || a.beds - b.beds);

export const segmentPath = (s: Segment) => `/homes/${s.code.toLowerCase()}/`;

const usd = (n: number) => n >= 1_000_000 ? `$${(n / 1_000_000).toFixed(2).replace(/\.?0+$/, '')}M` : `$${Math.round(n / 1000)}K`;
export const priceRange = (s: Pick<Segment, 'priceMin' | 'priceMax'>) => `${usd(s.priceMin)}–${usd(s.priceMax)}`;
export const layout = (s: Pick<Segment, 'beds' | 'baths'>) => s.beds === 0 ? `Studio · ${s.baths} bath` : `${s.beds}+${s.baths}`;
export const layoutWords = (s: Pick<Segment, 'beds' | 'baths'>) => s.beds === 0 ? 'studio' : `${s.beds}-bedroom, ${s.baths}-bath`;
// Thousands separator without Intl: toLocaleString is slow in browsers and this runs on many cards.
const comma = (n: number) => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
export const sqftRange = (s: Pick<Segment, 'sqftMin' | 'sqftMax'>) => `${comma(s.sqftMin)}–${comma(s.sqftMax)} sqft`;
export const segmentTitle = (s: Segment) => `${areas[s.area].label} · ${layout(s)} · ${floorBands[s.floorBand].label.split(' (')[0]} · ${priceRange(s)}`;

// Buyer budget steps used by the inquiry form and the matcher (USD).
export const budgetSteps = [300_000, 500_000, 750_000, 1_000_000, 1_500_000, 2_000_000, 3_000_000, 5_000_000, 10_000_000];
export const budgetLabel = (n: number) => usd(n);

// Trust line for private requests. The brokerage is not named yet; its wording needs the broker's confirmation.
export const brokerLine = 'Details are shared privately by a licensed Florida real estate brokerage partner after your request.';
export const notice = 'This site does not list or advertise specific properties. It matches buyer needs with anonymized market segments. Qualified buyers are introduced to a licensed Florida real estate professional.';

// Buying signals derived from segment aggregates. Each says "at least one option", never which one,
// and never shows amounts, day counts or dates.
export type SignalSlug = 'flexible-price' | 'negotiable' | 'new-this-month' | 'move-in-ready' | 'parking' | 'pet-friendly' | 'flexible-rental';
export const signalDefs: Record<SignalSlug, { label: string; need: string; icon: string; explain: string }> = {
  'flexible-price': { label: 'Flexible pricing', need: 'I want a flexible price', icon: 'tag', explain: 'At least one option in this segment has had a price adjustment recently. Amounts and dates are not shown.' },
  negotiable: { label: 'Room to negotiate', need: 'I want room to negotiate', icon: 'arrows', explain: 'At least one option in this segment has been available for a while, which often leaves more room to negotiate.' },
  'new-this-month': { label: 'New this month', need: 'I want new options', icon: 'plus', explain: 'At least one option in this segment became available this month.' },
  'move-in-ready': { label: 'Move-in ready', need: 'I want to move in now', icon: 'box', explain: 'At least one option in this segment is ready to move in, with no construction wait.' },
  parking: { label: 'Parking included', need: 'I need parking', icon: 'car', explain: 'At least one option in this segment includes parking. Confirm the number of spaces and whether they are assigned.' },
  'pet-friendly': { label: 'Pet-friendly', need: 'I need a pet-friendly building', icon: 'paw', explain: 'At least one option in this segment is in a building that allows pets. Confirm size, breed and number limits in the rules.' },
  'flexible-rental': { label: 'Flexible rental rules', need: 'I need flexible rental rules', icon: 'calendar', explain: 'At least one option in this segment allows leases of a month or less, as reported in the data. Confirm current rules in the association documents.' },
};
const currentMonth = () => new Date().toISOString().slice(0, 7);
export function segmentSignals(s: Segment): SignalSlug[] {
  const out: SignalSlug[] = [];
  if (s.flexiblePricing) out.push('flexible-price');
  if (s.negotiable) out.push('negotiable');
  if (s.newMonth && s.newMonth === currentMonth()) out.push('new-this-month');
  if (s.moveInReady) out.push('move-in-ready');
  if (s.parking) out.push('parking');
  if (s.petFriendly) out.push('pet-friendly');
  if (s.flexibleRental) out.push('flexible-rental');
  return out;
}
export const liveSignals = (): SignalSlug[] => (Object.keys(signalDefs) as SignalSlug[]).filter(k => publishedSegments().some(s => segmentSignals(s).includes(k)));
