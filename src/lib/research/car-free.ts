// Miami Car-Free Living Index: computed only from src/data/proximity.json (routed walk times from public
// reference points; OpenStreetMap, Miami-Dade County Open Data, OSRM foot routing). Nothing here is hand-entered:
// every number on the guide and the report is recomputed from that file at build time.
// It describes public reference points in each neighbourhood, never a specific home or building.
import { proximity, proximityDate } from '../lifestyle/data';
import { areaZones } from '../area-anchors';
import { areas, isBrickellArea, type AreaKey } from '../market-segments';

export const CAR_FREE_PATH = '/research/miami-car-free-living-index/';
export const CAR_FREE_GUIDE = 'living-in-brickell-without-a-car';
export const RESEARCH_PATH = '/research/';

// Daily needs: at least one place of each within a 10-minute routed walk.
export const dailyNeeds = [
  { id: 'groceries', label: 'Groceries' },
  { id: 'health', label: 'Pharmacy or clinic' },
  { id: 'parks', label: 'Park' },
  { id: 'fitness', label: 'Gym or fitness' },
  { id: 'dining', label: 'Café or restaurant' },
  { id: 'banks', label: 'Bank or ATM' }
] as const;
const WALK10 = 1; // index of the 10-minute walk bucket in proximity.json `n` arrays
const RAIL = ['metrorail', 'metromover', 'commuter-rail'] as const;
export const railLabels: Record<string, string> = { metrorail: 'Metrorail', metromover: 'Metromover', 'commuter-rail': 'Brightline / Tri-Rail' };

// Published weights (also printed in the report's methodology). Walk to the Brickell financial core is shown
// beside the index but not scored, so the index is not tilted toward one commute.
export const weights = {
  needs: { share: 70, text: 'Daily needs within a 10-minute walk: the share of the six needs with at least one place' },
  rail: { share: 30, full: 5, zero: 20, text: 'Walk to the nearest rail station (Metrorail, Metromover, Brightline or Tri-Rail): full marks at 5 minutes or less, none at 20 minutes or more' }
} as const;

type Sub = { n?: number[]; m?: (number | null)[]; near?: { name: string; sub: string; walkMin: number | null } };
type Cat = { n?: number[]; subs?: Record<string, Sub> };
type Zone = { area: AreaKey; name: string; cats: Record<string, Cat | undefined>; to: { financialCore?: { walkMin: number | null } } };

export type PointResult = {
  key: string; name: string; area: AreaKey;
  rail: { minutes: number; line: string; station: string | null } | null;
  needs: string[]; coreWalk: number | null; index: number;
};
export type AreaResult = {
  area: AreaKey; label: string; points: PointResult[]; index: number; low: number; high: number;
  railBest: number | null; needsBest: number; coreBest: number | null; rank: number;
};

const scale = (v: number | null, full: number, zero: number) => v == null ? 0 : Math.max(0, Math.min(1, (zero - v) / (zero - full)));

function point(key: string, z: Zone): PointResult {
  let rail: PointResult['rail'] = null;
  for (const s of RAIL) {
    const sub = z.cats.transit?.subs?.[s], min = sub?.m?.[0];
    if (typeof min === 'number' && (!rail || min < rail.minutes)) rail = { minutes: min, line: railLabels[s], station: sub?.near?.walkMin === min ? sub.near.name : null };
  }
  const needs = dailyNeeds.filter(d => (z.cats[d.id]?.n?.[WALK10] ?? 0) > 0).map(d => d.id);
  const coreWalk = z.to.financialCore?.walkMin ?? null;
  const index = Math.round(weights.needs.share * needs.length / dailyNeeds.length
    + weights.rail.share * scale(rail?.minutes ?? null, weights.rail.full, weights.rail.zero));
  return { key, name: z.name, area: z.area, rail, needs, coreWalk, index };
}

let cache: AreaResult[] | null = null;
export function carFreeAreas(): AreaResult[] {
  if (cache) return cache;
  const zones = (proximity.zones ?? {}) as unknown as Record<string, Zone>;
  const list = (Object.keys(areaZones) as AreaKey[]).flatMap(a => {
    const points = areaZones[a].map(p => zones[p.key] ? point(p.key, zones[p.key]) : null).filter((p): p is PointResult => !!p);
    if (!points.length) return [];
    const idx = points.map(p => p.index), rails = points.map(p => p.rail?.minutes).filter((m): m is number => m != null);
    const cores = points.map(p => p.coreWalk).filter((m): m is number => m != null);
    return [{
      area: a, label: areas[a].label, points,
      index: Math.round(idx.reduce((s, v) => s + v, 0) / idx.length), low: Math.min(...idx), high: Math.max(...idx),
      railBest: rails.length ? Math.min(...rails) : null, needsBest: Math.max(...points.map(p => p.needs.length)),
      coreBest: cores.length ? Math.min(...cores) : null, rank: 0
    }];
  }).sort((x, y) => y.index - x.index || x.label.localeCompare(y.label));
  list.forEach((r, i) => { r.rank = i > 0 && r.index === list[i - 1].index ? list[i - 1].rank : i + 1; });
  return (cache = list);
}
export const carFreeArea = (a: AreaKey) => carFreeAreas().find(r => r.area === a);

// Brickell as one place: the mean over every Brickell reference point.
export function brickellSummary() {
  const rows = carFreeAreas().filter(r => isBrickellArea(r.area));
  const points = rows.flatMap(r => r.points);
  const idx = points.map(p => p.index);
  const railIn10 = points.filter(p => p.rail && p.rail.minutes <= 10).length;
  const allNeeds = points.filter(p => p.needs.length === dailyNeeds.length).length;
  return {
    rows, points, index: Math.round(idx.reduce((s, v) => s + v, 0) / idx.length),
    railIn10, allNeeds, best: rows[0], weakest: rows[rows.length - 1]
  };
}

export const carFreeMeta = () => ({
  date: proximityDate(), generated: proximity.generated_at, attribution: proximity.attribution,
  method: proximity.method, pointCount: carFreeAreas().reduce((n, r) => n + r.points.length, 0), areaCount: carFreeAreas().length
});
export const describeBand = (index: number) => index >= 80 ? 'Car-free friendly' : index >= 60 ? 'Mostly car-free' : index >= 40 ? 'Car-light' : 'Car-dependent';
export const needLabel = (id: string) => dailyNeeds.find(d => d.id === id)?.label ?? id;
export const missingNeeds = (p: PointResult) => dailyNeeds.filter(d => !p.needs.includes(d.id)).map(d => d.label);
export const mins = (m: number | null) => m == null ? 'beyond walking range' : `${m} min`;
