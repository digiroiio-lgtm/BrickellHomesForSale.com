// The Origin Hub data layer: markets buyers come from, the public research records behind every claim,
// and the dated signals taken from them. Only public sources live here; the site's own lead and conversion
// data never enter this repository (see docs/origin-hub-runbook.md).
import marketsJson from '@/data/origin/markets.json';
import sourcesJson from '@/data/origin/sources.json';
import signalsJson from '@/data/origin/signals.json';

export const ORIGIN_HUB_PATH = '/origin-hub/';
export type MarketStatus = 'researching' | 'published';
export type OriginMarket = { key: string; name: string; kind: 'metro' | 'state' | 'country'; country: string; countryCode: string; tier: 1 | 2 | 3; lat: number; lon: number; status: MarketStatus; addedOn: string; parent?: string; discovered?: boolean };
/** Kinds are never mixed: a search-interest figure is not a purchase, and a survey is not a transaction count. */
export type SourceKind = 'transaction' | 'survey' | 'search-interest' | 'site-traffic' | 'migration';
export type ResearchSource = { id: string; url: string; publisher: string; title: string; publishedOn: string; researchedOn: string; coverage: string; dataPeriod: string; kind: SourceKind; quote: string; verifiedBy: string };
export type Signal = { market: string; metric: string; label: string; value: number; unit: string; period: string; sourceId: string; kind: SourceKind; recordedOn: string };

export const markets = marketsJson as OriginMarket[];
export const sources = sourcesJson as ResearchSource[];
export const signals = signalsJson as Signal[];
export const marketByKey = (k: string) => markets.find(m => m.key === k);
export const sourceById = (id: string) => sources.find(s => s.id === id);
export const publishedMarkets = () => markets.filter(m => m.status === 'published');
export const marketPath = (m: OriginMarket | string) => `${ORIGIN_HUB_PATH}${typeof m === 'string' ? m : m.key}/`;
export const isAbroad = (m?: OriginMarket) => !!m && m.countryCode !== 'US';
/** Latest signal per metric for a market, newest recording first. */
export function marketSignals(key: string): Signal[] {
  const latest = new Map<string, Signal>();
  for (const s of [...signals].sort((a, b) => b.recordedOn.localeCompare(a.recordedOn))) if (s.market === key && !latest.has(s.metric)) latest.set(s.metric, s);
  return [...latest.values()];
}
/** Date of the newest research record: scores are computed as of this date, so builds are repeatable. */
export const researchAsOf = () => sources.map(s => s.researchedOn).sort().at(-1) ?? '';
export const fmtSignal = (s: Signal) => s.unit === '%' ? `${s.value}%` : s.unit === 'rank' ? `No. ${s.value}` : s.unit === 'USD billion' ? `$${s.value}B` : s.unit === 'USD million' ? `$${s.value}M` : `${s.value.toLocaleString('en-US')} ${s.unit}`;
/** A city that shares its parent's map point (e.g. a capital standing for its country) is not drawn twice. */
export const samePointAsParent = (m: OriginMarket) => { const p = m.parent ? marketByKey(m.parent) : undefined; return !!p && p.lat === m.lat && p.lon === m.lon; };
/** Sources newest first, by publication date. */
export const latestSources = (n: number) => [...sources].sort((a, b) => b.publishedOn.localeCompare(a.publishedOn)).slice(0, n);

// ---------------------------------------------------------------------------------------------
// Market Opportunity Score: external demand only, from public sources. It is never combined with the
// site's own visits or buyer requests (the Brickell Conversion Score is a private report).
// ---------------------------------------------------------------------------------------------
const KIND_WEIGHT: Record<SourceKind, number> = { transaction: 1, survey: 0.8, migration: 0.7, 'search-interest': 0.4, 'site-traffic': 0 };
const MIN_SOURCES = 2;
const monthsSince = (iso: string, asOf: string) => (Date.parse(asOf) - Date.parse(iso.length === 4 ? `${iso}-07-01` : iso.length === 7 ? `${iso}-01` : iso)) / (30.44 * 864e5);
const freshness = (iso: string, asOf: string) => { const m = monthsSince(iso, asOf); return m <= 12 ? 1 : m <= 24 ? 0.6 : 0.3; };
export type OpportunityScore = { score: number | null; confidence: 'high' | 'medium' | 'low'; sources: number; missing: string[]; reason?: string };
/**
 * Each signal is scaled against the highest value of the same metric across markets (0–100), then
 * averaged with weights for source kind and freshness. Shown only with 2+ independent sources.
 */
export function opportunityScore(key: string, asOf: string): OpportunityScore {
  // Ranks are not on a common scale, and a metric reported for one market alone cannot be compared.
  const comparable = (s: Signal) => KIND_WEIGHT[s.kind] > 0 && s.unit !== 'rank' && new Set(signals.filter(x => x.metric === s.metric).map(x => x.market)).size >= 2;
  const own = marketSignals(key).filter(comparable);
  const srcIds = new Set(own.map(s => s.sourceId));
  const kinds = new Set(own.map(s => s.kind));
  const missing = (['transaction', 'survey', 'migration', 'search-interest'] as SourceKind[]).filter(k => !kinds.has(k)).map(k => `${k.replace('-', ' ')} data`);
  if (srcIds.size < MIN_SOURCES) return { score: null, confidence: 'low', sources: srcIds.size, missing, reason: `Fewer than ${MIN_SOURCES} independent sources` };
  let sum = 0, weight = 0;
  for (const s of own) {
    const peers = signals.filter(x => x.metric === s.metric && x.market !== 'miami').map(x => x.value);
    const scaled = (s.value / Math.max(...peers)) * 100;
    const src = sourceById(s.sourceId);
    const w = KIND_WEIGHT[s.kind] * freshness(src?.publishedOn ?? s.recordedOn, asOf);
    sum += scaled * w; weight += w;
  }
  const confidence = srcIds.size >= 3 && (kinds.has('transaction') || kinds.has('survey')) ? 'high' : 'medium';
  return { score: Math.round(sum / weight), confidence, sources: srcIds.size, missing };
}
