// "Same budget, different life": what about $1M reaches in New York and Chicago, as aggregates only.
// Counted from active for-sale condo and co-op listings on Zillow on the date below, inside fixed areas,
// $850K–$1.15M, by bedrooms. Only counts and interior-size quartiles are kept: no address, building, unit,
// price, photo or agent. Raw search results stay outside the repository.
export type OriginCompareRow = { beds: 1 | 2; n: number; sqftP25: number; sqftMedian: number; sqftP75: number };
export type OriginCompareArea = { key: 'manhattan' | 'chicago'; label: string; rows: OriginCompareRow[] };
export const originCompareAsOf = '2026-12-04';
export const originComparePrice: [number, number] = [850_000, 1_150_000];
export const originCompare: OriginCompareArea[] = [];
