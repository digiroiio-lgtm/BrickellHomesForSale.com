// Masked home profiles supplied by the licensed broker partner with seller permission.
// A profile never shows the street address, unit number, exact floor, photos or seller identity;
// those are shared by the broker after a buyer is qualified.
//
// Publication rules (enforced in code below):
// - Nothing renders until `brokerPartner` has a name and license number (Florida advertising rules
//   require the brokerage name on property advertising).
// - Only `status: 'active'` profiles verified within MAX_AGE_DAYS are published and listed in the sitemap.
// - Never add MLS/IDX data or scraped listings here.

export const brokerPartner = {
  brokerage: '', // e.g. 'Example Realty LLC'
  license: '', // Florida brokerage license number, e.g. 'CQ1234567'
  agent: '', // optional listing/representing agent name
  agentLicense: '' // optional, e.g. 'SL1234567'
};

export const brokerReady = () => Boolean(brokerPartner.brokerage.trim() && brokerPartner.license.trim());

export const areas = {
  'brickell-core': 'Brickell Core',
  'brickell-avenue': 'Brickell Avenue',
  'brickell-key': 'Brickell Key',
  'brickell-bay-drive': 'Brickell Bay Drive',
  'south-brickell': 'South Brickell',
  'north-brickell': 'North Brickell / Miami River',
  'the-roads': 'The Roads (next to Brickell)',
  // Nearby Miami neighborhoods used by market examples (matching expands beyond Brickell).
  edgewater: 'Edgewater',
  downtown: 'Downtown Miami',
  'wynwood-buena-vista': 'Wynwood / Buena Vista',
  'upper-east-side': 'Upper East Side',
  'coconut-grove': 'Coconut Grove',
  'coral-gables': 'Coral Gables',
  'miami-beach': 'Miami Beach',
  'sunny-isles': 'Sunny Isles Beach',
  aventura: 'Aventura',
  'key-biscayne': 'Key Biscayne'
} as const;
export type AreaKey = keyof typeof areas;

export const homeTypes = {
  studio: 'Studio',
  condo: 'Condo',
  'luxury-condo': 'Luxury condo',
  penthouse: 'Penthouse',
  'branded-residence': 'Branded residence',
  'new-construction': 'New construction',
  townhouse: 'Townhouse',
  'single-family': 'Single-family home'
} as const;
export type HomeType = keyof typeof homeTypes;

export const floorBands = {
  low: 'Low floor (1–10)',
  mid: 'Mid floor (11–25)',
  high: 'High floor (26–40)',
  upper: 'Upper floor (41+)',
  penthouse: 'Penthouse level',
  ground: 'Ground level (house)',
  various: 'Several floors offered'
} as const;
export type FloorBand = keyof typeof floorBands;

export const purposes = {
  'primary-residence': 'Primary residence',
  'second-home': 'Second home',
  investment: 'Investment / rental'
} as const;
export type Purpose = keyof typeof purposes;

export type MaskedListing = {
  code: string; // public reference, e.g. 'BHS-1001' (lowercase in URLs)
  status: 'active' | 'under-contract' | 'withdrawn' | 'sold';
  verifiedOn: string; // YYYY-MM-DD: last date the broker confirmed status and price range
  area: AreaKey;
  type: HomeType;
  headline: string; // masked, e.g. 'Bayfront 2-bedroom condo, high floor'
  buildingProfile: string; // masked building description, never the building name unless the seller allows it
  priceMin: number; // USD
  priceMax: number; // USD
  beds: number; // 0 = studio
  baths: number;
  sqftMin: number;
  sqftMax: number;
  floorBand: FloorBand;
  view?: string;
  yearBuiltRange?: string; // e.g. '2010s'
  hoaMonthlyRange?: [number, number];
  rentalPolicy?: string; // as stated in association documents, e.g. 'Minimum 30-day leases (verify)'
  parking?: string;
  features: string[];
  bestFor: Purpose[];
  lifestyle: string[]; // nearby lifestyle anchors, e.g. 'Walk to Brickell City Centre'
  notes?: string;
};

// Add masked profiles here as they are approved by the broker partner.
export const maskedListings: MaskedListing[] = [];

export const MAX_AGE_DAYS = 45;
const ageInDays = (date: string) => (Date.now() - new Date(`${date}T00:00:00Z`).getTime()) / 86_400_000;

export const publishedListings = (): MaskedListing[] =>
  brokerReady() ? maskedListings.filter(l => l.status === 'active' && ageInDays(l.verifiedOn) <= MAX_AGE_DAYS) : [];

export const listingPath = (l: MaskedListing) => `/homes/${l.code.toLowerCase()}/`;

const usd = (n: number) => n >= 1_000_000 ? `$${(n / 1_000_000).toFixed(n % 100_000 === 0 ? 1 : 2).replace(/\.0+$/, '')}M` : `$${Math.round(n / 1000)}K`;
export const priceRange = (l: Pick<MaskedListing, 'priceMin' | 'priceMax'>) => `${usd(l.priceMin)} – ${usd(l.priceMax)}`;
export const bedsLabel = (beds: number) => beds === 0 ? 'Studio' : `${beds} Bed${beds > 1 ? 's' : ''}`;

// Buyer budget ranges used by the inquiry form and the matcher (USD).
export const budgetSteps = [300_000, 500_000, 750_000, 1_000_000, 1_500_000, 2_000_000, 3_000_000, 5_000_000, 10_000_000];
export const budgetLabel = (n: number) => usd(n);
