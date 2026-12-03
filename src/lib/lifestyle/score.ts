// Lifestyle & Proximity scoring. Pure functions over the per-zone data in src/data/proximity.json.
// Methodology: docs/lifestyle-methodology.md. Every number shown on a card comes from these functions;
// nothing here estimates, interpolates or invents a place, a time or a count.
import { poiCategories } from '../poi-taxonomy';
import { BUCKET_LABELS, categoryById, featuredCards, isWalkBucket, lifestyleCategories, type LifestyleCategory } from './categories';

export type Counts = number[]; // 7 buckets: walk 5/10/15, drive 5/10/15/20
export type Near = { name: string; sub: string; walkMin: number | null; driveMin: number | null; source: string; id: string };
export type SubData = { n: Counts; m: [number | null, number | null]; near?: Near };
export type CatData = { n: Counts; m: [number | null, number | null]; subs: Record<string, SubData>; nearest: Near[] };
export type DestTime = { walkMin: number | null; driveMin: number | null; km: number | null };
export type ZoneData = { area: string; name: string; lat: number; lon: number; cats: Record<string, CatData>; to: Record<string, DestTime> };

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const EMPTY: Counts = [0, 0, 0, 0, 0, 0, 0];
const addCounts = (a: Counts, b: Counts) => a.map((v, i) => v + (b[i] ?? 0));
const minOf = (xs: (number | null)[]) => { const v = xs.filter((x): x is number => x != null); return v.length ? Math.min(...v) : null; };

// ---- Category inputs for one zone
export type Inputs = { counts: Counts; walkMin: number | null; driveMin: number | null; subsPresent: number; subsTotal: number; nearest: Near | null };

export function inputs(cat: LifestyleCategory, z: ZoneData): Inputs | null {
  let counts = EMPTY, present = 0, total = 0, any = false;
  const walk: (number | null)[] = [], drive: (number | null)[] = [], near: Near[] = [];
  for (const f of cat.feeds) {
    const c = z.cats[f.cat];
    if (!c) continue;
    any = true;
    // Diversity counts the subcategories the taxonomy defines for this feed; absent subs count as missing.
    total += f.subs ? f.subs.length : (poiCategories.find(p => p.key === f.cat)?.subs.length ?? 1);
    if (f.subs) {
      for (const s of f.subs) {
        const d = c.subs[s];
        if (!d) continue;
        counts = addCounts(counts, d.n);
        if (d.n[cat.window] > 0) present++;
        walk.push(d.m[0]); drive.push(d.m[1]);
        if (d.near) near.push(d.near);
      }
    } else {
      counts = addCounts(counts, c.n);
      present += Object.values(c.subs).filter(d => d.n[cat.window] > 0).length;
      walk.push(c.m[0]); drive.push(c.m[1]);
      near.push(...c.nearest);
    }
  }
  if (!any) return null;
  const rank = (n: Near) => n.walkMin != null ? n.walkMin : 20 + (n.driveMin ?? 999);
  near.sort((a, b) => rank(a) - rank(b));
  return { counts, walkMin: minOf(walk), driveMin: minOf(drive), subsPresent: present, subsTotal: total, nearest: near[0] ?? null };
}

// ---- Scores (0–100, or null = not enough reliable data → card hidden)
// Density 60% (log-scaled count in the category's reference window against its saturation target),
// nearest 25% (routed minutes to the closest place), diversity 15% (share of subcategories present).
export function densityScore(cat: LifestyleCategory, i: Inputs): number | null {
  if (i.counts[6] === 0 && i.counts[2] === 0) return null; // nothing within a 20-min drive or 15-min walk
  const density = clamp01(Math.log1p(i.counts[cat.window]) / Math.log1p(cat.target));
  const nearMin = isWalkBucket(cat.window) ? i.walkMin : i.driveMin;
  const near = nearMin == null ? 0 : isWalkBucket(cat.window) ? clamp01((20 - nearMin) / 17) : clamp01((25 - nearMin) / 22);
  const diversity = i.subsTotal ? clamp01(i.subsPresent / i.subsTotal) : 0;
  return Math.round(100 * (0.6 * density + 0.25 * near + 0.15 * diversity));
}

