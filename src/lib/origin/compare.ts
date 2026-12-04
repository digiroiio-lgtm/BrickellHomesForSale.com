// "Same budget, different home": what about $1M reaches in Manhattan and downtown Chicago, as aggregates only.
// Counted from active for-sale condo listings on Zillow on the date below, inside a fixed bounding box,
// priced $850K–$1.15M, by bedrooms. Only counts and interior-size quartiles are kept: no address, building,
// unit, price, photo or agent. Raw search results stay outside the repository.
// Areas: Manhattan below 96th St (lat 40.700–40.790, lon -74.020 to -73.940; Manhattan rows only, Roosevelt
// Island excluded). Chicago downtown core (lat 41.855–41.910, lon -87.665 to -87.610: Loop, River North,
// Streeterville, Gold Coast, South Loop, West Loop). A row with fewer than 10 sized listings is not published.
export type OriginCompareRow = { beds: 1 | 2; n: number; sized: number; sqftP25: number; sqftMedian: number; sqftP75: number };
export type OriginCompareArea = { key: 'manhattan' | 'chicago'; label: string; rows: OriginCompareRow[] };
export const originCompareAsOf = '2026-12-04';
export const originComparePrice: [number, number] = [850_000, 1_150_000];
export const originCompare: OriginCompareArea[] = [
  { key: 'manhattan', label: 'Manhattan (below 96th St)', rows: [
    { beds: 1, n: 350, sized: 230, sqftP25: 695, sqftMedian: 758, sqftP75: 808 },
    { beds: 2, n: 141, sized: 54, sqftP25: 950, sqftMedian: 1069, sqftP75: 1200 }
  ] },
  // 1-bed: only 2 listings in the band, so it is not published.
  { key: 'chicago', label: 'Downtown Chicago', rows: [
    { beds: 2, n: 25, sized: 24, sqftP25: 1408, sqftMedian: 1646, sqftP75: 2006 }
  ] }
];
