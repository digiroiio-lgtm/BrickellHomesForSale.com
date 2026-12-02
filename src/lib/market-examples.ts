// "What your budget buys": typical Brickell home profiles by budget band.
//
// These are NOT listings, NOT offers and do not describe a specific home. Each profile is a banded
// description of a home type seen on the public Brickell market at the snapshot date, used only to
// help a buyer set a realistic brief. Follow the masking standard in docs/market-segments.md:
// - No street address, building name or landmark that identifies a building, unit number, exact floor,
//   exact price, exact size, photos, MLS number, days on market, price-change history or any agent name.
// - Area is a broad sub-area; floor is one of three bands; price bands are at least $100K wide;
//   interior uses 200 sqft bands. Never link to a source.
// - Use "profile", "match", "typical"; never "for sale" or "listing". Refresh monthly and update `snapshotDate`.
import type { AreaKey, FloorBand } from './market-segments';

export const snapshotDate = '2026-12-02';

export const purposes = {
  'primary-residence': 'Primary residence',
  'second-home': 'Second home',
  investment: 'Investment / rental'
} as const;
export type Purpose = keyof typeof purposes;

export const profileTypes = {
  studio: { label: 'Studio', form: 'studio' },
  condo: { label: 'Condo', form: 'condo' },
  'luxury-condo': { label: 'Luxury condo', form: 'luxury residence' },
  townhouse: { label: 'Townhouse-style', form: 'townhouse' }
} as const;
export type ProfileType = keyof typeof profileTypes;

export type MarketExample = {
  code: string; // 'BHM-01' (Brickell Home Match profile)
  area: AreaKey;
  type: ProfileType;
  beds: number; // 0 = studio
  baths: number;
  priceMin: number;
  priceMax: number;
  sqftMin: number;
  sqftMax: number;
  floorBand: FloorBand;
  headline: string;
  fitsWho: string;
  bestFor: Purpose[];
};

export const marketExamples: MarketExample[] = [
  { code: 'BHM-01', area: 'core', type: 'studio', beds: 0, baths: 1, priceMin: 400_000, priceMax: 500_000, sqftMin: 400, sqftMax: 600, floorBand: 'low', headline: 'Compact studio in the financial core', fitsWho: 'A first Miami foothold or a lock-and-leave base; check the building’s minimum lease term before buying to rent.', bestFor: ['investment', 'second-home'] },
  { code: 'BHM-02', area: 'south', type: 'condo', beds: 1, baths: 2, priceMin: 500_000, priceMax: 600_000, sqftMin: 800, sqftMax: 1_000, floorBand: 'low', headline: '1-bedroom with a flexible layout', fitsWho: 'A quieter residential pocket for a single owner or couple who still want a short walk to the core.', bestFor: ['primary-residence', 'second-home'] },
  { code: 'BHM-03', area: 'core', type: 'condo', beds: 1, baths: 2, priceMin: 700_000, priceMax: 800_000, sqftMin: 1_000, sqftMax: 1_200, floorBand: 'low', headline: 'Large 1-bedroom with a walkable routine', fitsWho: 'Buyers who want space over a second bedroom and a walkable daily routine.', bestFor: ['primary-residence', 'investment'] },
  { code: 'BHM-04', area: 'bay', type: 'condo', beds: 2, baths: 2, priceMin: 400_000, priceMax: 500_000, sqftMin: 1_000, sqftMax: 1_200, floorBand: 'low', headline: 'Entry-price 2-bedroom near the water', fitsWho: 'The lowest-cost route to two bedrooms near the bay; often older buildings, so review reserves and assessments closely.', bestFor: ['primary-residence', 'investment'] },
  { code: 'BHM-05', area: 'core', type: 'condo', beds: 2, baths: 3, priceMin: 500_000, priceMax: 600_000, sqftMin: 1_200, sqftMax: 1_400, floorBand: 'high', headline: 'High-floor 2-bedroom with city views', fitsWho: 'View-first buyers on a mid budget who accept a high-density tower.', bestFor: ['primary-residence', 'investment'] },
  { code: 'BHM-06', area: 'south', type: 'townhouse', beds: 2, baths: 2, priceMin: 600_000, priceMax: 700_000, sqftMin: 1_200, sqftMax: 1_400, floorBand: 'low', headline: '2-bedroom low-rise home with its own entry', fitsWho: 'Buyers who want a front door, fewer elevators and a lower-rise setting.', bestFor: ['primary-residence'] },
  { code: 'BHM-07', area: 'south', type: 'condo', beds: 2, baths: 2, priceMin: 900_000, priceMax: 1_000_000, sqftMin: 1_600, sqftMax: 1_800, floorBand: 'mid', headline: 'Spacious 2-bedroom just under $1M', fitsWho: 'Families or downsizers who want room to live in, just under the $1M mark.', bestFor: ['primary-residence', 'second-home'] },
  { code: 'BHM-08', area: 'core', type: 'luxury-condo', beds: 3, baths: 3, priceMin: 1_250_000, priceMax: 1_500_000, sqftMin: 1_400, sqftMax: 1_600, floorBand: 'mid', headline: '3-bedroom close to shops and transit', fitsWho: 'Owners who want shopping, dining and transit nearby with a third bedroom for guests or an office.', bestFor: ['primary-residence', 'investment'] },
  { code: 'BHM-09', area: 'bay', type: 'luxury-condo', beds: 3, baths: 4, priceMin: 2_500_000, priceMax: 3_000_000, sqftMin: 2_200, sqftMax: 2_400, floorBand: 'mid', headline: '3-bedroom residence on the bay side', fitsWho: 'Full-time residents trading a tower-top view for waterfront living and larger rooms.', bestFor: ['primary-residence', 'second-home'] },
  { code: 'BHM-10', area: 'core', type: 'luxury-condo', beds: 3, baths: 5, priceMin: 4_500_000, priceMax: 5_000_000, sqftMin: 2_400, sqftMax: 2_600, floorBand: 'high', headline: 'Top-tier 3-bedroom, high floor', fitsWho: 'Buyers who want full-service amenities and panoramic views in the heart of Brickell.', bestFor: ['primary-residence', 'second-home'] }
];