// Daily essentials for the walkability composite.
export const ESSENTIALS: { label: string; cat: string; subs?: string[] }[] = [
  { label: 'grocery', cat: 'groceries', subs: ['supermarket', 'grocery'] },
  { label: 'pharmacy', cat: 'health', subs: ['pharmacy'] },
  { label: 'café', cat: 'dining', subs: ['cafe'] },
  { label: 'restaurant', cat: 'dining', subs: ['restaurant'] },
  { label: 'transit stop', cat: 'transit' },
  { label: 'park', cat: 'parks' },
  { label: 'bank or ATM', cat: 'banks', subs: ['bank', 'atm'] }
];
export function essentialsWithin(z: ZoneData, bucket: number): string[] {
  return ESSENTIALS.filter(e => {
    const c = z.cats[e.cat];
    if (!c) return false;
    return e.subs ? e.subs.some(s => (c.subs[s]?.n[bucket] ?? 0) > 0) : c.n[bucket] > 0;
  }).map(e => e.label);
}
export function walkabilityScore(cat: LifestyleCategory, z: ZoneData): number | null {
  const i = inputs(cat, z);
  if (!i || !Object.keys(z.cats).length) return null;
  const share10 = essentialsWithin(z, 1).length / ESSENTIALS.length;
  const share15 = essentialsWithin(z, 2).length / ESSENTIALS.length;
  const density = clamp01(Math.log1p(i.counts[1]) / Math.log1p(cat.target));
  return Math.round(100 * (0.45 * share10 + 0.25 * share15 + 0.3 * density));
}

// Airport: best routed drive time to MIA or FLL (no live traffic): 10 min → 100, 60 min → 0.
// Business district: walking time to the Brickell financial core when ≤35 min, else driving (capped at 85).
export function destinationScore(cat: LifestyleCategory, z: ZoneData): number | null {
  const t = (cat.destinations ?? []).map(d => z.to?.[d]).filter((x): x is DestTime => !!x);
  if (!t.length) return null;
  if (cat.id === 'airport') {
    const d = minOf(t.map(x => x.driveMin));
    return d == null ? null : Math.round(100 * clamp01((60 - d) / 50));
  }
  const walk = minOf(t.map(x => x.walkMin)), drive = minOf(t.map(x => x.driveMin));
  const ws = walk == null ? 0 : clamp01((35 - walk) / 30);
  const ds = drive == null ? 0 : 0.85 * clamp01((40 - drive) / 35);
  if (walk == null && drive == null) return null;
  return Math.round(100 * Math.max(ws, ds));
}

export function zoneScore(cat: LifestyleCategory, z: ZoneData): number | null {
  if (cat.kind === 'walkability') return walkabilityScore(cat, z);
  if (cat.kind === 'destination') return destinationScore(cat, z);
  const i = inputs(cat, z);
  return i ? densityScore(cat, i) : null;
}

// Neighbourhood (or fallback) score: mean over the reference points that have a score.
export function meanScore(cat: LifestyleCategory, zones: ZoneData[]): number | null {
  const s = zones.map(z => zoneScore(cat, z)).filter((x): x is number => x != null);
  return s.length ? Math.round(s.reduce((a, b) => a + b, 0) / s.length) : null;
}

export function featuredScore(id: string, zones: ZoneData[]): number | null {
  const f = featuredCards.find(x => x.id === id);
  if (!f) return null;
  let sum = 0, weight = 0;
  for (const [k, w] of f.parts) {
    const cat = categoryById(k);
    const s = cat ? meanScore(cat, zones) : null;
    if (s == null) { if (k === f.parts[0][0]) return null; continue; }
    sum += s * w; weight += w;
  }
  return weight ? Math.round(sum / weight) : null;
}

// ---- Classification
export type Classification = 'Exceptional' | 'Excellent' | 'Great' | 'Strong' | 'Good' | 'Moderate' | 'Limited';
export function classify(score: number): Classification {
  if (score >= 95) return 'Exceptional';
  if (score >= 90) return 'Excellent';
  if (score >= 85) return 'Great';
  if (score >= 81) return 'Strong';
  if (score >= 70) return 'Good';
  if (score >= 50) return 'Moderate';
  return 'Limited';
}
// Profile pages show only advantages: strictly above 80.
export const PROFILE_THRESHOLD = 80;
export const showOnProfile = (score: number | null): score is number => score != null && score > PROFILE_THRESHOLD;

// ---- Insight text (max 3 per card), built only from data
// "1 bakeries" → "1 bakery"; nouns that list several kinds read "1 place (…)".
const one = (noun: string) => /,| and /.test(noun) ? `place (${noun})` : noun.replace(/ies$/, 'y').replace(/(ch|sh|x)es$/, '$1').replace(/s$/, '');
const counted = (xs: number[], noun: string) => { const r = range(xs); return `${r} ${r === '1' ? one(noun) : noun}`; };
const range = (xs: number[]) => { const lo = Math.min(...xs), hi = Math.max(...xs); return lo === hi ? `${lo}` : `${lo}–${hi}`; };
const minutes = (n: Near) => n.walkMin != null ? `${n.walkMin}-min walk` : n.driveMin != null ? `${n.driveMin}-min drive` : '';

