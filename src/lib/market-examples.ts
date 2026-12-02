// Masked market examples: "what a budget buys in Brickell".
//
// These are NOT listings and NOT offers. Each example is a banded summary of a home type seen on the
// public Brickell market at the snapshot date, used only to help a buyer set a realistic brief.
// Masking standard (keep it when adding or refreshing examples):
// - Never store or show the street address, building name, unit number, exact floor, exact price,
//   exact size, photos, MLS number, days on market, price-cut history or any brokerage/agent name.
// - Area is a broad sub-area; floor is a band; price uses bands of $100K under $1M, $250K up to $2M,
//   $500K above; interior uses 200 sqft bands.
// - Never link to the source listing. Refresh the whole set monthly and update `snapshotDate`.
// - Use "example", "match", "typical"; never "for sale", "listing" or "available".
import type { AreaKey, FloorBand, HomeType, Purpose } from './masked-listings';

export const snapshotDate = '2026-12-02';

export type MarketExample = {
  code: string; // 'BHM-01' (Brickell Home Match)
  area: AreaKey;
  type: HomeType;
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
  { code: 'BHM-01', area: 'brickell-core', type: 'studio', beds: 0, baths: 1, priceMin: 400_000, priceMax: 500_000, sqftMin: 400, sqftMax: 600, floorBand: 'low', headline: 'Compact studio steps from Brickell Avenue', fitsWho: 'A first Miami foothold or a lock-and-leave base; check the building’s minimum lease term before buying to rent.', bestFor: ['investment', 'second-home'] },
  { code: 'BHM-02', area: 'south-brickell', type: 'condo', beds: 1, baths: 2, priceMin: 500_000, priceMax: 600_000, sqftMin: 800, sqftMax: 1_000, floorBand: 'low', headline: '1-bedroom with den-style layout in South Brickell', fitsWho: 'A quieter residential pocket for a single owner or couple who still want a short walk to the core.', bestFor: ['primary-residence', 'second-home'] },
  { code: 'BHM-03', area: 'brickell-core', type: 'condo', beds: 1, baths: 2, priceMin: 700_000, priceMax: 800_000, sqftMin: 1_000, sqftMax: 1_200, floorBand: 'low', headline: 'Oversized 1-bedroom in the Brickell core', fitsWho: 'Buyers who want space over a second bedroom and a walkable daily routine.', bestFor: ['primary-residence', 'investment'] },
  { code: 'BHM-04', area: 'brickell-bay-drive', type: 'condo', beds: 2, baths: 2, priceMin: 400_000, priceMax: 500_000, sqftMin: 1_000, sqftMax: 1_200, floorBand: 'low', headline: 'Entry-price 2-bedroom on the bay side', fitsWho: 'The lowest-cost route to two bedrooms near the water; older buildings, so review reserves and assessments closely.', bestFor: ['primary-residence', 'investment'] },
  { code: 'BHM-05', area: 'brickell-core', type: 'condo', beds: 2, baths: 3, priceMin: 500_000, priceMax: 600_000, sqftMin: 1_200, sqftMax: 1_400, floorBand: 'upper', headline: 'Upper-floor 2-bedroom with city views', fitsWho: 'View-first buyers on a mid budget who accept a high-density tower.', bestFor: ['primary-residence', 'investment'] },
  { code: 'BHM-06', area: 'south-brickell', type: 'townhouse', beds: 2, baths: 2, priceMin: 600_000, priceMax: 700_000, sqftMin: 1_200, sqftMax: 1_400, floorBand: 'low', headline: 'Ground-level 2-bedroom townhouse-style home', fitsWho: 'Buyers who want a front door, fewer elevators and a lower-rise setting.', bestFor: ['primary-residence'] },
  { code: 'BHM-07', area: 'south-brickell', type: 'condo', beds: 2, baths: 2, priceMin: 900_000, priceMax: 1_000_000, sqftMin: 1_600, sqftMax: 1_800, floorBand: 'mid', headline: 'Large 2-bedroom on Brickell Avenue’s south end', fitsWho: 'Families or downsizers who want room to live in, just under the $1M mark.', bestFor: ['primary-residence', 'second-home'] },
  { code: 'BHM-08', area: 'brickell-core', type: 'luxury-condo', beds: 3, baths: 3, priceMin: 1_250_000, priceMax: 1_500_000, sqftMin: 1_400, sqftMax: 1_600, floorBand: 'mid', headline: '3-bedroom near Brickell City Centre', fitsWho: 'Owners who want shopping, dining and transit at the door with a third bedroom for guests or an office.', bestFor: ['primary-residence', 'investment'] },
  { code: 'BHM-09', area: 'brickell-avenue', type: 'luxury-condo', beds: 3, baths: 4, priceMin: 2_500_000, priceMax: 3_000_000, sqftMin: 2_200, sqftMax: 2_400, floorBand: 'mid', headline: 'Bayfront 3-bedroom residence on Brickell Avenue', fitsWho: 'Full-time residents trading a tower-top view for waterfront living and larger rooms.', bestFor: ['primary-residence', 'second-home'] },
  { code: 'BHM-10', area: 'brickell-core', type: 'luxury-condo', beds: 3, baths: 5, priceMin: 4_500_000, priceMax: 5_000_000, sqftMin: 2_400, sqftMax: 2_600, floorBand: 'upper', headline: 'Sky-level 3-bedroom in a new-generation tower', fitsWho: 'Buyers who want top-tier amenities and panoramic views in the heart of Brickell.', bestFor: ['primary-residence', 'second-home'] },
  { code: 'BHM-11', area: 'brickell-core', type: 'condo', beds: 1, baths: 1, priceMin: 400_000, priceMax: 500_000, sqftMin: 600, sqftMax: 800, floorBand: 'high', headline: 'High-floor 1-bedroom in the Brickell core', fitsWho: 'A view-led first purchase or rental unit at an entry budget; confirm the lease rules before buying to rent.', bestFor: ['investment', 'primary-residence'] },
  { code: 'BHM-12', area: 'north-brickell', type: 'condo', beds: 1, baths: 1, priceMin: 600_000, priceMax: 700_000, sqftMin: 800, sqftMax: 1_000, floorBand: 'mid', headline: 'Generous 1-bedroom near the Miami River', fitsWho: 'Professionals who want a short walk to the river, downtown offices and Brickell dining.', bestFor: ['primary-residence', 'investment'] },
  { code: 'BHM-13', area: 'brickell-core', type: 'condo', beds: 2, baths: 2, priceMin: 600_000, priceMax: 700_000, sqftMin: 800, sqftMax: 1_000, floorBand: 'mid', headline: 'Efficient 2-bedroom on Brickell Avenue', fitsWho: 'Couples or roommates who want two bedrooms in a central, walkable spot without paying for extra space.', bestFor: ['primary-residence', 'investment'] },
  { code: 'BHM-14', area: 'brickell-key', type: 'condo', beds: 2, baths: 2, priceMin: 600_000, priceMax: 700_000, sqftMin: 1_000, sqftMax: 1_200, floorBand: 'low', headline: '2-bedroom on the island, minutes from the core', fitsWho: 'Buyers who want a quieter, gated-island feel with water around them and Brickell a short walk away.', bestFor: ['primary-residence', 'second-home'] },
  { code: 'BHM-15', area: 'south-brickell', type: 'condo', beds: 2, baths: 2, priceMin: 700_000, priceMax: 800_000, sqftMin: 1_400, sqftMax: 1_600, floorBand: 'low', headline: 'Spacious 2-bedroom in South Brickell', fitsWho: 'Buyers who put square footage first and want a residential street feel.', bestFor: ['primary-residence', 'second-home'] },
  { code: 'BHM-16', area: 'north-brickell', type: 'condo', beds: 2, baths: 2, priceMin: 800_000, priceMax: 900_000, sqftMin: 1_200, sqftMax: 1_400, floorBand: 'low', headline: 'Riverside 2-bedroom with full-service amenities', fitsWho: 'Second-home owners who want a lock-and-leave base close to the river walk and downtown.', bestFor: ['second-home', 'primary-residence'] },
  { code: 'BHM-17', area: 'brickell-core', type: 'luxury-condo', beds: 3, baths: 4, priceMin: 1_000_000, priceMax: 1_250_000, sqftMin: 1_600, sqftMax: 1_800, floorBand: 'mid', headline: '3-bedroom in a new-generation tower by the City Centre', fitsWho: 'Families or investors who want a third bedroom and newer amenities just above the $1M mark.', bestFor: ['primary-residence', 'investment'] },
  { code: 'BHM-18', area: 'brickell-avenue', type: 'luxury-condo', beds: 3, baths: 3, priceMin: 1_000_000, priceMax: 1_250_000, sqftMin: 1_800, sqftMax: 2_000, floorBand: 'mid', headline: 'Large 3-bedroom on the bayfront stretch', fitsWho: 'Full-time residents who want room for a family and bay views at a sub-$1.25M budget.', bestFor: ['primary-residence'] },
  { code: 'BHM-19', area: 'brickell-core', type: 'penthouse', beds: 4, baths: 5, priceMin: 9_500_000, priceMax: 10_000_000, sqftMin: 3_200, sqftMax: 3_400, floorBand: 'penthouse', headline: 'Sky penthouse in a landmark Brickell tower', fitsWho: 'Ultra-prime buyers who want the top of the skyline in the middle of the neighborhood.', bestFor: ['primary-residence', 'second-home'] },
  { code: 'BHM-20', area: 'south-brickell', type: 'penthouse', beds: 5, baths: 6, priceMin: 10_000_000, priceMax: 10_500_000, sqftMin: 4_600, sqftMax: 4_800, floorBand: 'penthouse', headline: 'Full-scale bayside penthouse in South Brickell', fitsWho: 'Buyers who want house-sized living with sweeping bay views and a quieter end of Brickell.', bestFor: ['primary-residence', 'second-home'] }
];
