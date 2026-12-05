// "Almost a match": profiles that meet every chosen need but one and cost less than the cheapest full match
// (or exist when no full match does). The trade-off is stated from profile data only, never guessed.
import { marketExamples, type MarketExample } from './market-examples';
import { tagBySlug } from './tags';
import { inWhere, type Criteria } from './match';
import { profileScore } from './profiles';

export type NearMiss = { x: MarketExample; missing: string; missingNeed: string; tradeoff: string | null; saving: number | null };

// What the profile offers instead of the missing need, when the data says so.
function tradeoffFor(slug: string, x: MarketExample): string | null {
  if ((slug === 'oceanfront' || slug === 'beach-life') && x.water === 'near-ocean') return 'a few blocks from the ocean instead of on it';
  if (slug === 'oceanfront' && x.water === 'bay') return 'on the bay instead of the ocean';
  if (slug === 'walkable-financial-core' && tagBySlug('close-to-work')?.test(x)) return 'close to work, outside the walkable core';
  if (slug === 'newly-built' && x.preConstruction) return 'pre-construction instead of already built';
  return null;
}

const structural = new Set(['family-friendly', 'house-with-yard', 'studio', 'bath-per-bedroom', 'penthouse-level', 'entry-under-500k', 'under-1m', 'luxury-1m-plus', 'ultra-prime-5m-plus', 'first-time-buyer', 'investor-interest']);

export function nearMisses(c: Criteria, limit = 2): NearMiss[] {
  const wanted = c.needs.map(tagBySlug).filter(t => t !== undefined);
  if (wanted.length < 2) return [];
  const lo = c.min ?? 0, hi = c.max ?? Infinity;
  const pool = marketExamples.filter(x => inWhere(x, c.where) && x.priceMax > lo && x.priceMin < hi);
  const full = pool.filter(x => wanted.every(t => t.test(x)));
  const cheapestFull = full.length ? Math.min(...full.map(x => x.priceMin)) : null;
  const out: NearMiss[] = [];
  for (const t of wanted) {
    // Size, home type and budget are the brief itself, not a trade-off: never suggest dropping them.
    if (structural.has(t.slug)) continue;
    const others = wanted.filter(o => o !== t);
    // Stay close to the home they want: a cheaper option, but not a different class of home (at least half the price).
    const cands = pool.filter(x => !t.test(x) && others.every(o => o.test(x)) && (cheapestFull === null || (x.priceMin <= cheapestFull - Math.max(50_000, cheapestFull * 0.1) && x.priceMin >= cheapestFull / 2)));
    if (!cands.length) continue;
    // Prefer a stated trade-off, then the Profile Score, then the bigger saving.
    const best = cands.map(x => ({ x, tr: tradeoffFor(t.slug, x) }))
      .sort((a, b) => Number(!!b.tr) - Number(!!a.tr) || profileScore(b.x).overall - profileScore(a.x).overall || a.x.priceMin - b.x.priceMin)[0];
    out.push({ x: best.x, missing: t.label, missingNeed: t.need, tradeoff: best.tr, saving: cheapestFull === null ? null : cheapestFull - best.x.priceMin });
  }
  return out.sort((a, b) => Number(!!b.tradeoff) - Number(!!a.tradeoff) || (b.saving ?? 0) - (a.saving ?? 0)).slice(0, limit);
}
