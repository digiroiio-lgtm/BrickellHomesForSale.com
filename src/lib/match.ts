// Match %: ranks the typical profiles against a buyer's needs and budget range.
// 50% need fit + 30% budget fit + 20% Profile Score. Deterministic; not a valuation or a specific home.
import { marketExamples, type MarketExample } from './market-examples';
import { profileScore } from './profiles';
import { tagBySlug } from './tags';
import { isBrickellArea } from './market-segments';

export type Where = 'any' | 'brickell';
export type Criteria = { needs: string[]; min?: number; max?: number; where?: Where };
export const whereOptions: { key: Where; label: string }[] = [{ key: 'brickell', label: 'Brickell only' }, { key: 'any', label: 'Brickell + nearby Miami' }];
export const inWhere = (x: MarketExample, where: Where = 'any') => where === 'any' || isBrickellArea(x.area);

export const budgetOptions: { key: string; label: string; min?: number; max?: number }[] = [
  { key: 'any', label: 'Any budget' },
  { key: 'u600', label: 'Under $600K', max: 600_000 },
  { key: '600-1m', label: '$600K–$1M', min: 600_000, max: 1_000_000 },
  { key: '1-2m', label: '$1M–$2M', min: 1_000_000, max: 2_000_000 },
  { key: '2-5m', label: '$2M–$5M', min: 2_000_000, max: 5_000_000 },
  { key: '5m', label: '$5M+', min: 5_000_000 }
];

function budgetFit(x: MarketExample, c: Criteria) {
  const lo = c.min ?? 0, hi = c.max ?? Infinity;
  if (x.priceMax > lo && x.priceMin < hi) return 1;
  const gap = x.priceMin >= hi ? (x.priceMin - hi) / hi : (lo - x.priceMax) / Math.max(lo, 1);
  return Math.max(0, 1 - gap * 2);
}

export type Match = { x: MarketExample; score: number; needHits: number; inBudget: boolean; reasons: string[] };

export function matchProfile(x: MarketExample, c: Criteria): Match {
  const wanted = c.needs.map(tagBySlug).filter(t => t !== undefined);
  const hits = wanted.filter(t => t.test(x));
  const needFit = wanted.length ? hits.length / wanted.length : 1;
  const bf = budgetFit(x, c);
  const score = Math.round(100 * (0.5 * needFit + 0.3 * bf + 0.2 * profileScore(x).overall / 100));
  const reasons = [
    ...(wanted.length ? [`Matches ${hits.length} of ${wanted.length} need${wanted.length > 1 ? 's' : ''}`] : []),
    bf === 1 ? 'In your budget' : bf > 0 ? 'Close to your budget' : 'Outside your budget'
  ];
  return { x, score, needHits: hits.length, inBudget: bf === 1, reasons };
}

export const rankProfiles = (c: Criteria): Match[] =>
  marketExamples.filter(x => inWhere(x, c.where)).map(x => matchProfile(x, c)).sort((a, b) => b.score - a.score || a.x.priceMin - b.x.priceMin);

export const matchNote = 'Match % = 50% how many of your needs a profile meets, 30% budget fit, 20% Profile Score. It ranks typical profiles, not specific homes.';

export function criteriaToQuery(c: Criteria) {
  const q = new URLSearchParams();
  if (c.needs.length) q.set('needs', c.needs.join(','));
  if (c.min) q.set('min', String(c.min));
  if (c.max) q.set('max', String(c.max));
  if (c.where === 'brickell') q.set('where', 'brickell');
  const s = q.toString();
  return s ? `?${s}` : '';
}

export function queryToCriteria(search: string): Criteria {
  const q = new URLSearchParams(search);
  const num = (k: string) => { const n = Number(q.get(k)); return Number.isFinite(n) && n > 0 ? n : undefined; };
  return { needs: (q.get('needs') ?? '').split(',').filter(s => tagBySlug(s)), min: num('min'), max: num('max'), where: q.get('where') === 'brickell' ? 'brickell' : 'any' };
}

// Form budget fields use fixed steps; map a buyer range onto the nearest steps.
export function criteriaToFormBudget(c: Criteria, steps: number[]): [string, string] {
  const below = c.min ? [...steps].reverse().find(n => n <= c.min!) : undefined;
  const above = c.max ? steps.find(n => n >= c.max!) : undefined;
  return [below ? String(below) : 'any', above ? String(above) : 'any'];
}