export type FilterKey = 'top' | 'w5' | 'w10' | 'w15' | 'd15';
export const FILTERS: { key: FilterKey; label: string; bucket: number | null }[] = [
  { key: 'top', label: 'Top lifestyle factors', bucket: null },
  { key: 'w5', label: '5 min walk', bucket: 0 },
  { key: 'w10', label: '10 min walk', bucket: 1 },
  { key: 'w15', label: '15 min walk', bucket: 2 },
  { key: 'd15', label: '15 min drive', bucket: 5 }
];

export type CardStats = {
  // Primary line per filter (same text for every filter on destination / walkability cards).
  primary: Partial<Record<FilterKey, string>>;
  insights: string[]; // up to 2 more lines (the primary line is the first insight)
};

export function categoryStats(cat: LifestyleCategory, zones: ZoneData[]): CardStats | null {
  if (!zones.length) return null;
  if (cat.kind === 'destination') {
    const lines: string[] = [];
    for (const d of cat.destinations ?? []) {
      const t = zones.map(z => z.to?.[d]).filter((x): x is DestTime => !!x);
      const walks = t.map(x => x.walkMin).filter((x): x is number => x != null);
      const drives = t.map(x => x.driveMin).filter((x): x is number => x != null);
      const name = d === 'mia' ? 'Miami International (MIA)' : d === 'fll' ? 'Fort Lauderdale-Hollywood (FLL)' : 'Brickell financial core';
      if (d === 'financialCore' && walks.length === t.length && walks.length) lines.push(`${name}: ${range(walks)}-min walk`);
      else if (drives.length) lines.push(`${name}: ${range(drives)}-min drive`);
    }
    if (!lines.length) return null;
    lines.push('Routed road-network times; driving excludes live traffic');
    return { primary: { top: lines[0] }, insights: lines.slice(1, 3) };
  }
  if (cat.kind === 'walkability') {
    const e10 = zones.map(z => essentialsWithin(z, 1).length);
    const e15 = zones.map(z => essentialsWithin(z, 2).length);
    const counts = zones.map(z => inputs(cat, z)?.counts ?? EMPTY);
    const missing = ESSENTIALS.map(e => e.label).filter(l => zones.every(z => !essentialsWithin(z, 2).includes(l)));
    return {
      primary: { top: `${range(e10)} of ${ESSENTIALS.length} daily essentials within a 10-min walk` },
      insights: [
        `${counted(counts.map(c => c[1]), cat.noun)} within a 10-min walk`,
        missing.length ? `Not within a 15-min walk: ${missing.join(', ')}` : `${range(e15)} of ${ESSENTIALS.length} essentials within a 15-min walk`
      ]
    };
  }
  const ins = zones.map(z => inputs(cat, z)).filter((x): x is Inputs => !!x);
  if (!ins.length) return null;
  const line = (b: number) => `${counted(ins.map(i => i.counts[b]), cat.noun)} within a ${BUCKET_LABELS[b]}`;
  const primary: CardStats['primary'] = { top: line(cat.window) };
  for (const f of FILTERS) if (f.bucket != null) primary[f.key] = line(f.bucket);
  const insights: string[] = [];
  const near = ins.map(i => i.nearest).filter((n): n is Near => !!n)
    .sort((a, b) => (a.walkMin ?? 20 + (a.driveMin ?? 999)) - (b.walkMin ?? 20 + (b.driveMin ?? 999)))[0];
  if (near && minutes(near)) insights.push(`Closest named: ${near.name} (${minutes(near)})`);
  // A second window that is not one of the filter pills, so it never repeats the primary line.
  const other = isWalkBucket(cat.window) ? 4 : 6;
  insights.push(line(other));
  return { primary, insights: insights.slice(0, 2) };
}

export function featuredStats(id: string, zones: ZoneData[]): CardStats | null {
  const f = featuredCards.find(x => x.id === id);
  const main = f && categoryById(f.parts[0][0]);
  if (!f || !main) return null;
  const s = categoryStats(main, zones);
  if (!s) return null;
  const second = f.parts[1] && categoryById(f.parts[1][0]);
  const s2 = second ? categoryStats(second, zones) : null;
  const extra = s2?.primary.top;
  return { primary: s.primary, insights: [s.insights[0], extra].filter((x): x is string => !!x).slice(0, 2) };
}

export { lifestyleCategories };
