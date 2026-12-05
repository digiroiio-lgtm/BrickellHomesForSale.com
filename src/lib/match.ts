// Match %: ranks the typical profiles against a buyer's needs and budget range.
// 50% need fit + 30% budget fit + 20% Profile Score. Deterministic; not a valuation or a specific home.
import { marketExamples, type MarketExample } from './market-examples';
import { profileScore } from './profiles';
import { tagBySlug } from './tags';
import { isBrickellArea } from './market-segments';
import { isWorkZip, milesLabel, milesToWork, WORK_MET, workCredit } from './work-distance';

export type Where = 'any' | 'brickell';
export type Criteria = { needs: string[]; min?: number; max?: number; where?: Where; monthly?: string; work?: string };
export const whereOptions: { key: Where; label: string }[] = [{ key: 'brickell', label: 'Brickell only' }, { key: 'any', label: 'Brickell + Greater Miami' }];
export const inWhere = (x: MarketExample, where: Where = 'any') => where === 'any' || isBrickellArea(x.area);

export const budgetOptions: { key: string; label: string; min?: number; max?: number }[] = [
  { key: 'any', label: 'Any budget' },
  { key: 'u600', label: 'Under $600K', max: 600_000 },
  { key: '600-1m', label: '$600K–$1M', min: 600_000, max: 1_000_000 },
  { key: '1-2m', label: '$1M–$2M', min: 1_000_000, max: 2_000_000 },
  { key: '2-5m', label: '$2M–$5M', min: 2_000_000, max: 5_000_000 },
  { key: '5m', label: '$5M+', min: 5_000_000 }
];

// Monthly budget → price range (monthly cost ≈ 0.86% of price), matched with the same price logic.
export const monthlyOptions: { key: string; label: string; min?: number; max?: number }[] = [
  { key: 'any', label: 'Any' },
  { key: 'm35', label: 'Under $3.5K/mo', max: 400_000 },
  { key: 'm35-5', label: '$3.5K–$5K/mo', min: 400_000, max: 600_000 },
  { key: 'm5-85', label: '$5K–$8.5K/mo', min: 600_000, max: 1_000_000 },
  { key: 'm85-17', label: '$8.5K–$17K/mo', min: 1_000_000, max: 2_000_000 },
  { key: 'm17', label: '$17K+/mo', min: 2_000_000 }
];
export const monthlyLabel = (key?: string) => monthlyOptions.find(o => o.key === key && o.key !== 'any')?.label ?? '';

// Only a real overlap counts as "in your budget". A band that merely touches a limit is flagged:
// at the maximum it may exceed the budget, at the minimum it sits just under it.
type BudgetFit = { fit: number; label: string };
function budgetFit(x: MarketExample, c: Criteria): BudgetFit {
  const lo = c.min ?? 0, hi = c.max ?? Infinity;
  if (x.priceMax > lo && x.priceMin < hi) return { fit: 1, label: 'In your budget' };
  if (x.priceMin >= hi) {
    if (x.priceMin === hi) return { fit: 0.6, label: 'At your budget limit · may exceed' };
    return { fit: Math.max(0, 0.5 - (x.priceMin - hi) / hi), label: 'Above your budget' };
  }
  if (x.priceMax === lo) return { fit: 0.8, label: 'Just under your budget' };
  return { fit: Math.max(0, 0.6 - (lo - x.priceMax) / Math.max(lo, 1)), label: 'Below your budget range' };
}

const workMiles = (x: MarketExample, c: Criteria) => isWorkZip(c.work) && c.needs.includes('close-to-work') ? milesToWork(x, c.work) : null;
// 1 = need met, 0 = not met; with a work ZIP, close to work scores between them by distance (met at 0.75+, within 4 miles).
export function needCredit(t: { slug: string; test: (x: MarketExample) => boolean }, x: MarketExample, c: Criteria): number {
  const mi = t.slug === 'close-to-work' ? workMiles(x, c) : null;
  return mi !== null ? workCredit(mi) : t.test(x) ? 1 : 0;
}

export type Match = { x: MarketExample; score: number; needHits: number; inBudget: boolean; reasons: string[] };

