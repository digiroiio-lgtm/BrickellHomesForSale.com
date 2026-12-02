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
  townhouse: { label: 'Townhouse-style', form: 'townhouse' },
  penthouse: { label: 'Penthouse', form: 'penthouse' },
  'new-construction': { label: 'New construction', form: 'new construction' },
  'single-family': { label: 'Single-family home', form: 'single-family home' }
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
  { code: 'BHM-10', area: 'core', type: 'luxury-condo', beds: 3, baths: 5, priceMin: 4_500_000, priceMax: 5_000_000, sqftMin: 2_400, sqftMax: 2_600, floorBand: 'high', headline: 'Top-tier 3-bedroom, high floor', fitsWho: 'Buyers who want full-service amenities and panoramic views in the heart of Brickell.', bestFor: ['primary-residence', 'second-home'] },
  { code: 'BHM-11', area: 'core', type: 'condo', beds: 1, baths: 1, priceMin: 400_000, priceMax: 500_000, sqftMin: 600, sqftMax: 800, floorBand: 'high', headline: 'High-floor 1-bedroom in the Brickell core', fitsWho: 'A view-led first purchase or rental unit at an entry budget; confirm the lease rules before buying to rent.', bestFor: ['investment', 'primary-residence'] },
  { code: 'BHM-12', area: 'river', type: 'condo', beds: 1, baths: 1, priceMin: 600_000, priceMax: 700_000, sqftMin: 800, sqftMax: 1_000, floorBand: 'mid', headline: 'Generous 1-bedroom near the Miami River', fitsWho: 'Professionals who want a short walk to the river, downtown offices and Brickell dining.', bestFor: ['primary-residence', 'investment'] },
  { code: 'BHM-13', area: 'core', type: 'condo', beds: 2, baths: 2, priceMin: 600_000, priceMax: 700_000, sqftMin: 800, sqftMax: 1_000, floorBand: 'mid', headline: 'Efficient 2-bedroom in the core', fitsWho: 'Couples or roommates who want two bedrooms in a central, walkable spot without paying for extra space.', bestFor: ['primary-residence', 'investment'] },
  { code: 'BHM-14', area: 'key', type: 'condo', beds: 2, baths: 2, priceMin: 600_000, priceMax: 700_000, sqftMin: 1_000, sqftMax: 1_200, floorBand: 'low', headline: '2-bedroom on the island, minutes from the core', fitsWho: 'Buyers who want a quieter, gated-island feel with water around them and Brickell a short walk away.', bestFor: ['primary-residence', 'second-home'] },
  { code: 'BHM-15', area: 'south', type: 'condo', beds: 2, baths: 2, priceMin: 700_000, priceMax: 800_000, sqftMin: 1_400, sqftMax: 1_600, floorBand: 'low', headline: 'Spacious 2-bedroom in South Brickell', fitsWho: 'Buyers who put square footage first and want a residential street feel.', bestFor: ['primary-residence', 'second-home'] },
  { code: 'BHM-16', area: 'river', type: 'condo', beds: 2, baths: 2, priceMin: 800_000, priceMax: 900_000, sqftMin: 1_200, sqftMax: 1_400, floorBand: 'low', headline: 'Riverside 2-bedroom with full-service amenities', fitsWho: 'Second-home owners who want a lock-and-leave base close to the river walk and downtown.', bestFor: ['second-home', 'primary-residence'] },
  { code: 'BHM-17', area: 'core', type: 'luxury-condo', beds: 3, baths: 4, priceMin: 1_000_000, priceMax: 1_250_000, sqftMin: 1_600, sqftMax: 1_800, floorBand: 'mid', headline: '3-bedroom in a newer full-service tower', fitsWho: 'Families or investors who want a third bedroom and newer amenities just above the $1M mark.', bestFor: ['primary-residence', 'investment'] },
  { code: 'BHM-18', area: 'bay', type: 'luxury-condo', beds: 3, baths: 3, priceMin: 1_000_000, priceMax: 1_250_000, sqftMin: 1_800, sqftMax: 2_000, floorBand: 'mid', headline: 'Large 3-bedroom on the bay side', fitsWho: 'Full-time residents who want room for a family and bay views at a sub-$1.25M budget.', bestFor: ['primary-residence'] },
  { code: 'BHM-19', area: 'core', type: 'penthouse', beds: 4, baths: 5, priceMin: 9_500_000, priceMax: 10_000_000, sqftMin: 3_200, sqftMax: 3_400, floorBand: 'high', headline: 'Sky penthouse in the heart of Brickell', fitsWho: 'Ultra-prime buyers who want the top of the skyline in the middle of the neighborhood.', bestFor: ['primary-residence', 'second-home'] },
  { code: 'BHM-20', area: 'south', type: 'penthouse', beds: 5, baths: 6, priceMin: 10_000_000, priceMax: 10_500_000, sqftMin: 4_600, sqftMax: 4_800, floorBand: 'high', headline: 'Full-scale bayside penthouse in South Brickell', fitsWho: 'Buyers who want house-sized living with sweeping bay views and a quieter end of Brickell.', bestFor: ['primary-residence', 'second-home'] },
  { code: 'BHM-21', area: 'south', type: 'single-family', beds: 6, baths: 7, priceMin: 7_500_000, priceMax: 8_000_000, sqftMin: 5_000, sqftMax: 5_500, floorBand: 'ground', headline: 'Estate-scale family home at the south end of Brickell', fitsWho: 'Families who want a private house and garden while staying minutes from Brickell’s towers, schools and the bay.', bestFor: ['primary-residence'] },
  { code: 'BHM-22', area: 'south', type: 'single-family', beds: 7, baths: 8, priceMin: 6_000_000, priceMax: 6_500_000, sqftMin: 7_500, sqftMax: 8_000, floorBand: 'ground', headline: 'Large multi-generation home in South Brickell', fitsWho: 'Big families or multi-generation households who need space no Brickell condo can offer.', bestFor: ['primary-residence'] },
  { code: 'BHM-23', area: 'south', type: 'single-family', beds: 5, baths: 6, priceMin: 5_000_000, priceMax: 5_500_000, sqftMin: 4_000, sqftMax: 4_500, floorBand: 'ground', headline: '5-bedroom house on a quiet South Brickell street', fitsWho: 'Families moving from a condo who want a yard and a front door within walking distance of Brickell.', bestFor: ['primary-residence', 'second-home'] },
  { code: 'BHM-24', area: 'roads', type: 'single-family', beds: 5, baths: 6, priceMin: 5_000_000, priceMax: 5_500_000, sqftMin: 4_000, sqftMax: 4_500, floorBand: 'ground', headline: 'Newer 5-bedroom home in The Roads', fitsWho: 'Buyers who want a newer house under the tree canopy of The Roads with Brickell a few minutes away.', bestFor: ['primary-residence'] },
  { code: 'BHM-25', area: 'roads', type: 'single-family', beds: 3, baths: 4, priceMin: 3_000_000, priceMax: 3_500_000, sqftMin: 3_500, sqftMax: 4_000, floorBand: 'ground', headline: 'Spacious 3-bedroom house in The Roads', fitsWho: 'Couples or small families who want generous rooms and outdoor space rather than more bedrooms.', bestFor: ['primary-residence', 'second-home'] },
  { code: 'BHM-26', area: 'roads', type: 'single-family', beds: 3, baths: 4, priceMin: 3_000_000, priceMax: 3_500_000, sqftMin: 2_500, sqftMax: 3_000, floorBand: 'ground', headline: 'Modern 3-bedroom home close to Brickell', fitsWho: 'Buyers who want a house with lower upkeep than an estate and a short drive to the Brickell core.', bestFor: ['primary-residence'] },
  { code: 'BHM-27', area: 'roads', type: 'single-family', beds: 4, baths: 3, priceMin: 1_250_000, priceMax: 1_500_000, sqftMin: 1_500, sqftMax: 2_000, floorBand: 'ground', headline: 'Entry-level 4-bedroom house in The Roads', fitsWho: 'The most affordable way into a house near Brickell; expect an older home that may need updating.', bestFor: ['primary-residence', 'investment'] },
  { code: 'BHM-28', area: 'key', type: 'condo', beds: 1, baths: 2, priceMin: 300_000, priceMax: 400_000, sqftMin: 600, sqftMax: 800, floorBand: 'low', headline: 'Entry-price 1-bedroom on Brickell Key', fitsWho: 'The lowest budget in this set: a first purchase or rental unit on the island; confirm lease rules and assessments.', bestFor: ['investment', 'second-home'] },
  { code: 'BHM-29', area: 'key', type: 'luxury-condo', beds: 3, baths: 4, priceMin: 2_000_000, priceMax: 2_500_000, sqftMin: 2_400, sqftMax: 2_600, floorBand: 'mid', headline: 'Waterfront 3-bedroom on Brickell Key', fitsWho: 'Families who want wide water views, a residential island setting and room to entertain.', bestFor: ['primary-residence', 'second-home'] },
  { code: 'BHM-30', area: 'roads', type: 'condo', beds: 2, baths: 2, priceMin: 500_000, priceMax: 600_000, sqftMin: 1_000, sqftMax: 1_200, floorBand: 'low', headline: 'Low-rise 2-bedroom at the edge of The Roads', fitsWho: 'Buyers who want two bedrooms on a tighter budget in a calmer, low-rise setting.', bestFor: ['primary-residence', 'investment'] },
  { code: 'BHM-31', area: 'bay', type: 'new-construction', beds: 4, baths: 6, priceMin: 15_500_000, priceMax: 16_000_000, sqftMin: 6_600, sqftMax: 6_800, floorBand: 'high', headline: 'Ultra-prime new-construction residence on the bay side', fitsWho: 'The top of the Brickell market: buyers seeking house-sized space in a brand-new waterfront tower.', bestFor: ['primary-residence', 'second-home'] }
];
