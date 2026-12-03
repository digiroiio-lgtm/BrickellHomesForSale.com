// Shared, computed-only helpers for the data guides. Every value comes from src/data/proximity.json
// (routed walk and drive times from public reference points), src/data/flood-zones.json (county FEMA flood
// and hurricane evacuation layers at the same points) or src/lib/market-examples.ts (typical banded profiles).
// Nothing here is hand-entered, and it never describes a specific home or building.
import { proximity } from '../lifestyle/data';
import { areaZones } from '../area-anchors';
import { areas, isBrickellArea, brickellAreas, type AreaKey } from '../market-segments';
import { marketExamples, snapshotDate, type MarketExample } from '../market-examples';
import floodRaw from '../../data/flood-zones.json';

export const BUCKETS = { walk5: 0, walk10: 1, walk15: 2, drive5: 3, drive10: 4, drive15: 5, drive20: 6 } as const;

type Near = { name: string; walkMin: number | null; driveMin: number | null };
type Sub = { n?: number[]; m?: (number | null)[]; near?: Near };
type Cat = { n?: number[]; m?: (number | null)[]; subs?: Record<string, Sub | undefined> };
type Zone = { area: AreaKey; name: string; cats: Record<string, Cat | undefined>; to: Record<string, { walkMin: number | null; driveMin: number | null } | undefined> };
const zones = (proximity.zones ?? {}) as unknown as Record<string, Zone>;

export type Point = { key: string; name: string; zone: Zone };
export const areaKeys = (Object.keys(areaZones) as AreaKey[]).filter(a => areaZones[a].some(p => zones[p.key]));
export const pointsOf = (a: AreaKey): Point[] => areaZones[a].filter(p => zones[p.key]).map(p => ({ key: p.key, name: p.name, zone: zones[p.key] }));
export const areaLabel = (a: AreaKey) => areas[a].label;
export const brickellKeys = brickellAreas.filter(a => areaKeys.includes(a));

const minOf = (xs: (number | null | undefined)[]) => {
  const v = xs.filter((x): x is number => typeof x === 'number');
  return v.length ? Math.min(...v) : null;
};

/** Fastest walk and drive (minutes) from any of an area's reference points to the nearest place of a category or sub-type. */
export function nearest(a: AreaKey, cat: string, sub?: string) {
  const pts = pointsOf(a);
  const m = pts.map(p => (sub ? p.zone.cats[cat]?.subs?.[sub]?.m : p.zone.cats[cat]?.m) ?? []);
  const walk = minOf(m.map(x => x[0])), drive = minOf(m.map(x => x[1]));
  let name: string | null = null;
  if (sub) for (const p of pts) { const n = p.zone.cats[cat]?.subs?.[sub]?.near; if (n && n.walkMin != null && n.walkMin === walk) { name = n.name; break; } }
  return { walk, drive, name };
}

/** Most places of a category (or sub-type) within a time bucket from any one of an area's reference points. */
export function countWithin(a: AreaKey, bucket: keyof typeof BUCKETS, cat: string, sub?: string) {
  return Math.max(0, ...pointsOf(a).map(p => (sub ? p.zone.cats[cat]?.subs?.[sub]?.n : p.zone.cats[cat]?.n)?.[BUCKETS[bucket]] ?? 0));
}

/** Fastest walk and drive from an area's reference points to a fixed destination (financialCore, mia, fll). */
export function toDest(a: AreaKey, dest: string) {
  const pts = pointsOf(a).map(p => p.zone.to[dest]);
  return { walk: minOf(pts.map(t => t?.walkMin)), drive: minOf(pts.map(t => t?.driveMin)) };
}

export const mins = (m: number | null) => m == null ? 'beyond range' : `${m} min`;
export const walkText = (m: number | null) => m == null ? 'not within walking range' : `${m}-minute walk`;
export const driveText = (m: number | null) => m == null ? 'not measured' : `${m}-minute drive`;
export const list = (xs: string[]) => xs.length < 2 ? xs.join('') : `${xs.slice(0, -1).join(', ')} and ${xs[xs.length - 1]}`;

export const proximityAsOf = () => proximity.generated_at ?? '';
export const dataDate = (iso: string) => iso ? new Date(`${iso}T00:00:00Z`).toLocaleDateString('en-US', { month: 'long', year: 'numeric', timeZone: 'UTC' }) : '';

// ---- Flood and evacuation zones (county layers, looked up at the same public reference points) ----
type FloodPoint = { area: AreaKey; name: string; floodZone: string | null; subtype: string | null; evacZone: string | null };
const flood = floodRaw as unknown as { generated_at: string; method: string; sources: Record<string, string>; points: Record<string, FloodPoint> };
export const floodAsOf = () => flood.generated_at;
export const floodPoints = (a: AreaKey) => areaZones[a].map(p => ({ key: p.key, ...flood.points[p.key] })).filter(p => p.floodZone);
/** Special Flood Hazard Area: FEMA zones beginning with A or V (1% annual chance; lenders require flood insurance on federally backed loans). */
export const isSfha = (zone: string | null) => !!zone && /^(A|V)/.test(zone);
export const zoneLabel = (p: { floodZone: string | null; subtype: string | null }) =>
  !p.floodZone ? 'not mapped' : p.floodZone === 'X' ? (p.subtype && /0\.2/.test(p.subtype) ? 'X (shaded, 0.2% annual chance)' : 'X (minimal hazard)') : p.floodZone;

// ---- Typical banded profiles (not listings) ----
export const profilesIn = (a: AreaKey) => marketExamples.filter(x => x.area === a);
export const profileAsOf = () => snapshotDate;
export const priceSpan = (xs: MarketExample[]) => xs.length ? [Math.min(...xs.map(x => x.priceMin)), Math.max(...xs.map(x => x.priceMax))] as const : null;
export const usdShort = (n: number) => n >= 1_000_000 ? `$${+(n / 1_000_000).toFixed(n % 1_000_000 ? 1 : 0)}M` : `$${Math.round(n / 1000)}K`;
export const bandText = (xs: MarketExample[]) => { const s = priceSpan(xs); return s ? `${usdShort(s[0])} to ${usdShort(s[1])}` : 'no profiles yet'; };
export { isBrickellArea };
