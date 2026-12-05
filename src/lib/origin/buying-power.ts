// Origin Buying Power tool: what a budget reaches across the site's typical Miami profiles, by bedrooms.
// Computed at build time into a small table, so the client never loads the full profile set.
// Every figure is an aggregate of banded profiles; nothing describes a specific home for sale.
import { marketExamples } from '../market-examples';
import { isBrickellArea } from '../market-segments';
import { areaLabel } from '../areas';
import { profileKind, profilePath } from '../profiles';
import { originCompare, originCompareAsOf, originComparePrice } from './compare';

export const toolBudgets = [500_000, 750_000, 1_000_000, 1_500_000, 2_000_000, 3_000_000, 5_000_000];
export const toolBeds = [{ key: 'studio', label: 'Studio' }, { key: '1', label: '1 bed' }, { key: '2', label: '2 beds' }, { key: '3', label: '3+ beds' }] as const;
export type ToolBeds = (typeof toolBeds)[number]['key'];
export type ToolCell = { n: number; areas: number; brickell: number; sqftLo: number; sqftHi: number; topAreas: string[]; examples: { href: string; label: string }[] };
/** An origin-market comparison shown at the $1M step only, from the dated Zillow aggregates in compare.ts. */
export type ToolCompare = { label: string; band: string; asOf: string; rows: Partial<Record<ToolBeds, number>> };

const bedsMatch = (b: ToolBeds, beds: number) => b === 'studio' ? beds === 0 : b === '3' ? beds >= 3 : beds === Number(b);
const q = (xs: number[], p: number) => { const s = [...xs].sort((a, c) => a - c); const i = (s.length - 1) * p, f = Math.floor(i); return s[f] + (s[Math.min(f + 1, s.length - 1)] - s[f]) * (i - f); };
const r50 = (n: number) => Math.round(n / 50) * 50;

/** Same rule as the budget guide: a profile's band starts at or below the budget and ends no lower than 80% of it. */
function cell(budget: number, b: ToolBeds): ToolCell {
  const xs = marketExamples.filter(x => x.priceMin <= budget && x.priceMax >= 0.8 * budget && bedsMatch(b, x.beds));
  const mids = xs.map(x => (x.sqftMin + x.sqftMax) / 2);
  const counts = new Map<string, number>();
  for (const x of xs) counts.set(areaLabel(x.area), (counts.get(areaLabel(x.area)) ?? 0) + 1);
  const examples = [...xs].sort((a, c) => Number(isBrickellArea(c.area)) - Number(isBrickellArea(a.area)) || a.code.localeCompare(c.code)).slice(0, 3)
    .map(x => ({ href: profilePath(x), label: `${x.code}: ${profileKind(x)}, ${areaLabel(x.area)}` }));
  return { n: xs.length, areas: counts.size, brickell: xs.filter(x => isBrickellArea(x.area)).length, sqftLo: xs.length ? r50(q(mids, 0.25)) : 0, sqftHi: xs.length ? r50(q(mids, 0.75)) : 0, topAreas: [...counts.entries()].sort((a, c) => c[1] - a[1] || a[0].localeCompare(c[0])).slice(0, 3).map(([a]) => a), examples };
}

export function buyingPowerTable(): Record<string, ToolCell> {
  const out: Record<string, ToolCell> = {};
  for (const budget of toolBudgets) for (const b of toolBeds) out[`${budget}|${b.key}`] = cell(budget, b.key);
  return out;
}

const COMPARE_FOR: Record<string, 'manhattan' | 'chicago'> = { 'new-york': 'manhattan', chicago: 'chicago' };
const money = (n: number) => n >= 1e6 ? `$${+(n / 1e6).toFixed(2)}M` : `$${Math.round(n / 1000)}K`;
export function buyingPowerCompare(): Record<string, ToolCompare> {
  const out: Record<string, ToolCompare> = {};
  for (const [market, key] of Object.entries(COMPARE_FOR)) {
    const a = originCompare.find(x => x.key === key);
    if (a) out[market] = { label: a.label, band: `${money(originComparePrice[0])}–${money(originComparePrice[1])}`, asOf: originCompareAsOf, rows: Object.fromEntries(a.rows.map(r => [String(r.beds), r.sqftMedian])) };
  }
  return out;
}