export function matchProfile(x: MarketExample, c: Criteria): Match {
  const wanted = c.needs.map(tagBySlug).filter(t => t !== undefined);
  // With a work ZIP, "close to work" is scored by straight-line distance from the profile's reference point.
  const mi = workMiles(x, c);
  const credits = wanted.map(t => needCredit(t, x, c));
  const hits = credits.filter(v => v >= WORK_MET).length;
  const needFit = wanted.length ? credits.reduce((a, b) => a + b, 0) / wanted.length : 1;
  const bf = budgetFit(x, c);
  const score = Math.round(100 * (0.5 * needFit + 0.3 * bf.fit + 0.2 * profileScore(x).overall / 100));
  const reasons = [
    ...(wanted.length ? [`Matches ${hits} of ${wanted.length} need${wanted.length > 1 ? 's' : ''}`] : []),
    ...(mi !== null ? [`${milesLabel(mi)} to work ZIP ${c.work}`] : []),
    bf.label
  ];
  return { x, score, needHits: hits, inBudget: bf.fit === 1, reasons };
}

export const rankProfiles = (c: Criteria): Match[] =>
  marketExamples.filter(x => inWhere(x, c.where)).map(x => matchProfile(x, c)).sort((a, b) => b.score - a.score || a.x.priceMin - b.x.priceMin);

export const matchNote = 'Your match % = 50% how many of your chosen needs a profile meets, 30% how well it fits your budget, 20% its Profile Score. It ranks typical profiles, not specific homes.';
export const scoreLegend = 'Your match = fit to the needs and budget you chose, so it changes with your search. Profile Score = how a profile compares with all other profiles, the same for everyone.';

export function criteriaToQuery(c: Criteria) {
  const q = new URLSearchParams();
  if (c.needs.length) q.set('needs', c.needs.join(','));
  if (c.min) q.set('min', String(c.min));
  if (c.max) q.set('max', String(c.max));
  if (c.where === 'brickell') q.set('where', 'brickell');
  if (c.monthly && monthlyLabel(c.monthly)) q.set('monthly', c.monthly);
  if (isWorkZip(c.work) && c.needs.includes('close-to-work')) q.set('work', c.work);
  const s = q.toString();
  return s ? `?${s}` : '';
}

// Budget is set with the price slider only; these needs stay as tag pages but are not offered in the matcher.
export const budgetNeeds: Record<string, { min?: number; max?: number }> = {
  'entry-under-500k': { max: 500_000 }, 'under-1m': { max: 1_000_000 }, 'luxury-1m-plus': { min: 1_000_000 }, 'ultra-prime-5m-plus': { min: 5_000_000 }
};
export const matcherNeeds = <T extends { slug: string }>(tags: T[]) => tags.filter(t => !budgetNeeds[t.slug]);

export function queryToCriteria(search: string): Criteria {
  const q = new URLSearchParams(search);
  const num = (k: string) => { const n = Number(q.get(k)); return Number.isFinite(n) && n > 0 ? n : undefined; };
  const raw = (q.get('needs') ?? '').split(',').filter(s => tagBySlug(s));
  // Budget needs were retired from the matcher: an old link's budget need becomes the price range instead.
  const legacy = raw.map(s => budgetNeeds[s]).filter(Boolean);
  const min = num('min') ?? (legacy.length ? Math.max(...legacy.map(b => b.min ?? 0)) || undefined : undefined);
  const max = num('max') ?? (legacy.some(b => b.max) ? Math.min(...legacy.filter(b => b.max).map(b => b.max!)) : undefined);
  const work = q.get('work') ?? undefined;
  return { needs: raw.filter(s => !budgetNeeds[s]), min, max, where: q.get('where') === 'brickell' ? 'brickell' : 'any', monthly: monthlyLabel(q.get('monthly') ?? '') ? q.get('monthly')! : undefined, work: isWorkZip(work) ? work : undefined };
}

// Form budget fields use fixed steps; map a buyer range onto the nearest steps.
export function criteriaToFormBudget(c: Criteria, steps: number[]): [string, string] {
  const below = c.min ? [...steps].reverse().find(n => n <= c.min!) : undefined;
  const above = c.max ? steps.find(n => n >= c.max!) : undefined;
  return [below ? String(below) : 'any', above ? String(above) : 'any'];
}
